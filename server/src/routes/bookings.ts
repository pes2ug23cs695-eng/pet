import { Router } from 'express';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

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
  '/',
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

export default router;
