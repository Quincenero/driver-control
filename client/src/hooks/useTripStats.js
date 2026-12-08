import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];
const EMPTY_STATS = { totalIngresos: 0, totalViajes: 0, promedio: 0 };

const toSafeNumber = (val, fallback = 0) => {
  const num = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(num) ? num : fallback;
};

const normalizeStats = (raw) => {
  if (!raw || typeof raw !== 'object') return EMPTY_STATS;
  return {
    totalIngresos: toSafeNumber(raw.totalIngresos, 0),
    totalViajes: toSafeNumber(raw.totalViajes, 0),
    promedio: toSafeNumber(raw.promedio, 0),
  };
};

const buildDateParams = ({ periodo, mes, month, anio, year, fecha }) => {
  const params = {
    periodo: periodo || 'hoy',
  };

  const mesVal = mes ?? month;
  const anioVal = anio ?? year;

  if (mesVal !== undefined && mesVal !== null && mesVal !== '') {
    params.mes = Number(mesVal);
  }

  if (anioVal !== undefined && anioVal !== null && anioVal !== '') {
    params.anio = Number(anioVal);
  }

  if (fecha && !params.mes && !params.anio) {
    params.fecha = fecha;
  }

  return params;
};

export function useTrips(filtros) {
  const periodo = filtros?.periodo;
  const mes = filtros?.mes;
  const month = filtros?.month;
  const anio = filtros?.anio;
  const year = filtros?.year;
  const plataforma = filtros?.plataforma;
  const tipoPago = filtros?.tipoPago;
  const fecha = filtros?.fecha;

  const normalizedFiltros = useMemo(() => {
    const params = buildDateParams({ periodo, mes, month, anio, year, fecha });

    if (plataforma) params.plataforma = plataforma;
    if (tipoPago) params.tipoPago = tipoPago;

    return params;
  }, [periodo, mes, month, anio, year, plataforma, tipoPago, fecha]);

  const query = useQuery({
    queryKey: ['trips', normalizedFiltros],
    queryFn: async ({ signal }) => {
      const res = await api.get('/trips', {
        params: normalizedFiltros,
        signal,
      });
      return Array.isArray(res.data?.trips) ? res.data.trips : EMPTY;
    },
    placeholderData: keepPreviousData,
  });

  return {
    trips: Array.isArray(query.data) ? query.data : EMPTY,
    loading: query.isLoading,
    error: query.error ? messageFor(query.error, 'Error al cargar viajes') : '',
    refetch: query.refetch,
  };
}

export function useTripStats(filtros = {}) {
  const periodo = filtros?.periodo;
  const mes = filtros?.mes;
  const month = filtros?.month;
  const anio = filtros?.anio;
  const year = filtros?.year;
  const fecha = filtros?.fecha;

  const queryParams = useMemo(
    () => buildDateParams({ periodo, mes, month, anio, year, fecha }),
    [periodo, mes, month, anio, year, fecha]
  );

  const query = useQuery({
    queryKey: ['trips-stats', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/trips/stats', {
        params: queryParams,
        signal,
      });
      return normalizeStats(res.data?.stats);
    },
    placeholderData: keepPreviousData,
  });

  const stats = useMemo(() => normalizeStats(query.data), [query.data]);

  return {
    stats,
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar estadísticas')
      : '',
    refetch: query.refetch,
  };
}