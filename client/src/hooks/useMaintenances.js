// hooks/useMaintenances.js
import { useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];

const buildDateParams = (input) => {
  const filtros = typeof input === 'string' ? { periodo: input } : input ?? {};
  const params = {
    periodo: filtros?.periodo || 'hoy',
  };

  const mesVal = filtros?.mes ?? filtros?.month;
  const anioVal = filtros?.anio ?? filtros?.year;

  if (mesVal !== undefined && mesVal !== null && mesVal !== '') {
    params.mes = Number(mesVal);
  }

  if (anioVal !== undefined && anioVal !== null && anioVal !== '') {
    params.anio = Number(anioVal);
  }

  if (filtros?.fecha && !params.mes && !params.anio) {
    params.fecha = filtros.fecha;
  }

  return params;
};

export function useMaintenances(filtros) {
  const periodo = filtros?.periodo;
  const mes = filtros?.mes;
  const month = filtros?.month;
  const anio = filtros?.anio;
  const year = filtros?.year;
  const tipo = filtros?.tipo;
  const fecha = filtros?.fecha;

  const queryParams = useMemo(() => {
    const params = buildDateParams({ periodo, mes, month, anio, year, fecha });
    if (tipo) params.tipo = tipo;
    return params;
  }, [periodo, mes, month, anio, year, tipo, fecha]);

  const query = useQuery({
    queryKey: ['maintenance', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/maintenance', {
        params: queryParams,
        signal,
      });
      return Array.isArray(res.data?.maintenances)
        ? res.data.maintenances
        : EMPTY;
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

export function useMaintenanceSummary(filtrosOrPeriodo) {
  const periodo =
    typeof filtrosOrPeriodo === 'string'
      ? filtrosOrPeriodo
      : filtrosOrPeriodo?.periodo;
  const mes =
    typeof filtrosOrPeriodo === 'object' ? filtrosOrPeriodo?.mes : undefined;
  const month =
    typeof filtrosOrPeriodo === 'object' ? filtrosOrPeriodo?.month : undefined;
  const anio =
    typeof filtrosOrPeriodo === 'object' ? filtrosOrPeriodo?.anio : undefined;
  const year =
    typeof filtrosOrPeriodo === 'object' ? filtrosOrPeriodo?.year : undefined;
  const fecha =
    typeof filtrosOrPeriodo === 'object' ? filtrosOrPeriodo?.fecha : undefined;

  const queryParams = useMemo(
    () => buildDateParams({ periodo, mes, month, anio, year, fecha }),
    [periodo, mes, month, anio, year, fecha]
  );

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
    error: query.error
      ? messageFor(query.error, 'Error al cargar resumen')
      : '',
    refetch: query.refetch,
  };
}