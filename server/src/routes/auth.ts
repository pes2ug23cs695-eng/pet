import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { prisma } from '../config/db.js';
import { userRoles, type UserRole } from '../models/User.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import { notifyRoles } from '../utils/notifications.js';
import { sendEmailMock } from '../utils/mailer.js';
import { UserFactory } from '../patterns/factory/UserFactory.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(200),
  password: z.string().min(8).max(200),
  role: z.enum(userRoles).optional()
});

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const body = registerSchema.parse(req.body);
    const role = body.role ?? 'adopter';
    if (role === 'admin') {
      return res.status(400).json({ message: 'Admin registration is not allowed' });
    }

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(body.password, 12);
    const userData = UserFactory.createUserData(role, {
      name: body.name,
      email: body.email,
      passwordHash
    });

    const user = await prisma.user.create({ data: userData });
    const approved = Boolean(user.approved);

    if (!approved) {
      await notifyRoles(['admin'], `New ${role} registration pending approval: ${user.name} (${user.email})`);
      await sendEmailMock(user.email, 'Registration received', 'Your account is pending approval.');
      return res.status(201).json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role, approved: user.approved },
        message: 'Registration successful. Pending admin approval.'
      });
    }

    const accessToken = signAccessToken(user.id, user.role as UserRole);
    const refreshToken = signRefreshToken(user.id, user.role as UserRole);

    return res.status(201).json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, approved: user.approved },
      accessToken,
      refreshToken
    });
  })
);

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: body.email } });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.role !== 'adopter' && user.approved !== true) {
      return res.status(403).json({ message: 'Account pending approval' });
    }

    const accessToken = signAccessToken(user.id, user.role as UserRole);
    const refreshToken = signRefreshToken(user.id, user.role as UserRole);

    return res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, approved: user.approved },
      accessToken,
      refreshToken
    });
  })
);

router.get(
  '/me',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, approved: true }
    });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      approved: user.approved
    });
  })
);

const refreshSchema = z.object({ refreshToken: z.string().min(1) });

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    try {
      const { userId } = verifyRefreshToken(refreshToken);
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, approved: true }
      });
      if (!user) return res.status(401).json({ message: 'Invalid refresh token' });
      if (user.role !== 'adopter' && user.approved !== true) {
        return res.status(403).json({ message: 'Account pending approval' });
      }
      const accessToken = signAccessToken(userId, user.role as UserRole);
      return res.json({ accessToken });
    } catch {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
  })
);

export default router;
