import { Router } from 'express';
import { submitContact } from '../controllers/contactController.js';
import { createRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

const contactRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many contact requests. Please try again later.',
});

router.post('/', contactRateLimiter, submitContact);

export default router;
