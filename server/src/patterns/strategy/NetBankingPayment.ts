import type { PaymentResult, PaymentStrategy } from './PaymentStrategy.js';

export class NetBankingPayment implements PaymentStrategy {
  async processPayment(amount: number, _donorName: string): Promise<PaymentResult> {
    return {
      success: true,
      transactionId: `NB${Date.now()}${Math.floor(Math.random() * 1000)}`,
      message: `Net Banking payment of ₹${amount} successful`
    };
  }
}
