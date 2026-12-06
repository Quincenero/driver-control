// src/hooks/useDocuments.js
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { documentsApi } from '../api/documents';
import { messageFor } from './queryHelpers';

const KEYS = {
  root: ['documents'],
  types: ['documents', 'types'],
  list: ['documents', 'list'],
  alerts: ['documents', 'alerts'],
  history: (params) => ['documents', 'history', params],
};

const invalidateAll = (qc) =>
  qc.invalidateQueries({ queryKey: KEYS.root });

// ---------- Queries ----------

export function useDocumentTypes() {
  const query = useQuery({
    queryKey: KEYS.types,
    queryFn: () => documentsApi.getTypes(),
    staleTime: 60 * 60_000,
  });

  return {
    types: Array.isArray(query.data) ? query.data : [],
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar tipos de documentos')
      : '',
  };
}

export function useDocuments() {
  const query = useQuery({
    queryKey: KEYS.list,
    queryFn: () => documentsApi.list(),
    placeholderData: keepPreviousData,
  });

  return {
    documents: Array.isArray(query.data) ? query.data : [],
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar documentos')
      : '',
    refetch: query.refetch,
  };
}

export function useDocumentAlerts() {
  const query = useQuery({
    queryKey: KEYS.alerts,
    queryFn: () => documentsApi.alerts(),
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });

  return {
    alerts: Array.isArray(query.data) ? query.data : [],
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar alertas de documentos')
      : '',
    refetch: query.refetch,
  };
}

export function useDocumentHistory({ type, vehicle } = {}) {
  const normalizedParams = {
    type: type || undefined,
    vehicle: vehicle || undefined,
  };

  const query = useQuery({
    queryKey: KEYS.history(normalizedParams),
    queryFn: () => documentsApi.history(normalizedParams),
    enabled: Boolean(normalizedParams.type),
    placeholderData: keepPreviousData,
  });

  return {
    history: Array.isArray(query.data) ? query.data : [],
    loading: query.isLoading,
    error: query.error
      ? messageFor(query.error, 'Error al cargar el historial de documentos')
      : '',
  };
}

// ---------- Mutations ----------

export function useCreateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => documentsApi.create(payload),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useUpdateDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => documentsApi.update(id, payload),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useRenewDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => documentsApi.renew(id, payload),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useAcknowledgeDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => documentsApi.acknowledge(id),
    onSuccess: () => invalidateAll(qc),
  });
}

export function useArchiveDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => documentsApi.archive(id),
    onSuccess: () => invalidateAll(qc),
  });
}