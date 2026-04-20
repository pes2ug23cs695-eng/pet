import { Prisma } from '@prisma/client';
import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { petStatuses, petTypes } from '../models/Pet.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { petImageUpload } from '../utils/upload.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

type PetWithJson = {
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
};

function normalizeTraits(raw: string[] | string | undefined) {
  if (!raw) return undefined;
  if (Array.isArray(raw)) {
    return raw.map((x) => x.trim()).filter(Boolean);
  }
  return raw
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

function toPetResponse(pet: PetWithJson) {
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
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const petType = typeof req.query.petType === 'string' ? req.query.petType.trim() : '';
    const breed = typeof req.query.breed === 'string' ? req.query.breed.trim() : '';
    const state = typeof req.query.state === 'string' ? req.query.state.trim() : '';
    const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const gender = typeof req.query.gender === 'string' ? req.query.gender.trim() : '';
    const ageMin = typeof req.query.ageMin === 'string' ? Number(req.query.ageMin) : undefined;
    const ageMax = typeof req.query.ageMax === 'string' ? Number(req.query.ageMax) : undefined;
    const pageParam = typeof req.query.page === 'string' ? Number(req.query.page) : undefined;
    const limitParam = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;

    const hasPagination = pageParam !== undefined || limitParam !== undefined;
    const page = Number.isFinite(pageParam) && (pageParam ?? 0) > 0 ? Math.floor(pageParam as number) : 1;
    const limit = Number.isFinite(limitParam) && (limitParam ?? 0) > 0 ? Math.floor(limitParam as number) : 9;

    const filter: Prisma.PetWhereInput = {};
    if (q) {
      filter.OR = [{ name: { contains: q } }, { breed: { contains: q } }];
    }
    if (petType) filter.petType = petType;
    if (breed) filter.breed = { contains: breed };
    if (state) filter.state = state;
    if (city) filter.city = city;
    if (status) filter.status = status;
    if (gender) filter.gender = gender;
    if (ageMin !== undefined || ageMax !== undefined) {
      filter.age = {
        ...(ageMin !== undefined && !Number.isNaN(ageMin) ? { gte: ageMin } : {}),
        ...(ageMax !== undefined && !Number.isNaN(ageMax) ? { lte: ageMax } : {})
      };
    }

    if (!hasPagination) {
      const pets = await prisma.pet.findMany({ where: filter, orderBy: { createdAt: 'desc' } });
      return res.json(pets.map((pet) => toPetResponse(pet as PetWithJson)));
    }

    const [items, total] = await Promise.all([
      prisma.pet.findMany({
        where: filter,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.pet.count({ where: filter })
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return res.json({
      items: items.map((pet) => toPetResponse(pet as PetWithJson)),
      page,
      limit,
      total,
      totalPages
    });
  })
);

router.get(
  '/filters',
  asyncHandler(async (req, res) => {
    const selectedState = typeof req.query.state === 'string' ? req.query.state.trim() : '';

    const [states, cities, breeds] = await Promise.all([
      prisma.pet.findMany({ distinct: ['state'], select: { state: true } }),
      prisma.pet.findMany({ distinct: ['city'], where: selectedState ? { state: selectedState } : {}, select: { city: true } }),
      prisma.pet.findMany({ distinct: ['breed'], select: { breed: true } })
    ]);

    const sortText = (a: string, b: string) => a.localeCompare(b);

    res.json({
      petTypes,
      states: states.map((x) => x.state).filter(Boolean).sort(sortText),
      cities: cities.map((x) => x.city).filter(Boolean).sort(sortText),
      breeds: breeds.map((x) => x.breed).filter(Boolean).sort(sortText),
      statuses: petStatuses
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const pet = await prisma.pet.findUnique({ where: { id: req.params.id } });
    if (!pet) return res.status(404).json({ message: 'Pet not found' });
    res.json(toPetResponse(pet as PetWithJson));
  })
);

const createPetSchema = z.object({
  name: z.string().min(1).max(100),
  petType: z.enum(petTypes),
  species: z.string().min(1).max(100).optional(),
  breed: z.string().min(1).max(100),
  lifespan: z.string().min(1).max(40).optional(),
  color: z.string().min(1).max(100).optional(),
  traits: z.union([z.array(z.string().min(1).max(40)), z.string().min(1).max(300)]).optional(),
  comment: z.string().min(1).max(300).optional(),
  age: z.number().min(0).max(100),
  gender: z.string().min(1).max(30),
  state: z.string().min(1).max(100),
  city: z.string().min(1).max(100),
  status: z.enum(petStatuses).optional(),
  shelterId: z.string().optional()
});

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  petImageUpload.array('images', 6),
  asyncHandler(async (req, res) => {
    const parsed = createPetSchema.parse({
      ...req.body,
      age: Number(req.body.age)
    });
    const normalizedTraits = normalizeTraits(parsed.traits);

    const files = (req.files ?? []) as Express.Multer.File[];
    const images = files.map((f) => `/uploads/pets/${f.filename}`);

    const pet = await prisma.pet.create({
      data: {
        name: parsed.name,
        petType: parsed.petType,
        species: parsed.species ?? parsed.petType,
        breed: parsed.breed,
        lifespan: parsed.lifespan,
        color: parsed.color,
        traits: normalizedTraits ?? [],
        comment: parsed.comment,
        age: parsed.age,
        gender: parsed.gender,
        state: parsed.state,
        city: parsed.city,
        status: parsed.status ?? 'Available',
        shelterId: parsed.shelterId,
        images
      }
    });

    res.status(201).json(toPetResponse(pet as PetWithJson));
  })
);

const updatePetSchema = createPetSchema.partial();

router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  petImageUpload.array('images', 6),
  asyncHandler(async (req, res) => {
    const parsed = updatePetSchema.parse({
      ...req.body,
      ...(req.body.age !== undefined ? { age: Number(req.body.age) } : {})
    });
    const normalizedTraits = normalizeTraits(parsed.traits);

    const files = (req.files ?? []) as Express.Multer.File[];
    const newImages = files.map((f) => `/uploads/pets/${f.filename}`);

    const update: Prisma.PetUpdateInput = {};
    if (parsed.name !== undefined) update.name = parsed.name;
    if (parsed.petType !== undefined) update.petType = parsed.petType;
    if (parsed.species !== undefined) update.species = parsed.species;
    if (parsed.breed !== undefined) update.breed = parsed.breed;
    if (parsed.lifespan !== undefined) update.lifespan = parsed.lifespan;
    if (parsed.color !== undefined) update.color = parsed.color;
    if (parsed.comment !== undefined) update.comment = parsed.comment;
    if (parsed.age !== undefined) update.age = parsed.age;
    if (parsed.gender !== undefined) update.gender = parsed.gender;
    if (parsed.state !== undefined) update.state = parsed.state;
    if (parsed.city !== undefined) update.city = parsed.city;
    if (parsed.status !== undefined) update.status = parsed.status;
    if (parsed.shelterId !== undefined) update.shelterId = parsed.shelterId;
    if (parsed.traits !== undefined) update.traits = normalizedTraits ?? [];
    if (files.length > 0) update.images = newImages;

    try {
      const pet = await prisma.pet.update({ where: { id: req.params.id }, data: update });
      res.json(toPetResponse(pet as PetWithJson));
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ message: 'Pet not found' });
      }
      throw err;
    }
  })
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['staff', 'admin']),
  asyncHandler(async (req, res) => {
    try {
      await prisma.pet.delete({ where: { id: req.params.id } });
      res.json({ ok: true });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        return res.status(404).json({ message: 'Pet not found' });
      }
      throw err;
    }
  })
);

export default router;
