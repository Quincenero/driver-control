import { useCallback, useMemo } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import api from '../api/axiosConfig';
import { messageFor } from './queryHelpers';

const normalizeDistribution = (raw) => {
  if (!Array.isArray(raw)) return [];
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
  const normalizedFiltros = useMemo(
    () => ({
      ...(filtros ?? {}),
      periodo: filtros?.periodo || 'hoy',
    }),
    [filtros]
  );

  const summaryParams = useMemo(
    () => ({ periodo: normalizedFiltros.periodo }),
    [normalizedFiltros.periodo]
  );

  const expensesQuery = useQuery({
    queryKey: ['expenses', normalizedFiltros],
    queryFn: async ({ signal }) => {
      const res = await api.get('/expenses', {
        params: normalizedFiltros,
        signal,
      });
      return Array.isArray(res.data?.expenses) ? res.data.expenses : [];
    },
    placeholderData: keepPreviousData,
  });

  const summaryQuery = useQuery({
    queryKey: ['expenses-summary', summaryParams],
    queryFn: async ({ signal }) => {
      const res = await api.get('/expenses/summary', {
        params: summaryParams,
        signal,
      });
      const rawSummary = res.data?.summary ?? res.data?.distribution ?? res.data;
      return normalizeDistribution(rawSummary);
    },
    placeholderData: keepPreviousData,
  });

  const distribution = useMemo(
    () => (Array.isArray(summaryQuery.data) ? summaryQuery.data : []),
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
    expenses: Array.isArray(expensesQuery.data) ? expensesQuery.data : [],
    distribution,
    total,
    loading: expensesQuery.isLoading || summaryQuery.isLoading,
    error: combinedError ? messageFor(combinedError, 'Error al cargar gastos') : '',
    refetch,
  };
}