export type Role = 'adopter' | 'staff' | 'volunteer' | 'admin' | 'vet';

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  approved?: boolean;
};

export type PetStatus = 'Available' | 'Pending' | 'Adopted' | 'UnderTreatment' | 'Fostered';
export type PetType = 'Dog' | 'Cat' | 'Small Pet' | 'Bird' | 'Fish' | 'Reptile' | 'Other';

export type Pet = {
  _id: string;
  name: string;
  petType: PetType;
  species?: string;
  breed: string;
  lifespan?: string;
  color?: string;
  traits?: string[];
  comment?: string;
  age: number;
  gender: string;
  state: string;
  city: string;
  status: PetStatus;
  images: string[];
  shelterId?: string;
};

export type PetFiltersMeta = {
  petTypes: PetType[];
  states: string[];
  cities: string[];
  breeds: string[];
  statuses: PetStatus[];
};

export type AdoptionStatus = 'Submitted' | 'Approved' | 'Rejected' | 'Completed';

export type AdoptionRequest = {
  _id: string;
  userId: string | { _id: string; name: string; email: string };
  petId: string | Pet;
  status: AdoptionStatus;
  requestDate: string;
};

export type Notification = {
  _id: string;
  userId: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export type Donation = {
  _id: string;
  donorName?: string;
  amount: number;
  date: string;
  paymentMethod?: 'upi' | 'card' | 'netbanking';
  transactionId?: string;
  paymentStatus: string;
};

export type DashboardStats = {
  totalPets: number;
  availablePets: number;
  adoptedPets: number;
  pendingAdoptions: number;
  totalUsers: number;
  totalDonationAmount: number;
  activeShifts: number;
};

export type AdminDashboardPayload = {
  stats: DashboardStats;
  adoptionTrend: Array<{ _id: number; count: number }>;
  donationTrend: Array<{ _id: number; total: number }>;
  recentPendingAdoptions: AdoptionRequest[];
};

export type PaginatedResponse<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
