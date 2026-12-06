// server/src/models/Vehicle.js
import mongoose from 'mongoose';
import User from './User.js';

export const FUEL_TYPES = ['nafta', 'diesel', 'gnc', 'hibrido', 'electrico'];
export const VEHICLE_STATUS = ['activo', 'inactivo', 'mantenimiento', 'baja'];

const serializeVehicle = (_, ret) => {
  if (ret._id) {
    ret.id = ret._id.toString();
    delete ret._id;
  }
  return ret;
};

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    brand: {
      type: String,
      required: [true, 'La marca es obligatoria'],
      trim: true,
      maxlength: [50, 'La marca no puede superar los 50 caracteres'],
    },
    model: {
      type: String,
      required: [true, 'El modelo es obligatorio'],
      trim: true,
      maxlength: [80, 'El modelo no puede superar los 80 caracteres'],
    },
    year: {
      type: Number,
      required: [true, 'El año es obligatorio'],
      min: [2006, 'El año no puede ser anterior a 2006'],
      validate: {
        validator: function (v) {
          return Number.isInteger(v) && v <= new Date().getFullYear() + 1;
        },
        message: (props) =>
          `El año ${props.value} supera el máximo permitido (${new Date().getFullYear() + 1})`,
      },
    },
    plate: {
      type: String,
      required: [true, 'La patente es obligatoria'],
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
      match: [/^[A-Z0-9]{5,8}$/, 'Formato de patente inválido'],
    },
    color: {
      type: String,
      trim: true,
      maxlength: [30, 'El color no puede superar los 30 caracteres'],
      default: '',
    },
    fuelType: {
      type: String,
      enum: {
        values: FUEL_TYPES,
        message: '{VALUE} no es un tipo de combustible válido',
      },
      default: 'nafta',
    },
    status: {
      type: String,
      enum: {
        values: VEHICLE_STATUS,
        message: '{VALUE} no es un estado de vehículo válido',
      },
      default: 'activo',
      index: true,
    },
    odometer: {
      type: Number,
      min: [0, 'El odómetro no puede ser negativo'],
      validate: {
        validator: Number.isFinite,
        message: 'Odómetro inválido',
      },
      default: 0,
    },
    lastServiceDate: {
      type: Date,
      default: null,
    },
    lastServiceKm: {
      type: Number,
      min: [0, 'El kilometraje del último service no puede ser negativo'],
      validate: {
        validator: (v) => v === undefined || v === null || Number.isFinite(v),
        message: 'Kilometraje del último service inválido',
      },
      default: null,
    },
    nextServiceKm: {
      type: Number,
      min: [0, 'El kilometraje del próximo service no puede ser negativo'],
      validate: {
        validator: (v) => v === undefined || v === null || Number.isFinite(v),
        message: 'Kilometraje del próximo service inválido',
      },
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Las notas no pueden superar los 500 caracteres'],
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    toJSON: {
      virtuals: true,
      transform: serializeVehicle,
    },
    toObject: {
      virtuals: true,
      transform: serializeVehicle,
    },
  }
);

vehicleSchema.index({ owner: 1, status: 1 });

vehicleSchema.virtual('displayName').get(function () {
  return `${this.brand} ${this.model} (${this.plate})`;
});

vehicleSchema.virtual('needsService').get(function () {
  if (this.nextServiceKm == null) return false;
  return (this.odometer || 0) >= this.nextServiceKm;
});

vehicleSchema.pre('validate', function () {
  if (
    this.nextServiceKm != null &&
    this.lastServiceKm != null &&
    this.nextServiceKm < this.lastServiceKm
  ) {
    this.invalidate(
      'nextServiceKm',
      'nextServiceKm no puede ser menor que lastServiceKm'
    );
  }
});

vehicleSchema.post('save', async function (doc) {
  if (doc.status === 'activo' && doc.isActive) {
    await User.updateOne(
      { _id: doc.owner },
      {
        $set: {
          vehicleModel: `${doc.brand} ${doc.model}`.trim(),
          vehiclePlate: doc.plate,
        },
      }
    );
  }
});

const Vehicle = mongoose.model('Vehicle', vehicleSchema);
export default Vehicle;