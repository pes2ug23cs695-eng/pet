import type { PaymentResult, PaymentStrategy } from './PaymentStrategy.js';

export class CardPayment implements PaymentStrategy {
  async processPayment(amount: number, _donorName: string): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `CARD${Date.now()}${Math.floor(Math.random() * 1000)}`,
      message: `Card payment of ₹${amount} successful`
    };
  }
}
