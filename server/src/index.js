process.env.TZ = 'America/Argentina/Buenos_Aires';

import dotenv from 'dotenv';
import express from 'express';

import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import fuelRoutes from './routes/fuelRoutes.js';
import maintenanceRoutes from './routes/maintenanceRoutes.js';
import vehiclesRouter from './routes/vehicles.js';
import documentsRouter from './routes/documents.js';
import { errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

const app = express();

// Necesario en Render (detrás de un proxy inverso)
app.set('trust proxy', 1);

const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Seguridad y parseo de cuerpo
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origen no permitido por CORS'));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));

// Rate limiting para rutas sensibles de autenticación
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos, inténtalo más tarde',
  },
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);

// Rutas base
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: '🚕 DriverControl API funcionando',
  });
});

app.get('/api/health', (req, res) => {
  const state = mongoose.connection.readyState;
  const dbStatus =
    state === 1 ? 'connected' : state === 2 ? 'connecting' : 'disconnected';

  res.status(200).json({
    success: true,
    api: 'ok',
    database: dbStatus,
  });
});

// Rutas principales
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/fuel', fuelRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/vehicles', vehiclesRouter);
app.use('/api/documents', documentsRouter);

// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Ruta no encontrada',
  });
});

// Manejo global de errores
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 4000;
let server;

const startServer = async () => {
  try {
    await connectDB();
    app.locals.dbReady = true;

    server = app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
      console.log(`🌍 Entorno: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error(
      '❌ El servidor no se inició porque MongoDB no está disponible.'
    );
    console.error(error);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\n🛑 Señal ${signal} recibida. Cerrando servidor...`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error al cerrar recursos:', err);
    process.exit(1);
  }
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

startServer();