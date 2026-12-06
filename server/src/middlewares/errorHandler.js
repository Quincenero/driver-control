// middleware/errorHandler.js
export const errorHandler = (err, req, res, next) => {
  const isProd = process.env.NODE_ENV === 'production';

  let statusCode = Number(err?.statusCode) || 500;
  let message = err?.message || 'Error interno del servidor';
  let errors;

  if (err?.name === 'ValidationError') {
    statusCode = 400;
    message = 'Error de validación';
    errors = Object.values(err.errors || {}).map((e) => e.message);
  } else if (err?.code === 11000) {
    statusCode = 400;
    const field =
      Object.keys(err.keyPattern || err.keyValue || {})[0] || 'campo';
    message = `El valor para '${field}' ya está en uso`;
  } else if (err?.name === 'CastError') {
    statusCode = 400;
    message = `Formato inválido para el campo '${err.path || 'id'}'`;
  } else if (err?.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Token inválido';
  } else if (err?.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Sesión expirada';
  }

  const isOperational = statusCode < 500;

  if (!isOperational) {
    console.error('❌ Error inesperado:', err);
  } else if (!isProd) {
    console.warn('⚠️ Error controlado:', message);
  }

  const responseMessage = isOperational
    ? message
    : isProd
      ? 'Error interno del servidor'
      : message;

  const payload = {
    success: false,
    message: responseMessage,
  };

  if (errors) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
};