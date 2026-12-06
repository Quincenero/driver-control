// routes/maintenance.js
import express from 'express';
import mongoose from 'mongoose';
import {
  getMaintenances,
  createMaintenance,
  getMaintenanceSummary,
  updateMaintenance,
  deleteMaintenance,
} from '../controllers/maintenanceController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.params.id || ''))) {
    return res.status(400).json({
      success: false,
      message: 'ID de mantenimiento inválido',
    });
  }
  next();
};

// Ruta específica primero
router.get('/summary', protect, getMaintenanceSummary);

// Rutas genéricas
router
  .route('/')
  .get(protect, getMaintenances)
  .post(protect, createMaintenance);

// Rutas con :id
router
  .route('/:id')
  .all(validateObjectId)
  .put(protect, updateMaintenance)
  .delete(protect, deleteMaintenance);

export default router;