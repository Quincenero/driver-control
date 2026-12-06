import express from 'express';
import mongoose from 'mongoose';
import {
  getTrips,
  createTrip,
  getTripStats,
  updateTrip,
  deleteTrip,
} from '../controllers/tripController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.params.id || ''))) {
    return res.status(400).json({
      success: false,
      message: 'ID de viaje inválido',
    });
  }
  next();
};

// Rutas específicas primero
router.get('/stats', protect, getTripStats);

// Rutas genéricas
router
  .route('/')
  .get(protect, getTrips)
  .post(protect, createTrip);

// Rutas con :id
router
  .route('/:id')
  .all(validateObjectId)
  .put(protect, updateTrip)
  .delete(protect, deleteTrip);

export default router;