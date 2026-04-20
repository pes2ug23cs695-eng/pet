import { prisma } from '../../config/db.js';
import type { AppEvent, NotificationObserver } from './NotificationObserver.js';

export class NotificationService implements NotificationObserver {
  async update(event: AppEvent): Promise<void> {
    await prisma.notification.create({
      data: {
        userId: event.userId,
        message: event.message,
        read: false,
        createdAt: new Date()
      }
    });

    // eslint-disable-next-line no-console
    console.log(`[Observer] ${event.type} -> ${event.userId}: ${event.message}`);
  }
}

export const notificationService = new NotificationService();
