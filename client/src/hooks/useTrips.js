import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];

export function useTrips(filtros) {
  const periodo = filtros?.periodo;
  const mes = filtros?.mes;
  const anio = filtros?.anio;
  const year = filtros?.year;
  const plataforma = filtros?.plataforma;
  const tipoPago = filtros?.tipoPago;
  const fecha = filtros?.fecha;

  const normalizedFiltros = useMemo(() => {
    const params = {
      periodo: periodo || 'hoy',
    };

    if (plataforma) params.plataforma = plataforma;
    if (tipoPago) params.tipoPago = tipoPago;

    const mesVal = mes ?? filtros?.month;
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
  }, [periodo, mes, anio, year, plataforma, tipoPago, fecha, filtros?.month]);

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