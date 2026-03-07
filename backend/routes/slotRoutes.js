import express from 'express';
import {
  getSlots,
  getAvailableSlots,
  getSlot,
  createSlot,
  createBulkSlots,
  updateSlot,
  deleteSlot
} from '../controllers/slotController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getSlots)
  .post(protect, adminOnly, createSlot);

router.get('/available', getAvailableSlots);
router.post('/bulk', protect, adminOnly, createBulkSlots);

router.route('/:id')
  .get(getSlot)
  .put(protect, adminOnly, updateSlot)
  .delete(protect, adminOnly, deleteSlot);

export default router;
