import { prisma } from '../config/db.js';
import type { UserRole } from '../models/User.js';

export async function createNotification(userId: string, message: string) {
  await prisma.notification.create({
    data: { userId, message, read: false, createdAt: new Date() }
  });
}

export async function notifyRoles(roles: UserRole[], message: string) {
  const users = await prisma.user.findMany({
    where: { role: { in: roles } },
    select: { id: true }
  });
  if (users.length === 0) return;

  await prisma.notification.createMany({
    data: users.map((u) => ({ userId: u.id, message, read: false, createdAt: new Date() }))
  });
}
