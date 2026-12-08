// controllers/maintenanceController.js
import mongoose from 'mongoose';
import Maintenance from '../models/maintenance.js';
import Vehicle from '../models/Vehicle.js';
import { getDateRange, PERIODOS_VALIDOS } from '../utils/dateRange.js';

const isValidObjectId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const getValidMaintenanceTypes = () => {
  const enumValues = Maintenance.schema?.path('tipo')?.enumValues;
  return Array.isArray(enumValues) && enumValues.length > 0 ? enumValues : null;
};

const parseMes = (rawMes) => {
  if (rawMes === undefined || rawMes === null || rawMes === '') {
    return null;
  }
  const monthNum = Number(rawMes);
  if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
    return NaN;
  }
  return monthNum;
};

const parseAnio = (rawAnio) => {
  if (rawAnio === undefined || rawAnio === null || rawAnio === '') {
    return null;
  }
  const yearNum = Number(rawAnio);
  if (!Number.isInteger(yearNum) || yearNum < 1970 || yearNum > 2100) {
    return NaN;
  }
  return yearNum;
};

const getMonthRange = (anio, mes) => {
  const targetYear = anio ?? new Date().getFullYear();
  const desde = new Date(targetYear, mes - 1, 1, 0, 0, 0, 0);
  const hasta = new Date(targetYear, mes, 0, 23, 59, 59, 999);
  return { $gte: desde, $lte: hasta };
};

const getYearRange = (anio) => {
  const desde = new Date(anio, 0, 1, 0, 0, 0, 0);
  const hasta = new Date(anio, 11, 31, 23, 59, 59, 999);
  return { $gte: desde, $lte: hasta };
};

const buildFechaFiltro = ({ periodo, fecha, mes, anio }) => {
  if (mes !== null) {
    return getMonthRange(anio, mes);
  }

  if (anio !== null && periodo === 'año') {
    return getYearRange(anio);
  }

  if (fecha) {
    const fechaStr = String(fecha).trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) {
      return { invalid: 'Fecha inválida. Usá el formato YYYY-MM-DD' };
    }
    const [y, m, d] = fechaStr.split('-').map(Number);
    const desde = new Date(y, m - 1, d, 0, 0, 0, 0);
    const hasta = new Date(y, m - 1, d, 23, 59, 59, 999);

    if (
      Number.isNaN(desde.getTime()) ||
      desde.getFullYear() !== y ||
      desde.getMonth() !== m - 1 ||
      desde.getDate() !== d
    ) {
      return { invalid: 'Fecha calendario inválida' };
    }

    return { $gte: desde, $lte: hasta };
  }

  return getDateRange(periodo);
};

const parseFechaLocal = (fechaStr) => {
  if (!fechaStr) return new Date();
  const str = String(fechaStr).trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);

  if (!match) {
    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const result = new Date(y, m - 1, d);

  if (
    Number.isNaN(result.getTime()) ||
    result.getFullYear() !== y ||
    result.getMonth() !== m - 1 ||
    result.getDate() !== d
  ) {
    return new Date();
  }

  const now = new Date();
  result.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
  return result;
};

const isValidVehicle = async (vehiculoId, userId) => {
  if (!vehiculoId) return true;
  if (!isValidObjectId(vehiculoId)) return false;
  const exists = await Vehicle.exists({ _id: vehiculoId, owner: userId });
  return Boolean(exists);
};

// GET /api/maintenance?periodo=hoy&tipo=Aceite&fecha=2026-09-18&mes=1&anio=2026
export const getMaintenances = async (req, res, next) => {
  try {
    const {
      periodo = 'hoy',
      tipo,
      fecha,
      mes,
      month,
      anio,
      year,
    } = req.query;

    if (!PERIODOS_VALIDOS.includes(periodo)) {
      return res.status(400).json({
        success: false,
        message: `Periodo inválido. Válidos: ${PERIODOS_VALIDOS.join(', ')}`,
      });
    }

    const mesParsed = parseMes(mes ?? month);
    if (Number.isNaN(mesParsed)) {
      return res.status(400).json({
        success: false,
        message: 'Mes inválido (debe ser entre 1 y 12)',
      });
    }

    const anioParsed = parseAnio(anio ?? year);
    if (Number.isNaN(anioParsed)) {
      return res.status(400).json({
        success: false,
        message: 'Año inválido',
      });
    }

    const fechaFiltro = buildFechaFiltro({
      periodo,
      fecha,
      mes: mesParsed,
      anio: anioParsed,
    });

    if (fechaFiltro?.invalid) {
      return res.status(400).json({
        success: false,
        message: fechaFiltro.invalid,
      });
    }

    const filtro = {
      user: req.user._id,
      fecha: fechaFiltro,
    };

    if (tipo) {
      filtro.tipo = String(tipo).trim();
    }

    const maintenances = await Maintenance.find(filtro)
      .populate('vehiculo', 'brand model plate')
      .sort({ fecha: -1 })
      .limit(200)
      .lean();

    res.json({ success: true, count: maintenances.length, maintenances });
  } catch (error) {
    next(error);
  }
};

