// server/src/routes/vehicles.js
import express from 'express';
import mongoose from 'mongoose';
import Vehicle from '../models/Vehicle.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const isValidObjectId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const ALLOWED_CREATE_FIELDS = [
  'brand',
  'model',
  'year',
  'plate',
  'color',
  'fuelType',
  'status',
  'odometer',
  'lastServiceDate',
  'lastServiceKm',
  'nextServiceKm',
  'notes',
];

const ALLOWED_UPDATE_FIELDS = [
  'brand',
  'model',
  'year',
  'plate',
  'color',
  'fuelType',
  'status',
  'odometer',
  'lastServiceDate',
  'lastServiceKm',
  'nextServiceKm',
  'notes',
];

const pickAllowedFields = (source = {}, allowedKeys = []) => {
  const result = {};
  for (const key of allowedKeys) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
};

const validateVehicleId = (req, res, next) => {
  if (!isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'ID de vehículo inválido',
    });
  }
  next();
};

router.get(
  '/active',
  protect,
  asyncHandler(async (req, res) => {
    const vehicle = await Vehicle.findOne({
      owner: req.user._id,
      isActive: true,
      status: 'activo',
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      vehicle: vehicle ?? null,
    });
  })
);

router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const vehicles = await Vehicle.find({
      owner: req.user._id,
      isActive: true,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: vehicles.length,
      vehicles,
    });
  })
);

router.get(
  '/:id',
  protect,
  validateVehicleId,
  asyncHandler(async (req, res) => {
    const vehicle = await Vehicle.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado',
      });
    }

    res.json({ success: true, vehicle });
  })
);

router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    try {
      const payload = pickAllowedFields(req.body, ALLOWED_CREATE_FIELDS);
      const vehicle = await Vehicle.create({
        ...payload,
        owner: req.user._id,
      });

      res.status(201).json({ success: true, vehicle });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'La patente ya está registrada',
        });
      }
      if (err?.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }
      throw err;
    }
  })
);

router.patch(
  '/:id',
  protect,
  validateVehicleId,
  asyncHandler(async (req, res) => {
    try {
      const updates = pickAllowedFields(req.body, ALLOWED_UPDATE_FIELDS);

      const vehicle = await Vehicle.findOneAndUpdate(
        { _id: req.params.id, owner: req.user._id },
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!vehicle) {
        return res.status(404).json({
          success: false,
          message: 'Vehículo no encontrado',
        });
      }

      res.json({ success: true, vehicle });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({
          success: false,
          message: 'La patente ya está registrada',
        });
      }
      if (err?.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          message: err.message,
        });
      }
      throw err;
    }
  })
);

router.delete(
  '/:id',
  protect,
  validateVehicleId,
  asyncHandler(async (req, res) => {
    const vehicle = await Vehicle.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      { $set: { isActive: false, status: 'baja' } },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: 'Vehículo no encontrado',
      });
    }

    res.json({ success: true, vehicle });
  })
);

export default router;