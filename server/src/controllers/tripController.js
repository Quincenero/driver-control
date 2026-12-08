// controllers/tripController.js
import Trip from '../models/Trip.js';
import { getDateRange, PERIODOS_VALIDOS } from '../utils/dateRange.js';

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

const parseFechaHora = (fecha, hora) => {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    return new Date();
  }

  const [y, m, d] = fecha.split('-').map(Number);
  const result = new Date(y, m - 1, d, 0, 0, 0, 0);

  if (hora && /^\d{2}:\d{2}(:\d{2})?$/.test(hora)) {
    const [hh, mm, ss = 0] = hora.split(':').map(Number);
    result.setHours(hh, mm, ss, 0);
  } else {
    const now = new Date();
    result.setHours(now.getHours(), now.getMinutes(), now.getSeconds(), 0);
  }

  return result;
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

  if (anio !== null) {
    return getDateRange(periodo, new Date(), anio);
  }

  if (fecha && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const [y, m, d] = fecha.split('-').map(Number);
    const desde = new Date(y, m - 1, d, 0, 0, 0, 0);
    const hasta = new Date(y, m - 1, d, 23, 59, 59, 999);
    return { $gte: desde, $lte: hasta };
  }

  return getDateRange(periodo);
};

// GET /api/trips?periodo=hoy|semana|mes|año&mes=1&anio=2026
export const getTrips = async (req, res, next) => {
  try {
    const {
      periodo = 'hoy',
      plataforma,
      tipoPago,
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

    const filtro = {
      user: req.user._id,
      fecha: buildFechaFiltro({
        periodo,
        fecha,
        mes: mesParsed,
        anio: anioParsed,
      }),
    };

    if (plataforma) {
      filtro.plataforma = plataforma;
    }

    if (tipoPago) {
      filtro.tipoPago = tipoPago;
    }

    const trips = await Trip.find(filtro).sort({ fecha: -1 }).lean();

    res.json({ success: true, count: trips.length, trips });
  } catch (error) {
    next(error);
  }
};

// POST /api/trips
export const createTrip = async (req, res, next) => {
  try {
    const { fecha, hora, plataforma, tipoPago, monto } = req.body;

    const montoNum = Number(monto);
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Monto inválido: debe ser un número mayor a 0',
      });
    }

    const fechaHora = parseFechaHora(fecha, hora);

    const trip = await Trip.create({
      user: req.user._id,
      plataforma,
      tipoPago,
      monto: montoNum,
      fecha: fechaHora,
    });

    res.status(201).json({ success: true, trip });
  } catch (error) {
    next(error);
  }
};

// GET /api/trips/stats?periodo=hoy|semana|mes|año&mes=1&anio=2026
export const getTripStats = async (req, res, next) => {
  try {
    const {
      periodo = 'hoy',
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

    const matchQuery = {
      user: req.user._id,
      fecha: buildFechaFiltro({
        periodo,
        fecha,
        mes: mesParsed,
        anio: anioParsed,
      }),
    };

    const result = await Trip.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalIngresos: { $sum: '$monto' },
          totalViajes: { $sum: 1 },
        },
      },
    ]);

    const raw = result[0] ?? { totalIngresos: 0, totalViajes: 0 };
    const totalIngresos = raw.totalIngresos ?? 0;
    const totalViajes = raw.totalViajes ?? 0;
    const promedio = totalViajes > 0 ? totalIngresos / totalViajes : 0;

    res.json({
      success: true,
      stats: { totalIngresos, totalViajes, promedio },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Viaje no encontrado' });
    }
    res.json({ success: true, message: 'Viaje eliminado' });
  } catch (error) {
    next(error);
  }
};

// PUT /api/trips/:id
export const updateTrip = async (req, res, next) => {
  try {
    const { fecha, hora, plataforma, tipoPago, monto } = req.body;

    const montoNum = Number(monto);
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Monto inválido: debe ser un número mayor a 0',
      });
    }

    const trip = await Trip.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Viaje no encontrado',
      });
    }

    if (fecha !== undefined || hora !== undefined) {
      if (fecha) {
        trip.fecha = parseFechaHora(fecha, hora);
      } else if (hora && /^\d{2}:\d{2}(:\d{2})?$/.test(hora)) {
        const [hh, mm, ss = 0] = hora.split(':').map(Number);
        const updatedDate = new Date(trip.fecha);
        updatedDate.setHours(hh, mm, ss, 0);
        trip.fecha = updatedDate;
      }
    }

    if (plataforma !== undefined) trip.plataforma = plataforma;
    if (tipoPago !== undefined) trip.tipoPago = tipoPago;
    trip.monto = montoNum;

    await trip.save();

    res.json({ success: true, trip });
  } catch (error) {
    next(error);
  }
};