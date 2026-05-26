import { Router } from 'express';
import {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
  getOrganizerDashboard,
} from '../controllers/eventController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', getEvents);
router.get('/dashboard/organizer', protect, authorize('organizer', 'admin'), getOrganizerDashboard);
router.get('/:id', getEvent);
router.post('/', protect, authorize('organizer', 'admin'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

export default router;
