import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get(
  '/me',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const unreadOnly = req.query.unreadOnly === 'true' || req.query.unreadOnly === '1';
    const limit = typeof req.query.limit === 'string' ? Number(req.query.limit) : undefined;

    const items = await prisma.notification.findMany({
      where: {
        userId: req.user!.id,
        ...(unreadOnly ? { read: false } : {})
      },
      orderBy: { createdAt: 'desc' },
      ...(Number.isFinite(limit) && (limit ?? 0) > 0 ? { take: Math.floor(limit as number) } : {})
    });

    res.json(
      items.map((item) => {
        const { id, ...rest } = item;
        return { ...rest, _id: id };
      })
    );
  })
);

router.patch(
  '/mark-all-read',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const result = await prisma.notification.updateMany({
      where: { userId: req.user!.id, read: false },
      data: { read: true }
    });
    res.json({ ok: true, modifiedCount: result.count });
  })
);

const patchSchema = z.object({ read: z.boolean() });

router.patch(
  '/:id',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { read } = patchSchema.parse(req.body);

    const result = await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.id },
      data: { read }
    });

    if (result.count === 0) return res.status(404).json({ message: 'Notification not found' });

    const item = await prisma.notification.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ message: 'Notification not found' });

    const { id, ...rest } = item;
    res.json({ ...rest, _id: id });
  })
);

export default router;
