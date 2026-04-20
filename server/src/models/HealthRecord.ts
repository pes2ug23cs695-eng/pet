export type HealthRecord = {
  _id: string;
  petId: string;
  vaccinations: string[];
  treatments: string[];
  lastCheckupDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};
