export type Meeting = {
  _id: string;
  userId: string;
  petId: string;
  proposedDate: Date;
  dateTime?: Date | null;
  status: string;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
};
