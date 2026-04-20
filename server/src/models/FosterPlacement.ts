export type FosterPlacement = {
  _id: string;
  petId: string;
  fosterParentName: string;
  fosterParentContact: string;
  startDate: Date;
  endDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};