// POST /api/maintenance
export const createMaintenance = async (req, res, next) => {
  try {
    const { tipo, costo, descripcion, fecha, kilometraje, vehiculo } = req.body || {};
    const cleanTipo = typeof tipo === 'string' ? tipo.trim() : '';

    if (!cleanTipo) {
      return res.status(400).json({
        success: false,
        message: 'El tipo de mantenimiento es obligatorio',
      });
    }

    const validTypes = getValidMaintenanceTypes();
    if (validTypes && !validTypes.includes(cleanTipo)) {
      return res.status(400).json({
        success: false,
        message: `Tipo de mantenimiento inválido. Válidos: ${validTypes.join(', ')}`,
      });
    }

    const costoNum = Number(costo);
    if (!Number.isFinite(costoNum) || costoNum <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Costo inválido: debe ser un número mayor a 0',
      });
    }

    const kmNum =
      kilometraje !== undefined && kilometraje !== ''
        ? Number(kilometraje)
        : undefined;
    if (kmNum !== undefined && (!Number.isFinite(kmNum) || kmNum < 0)) {
      return res.status(400).json({
        success: false,
        message: 'Kilometraje inválido',
      });
    }

    const ok = await isValidVehicle(vehiculo, req.user._id);
    if (!ok) {
      return res.status(400).json({
        success: false,
        message: 'Vehículo inválido',
      });
    }

    const maintenance = await Maintenance.create({
      user: req.user._id,
      tipo: cleanTipo,
      costo: costoNum,
      descripcion: descripcion ? String(descripcion).trim() : '',
      fecha: parseFechaLocal(fecha),
      kilometraje: kmNum,
      vehiculo: vehiculo || null,
    });

    res.status(201).json({ success: true, maintenance });
  } catch (error) {
    next(error);
  }
};

// GET /api/maintenance/summary?periodo=hoy&mes=1&anio=2026
export const getMaintenanceSummary = async (req, res, next) => {
  try {
    const { periodo = 'hoy', fecha, mes, month, anio, year } = req.query;

    if (!PERIODOS_VALIDOS.includes(periodo)) {
      return res.status(400).json({
        success: false,
        message: `Periodo inválido. Válidos: ${PERIODOS_VALIDOS.join(', ')}`,
      });
    }

    const mesParsed = parseMes(mes ?? month);
    if (Number.isNaN(mesParsed)) {
      return res.status(400).json({
        success: false,
        message: 'Mes inválido (debe ser entre 1 y 12)',
      });
    }

    const anioParsed = parseAnio(anio ?? year);
    if (Number.isNaN(anioParsed)) {
      return res.status(400).json({
        success: false,
        message: 'Año inválido',
      });
    }

    const fechaFiltro = buildFechaFiltro({
      periodo,
      fecha,
      mes: mesParsed,
      anio: anioParsed,
    });

    if (fechaFiltro?.invalid) {
      return res.status(400).json({
        success: false,
        message: fechaFiltro.invalid,
      });
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);

    const summary = await Maintenance.aggregate([
      {
        $match: {
          user: userId,
          fecha: fechaFiltro,
        },
      },
      {
        $group: {
          _id: '$tipo',
          value: { $sum: '$costo' },
        },
      },
      { $project: { _id: 0, name: '$_id', value: 1 } },
      { $sort: { value: -1 } },
    ]);

    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
};

// PUT /api/maintenance/:id
export const updateMaintenance = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de registro inválido',
      });
    }

    const maintenance = await Maintenance.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Registro no encontrado',
      });
    }

    const { tipo, costo, descripcion, fecha, kilometraje, vehiculo } = req.body || {};

    if (tipo !== undefined) {
      const cleanTipo = String(tipo).trim();
      const validTypes = getValidMaintenanceTypes();
      if (!cleanTipo || (validTypes && !validTypes.includes(cleanTipo))) {
        return res.status(400).json({
          success: false,
          message: 'Tipo de mantenimiento inválido',
        });
      }
      maintenance.tipo = cleanTipo;
    }

    if (descripcion !== undefined) {
      maintenance.descripcion = String(descripcion).trim();
    }

    if (fecha !== undefined) {
      maintenance.fecha = parseFechaLocal(fecha);
    }

    if (kilometraje !== undefined) {
      const kmNum = kilometraje === '' ? undefined : Number(kilometraje);
      if (kmNum !== undefined && (!Number.isFinite(kmNum) || kmNum < 0)) {
        return res.status(400).json({
          success: false,
          message: 'Kilometraje inválido',
        });
      }
      maintenance.kilometraje = kmNum;
    }

    if (vehiculo !== undefined) {
      const ok = await isValidVehicle(vehiculo, req.user._id);
      if (!ok) {
        return res.status(400).json({
          success: false,
          message: 'Vehículo inválido',
        });
      }
      maintenance.vehiculo = vehiculo || null;
    }

    if (costo !== undefined) {
      const costoNum = Number(costo);
      if (!Number.isFinite(costoNum) || costoNum <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Costo inválido',
        });
      }
      maintenance.costo = costoNum;
    }

    await maintenance.save();

    res.json({ success: true, maintenance });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/maintenance/:id
export const deleteMaintenance = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de registro inválido',
      });
    }

    const maintenance = await Maintenance.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!maintenance) {
      return res.status(404).json({
        success: false,
        message: 'Registro no encontrado',
      });
    }

    res.json({ success: true, message: 'Registro eliminado' });
  } catch (error) {
    next(error);
  }
};