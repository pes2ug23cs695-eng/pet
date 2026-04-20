import type { UserRole } from '../../models/User.js';

type BaseData = {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
};

export class UserFactory {
  static createUserData(role: UserRole, baseData: BaseData) {
    const base = { ...baseData, role, approved: role === 'adopter' ? true : false };

    switch (role) {
      case 'adopter':
        return { ...base, adoptionHistory: [], preferences: {} };
      case 'staff':
        return { ...base, employeeId: `EMP${Date.now()}`, designation: 'Shelter Staff' };
      case 'volunteer':
        return { ...base, skills: [], availability: 'weekends' };
      case 'admin':
        return { ...base, approved: true };
      case 'vet':
        return { ...base, approved: false, specialization: 'General' };
      default:
        throw new Error(`Unknown role: ${role}`);
    }
  }
}
