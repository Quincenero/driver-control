// src/hooks/useVehicles.js
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { vehiclesApi } from '../api/vehicles';
import { messageFor } from './queryHelpers';

const EMPTY = [];

const KEYS = {
  all: ['vehicles'],
  list: ['vehicles', 'list'],
  active: ['vehicles', 'active'],
  detail: (id) => ['vehicles', 'detail', id],
};

const invalidateAll = (qc) => qc.invalidateQueries({ queryKey: KEYS.all });

// ---------- Queries ----------

export function useVehicles() {
  const query = useQuery({
    queryKey: KEYS.list,
    queryFn: ({ signal }) => vehiclesApi.list({ signal }),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });

  return {
    vehicles: Array.isArray(query.data) ? query.data : EMPTY,
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar vehículos')
      : '',
    refetch: query.refetch,
  };
}

export function useActiveVehicle() {
  const query = useQuery({
    queryKey: KEYS.active,
    queryFn: ({ signal }) => vehiclesApi.active({ signal }),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });

  return {
    vehicle: query.data ?? null,
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar vehículo')
      : '',
    refetch: query.refetch,
  };
}

export function useVehicle(id) {
  const query = useQuery({
    queryKey: KEYS.detail(id),
    queryFn: ({ signal }) => vehiclesApi.get(id, { signal }),
    enabled: Boolean(id),
  });

  return {
    vehicle: query.data ?? null,
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar detalle del vehículo')
      : '',
  };
}

// ---------- Mutations ----------

export function useCreateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => vehiclesApi.create(payload),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useUpdateVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => vehiclesApi.update(id, payload),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useDeleteVehicle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => vehiclesApi.remove(id),
    onSuccess: () => invalidateAll(qc),
  });
}