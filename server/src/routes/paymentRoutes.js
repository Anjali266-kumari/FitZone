import { Router } from 'express';
import {
  createOrder,
  verifyPayment,
  recordFailure,
  getMyPayments,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

const paymentLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many payment requests. Please wait before trying again.',
});

router.use(protect);

router.post('/create-order', paymentLimiter, createOrder);
router.post('/verify', paymentLimiter, verifyPayment);
router.post('/failure', paymentLimiter, recordFailure);
router.get('/my', getMyPayments);

export default router;
