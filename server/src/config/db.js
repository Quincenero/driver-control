import mongoose from 'mongoose';

let listenersRegistered = false;
let inflightConnection = null;

const registerConnectionListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠️ MongoDB desconectado');
  });

  mongoose.connection.on('error', (err) => {
    console.error(`⚠️ Error en conexión de MongoDB: ${err.message}`);
  });
};

const connectDB = async () => {
  
  if (!process.env.MONGO_URI) {
    throw new Error('Falta la variable de entorno MONGO_URI');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (inflightConnection) {
    return inflightConnection;
  }

  mongoose.set('strictQuery', true);
  registerConnectionListeners();

  inflightConnection = (async () => {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000,
      });

      console.log(
        `✅ MongoDB conectado: ${conn.connection.host}/${conn.connection.name}`
      );
      return conn;
    } catch (error) {
      console.error(`❌ Error de conexión a MongoDB: ${error.message}`);
      throw error;
    } finally {
      inflightConnection = null;
    }
  })();

  return inflightConnection;
};

export default connectDB;