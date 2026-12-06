// models/Trip.js
import mongoose from 'mongoose';

const serializeTrip = (_, ret) => {
  if (ret._id) {
    ret.id = ret._id.toString();
    delete ret._id;
  }
  return ret;
};

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    plataforma: {
      type: String,
      enum: {
        values: ['Uber', 'Didi', 'Taxi', 'Cabify'],
        message: '{VALUE} no es una plataforma válida',
      },
      required: [true, 'La plataforma es obligatoria'],
      default: 'Taxi',
      trim: true,
    },
    tipoPago: {
      type: String,
      enum: {
        values: [
          'efectivo',
          'tarjeta de crédito',
          'tarjeta de débito',
          'transferencia',
          'App de pago',
        ],
        message: '{VALUE} no es un tipo de pago válido',
      },
      required: [true, 'El tipo de pago es obligatorio'],
      trim: true,
    },
    monto: {
      type: Number,
      required: [true, 'El monto es obligatorio'],
      min: [0.01, 'El monto debe ser mayor a 0'],
      validate: {
        validator: Number.isFinite,
        message: 'Monto inválido',
      },
    },
    fecha: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: serializeTrip,
    },
    toObject: {
      transform: serializeTrip,
    },
  }
);

tripSchema.index({ user: 1, fecha: -1 });
tripSchema.index({ user: 1, plataforma: 1, fecha: -1 });

const Trip = mongoose.model('Trip', tripSchema);
export default Trip;