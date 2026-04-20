export const userRoles = ['adopter', 'staff', 'volunteer', 'admin', 'vet'] as const;
export type UserRole = (typeof userRoles)[number];

export type User = {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  approved?: boolean | null;
  phone?: string | null;
  adoptionHistory?: string[];
  preferences?: Record<string, unknown>;
  employeeId?: string | null;
  designation?: string | null;
  skills?: string[];
  availability?: string | null;
  specialization?: string | null;
  createdAt: Date;
  updatedAt: Date;
};
