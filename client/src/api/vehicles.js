// src/api/vehicles.js
import api from './axiosConfig';

const requireId = (id) => {
  if (!id) {
    return Promise.reject(new Error('El ID del vehículo es obligatorio'));
  }
  return Promise.resolve(id);
};

export const vehiclesApi = {
  list: () => api.get('/vehicles').then((r) => r.data.vehicles),

  active: () => api.get('/vehicles/active').then((r) => r.data.vehicle),

  get: async (id) => {
    const validId = await requireId(id);
    const r = await api.get(`/vehicles/${validId}`);
    return r.data.vehicle;
  },

  create: (payload) =>
    api.post('/vehicles', payload).then((r) => r.data.vehicle),

  update: async (id, payload) => {
    const validId = await requireId(id);
    const r = await api.patch(`/vehicles/${validId}`, payload);
    return r.data.vehicle;
  },

  remove: async (id) => {
    const validId = await requireId(id);
    const r = await api.delete(`/vehicles/${validId}`);
    return r.data.vehicle;
  },
};