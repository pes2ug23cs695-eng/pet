import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { adoptionStatuses } from '../models/AdoptionRequest.js';
import { notifyRoles } from '../utils/notifications.js';
import { sendEmailMock } from '../utils/mailer.js';
import { eventEmitter } from '../patterns/observer/EventEmitterService.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

const submitSchema = z.object({
  petId: z.string().min(1)
});

function toPetPayload(pet: {
  id: string;
  name: string;
  petType: string;
  species: string | null;
  breed: string;
  lifespan: string | null;
  color: string | null;
  traits: unknown;
  comment: string | null;
  age: number;
  gender: string;
  state: string;
  city: string;
  status: string;
  images: unknown;
  shelterId: string | null;
  createdAt: Date;
  updatedAt: Date;
}) {
  const { id, ...rest } = pet;
  return {
    ...rest,
    _id: id,
    traits: asStringArray(pet.traits),
    images: asStringArray(pet.images)
  };
}

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['adopter']),
  asyncHandler(async (req, res) => {
    const { petId } = submitSchema.parse(req.body);

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    if (pet.status !== 'Available') {
      return res.status(400).json({ message: 'Pet is not available for adoption' });
    }

    const adoption = await prisma.$transaction(async (tx) => {
      const created = await tx.adoptionRequest.create({
        data: {
          userId: req.user!.id,
          petId,
          status: 'Submitted',
          requestDate: new Date()
        }
      });

      await tx.pet.update({
        where: { id: petId },
        data: { status: 'Pending' }
      });

      return created;
    });

    await eventEmitter.emit({
      type: 'ADOPTION_SUBMITTED',
      userId: req.user!.id,
      message: `Your application for ${pet.name} has been submitted.`,
      metadata: { petId: pet.id, adoptionId: adoption.id }
    });
    await notifyRoles(['staff', 'admin'], `New adoption request submitted for ${pet.name}.`);

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { email: true, name: true }
    });
    if (user?.email) {
      await sendEmailMock(user.email, 'Adoption request submitted', `Your request for ${pet.name} was submitted.`);
    }

    const { id, ...adoptionRest } = adoption;
    res.status(201).json({ ...adoptionRest, _id: id });
  })
);

router.get(
  '/me',
  authMiddleware,
  roleMiddleware(['adopter']),
  asyncHandler(async (req, res) => {
    const pageParam = typeof req.query.page === 'string' ? Number(req.query.page) : undefined;
    const limitParam = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const hasPagination = pageParam !== undefined || limitParam !== undefined;
    const page = Number.isFinite(pageParam) && (pageParam ?? 0) > 0 ? Math.floor(pageParam as number) : 1;
    const limit = Number.isFinite(limitParam) && (limitParam ?? 0) > 0 ? Math.floor(limitParam as number) : 8;

    const filter = { userId: req.user!.id };

    if (!hasPagination) {
      const items = await prisma.adoptionRequest.findMany({
        where: filter,
        include: { pet: true },
        orderBy: { createdAt: 'desc' }
      });

      return res.json(
        items.map((item) => {
          const { id, pet, ...rest } = item;
          return {
            ...rest,
            _id: id,
            petId: pet ? toPetPayload(pet as any) : item.petId
          };
        })
      );
    }

    const [items, total] = await Promise.all([
      prisma.adoptionRequest.findMany({
        where: filter,
        include: { pet: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.adoptionRequest.count({ where: filter })
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return res.json({
      items: items.map((item) => {
        const { id, pet, ...rest } = item;
        return {
          ...rest,
          _id: id,
          petId: pet ? toPetPayload(pet as any) : item.petId
        };
      }),
      page,
      limit,
      total,
      totalPages
    });
  })
);

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    const pageParam = typeof req.query.page === 'string' ? Number(req.query.page) : undefined;
    const limitParam = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;
    const hasPagination = pageParam !== undefined || limitParam !== undefined;
    const page = Number.isFinite(pageParam) && (pageParam ?? 0) > 0 ? Math.floor(pageParam as number) : 1;
    const limit = Number.isFinite(limitParam) && (limitParam ?? 0) > 0 ? Math.floor(limitParam as number) : 8;

    if (!hasPagination) {
      const items = await prisma.adoptionRequest.findMany({
        include: {
          pet: true,
          user: { select: { id: true, name: true, email: true, role: true } }
        },
        orderBy: { createdAt: 'desc' }
      });

      return res.json(
        items.map((item) => {
          const { id, pet, user, ...rest } = item;
          return {
            ...rest,
            _id: id,
            petId: pet ? toPetPayload(pet as any) : item.petId,
            userId: user ? { _id: user.id, name: user.name, email: user.email, role: user.role } : item.userId
          };
        })
      );
    }

    const [items, total] = await Promise.all([
      prisma.adoptionRequest.findMany({
        include: {
          pet: true,
          user: { select: { id: true, name: true, email: true, role: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.adoptionRequest.count()
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return res.json({
      items: items.map((item) => {
        const { id, pet, user, ...rest } = item;
        return {
          ...rest,
          _id: id,
          petId: pet ? toPetPayload(pet as any) : item.petId,
          userId: user ? { _id: user.id, name: user.name, email: user.email, role: user.role } : item.userId
        };
      }),
      page,
      limit,
      total,
      totalPages
    });
  })
);

const reviewSchema = z.object({
  status: z.enum(adoptionStatuses)
});

router.patch(
  '/:id',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    const { status } = reviewSchema.parse(req.body);

    const adoption = await prisma.adoptionRequest.findUnique({ where: { id: req.params.id } });
    if (!adoption) return res.status(404).json({ message: 'Adoption request not found' });

    const updatedAdoption = await prisma.adoptionRequest.update({
      where: { id: req.params.id },
      data: { status }
    });

    const pet = await prisma.pet.findUnique({ where: { id: adoption.petId } });
    if (pet) {
      if (status === 'Rejected') {
        await prisma.pet.update({ where: { id: pet.id }, data: { status: 'Available' } });
      }
      if (status === 'Completed') {
        await prisma.pet.update({ where: { id: pet.id }, data: { status: 'Adopted' } });
      }
      if (status === 'Approved') {
        await prisma.pet.update({ where: { id: pet.id }, data: { status: 'Pending' } });
      }

      const msg =
        status === 'Approved'
          ? `Your adoption request for ${pet.name} was approved.`
          : status === 'Rejected'
            ? `Your adoption request for ${pet.name} was rejected.`
            : status === 'Completed'
              ? `Adoption completed for ${pet.name}. Congratulations!`
              : `Adoption request updated for ${pet.name}: ${status}.`;

      const eventType =
        status === 'Approved'
          ? 'ADOPTION_APPROVED'
          : status === 'Rejected'
            ? 'ADOPTION_REJECTED'
            : status === 'Completed'
              ? 'ADOPTION_FINALIZED'
              : null;

      if (eventType) {
        await eventEmitter.emit({
          type: eventType,
          userId: adoption.userId,
          message: msg,
          metadata: { adoptionId: adoption.id, petId: pet.id, status }
        });
      }
    }

    const { id, ...updatedAdoptionRest } = updatedAdoption;
    res.json({ ...updatedAdoptionRest, _id: id });
  })
);

export default router;
