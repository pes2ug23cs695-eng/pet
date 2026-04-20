import { prisma } from '../../config/db.js';

export type DashboardStats = {
  totalPets: number;
  availablePets: number;
  adoptedPets: number;
  pendingAdoptions: number;
  totalUsers: number;
  totalDonationAmount: number;
  activeShifts: number;
};

export class DashboardFacade {
  async getStats(): Promise<DashboardStats> {
    const [totalPets, availablePets, adoptedPets, pendingAdoptions, totalUsers, totalDonationResult, activeShifts] =
      await Promise.all([
        prisma.pet.count(),
        prisma.pet.count({ where: { status: 'Available' } }),
        prisma.pet.count({ where: { status: 'Adopted' } }),
        prisma.adoptionRequest.count({ where: { status: 'Submitted' } }),
        prisma.user.count(),
        prisma.donation.aggregate({ _sum: { amount: true } }),
        prisma.volunteerShift.count({ where: { date: { gte: new Date() } } })
      ]);

    return {
      totalPets,
      availablePets,
      adoptedPets,
      pendingAdoptions,
      totalUsers,
      totalDonationAmount: totalDonationResult._sum.amount ?? 0,
      activeShifts
    };
  }

  async getAdoptionTrend(): Promise<Array<{ _id: number; count: number }>> {
    const rows = await prisma.adoptionRequest.findMany({
      select: { requestDate: true }
    });

    const byMonth = new Map<number, number>();
    for (const row of rows) {
      const month = row.requestDate.getMonth() + 1;
      byMonth.set(month, (byMonth.get(month) ?? 0) + 1);
    }

    return Array.from(byMonth.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([month, count]) => ({ _id: month, count }));
  }

  async getDonationTrend(): Promise<Array<{ _id: number; total: number }>> {
    const rows = await prisma.donation.findMany({
      select: { date: true, amount: true }
    });

    const byMonth = new Map<number, number>();
    for (const row of rows) {
      const month = row.date.getMonth() + 1;
      byMonth.set(month, (byMonth.get(month) ?? 0) + row.amount);
    }

    return Array.from(byMonth.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([month, total]) => ({ _id: month, total }));
  }

  async getRecentPendingAdoptions(limit = 10) {
    const items = await prisma.adoptionRequest.findMany({
      where: { status: 'Submitted' },
      include: {
        pet: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, email: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return items.map((item) => {
      const { id, pet, user, ...rest } = item;
      return {
        ...rest,
        _id: id,
        petId: pet ? { _id: pet.id, name: pet.name } : item.petId,
        userId: user ? { _id: user.id, name: user.name, email: user.email } : item.userId
      };
    });
  }
}

export const dashboardFacade = new DashboardFacade();
