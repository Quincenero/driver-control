// hooks/useFuels.js
import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];

/**
 * @param {object} [filtros]
 * @param {string} [filtros.periodo] - 'hoy' | 'semana' | 'mes' | 'año'
 * @param {string} [filtros.tipo] - 'Nafta' | 'Diesel' | 'GNC' | 'Eléctrico'
 * @param {string} [filtros.fecha] - 'YYYY-MM-DD' (reemplaza periodo)
 */
export function useFuels(filtros) {
  const normalizedFiltros = useMemo(
    () => ({
      ...(filtros ?? {}),
      periodo: filtros?.periodo || 'hoy',
    }),
    [filtros]
  );

  const query = useQuery({
    queryKey: ['fuel', normalizedFiltros],
    queryFn: async ({ signal }) => {
      const res = await api.get('/fuel', {
        params: normalizedFiltros,
        signal,
      });
      return Array.isArray(res.data?.fuels) ? res.data.fuels : EMPTY;
    },
    placeholderData: keepPreviousData,
  });

  return {
    fuels: Array.isArray(query.data) ? query.data : EMPTY,
    loading: query.isLoading,
    error: query.error ? messageFor(query.error, 'Error al cargar combustibles') : '',
    refetch: query.refetch,
  };
}

export function useFuelSummary(periodo) {
  const effectivePeriodo = periodo || 'hoy';
  const queryParams = useMemo(() => ({ periodo: effectivePeriodo }), [effectivePeriodo]);

  const query = useQuery({
    queryKey: ['fuel-summary', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/fuel/summary', {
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