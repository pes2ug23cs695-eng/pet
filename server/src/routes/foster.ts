import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';

const router = Router();

const schema = z.object({
  petId: z.string().min(1),
  fosterParentName: z.string().min(1).max(120),
  fosterParentContact: z.string().min(1).max(120),
  startDate: z.coerce.date()
});

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    const { petId, fosterParentName, fosterParentContact, startDate } = schema.parse(req.body);

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    const { placement, updatedPet } = await prisma.$transaction(async (tx) => {
      const createdPlacement = await tx.fosterPlacement.create({
        data: {
          petId,
          fosterParentName,
          fosterParentContact,
          startDate
        }
      });

      const nextPet = await tx.pet.update({
        where: { id: petId },
        data: {
          status: 'Fostered',
          shelterId: `FOSTER:${createdPlacement.id}`
        }
      });

      return { placement: createdPlacement, updatedPet: nextPet };
    });

    const { id: placementId, ...placementRest } = placement;
    const { id: petInternalId, ...petRest } = updatedPet;
    res.status(201).json({ placement: { ...placementRest, _id: placementId }, pet: { ...petRest, _id: petInternalId } });
  })
);

router.get(
  '/',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (_req, res) => {
    const placements = await prisma.fosterPlacement.findMany({
      where: { endDate: null },
      include: { pet: { select: { id: true, name: true, breed: true, status: true } } },
      orderBy: { startDate: 'desc' }
    });

    res.json(
      placements.map((placement) => {
        const { id, pet, ...rest } = placement;
        return {
          ...rest,
          _id: id,
          petId: pet ? { _id: pet.id, name: pet.name, breed: pet.breed, status: pet.status } : placement.petId
        };
      })
    );
  })
);

const endSchema = z.object({
  endDate: z.coerce.date().optional()
});

router.patch(
  '/:id/end',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    const { endDate } = endSchema.parse(req.body ?? {});

    try {
      const placement = await prisma.fosterPlacement.update({
        where: { id: req.params.id },
        data: { endDate: endDate ?? new Date() }
      });

      await prisma.pet.update({
        where: { id: placement.petId },
        data: { status: 'Available', shelterId: null }
      });

      const { id, ...rest } = placement;
      res.json({ ...rest, _id: id });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ message: 'Foster placement not found' });
      }
      throw err;
    }
  })
);

export default router;
