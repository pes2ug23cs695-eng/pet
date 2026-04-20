import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

export const prisma = new PrismaClient();

export async function connectDb() {
  // Touch env var at startup so misconfiguration fails fast.
  if (!env.DATABASE_URL) {
    throw new Error('DATABASE_URL is required');
  }
  await prisma.$connect();
}

export async function disconnectDb() {
  await prisma.$disconnect();
}
