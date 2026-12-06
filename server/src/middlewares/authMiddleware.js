import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  if (!process.env.JWT_SECRET) {
    console.error('[protect] Falta la variable de entorno JWT_SECRET');
    return res.status(500).json({
      success: false,
      message: 'Error de configuración del servidor',
    });
  }

  const authorization = String(req.headers.authorization || '').trim();
  const match = /^Bearer\s+(\S+)$/i.exec(authorization);

  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'No autorizado: token no proporcionado',
    });
  }

  const token = match[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded?.id) {
      return res.status(401).json({
        success: false,
        message: 'Token inválido',
      });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado',
      });
    }

    req.user = user;
    next();
  } catch (error) {
    const msg =
      error?.name === 'TokenExpiredError'
        ? 'Token expirado'
        : 'Token inválido';
    return res.status(401).json({ success: false, message: msg });
  }
};