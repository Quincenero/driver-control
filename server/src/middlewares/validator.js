// utils/validators.js
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateRegister = (req, res, next) => {
  const rawName = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const rawEmail =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!rawName || !rawEmail || !password) {
    return res.status(400).json({
      success: false,
      message: 'Todos los campos son obligatorios',
    });
  }

  if (!EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Formato de email inválido',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'La contraseña debe tener al menos 6 caracteres',
    });
  }

  req.body.name = rawName;
  req.body.email = rawEmail;
  next();
};

export const validateLogin = (req, res, next) => {
  const rawEmail =
    typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!rawEmail || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email y contraseña son obligatorios',
    });
  }

  if (!EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Formato de email inválido',
    });
  }

  req.body.email = rawEmail;
  next();
};