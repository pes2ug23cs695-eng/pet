import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

router.use(authMiddleware, roleMiddleware(['admin']));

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

router.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, approved: true, createdAt: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(
      users.map((user) => {
        const { id, ...rest } = user;
        return { ...rest, _id: id };
      })
    );
  })
);

const patchUserSchema = z.object({
  approved: z.boolean().optional()
});

router.patch(
  '/users/:id',
  asyncHandler(async (req, res) => {
    const userId = req.params.id;
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    const body = patchUserSchema.parse(req.body);

    try {
      const user = await prisma.user.update({
        where: { id: userId },
        data: body,
        select: { id: true, name: true, email: true, role: true, approved: true }
      });

      const { id: dbId, ...rest } = user;
      res.json({ ...rest, _id: dbId });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ message: 'User not found' });
      }
      throw err;
    }
  })
);

router.patch(
  '/volunteers/:id/approve',
  asyncHandler(async (req, res) => {
    const userId = req.params.id;
    if (!userId) return res.status(400).json({ message: 'Invalid user id' });

    const result = await prisma.user.updateMany({
      where: { id: userId, role: 'volunteer' },
      data: { approved: true }
    });

    if (result.count === 0) return res.status(404).json({ message: 'Volunteer not found' });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, approved: true }
    });

    if (!user) return res.status(404).json({ message: 'Volunteer not found' });
    const { id: dbId, ...rest } = user;
    res.json({ ...rest, _id: dbId });
  })
);

router.get(
  '/reports',
  asyncHandler(async (_req, res) => {
    const [recentAdoptions, recentDonations] = await Promise.all([
      prisma.adoptionRequest.findMany({
        include: {
          pet: true,
          user: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 20
      }),
      prisma.donation.findMany({
        include: { user: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20
      })
    ]);

    res.json({
      recentAdoptions: recentAdoptions.map((item) => {
        const { id, pet, user, ...rest } = item;
        return {
          ...rest,
          _id: id,
          petId: pet ? toPetPayload(pet as any) : item.petId,
          userId: user ? { _id: user.id, name: user.name, email: user.email } : item.userId
        };
      }),
      recentDonations: recentDonations.map((item) => {
        const { id, user, ...rest } = item;
        return {
          ...rest,
          _id: id,
          userId: user ? { _id: user.id, name: user.name, email: user.email } : item.userId
        };
      })
    });
  })
);

export default router;
