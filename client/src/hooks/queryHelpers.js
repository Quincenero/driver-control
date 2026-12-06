export const messageFor = (err, fallback = 'Error de red') => {
  const status = err?.response?.status;
  if (status === 401) return 'Sesión expirada';

  if (err?.code === 'ECONNABORTED') {
    return 'La conexión tardó demasiado. El servidor puede estar iniciando, intentá de nuevo.';
  }

  if (err?.code === 'ERR_NETWORK') {
    return 'No se pudo conectar con el servidor. Verificá tu conexión o reintentá en unos segundos.';
  }

  return err?.response?.data?.message || err?.message || fallback;
};

export const sumValues = (arr) =>
  (Array.isArray(arr) ? arr : []).reduce((sum, item) => {
    const candidate = item?.value ?? item?.total;
    const num = typeof candidate === 'number' ? candidate : Number(candidate);
    return sum + (Number.isFinite(num) ? num : 0);
  }, 0);