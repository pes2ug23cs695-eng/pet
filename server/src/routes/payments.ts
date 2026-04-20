import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { mockCheckout } from '../utils/paymentGateway.js';

const router = Router();

const schema = z.object({
  amount: z.number().int().min(1).max(100000)
});

router.post(
  '/checkout',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const { amount } = schema.parse(req.body);
    const result = await mockCheckout(amount);
    res.json({ status: 'success', ...result });
  })
);

export default router;
