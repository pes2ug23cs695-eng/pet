import type { PaymentResult, PaymentStrategy } from './PaymentStrategy.js';

export class UpiPayment implements PaymentStrategy {
  async processPayment(amount: number, _donorName: string): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `UPI${Date.now()}${Math.floor(Math.random() * 1000)}`,
      message: `UPI payment of ₹${amount} successful`
    };
  }
}
