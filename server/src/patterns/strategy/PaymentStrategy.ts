export interface PaymentStrategy {
  processPayment(amount: number, donorName: string): Promise<PaymentResult>;
}

export interface PaymentResult {
  success: boolean;
  transactionId: string;
  message: string;
}
