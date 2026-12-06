import mongoose from 'mongoose';

const serializeFuel = (_, ret) => {
  if (ret._id) {
    ret.id = ret._id.toString();
    delete ret._id;
  }
  return ret;
};

const fuelSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tipo: {
      type: String,
      enum: {
        values: ['GNC', 'Nafta', 'Diesel', 'Eléctrico'],
        message: '{VALUE} no es un tipo de combustible válido',
      },
      required: [true, 'El tipo de combustible es obligatorio'],
      default: 'GNC',
      trim: true,
    },
    total: {
      type: Number,
      required: [true, 'El total es obligatorio'],
      min: [0.01, 'El total debe ser mayor a 0'],
      validate: {
        validator: Number.isFinite,
        message: 'Total inválido',
      },
    },
    lugarCarga: {
      type: String,
      required: [true, 'El lugar de carga es obligatorio'],
      trim: true,
      maxlength: [150, 'El lugar de carga no puede superar los 150 caracteres'],
    },
    fecha: {
      type: Date,
      default: Date.now,
      required: true,
    },
    vehiculo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      transform: serializeFuel,
    },
    toObject: {
      transform: serializeFuel,
    },
  }
);

fuelSchema.index({ user: 1, fecha: -1 });
fuelSchema.index({ user: 1, tipo: 1, fecha: -1 });

const Fuel = mongoose.model('Fuel', fuelSchema);
export default Fuel;