import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

const updateSchema = z.object({
  vaccinations: z.array(z.string().min(1)).optional(),
  treatments: z.array(z.string().min(1)).optional(),
  lastCheckupDate: z.coerce.date().optional()
});

router.get(
  '/:petId',
  authMiddleware,
  roleMiddleware(['staff', 'vet', 'admin']),
  asyncHandler(async (req, res) => {
    const petId = req.params.petId;
    if (!petId) return res.status(400).json({ message: 'Invalid petId' });

    const record = await prisma.healthRecord.findUnique({ where: { petId } });
    if (!record) {
      return res.json({ petId, vaccinations: [], treatments: [], lastCheckupDate: null });
    }

    const { id, ...rest } = record;
    res.json({
      ...rest,
      _id: id,
      vaccinations: asStringArray(record.vaccinations),
      treatments: asStringArray(record.treatments)
    });
  })
);

router.put(
  '/:petId',
  authMiddleware,
  roleMiddleware(['staff', 'vet', 'admin']),
  asyncHandler(async (req, res) => {
    const petId = req.params.petId;
    if (!petId) return res.status(400).json({ message: 'Invalid petId' });

    const pet = await prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    const body = updateSchema.parse(req.body);

    const existing = await prisma.healthRecord.findUnique({ where: { petId } });

    const record = existing
      ? await prisma.healthRecord.update({
          where: { petId },
          data: {
            ...(body.vaccinations ? { vaccinations: body.vaccinations } : {}),
            ...(body.treatments ? { treatments: body.treatments } : {}),
            ...(body.lastCheckupDate ? { lastCheckupDate: body.lastCheckupDate } : {})
          }
        })
      : await prisma.healthRecord.create({
          data: {
            petId,
            vaccinations: body.vaccinations ?? [],
            treatments: body.treatments ?? [],
            lastCheckupDate: body.lastCheckupDate
          }
        });

    const { id, ...rest } = record;
    res.json({
      ...rest,
      _id: id,
      vaccinations: asStringArray(record.vaccinations),
      treatments: asStringArray(record.treatments)
    });
  })
);

export default router;
