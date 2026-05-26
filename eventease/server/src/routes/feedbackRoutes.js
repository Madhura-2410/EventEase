import { Router } from 'express';
import { createFeedback, getEventFeedback } from '../controllers/feedbackController.js';
import { protect } from '../middleware/auth.js';
import { optionalAuth } from '../middleware/optionalAuth.js';

const router = Router();

router.post('/', optionalAuth, createFeedback);
router.get('/event/:eventId', getEventFeedback);

export default router;
