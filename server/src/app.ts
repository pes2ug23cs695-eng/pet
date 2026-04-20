import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';

import authRoutes from './routes/auth.js';
import petsRoutes from './routes/pets.js';
import adoptionsRoutes from './routes/adoptions.js';
import healthRoutes from './routes/health.js';
import treatmentsRoutes from './routes/treatments.js';
import vaccinationsRoutes from './routes/vaccinations.js';
import volunteerRoutes from './routes/volunteer.js';
import adminRoutes from './routes/admin.js';
import adminManagementRoutes from './routes/adminManagement.js';
import notificationsRoutes from './routes/notifications.js';
import paymentsRoutes from './routes/payments.js';
import donationsRoutes from './routes/donations.js';
import meetingsRoutes from './routes/meetings.js';
import bookingsRoutes from './routes/bookings.js';
import kennelsRoutes from './routes/kennels.js';
import fosterRoutes from './routes/foster.js';

import { errorHandler } from './middleware/errorHandler.js';
import { env } from './config/env.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: [env.CLIENT_URL],
      credentials: false
    })
  );

  app.use(express.json({ limit: '1mb' }));

  // Static uploads
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      message: 'Pet Adoption API is running',
      frontend: env.CLIENT_URL,
      health: '/healthz'
    });
  });

  app.get('/healthz', (_req, res) => res.json({ ok: true }));

  app.use('/auth', authRoutes);
  app.use('/pets', petsRoutes);
  app.use('/adoptions', adoptionsRoutes);
  app.use('/health', healthRoutes);
  app.use('/treatments', treatmentsRoutes);
  app.use('/vaccinations', vaccinationsRoutes);
  app.use('/volunteer', volunteerRoutes);
  app.use('/admin', adminRoutes);
  app.use('/admin', adminManagementRoutes);
  app.use('/notifications', notificationsRoutes);
  app.use('/payments', paymentsRoutes);
  app.use('/donations', donationsRoutes);
  app.use('/meetings', meetingsRoutes);
  app.use('/bookings', bookingsRoutes);
  app.use('/kennels', kennelsRoutes);
  app.use('/foster', fosterRoutes);

  app.use((_req, res) => res.status(404).json({ message: 'Not found' }));
  app.use(errorHandler);

  return app;
}
