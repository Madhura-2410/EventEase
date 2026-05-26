import { Router } from 'express';
import { getFraudAlerts, resolveAlert } from '../controllers/fraudController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, authorize('admin'), getFraudAlerts);
router.patch('/:id/resolve', protect, authorize('admin'), resolveAlert);

export default router;
