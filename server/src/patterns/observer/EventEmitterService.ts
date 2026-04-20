import type { AppEvent, NotificationObserver } from './NotificationObserver.js';
import { notificationService } from './NotificationService.js';

export class EventEmitterService {
  private observers = new Set<NotificationObserver>();

  constructor() {
    this.subscribe(notificationService);
  }

  subscribe(observer: NotificationObserver) {
    this.observers.add(observer);
  }

  unsubscribe(observer: NotificationObserver) {
    this.observers.delete(observer);
  }

  async emit(event: AppEvent): Promise<void> {
    await Promise.all(
      Array.from(this.observers).map(async (observer) => {
        try {
          await observer.update(event);
        } catch (err) {
          // eslint-disable-next-line no-console
          console.error('Observer update failed', err);
        }
      })
    );
  }
}

export const eventEmitter = new EventEmitterService();
