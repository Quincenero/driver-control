import express from 'express';
import mongoose from 'mongoose';
import {
  getExpenses,
  createExpense,
  getExpenseSummary,
  updateExpense,
  deleteExpense,
} from '../controllers/expenseController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(String(req.params.id || ''))) {
    return res.status(400).json({
      success: false,
      message: 'ID de gasto inválido',
    });
  }
  next();
};

// Rutas específicas primero
router.get('/summary', protect, getExpenseSummary);

// Rutas genéricas
router
  .route('/')
  .get(protect, getExpenses)
  .post(protect, createExpense);

// Rutas con :id
router
  .route('/:id')
  .all(validateObjectId)
  .put(protect, updateExpense)
  .delete(protect, deleteExpense);

export default router;