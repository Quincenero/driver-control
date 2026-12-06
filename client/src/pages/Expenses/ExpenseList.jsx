// pages/Expenses/ExpenseList.jsx
import { useState } from 'react';
import api from '../../api/axiosConfig';
import { messageFor } from '../../hooks/queryHelpers';
import styles from './ExpenseList.module.css';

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

export default function ExpenseList({
  expenses = [],
  loading,
  error,
  onEdit,
  refetch,
}) {
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const safeExpenses = Array.isArray(expenses) ? expenses : [];

  const handleDelete = async (id, exp) => {
    if (!id || deletingId) return;
    const label = exp?.category || 'este gasto';
    if (!window.confirm(`¿Eliminar ${label}?`)) return;

    setDeleteError('');
    setDeletingId(id);
    try {
      await api.delete(`/expenses/${id}`);
      await refetch?.();
    } catch (err) {
      setDeleteError(messageFor(err, 'Error al eliminar el gasto'));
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

  if (safeExpenses.length === 0) {
    return (
      <div className={styles.state}>
        <p>No hay gastos con esos filtros.</p>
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
              <th scope="col">Categoría</th>
              <th scope="col">Descripción</th>
              <th scope="col">Monto</th>
              <th scope="col">
                <span className={styles.srOnly}>Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {safeExpenses.map((exp, index) => {
              const id = exp?._id || exp?.id;
              const isDeleting = deletingId === id;

              return (
                <tr key={id || index}>
                  <td>{formatDate(exp?.date)}</td>
                  <td>
                    <span className={styles.categoryTag}>
                      {exp?.category || '—'}
                    </span>
                  </td>
                  <td>{exp?.description || '—'}</td>
                  <td className={styles.amount}>{formatCurrency(exp?.amount)}</td>
                  <td className={styles.actionsCell}>
                    {onEdit && (
                      <button
                        type="button"
                        className={styles.editBtn}
                        onClick={() => onEdit(exp)}
                        disabled={Boolean(deletingId)}
                        aria-label={`Editar gasto${exp?.category ? ` de ${exp.category}` : ''}`}
                      >
                        <span aria-hidden="true">✎</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDelete(id, exp)}
                      disabled={isDeleting || Boolean(deletingId)}
                      aria-label={`Eliminar gasto${exp?.category ? ` de ${exp.category}` : ''}`}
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