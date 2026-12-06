import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];

export function useTrips(filtros) {
  const normalizedFiltros = useMemo(
    () => ({
      ...(filtros ?? {}),
      periodo: filtros?.periodo || 'hoy',
    }),
    [filtros]
  );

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
