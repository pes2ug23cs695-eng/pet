import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { dashboardFacade } from '../patterns/facade/DashboardFacade.js';

const router = Router();

router.use(authMiddleware, roleMiddleware(['admin']));

router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const [stats, adoptionTrend, donationTrend, recentPendingAdoptions] = await Promise.all([
      dashboardFacade.getStats(),
      dashboardFacade.getAdoptionTrend(),
      dashboardFacade.getDonationTrend(),
      dashboardFacade.getRecentPendingAdoptions(12)
    ]);

    res.json({
      stats,
      adoptionTrend,
      donationTrend,
      recentPendingAdoptions
    });
  })
);

export default router;
