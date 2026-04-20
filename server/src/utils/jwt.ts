import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { UserRole } from '../models/User.js';

export function signAccessToken(userId: string, role: UserRole) {
  return jwt.sign({ sub: userId, role, typ: 'access' }, env.JWT_SECRET, { expiresIn: '15m' });
}

export function signRefreshToken(userId: string, role: UserRole) {
  return jwt.sign({ sub: userId, role, typ: 'refresh' }, env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyRefreshToken(token: string) {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as { sub: string; role: UserRole; typ: string };
  if (decoded.typ !== 'refresh') {
    throw new Error('Invalid token type');
  }
  return { userId: decoded.sub, role: decoded.role };
}
