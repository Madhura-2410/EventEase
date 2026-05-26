import { Router } from 'express';
import { getTrending, getRecommendations } from '../controllers/recommendationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/trending', getTrending);
router.get('/', protect, getRecommendations);

export default router;
