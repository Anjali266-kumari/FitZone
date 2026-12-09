import { Router } from 'express';
import { getActivePlans, getActivePlanById } from '../controllers/planController.js';

const router = Router();

router.get('/', getActivePlans);
router.get('/:id', getActivePlanById);

export default router;
