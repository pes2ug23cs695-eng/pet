export const adoptionStatuses = ['Submitted', 'Approved', 'Rejected', 'Completed'] as const;
export type AdoptionStatus = (typeof adoptionStatuses)[number];

export type AdoptionRequest = {
  _id: string;
  userId: string;
  petId: string;
  status: AdoptionStatus;
  requestDate: Date;
  createdAt: Date;
  updatedAt: Date;
};
