import express from 'express';
import {
  getVenues,
  getVenue,
  createVenue,
  updateVenue,
  deleteVenue
} from '../controllers/venueController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getVenues)
  .post(protect, adminOnly, createVenue);

router.route('/:id')
  .get(getVenue)
  .put(protect, adminOnly, updateVenue)
  .delete(protect, adminOnly, deleteVenue);

export default router;
