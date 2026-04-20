export interface NotificationObserver {
  update(event: AppEvent): Promise<void>;
}

export interface AppEvent {
  type:
    | 'ADOPTION_SUBMITTED'
    | 'ADOPTION_APPROVED'
    | 'ADOPTION_REJECTED'
    | 'ADOPTION_FINALIZED'
    | 'DONATION_SUCCESS'
    | 'SHIFT_CONFIRMED';
  userId: string;
  message: string;
  metadata?: Record<string, any>;
}
