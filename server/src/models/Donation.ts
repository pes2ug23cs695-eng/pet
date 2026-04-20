export type Donation = {
  _id: string;
  userId: string;
  donorName?: string | null;
  amount: number;
  paymentMethod?: string | null;
  transactionId?: string | null;
  date: Date;
  paymentStatus: string;
  createdAt: Date;
  updatedAt: Date;
};
