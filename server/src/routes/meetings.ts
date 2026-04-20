import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { createNotification, notifyRoles } from '../utils/notifications.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

const schema = z.object({
  petId: z.string().min(1),
  proposedDate: z.coerce.date(),
  notes: z.string().max(500).optional()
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
    const { petId, proposedDate, notes } = schema.parse(req.body);
    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    const meeting = await prisma.meeting.create({
      data: {
        userId: req.user!.id,
        petId,
        proposedDate,
        dateTime: proposedDate,
        status: 'Pending',
        notes
      }
    });

    await createNotification(req.user!.id, `Meeting request submitted for ${pet.name} on ${proposedDate.toLocaleString()}.`);
    await notifyRoles(['staff', 'admin'], `New meeting request for ${pet.name}.`);

    const { id, ...meetingRest } = meeting;
    res.status(201).json({ ...meetingRest, _id: id });
  })
);

router.get(
  '/me',
  authMiddleware,
  roleMiddleware(['adopter']),
  asyncHandler(async (req, res) => {
    const meetings = await prisma.meeting.findMany({
      where: { userId: req.user!.id },
      include: { pet: true },
      orderBy: { proposedDate: 'desc' }
    });

    res.json(
      meetings.map((meeting) => {
        const { id, pet, ...rest } = meeting;
        return {
          ...rest,
          _id: id,
          petId: pet ? toPetPayload(pet as any) : meeting.petId
        };
      })
    );
  })
);

const patchSchema = z.object({
  status: z.enum(['Confirmed', 'Cancelled']),
  notes: z.string().max(500).optional()
});

router.patch(
  '/:id',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    const body = patchSchema.parse(req.body);

    try {
      const meeting = await prisma.meeting.update({
        where: { id: req.params.id },
        data: {
          status: body.status,
          ...(body.notes !== undefined ? { notes: body.notes } : {})
        },
        include: { pet: { select: { id: true, name: true } } }
      });

      await createNotification(meeting.userId, `Meeting ${meeting.pet?.name ?? ''} ${body.status.toLowerCase()}.`);

      const { id, pet, ...rest } = meeting;

      res.json({
        ...rest,
        _id: id,
        petId: pet ? { _id: pet.id, name: pet.name } : meeting.petId
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ message: 'Meeting not found' });
      }
      throw err;
    }
  })
);

export default router;
