import { Router } from 'express';
import { getLeaderboardData, getMyRewards } from '../controllers/gamificationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/leaderboard', getLeaderboardData);
router.get('/me', protect, getMyRewards);

export default router;
