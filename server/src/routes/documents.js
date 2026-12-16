// server/src/routes/documents.js
import express from 'express';
import mongoose from 'mongoose';
import Document, { DOCUMENT_TYPES } from '../models/Document.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

const isValidObjectId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const ALLOWED_CREATE_FIELDS = [
  'type',
  'title',
  'number',
  'issuer',
  'issuedBy',
  'issuedAt',
  'issueDate',
  'expiresAt',
  'periodicity',
  'reminderDays',
  'renewalUrl',
  'vehicle',
  'notes',
];

const ALLOWED_UPDATE_FIELDS = [
  'type',
  'title',
  'number',
  'issuer',
  'issuedBy',
  'issuedAt',
  'issueDate',
  'expiresAt',
  'periodicity',
  'reminderDays',
  'renewalUrl',
  'vehicle',
  'notes',
];

const normalizeVehicleInput = (value) => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value === 'object') {
    const extracted = value._id ?? value.id ?? null;
    if (!extracted) return null;
    return String(extracted).trim();
  }
  const str = String(value).trim();
  return str === '' ? null : str;
};

const pickAllowedFields = (source = {}, allowedKeys = []) => {
  const result = {};
  for (const key of allowedKeys) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  if ('vehicle' in result) {
    result.vehicle = normalizeVehicleInput(result.vehicle);
  }
  return result;
};

// Público: metadata de tipos
router.get('/types', (req, res) => {
  const types = Object.entries(DOCUMENT_TYPES).map(([key, meta]) => ({
    value: key,
    ...meta,
  }));
  res.json({ success: true, types });
});

router.get(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const docs = await Document.find({ owner: req.user._id, isActive: true })
      .populate('vehicle', 'brand model plate')
      .sort({ expiresAt: 1 });
    res.json({ success: true, count: docs.length, documents: docs });
  })
);

router.get(
  '/alerts',
  protect,
  asyncHandler(async (req, res) => {
    const docs = await Document.findNeedingAttention(req.user._id);
    res.json({ success: true, count: docs.length, alerts: docs });
  })
);

router.get(
  '/history',
  protect,
  asyncHandler(async (req, res) => {
    const type = typeof req.query?.type === 'string' ? req.query.type.trim() : '';
    const vehicle =
      typeof req.query?.vehicle === 'string' && req.query.vehicle.trim()
        ? req.query.vehicle.trim()
        : null;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: 'type es requerido',
      });
    }

    if (vehicle && !isValidObjectId(vehicle)) {
      return res.status(400).json({
        success: false,
        message: 'ID de vehículo inválido',
      });
    }

    const docs = await Document.findHistory(req.user._id, type, vehicle);
    res.json({ success: true, count: docs.length, history: docs });
  })
);

router.post(
  '/',
  protect,
  asyncHandler(async (req, res) => {
    const payload = pickAllowedFields(req.body, ALLOWED_CREATE_FIELDS);

    if (payload.vehicle && !isValidObjectId(payload.vehicle)) {
      return res.status(400).json({
        success: false,
        message: 'ID de vehículo inválido',
      });
    }

    const doc = await Document.create({
      ...payload,
      owner: req.user._id,
    });
    res.status(201).json({ success: true, document: doc });
  })
);

router.patch(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de documento inválido',
      });
    }

    const updates = pickAllowedFields(req.body, ALLOWED_UPDATE_FIELDS);

    console.log('[DOCUMENTS PATCH] vehicle:', {
      bodyVehicle: req.body?.vehicle,
      normalizedVehicle: updates.vehicle,
      typeOfNormalized: typeof updates.vehicle,
      isValid: updates.vehicle ? isValidObjectId(updates.vehicle) : 'falsy',
    });


    if (updates.vehicle && !isValidObjectId(updates.vehicle)) {
      return res.status(400).json({
        success: false,
        message: 'ID de vehículo inválido',
      });
    }

    const doc = await Document.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id, isActive: true },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Documento no encontrado',
      });
    }

    res.json({ success: true, document: doc });
  })
);

router.post(
  '/:id/renew',
  protect,
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de documento inválido',
      });
    }

    const doc = await Document.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isActive: true,
    });

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Documento no encontrado',
      });
    }

    const renewPayload = pickAllowedFields(req.body || {}, ALLOWED_UPDATE_FIELDS);

    if (renewPayload.vehicle && !isValidObjectId(renewPayload.vehicle)) {
      return res.status(400).json({
        success: false,
        message: 'ID de vehículo inválido',
      });
    }

    const newDoc = await doc.renew(renewPayload);
    res.status(201).json({ success: true, document: newDoc });
  })
);

router.post(
  '/:id/acknowledge',
  protect,
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de documento inválido',
      });
    }

    const doc = await Document.findOne({
      _id: req.params.id,
      owner: req.user._id,
      isActive: true,
    });

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Documento no encontrado',
      });
    }

    await doc.acknowledge();
    res.json({ success: true, document: doc });
  })
);

router.delete(
  '/:id',
  protect,
  asyncHandler(async (req, res) => {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de documento inválido',
      });
    }

    const doc = await Document.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id, isActive: true },
      { $set: { isActive: false, archivedAt: new Date() } },
      { new: true }
    );

    if (!doc) {
      return res.status(404).json({
        success: false,
        message: 'Documento no encontrado',
      });
    }

    res.json({ success: true, document: doc });
  })
);

export default router;
