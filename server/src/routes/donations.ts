import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { roleMiddleware } from '../middleware/roleMiddleware.js';
import { sendEmailMock } from '../utils/mailer.js';
import { PaymentContext } from '../patterns/strategy/PaymentContext.js';
import { getPaymentStrategy } from '../patterns/strategy/PaymentFactory.js';
import { eventEmitter } from '../patterns/observer/EventEmitterService.js';

const router = Router();

const schema = z.object({
  amount: z.number().int().min(1).max(100000),
  paymentMethod: z.enum(['upi', 'card', 'netbanking']),
  donorName: z.string().min(1).max(120).optional()
});

router.post(
  '/',
  authMiddleware,
  roleMiddleware(['adopter']),
  asyncHandler(async (req, res) => {
    const { amount, paymentMethod, donorName } = schema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { email: true, name: true }
    });
    const finalDonorName = donorName ?? user?.name ?? 'Anonymous Donor';

    const strategy = getPaymentStrategy(paymentMethod);
    const context = new PaymentContext(strategy);
    const result = await context.execute(amount, finalDonorName);

    const donation = await prisma.donation.create({
      data: {
        userId: req.user!.id,
        donorName: finalDonorName,
        amount,
        paymentMethod,
        transactionId: result.transactionId,
        date: new Date(),
        paymentStatus: result.success ? 'Success' : 'Failed'
      }
    });

    if (result.success) {
      await eventEmitter.emit({
        type: 'DONATION_SUCCESS',
        userId: req.user!.id,
        message: `Donation successful: INR ${amount}. Thank you!`,
        metadata: {
          donationId: String(donation.id),
          transactionId: result.transactionId,
          amount,
          paymentMethod
        }
      });

      if (user?.email) {
        await sendEmailMock(
          user.email,
          'Donation received',
          `Thank you for donating INR ${amount}. Transaction ID: ${result.transactionId}.`
        );
      }
    }

    const { id, ...donationRest } = donation;
    res.status(201).json({ donation: { ...donationRest, _id: id }, payment: result });
  })
);

export default router;
