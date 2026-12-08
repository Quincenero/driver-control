import { useCallback, useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const EMPTY = [];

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

const normalizeDistribution = (raw) => {
  if (!Array.isArray(raw)) return EMPTY;
  return raw
    .map((item) => {
      const numericValue = Number(item?.value ?? item?.monto ?? item?.total);
      return {
        name: item?.name ?? item?.categoria ?? item?.label ?? 'Sin categoría',
        value: Number.isFinite(numericValue) ? numericValue : 0,
      };
    })
    .filter((entry) => entry.value > 0);
};

export function useExpenses(filtros) {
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

  const expensesQuery = useQuery({
    queryKey: ['expenses', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/expenses', {
        params: queryParams,
        signal,
      });
      return Array.isArray(res.data?.expenses) ? res.data.expenses : EMPTY;
    },
    placeholderData: keepPreviousData,
  });

  const summaryQuery = useQuery({
    queryKey: ['expenses-summary', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/expenses/summary', {
        params: queryParams,
        signal,
      });
      const rawSummary =
        res.data?.summary ?? res.data?.distribution ?? res.data;
      return normalizeDistribution(rawSummary);
    },
    placeholderData: keepPreviousData,
  });

  const distribution = useMemo(
    () => (Array.isArray(summaryQuery.data) ? summaryQuery.data : EMPTY),
    [summaryQuery.data]
  );

  const total = useMemo(
    () => distribution.reduce((sum, item) => sum + item.value, 0),
    [distribution]
  );

  const refetch = useCallback(
    () => Promise.all([expensesQuery.refetch(), summaryQuery.refetch()]),
    [expensesQuery, summaryQuery]
  );

  const combinedError = expensesQuery.error || summaryQuery.error;

  return {
    expenses: Array.isArray(expensesQuery.data) ? expensesQuery.data : EMPTY,
    distribution,
    total,
    loading: expensesQuery.isLoading || summaryQuery.isLoading,
    error: combinedError
      ? messageFor(combinedError, 'Error al cargar gastos')
      : '',
    refetch,
  };
}