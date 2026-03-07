import express from 'express';
import {
  getSports,
  getSport,
  createSport,
  updateSport,
  deleteSport
} from '../controllers/sportController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getSports)
  .post(protect, adminOnly, createSport);

router.route('/:id')
  .get(getSport)
  .put(protect, adminOnly, updateSport)
  .delete(protect, adminOnly, deleteSport);

export default router;
