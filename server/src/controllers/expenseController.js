// controllers/expenseController.js
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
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

const buildDateFiltro = ({ periodo, fecha, mes, anio }) => {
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

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getValidCategories = () => {
  const enumValues = Expense.schema?.path('category')?.enumValues;
  return Array.isArray(enumValues) && enumValues.length > 0 ? enumValues : null;
};

// GET /api/expenses?periodo=hoy&category=Peaje&fecha=2026-09-18&mes=1&anio=2026
export const getExpenses = async (req, res, next) => {
  try {
    const {
      periodo = 'hoy',
      category,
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

    const dateFiltro = buildDateFiltro({
      periodo,
      fecha,
      mes: mesParsed,
      anio: anioParsed,
    });

    if (dateFiltro?.invalid) {
      return res.status(400).json({
        success: false,
        message: dateFiltro.invalid,
      });
    }

    const filtro = {
      user: req.user._id,
      date: dateFiltro,
    };

    if (category) {
      filtro.category = String(category).trim();
    }

    const expenses = await Expense.find(filtro)
      .sort({ date: -1 })
      .limit(200)
      .lean();

    res.json({ success: true, count: expenses.length, expenses });
  } catch (error) {
    next(error);
  }
};

// POST /api/expenses
export const createExpense = async (req, res, next) => {
  try {
    const { category, amount, description, date } = req.body || {};
    const cleanCategory = typeof category === 'string' ? category.trim() : '';

    if (!cleanCategory) {
      return res.status(400).json({
        success: false,
        message: 'La categoría es obligatoria',
      });
    }

    const validCategories = getValidCategories();
    if (validCategories && !validCategories.includes(cleanCategory)) {
      return res.status(400).json({
        success: false,
        message: `Categoría inválida. Válidas: ${validCategories.join(', ')}`,
      });
    }

    const amountNum = Number(amount);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Monto inválido: debe ser un número mayor a 0',
      });
    }

    const expense = await Expense.create({
      user: req.user._id,
      category: cleanCategory,
      amount: amountNum,
      description: description ? String(description).trim() : '',
      date: parseFechaLocal(date),
    });

    res.status(201).json({ success: true, expense });
  } catch (error) {
    next(error);
  }
};

// GET /api/expenses/summary?periodo=hoy&mes=1&anio=2026
export const getExpenseSummary = async (req, res, next) => {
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

    const dateFiltro = buildDateFiltro({
      periodo,
      fecha,
      mes: mesParsed,
      anio: anioParsed,
    });

    if (dateFiltro?.invalid) {
      return res.status(400).json({
        success: false,
        message: dateFiltro.invalid,
      });
    }

    const userId = new mongoose.Types.ObjectId(req.user._id);

    const summary = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: dateFiltro,
        },
      },
      { $group: { _id: '$category', value: { $sum: '$amount' } } },
      { $project: { _id: 0, name: '$_id', value: 1 } },
      { $sort: { value: -1 } },
    ]);

    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
};

// PUT /api/expenses/:id
export const updateExpense = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de gasto inválido',
      });
    }

    const expense = await Expense.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto no encontrado',
      });
    }

    const { category, amount, description, date } = req.body || {};

    if (category !== undefined) {
      const cleanCategory = String(category).trim();
      const validCategories = getValidCategories();
      if (!cleanCategory || (validCategories && !validCategories.includes(cleanCategory))) {
        return res.status(400).json({
          success: false,
          message: 'Categoría inválida',
        });
      }
      expense.category = cleanCategory;
    }

    if (description !== undefined) {
      expense.description = String(description).trim();
    }

    if (date !== undefined) {
      expense.date = parseFechaLocal(date);
    }

    if (amount !== undefined) {
      const amountNum = Number(amount);
      if (!Number.isFinite(amountNum) || amountNum <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Monto inválido',
        });
      }
      expense.amount = amountNum;
    }

    await expense.save();
    res.json({ success: true, expense });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/expenses/:id
export const deleteExpense = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'ID de gasto inválido',
      });
    }

    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Gasto no encontrado',
      });
    }

    res.json({ success: true, message: 'Gasto eliminado' });
  } catch (error) {
    next(error);
  }
};