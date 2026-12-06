// src/api/documents.js
import api from './axiosConfig';

const requireId = (id) => {
  if (!id) {
    return Promise.reject(new Error('El ID del documento es obligatorio'));
  }
  return Promise.resolve(id);
};

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
  );

export const documentsApi = {
  getTypes: () =>
    api.get('/documents/types').then((r) => r.data.types),

  list: () =>
    api.get('/documents').then((r) => r.data.documents),

  alerts: () =>
    api.get('/documents/alerts').then((r) => r.data.alerts),

  history: ({ type, vehicle } = {}) =>
    api
      .get('/documents/history', { params: cleanParams({ type, vehicle }) })
      .then((r) => r.data.history),

  create: (payload) =>
    api.post('/documents', payload).then((r) => r.data.document),

  update: async (id, payload) => {
    const validId = await requireId(id);
    const r = await api.patch(`/documents/${validId}`, payload);
    return r.data.document;
  },

  renew: async (id, payload) => {
    const validId = await requireId(id);
    const r = await api.post(`/documents/${validId}/renew`, payload);
    return r.data.document;
  },

  acknowledge: async (id) => {
    const validId = await requireId(id);
    const r = await api.post(`/documents/${validId}/acknowledge`);
    return r.data.document;
  },

  archive: async (id) => {
    const validId = await requireId(id);
    const r = await api.delete(`/documents/${validId}`);
    return r.data.document;
  },
};