import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

const schema = z.object({
  petId: z.string().min(1),
  vaccination: z.string().min(1).max(200)
});

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['vet', 'admin']),
  asyncHandler(async (req, res) => {
    const { petId, vaccination } = schema.parse(req.body);
    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    const existing = await prisma.healthRecord.findUnique({ where: { petId } });
    const vaccinations = [...asStringArray(existing?.vaccinations), vaccination];

    const record = existing
      ? await prisma.healthRecord.update({
          where: { petId },
          data: { vaccinations, lastCheckupDate: new Date() }
        })
      : await prisma.healthRecord.create({
          data: { petId, vaccinations, treatments: [], lastCheckupDate: new Date() }
        });

    const { id, ...rest } = record;
    res.status(201).json({
      ...rest,
      _id: id,
      vaccinations: asStringArray(record.vaccinations),
      treatments: asStringArray(record.treatments)
    });
  })
);

export default router;
