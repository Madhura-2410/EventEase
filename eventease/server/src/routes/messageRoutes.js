import { Router } from 'express';
import { getRoomMessages } from '../controllers/messageController.js';
const router = Router();

router.get('/:room', getRoomMessages);

export default router;
