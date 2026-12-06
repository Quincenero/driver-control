// hooks/useMaintenances.js
import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];

export function useMaintenances(filtros) {
  const normalizedFiltros = useMemo(
    () => ({
      ...(filtros ?? {}),
      periodo: filtros?.periodo || 'hoy',
    }),
    [filtros]
  );

  const query = useQuery({
    queryKey: ['maintenance', normalizedFiltros],
    queryFn: async ({ signal }) => {
      const res = await api.get('/maintenance', {
        params: normalizedFiltros,
        signal,
      });
      return Array.isArray(res.data?.maintenances) ? res.data.maintenances : EMPTY;
    },
    placeholderData: keepPreviousData,
  });

  return {
    maintenances: Array.isArray(query.data) ? query.data : EMPTY,
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar mantenimientos')
      : '',
    refetch: query.refetch,
  };
}

export function useMaintenanceSummary(periodo) {
  const effectivePeriodo = periodo || 'hoy';
  const queryParams = useMemo(() => ({ periodo: effectivePeriodo }), [effectivePeriodo]);

  const query = useQuery({
    queryKey: ['maintenance-summary', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/maintenance/summary', {
        params: queryParams,
        signal,
      });
      return Array.isArray(res.data?.summary) ? res.data.summary : EMPTY;
    },
    placeholderData: keepPreviousData,
  });

  return {
    summary: Array.isArray(query.data) ? query.data : EMPTY,
    loading: query.isLoading,
    error: query.error ? messageFor(query.error, 'Error al cargar resumen') : '',
    refetch: query.refetch,
  };
}