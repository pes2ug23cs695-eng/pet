import type { PaymentResult, PaymentStrategy } from './PaymentStrategy.js';

export class PaymentContext {
  constructor(private strategy: PaymentStrategy) {}

  execute(amount: number, donorName: string): Promise<PaymentResult> {
    return this.strategy.processPayment(amount, donorName);
  }
}
