import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { notifyRoles } from '../utils/notifications.js';
import { eventEmitter } from '../patterns/observer/EventEmitterService.js';
import { asStringArray } from '../utils/json.js';

const router = Router();

router.post(
  '/register',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.role === 'admin') return res.status(400).json({ message: 'Admin cannot register as volunteer' });

    await prisma.user.update({
      where: { id: req.user!.id },
      data: { role: 'volunteer', approved: false }
    });

    await notifyRoles(['admin'], `Volunteer registration pending approval: ${user.name} (${user.email})`);

    res.json({ message: 'Volunteer registration submitted. Pending admin approval.' });
  })
);

router.get(
  '/shifts',
  authMiddleware,
  roleMiddleware(['volunteer']),
  asyncHandler(async (req, res) => {
    const shifts = await prisma.volunteerShift.findMany({
      where: { userId: req.user!.id },
      orderBy: { date: 'desc' }
    });

    res.json(
      shifts.map((shift) => {
        const { id, ...rest } = shift;
        return { ...rest, _id: id, tasks: asStringArray(shift.tasks) };
      })
    );
  })
);

const selectSchema = z.object({
  date: z.coerce.date(),
  shift: z.enum(['Morning', 'Afternoon', 'Evening']).default('Morning'),
  taskDescription: z.string().min(1).max(200).optional(),
  tasks: z.array(z.string().min(1)).default([])
});

router.post(
  '/shifts/select',
  authMiddleware,
  roleMiddleware(['volunteer']),
  asyncHandler(async (req, res) => {
    const body = selectSchema.parse(req.body);

    const tasks = body.tasks.length > 0 ? body.tasks : body.taskDescription ? [body.taskDescription] : [];

    const shift = await prisma.volunteerShift.create({
      data: {
        userId: req.user!.id,
        date: body.date,
        shift: body.shift,
        taskDescription: body.taskDescription,
        tasks,
        hours: 0
      }
    });

    await eventEmitter.emit({
      type: 'SHIFT_CONFIRMED',
      userId: req.user!.id,
      message: `Volunteer shift confirmed for ${body.shift} on ${body.date.toDateString()}.`,
      metadata: { shiftId: shift.id, shift: body.shift }
    });

    const { id, ...shiftRest } = shift;
    res.status(201).json({
      ...shiftRest,
      _id: id,
      tasks: asStringArray(shift.tasks)
    });
  })
);

router.get(
  '/tasks',
  authMiddleware,
  roleMiddleware(['volunteer']),
  asyncHandler(async (req, res) => {
    const upcoming = await prisma.volunteerShift.findMany({
      where: { userId: req.user!.id, date: { gte: new Date() } },
      orderBy: { date: 'asc' },
      take: 10
    });

    const tasks = upcoming.flatMap((s) =>
      asStringArray(s.tasks).map((t) => ({ date: s.date, task: t }))
    );
    res.json(tasks);
  })
);

const logHoursSchema = z.object({
  shiftId: z.string().min(1),
  hours: z.number().min(0).max(24)
});

router.post(
  '/log-hours',
  authMiddleware,
  roleMiddleware(['volunteer']),
  asyncHandler(async (req, res) => {
    const { shiftId, hours } = logHoursSchema.parse(req.body);

    const result = await prisma.volunteerShift.updateMany({
      where: { id: shiftId, userId: req.user!.id },
      data: { hours }
    });

    if (result.count === 0) return res.status(404).json({ message: 'Shift not found' });

    const shift = await prisma.volunteerShift.findUnique({ where: { id: shiftId } });
    if (!shift) return res.status(404).json({ message: 'Shift not found' });

    const { id, ...shiftRest } = shift;
    res.json({ ...shiftRest, _id: id, tasks: asStringArray(shift.tasks) });
  })
);

export default router;
