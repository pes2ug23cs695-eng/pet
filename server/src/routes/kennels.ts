import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = Router();

const schema = z.object({
  petId: z.string().min(1),
  shelterId: z.string().min(1).max(100)
});

router.post(
  '/assign',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    const { petId, shelterId } = schema.parse(req.body);

    try {
      const pet = await prisma.pet.update({
        where: { id: petId },
        data: { shelterId }
      });

      const { id, ...rest } = pet;
      res.json({ ...rest, _id: id });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ message: 'Pet not found' });
      }
      throw err;
    }
  })
);

export default router;
