import 'express-serve-static-core';
import type { UserRole } from '../models/User.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: {
      id: string;
      role: UserRole;
    };
  }
}
