import express from 'express';
import {
  getBookings,
  getMyBookings,
  getBooking,
  createBooking,
  cancelBooking,
  deleteBooking,
  getBookingStats
} from '../controllers/bookingController.js';
import { protect, adminOnly, studentOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, adminOnly, getBookings)
  .post(protect, studentOnly, createBooking);

router.get('/my-bookings', protect, getMyBookings);
router.get('/stats', protect, adminOnly, getBookingStats);

router.route('/:id')
  .get(protect, getBooking)
  .delete(protect, adminOnly, deleteBooking);

router.put('/:id/cancel', protect, cancelBooking);

export default router;
