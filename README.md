# Pet Adoption & Shelter Management System

## Team 5
| Name | SRN | Module |
|------|-----|--------|
| Vinith K V | PES2UG23CS695 | Adoption Module |
| Vidit Lunkar | PES2UG23CS686 | Pet & Health Records |
| Vishnu Prasad | PES2UG23CS702 | Admin + Volunteer + Donations |

## Tech Stack
- Frontend: React (Vite), TypeScript, Tailwind CSS, React Router, React Query, React Hook Form, Zod, Recharts
- Backend: Node.js, Express, TypeScript, java springboot
- Database: MySQL with Prisma ORM
- Auth: JWT access + refresh tokens, bcrypt password hashing
- Uploads: Multer
- Notifications: DB-backed notifications with polling UI
- Email: Nodemailer mock transport

## Design Patterns Implemented
1. Observer Pattern — NotificationService subscribes to EventEmitterService and records app events.
2. Strategy Pattern — UpiPayment, CardPayment, NetBankingPayment selected via PaymentFactory.
3. Factory Pattern — UserFactory.createUserData(role, ...) used in registration.
4. Facade Pattern — DashboardFacade aggregates admin dashboard metrics and trends.

## Setup
```bash
git clone <repo>
cd pet-adoption-shelter-management
npm run install:all
cp .env.example .env
# create server/.env from .env.example values
cd server && npm run seed
cd .. && npm run dev
```

## Environment Variables
Use values from .env.example in server/.env and client/.env.

Required keys:
- DATABASE_URL=mysql://root:your_mysql_password@localhost:3306/pet_adoption_db
- JWT_SECRET=your_jwt_secret_key_here
- JWT_REFRESH_SECRET=your_refresh_secret_here
- PORT=5003
- CLIENT_URL=http://localhost:5002
- VITE_API_URL=http://127.0.0.1:5003

## Sample Logins (after seeding)
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shelter.com | Test@1234 |
| Staff | staff@shelter.com | Test@1234 |
| Adopter | adopter@test.com | Test@1234 |
| Volunteer | volunteer@test.com | Test@1234 |
| Vet | vet@shelter.com | Test@1234 |

## Running
```bash
npm run dev
```

Single-file startup (install + MySQL check + schema push + seed + run frontend/backend):
```bash
bash ./run_project.sh
```

Or via npm script:
```bash
npm run run:project
```

- Client: http://localhost:5002
- Server: http://localhost:5003

## Useful Scripts
```bash
npm run dev           # run client + server
npm run build         # build both apps
npm run seed          # seed database from server/src/seed.ts
npm run test:integration
npm --prefix server run admin:create -- <email> [name] [password]
```

## Key Routes
- Auth: /auth/register, /auth/login, /auth/refresh, /auth/me
- Pets: /pets, /pets/filters, /pets/:id
- Adoptions: /adoptions, /adoptions/me
- Donations: /donations
- Volunteer: /volunteer/shifts, /volunteer/shifts/select, /volunteer/log-hours
- Meetings: /meetings, /meetings/me
- Foster: /foster, /foster/:id/end
- Notifications: /notifications/me, /notifications/mark-all-read
- Admin Dashboard (Facade): /admin/dashboard
