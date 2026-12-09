import { Router } from 'express';
import {
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
  getAllPlans,
  createPlan,
  updatePlan,
  togglePlanActive,
  getAllMemberships,
  getAllPayments,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.get('/plans', getAllPlans);
router.post('/plans', createPlan);
router.put('/plans/:id', updatePlan);
router.patch('/plans/:id/toggle', togglePlanActive);
router.get('/memberships', getAllMemberships);
router.get('/payments', getAllPayments);

export default router;
