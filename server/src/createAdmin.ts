import bcrypt from 'bcryptjs';
import { prisma } from './config/db.js';

function printUsage() {
  // eslint-disable-next-line no-console
  console.log('Usage: npm run admin:create -- <email> [name] [password]');
  // eslint-disable-next-line no-console
  console.log('Example: npm run admin:create -- admin2@shelter.com "Project Admin" Test@1234');
}

async function main() {
  const email = process.argv[2];
  const name = process.argv[3] ?? 'Project Admin';
  const password = process.argv[4];

  if (!email) {
    printUsage();
    process.exit(1);
  }

  await prisma.$connect();

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    const updateData: {
      role: string;
      approved: boolean;
      name?: string;
      passwordHash?: string;
    } = {
      role: 'admin',
      approved: true,
      name
    };

    if (password) {
      updateData.passwordHash = await bcrypt.hash(password, 12);
    }

    const updated = await prisma.user.update({
      where: { email },
      data: updateData,
      select: { id: true, name: true, email: true, role: true, approved: true }
    });

    // eslint-disable-next-line no-console
    console.log('Admin ensured:', updated);
    // eslint-disable-next-line no-console
    console.log(password ? 'Password updated for this admin account.' : 'Password left unchanged.');
  } else {
    const passwordToUse = password ?? 'Test@1234';
    const passwordHash = await bcrypt.hash(passwordToUse, 12);

    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'admin',
        approved: true
      },
      select: { id: true, name: true, email: true, role: true, approved: true }
    });

    // eslint-disable-next-line no-console
    console.log('Admin created:', created);
    // eslint-disable-next-line no-console
    console.log(`Password: ${passwordToUse}`);
  }

  await prisma.$disconnect();
}

main().catch(async (err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
