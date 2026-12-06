import { useCallback, useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor, sumValues } from './queryHelpers';

const extractSummary = (data) => {
  if (!data || typeof data !== 'object') return [];
  return Array.isArray(data.summary)
    ? data.summary
    : Array.isArray(data.distribution)
    ? data.distribution
    : [];
};

export function useExpensesTotal({ periodo } = {}) {
  const effectivePeriodo = periodo || 'hoy';
  const queryParams = useMemo(() => ({ periodo: effectivePeriodo }), [effectivePeriodo]);

  const expensesQuery = useQuery({
    queryKey: ['expenses-summary', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/expenses/summary', {
        params: queryParams,
        signal,
      });
      return extractSummary(res.data);
    },
    placeholderData: keepPreviousData,
  });

  const fuelQuery = useQuery({
    queryKey: ['fuel-summary', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/fuel/summary', {
        params: queryParams,
        signal,
      });
      return extractSummary(res.data);
    },
    placeholderData: keepPreviousData,
  });

  const maintQuery = useQuery({
    queryKey: ['maintenance-summary', queryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/maintenance/summary', {
        params: queryParams,
        signal,
      });
      return extractSummary(res.data);
    },
    placeholderData: keepPreviousData,
  });

  const expenses = sumValues(expensesQuery.data);
  const fuel = sumValues(fuelQuery.data);
  const maintenance = sumValues(maintQuery.data);
  const total = expenses + fuel + maintenance;

  const firstError =
    expensesQuery.error || fuelQuery.error || maintQuery.error;

  const refetch = useCallback(
    () =>
      Promise.all([
        expensesQuery.refetch(),
        fuelQuery.refetch(),
        maintQuery.refetch(),
      ]),
    [expensesQuery, fuelQuery, maintQuery]
  );

  return {
    expenses,
    fuel,
    maintenance,
    total,
    loading:
      expensesQuery.isLoading || fuelQuery.isLoading || maintQuery.isLoading,
    error: firstError
      ? messageFor(firstError, 'Error al cargar gastos')
      : '',
    refetch,
  };
}