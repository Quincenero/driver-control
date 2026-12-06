// pages/Maintenance/MaintenanceList.jsx
import { useState } from 'react';
import api from '../../api/axiosConfig';
import { messageFor } from '../../hooks/queryHelpers';
import styles from './MaintenanceList.module.css';

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

const dateFormatter = new Intl.DateTimeFormat('es-AR');
const numberFormatter = new Intl.NumberFormat('es-AR');

const formatCurrency = (v) => currencyFormatter.format(Number(v) || 0);

const formatDate = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '—' : dateFormatter.format(d);
};

const formatKm = (v) =>
  v != null && v !== '' && Number.isFinite(Number(v))
    ? `${numberFormatter.format(Number(v))} km`
    : '—';

export default function MaintenanceList({
  maintenances = [],
  loading,
  error,
  onEdit,
  refetch,
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const safeMaintenances = Array.isArray(maintenances) ? maintenances : [];

  const handleDelete = async (id, item) => {
    if (!id || deletingId) return;
    const label = item?.tipo || item?.descripcion || 'este registro';
    if (!window.confirm(`¿Eliminar ${label}?`)) return;

    setDeleteError('');
    setDeletingId(id);
    try {
      await api.delete(`/maintenance/${id}`);
      await refetch?.();
    } catch (err) {
      setDeleteError(messageFor(err, 'Error al eliminar el registro'));
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className={styles.state} role="status" aria-live="polite">
        <p>Cargando…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.state} role="alert" aria-live="assertive">
        <p className={styles.errorText}>{error}</p>
      </div>
    );
  }

  if (safeMaintenances.length === 0) {
    return (
      <div className={styles.state}>
        <p>No hay registros con esos filtros.</p>
      </div>
    );
  }

  return (
    <div>
      {deleteError && (
        <div className={styles.deleteAlert} role="alert" aria-live="assertive">
          {deleteError}
        </div>
      )}

      <div className={styles.tableResponsive}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Tipo</th>
              <th scope="col">Descripción</th>
              <th scope="col">Kilometraje</th>
              <th scope="col">Costo</th>
              <th scope="col">
                <span className={styles.srOnly}>Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {safeMaintenances.map((m, index) => {
              const id = m?._id || m?.id;
              const isDeleting = deletingId === id;

              return (
                <tr key={id || index}>
                  <td>{formatDate(m?.fecha)}</td>
                  <td>
                    <span className={styles.typeTag}>{m?.tipo || '—'}</span>
                  </td>
                  <td>{m?.descripcion || '—'}</td>
                  <td className={styles.km}>{formatKm(m?.kilometraje)}</td>
                  <td className={styles.amount}>{formatCurrency(m?.costo)}</td>
                  <td className={styles.actionsCell}>
                    {onEdit && (
                      <button
                        type="button"
                        className={styles.editBtn}
                        onClick={() => onEdit(m)}
                        disabled={Boolean(deletingId)}
                        aria-label={`Editar mantenimiento${
                          m?.tipo ? ` de ${m.tipo}` : ''
                        }`}
                      >
                        <span aria-hidden="true">✎</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(id, m)}
                      disabled={isDeleting || Boolean(deletingId)}
                      aria-label={`Eliminar mantenimiento${
                        m?.tipo ? ` de ${m.tipo}` : ''
                      }`}
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}