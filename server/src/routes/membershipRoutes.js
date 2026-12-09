import { Router } from 'express';
import { getCurrentMembership, getMyMemberships } from '../controllers/membershipController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/current', getCurrentMembership);
router.get('/my', getMyMemberships);

export default router;
