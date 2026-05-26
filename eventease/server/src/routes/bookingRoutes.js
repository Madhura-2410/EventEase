import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBooking,
  validateTicket,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/:id', protect, getBooking);
router.post('/validate', protect, authorize('organizer', 'admin'), validateTicket);

export default router;
