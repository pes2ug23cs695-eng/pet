export const petStatuses = ['Available', 'Pending', 'Adopted', 'UnderTreatment', 'Fostered'] as const;
export const petTypes = ['Dog', 'Cat', 'Small Pet', 'Bird', 'Fish', 'Reptile', 'Other'] as const;

export type PetStatus = (typeof petStatuses)[number];
export type PetType = (typeof petTypes)[number];

export type Pet = {
  _id: string;
  name: string;
  petType: PetType;
  species?: string | null;
  breed: string;
  lifespan?: string | null;
  color?: string | null;
  traits: string[];
  comment?: string | null;
  age: number;
  gender: string;
  state: string;
  city: string;
  status: PetStatus;
  images: string[];
  shelterId?: string | null;
  createdAt: Date;
  updatedAt: Date;
};
