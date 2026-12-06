import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = { totalIngresos: 0, totalViajes: 0, promedio: 0 };

const toSafeNumber = (val, fallback = 0) => {
  const num = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(num) ? num : fallback;
};

const normalizeStats = (raw) => {
  if (!raw || typeof raw !== 'object') return EMPTY;
  return {
    totalIngresos: toSafeNumber(raw.totalIngresos, 0),
    totalViajes: toSafeNumber(raw.totalViajes, 0),
    promedio: toSafeNumber(raw.promedio, 0),
  };
};

export function useTripStats({ periodo } = {}) {
  const effectivePeriodo = periodo || 'hoy';
  const queryParams = useMemo(() => ({ periodo: effectivePeriodo }), [effectivePeriodo]);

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