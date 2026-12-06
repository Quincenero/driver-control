// pages/Fuel/FuelList.jsx
import { useState } from 'react';
import api from '../../api/axiosConfig';
import { messageFor } from '../../hooks/queryHelpers';
import styles from './FuelList.module.css';

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

const dateFormatter = new Intl.DateTimeFormat('es-AR');

const formatCurrency = (v) => currencyFormatter.format(Number(v) || 0);

const formatDate = (v) => {
  if (!v) return '—';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '—' : dateFormatter.format(d);
};

export default function FuelList({
  fuels = [],
  loading,
  error,
  onEdit,
  refetch,
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const safeFuels = Array.isArray(fuels) ? fuels : [];

  const handleDelete = async (id, fuel) => {
    if (!id || deletingId) return;
    const label = fuel?.lugarCarga || fuel?.tipo || 'este registro';
    if (!window.confirm(`¿Eliminar ${label}?`)) return;

    setDeleteError('');
    setDeletingId(id);
    try {
      await api.delete(`/fuel/${id}`);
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

  if (safeFuels.length === 0) {
    return (
      <div className={styles.state}>
        <p>No hay cargas con esos filtros.</p>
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
              <th scope="col">Lugar</th>
              <th scope="col">Total</th>
              <th scope="col">
                <span className={styles.srOnly}>Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {safeFuels.map((fuel, index) => {
              const id = fuel?._id || fuel?.id;
              const isDeleting = deletingId === id;

              return (
                <tr key={id || index}>
                  <td>{formatDate(fuel?.fecha)}</td>
                  <td>
                    <span className={styles.typeTag}>{fuel?.tipo || '—'}</span>
                  </td>
                  <td>{fuel?.lugarCarga || '—'}</td>
                  <td className={styles.amount}>{formatCurrency(fuel?.total)}</td>
                  <td className={styles.actionsCell}>
                    {onEdit && (
                      <button
                        type="button"
                        className={styles.editBtn}
                        onClick={() => onEdit(fuel)}
                        disabled={Boolean(deletingId)}
                        aria-label={`Editar carga${
                          fuel?.lugarCarga ? ` en ${fuel.lugarCarga}` : ''
                        }`}
                      >
                        <span aria-hidden="true">✎</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(id, fuel)}
                      disabled={isDeleting || Boolean(deletingId)}
                      aria-label={`Eliminar carga${
                        fuel?.lugarCarga ? ` en ${fuel.lugarCarga}` : ''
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