import type { PaymentStrategy } from './PaymentStrategy.js';
import { UpiPayment } from './UpiPayment.js';
import { CardPayment } from './CardPayment.js';
import { NetBankingPayment } from './NetBankingPayment.js';

export function getPaymentStrategy(method: 'upi' | 'card' | 'netbanking'): PaymentStrategy {
  if (method === 'upi') return new UpiPayment();
  if (method === 'card') return new CardPayment();
  if (method === 'netbanking') return new NetBankingPayment();
  throw new Error(`Unsupported payment method: ${method}`);
}
