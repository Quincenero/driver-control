import express from 'express';
import mongoose from 'mongoose';
import {
  getFuels,
  createFuel,
  getFuelSummary,
  updateFuel,
  deleteFuel,
} from '../controllers/fuelController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.params.id || ''))) {
    return res.status(400).json({
      success: false,
      message: 'ID de combustible inválido',
    });
  }
  next();
};

// Rutas específicas primero
router.get('/summary', protect, getFuelSummary);

// Rutas genéricas
router
  .route('/')
  .get(protect, getFuels)
  .post(protect, createFuel);

// Rutas con :id
router
  .route('/:id')
  .all(validateObjectId)
  .put(protect, updateFuel)
  .delete(protect, deleteFuel);

export default router;