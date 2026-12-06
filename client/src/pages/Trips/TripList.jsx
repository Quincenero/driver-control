// pages/Trips/TripList.jsx
import styles from './TripList.module.css';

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

export default function TripList({
  trips = [],
  loading,
  error,
  onEdit,
  onDelete,
}) {
  const safeTrips = Array.isArray(trips) ? trips : [];
  const showActions = Boolean(onEdit || onDelete);

  if (loading) {
    return (
      <div className={styles.state} role="status" aria-live="polite">
        <p>Cargando viajes…</p>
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

  if (safeTrips.length === 0) {
    return (
      <div className={styles.state}>
        <p>No hay viajes con esos filtros.</p>
      </div>
    );
  }

  return (
    <div className={styles.tableResponsive}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Fecha</th>
            <th scope="col">Plataforma</th>
            <th scope="col">Tipo de Pago</th>
            <th scope="col">Monto</th>
            {showActions && (
              <th scope="col">
                <span className={styles.srOnly}>Acciones</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {safeTrips.map((trip, index) => {
            const id = trip?._id || trip?.id;
            const platformLabel = trip?.plataforma || 'N/A';

            return (
              <tr key={id || index}>
                <td>{formatDate(trip?.fecha)}</td>
                <td>
                  <span className={styles.platformTag}>{platformLabel}</span>
                </td>
                <td>{trip?.tipoPago || 'N/A'}</td>
                <td className={styles.amount}>{formatCurrency(trip?.monto)}</td>
                {showActions && (
                  <td className={styles.actionsCell}>
                    {onEdit && (
                      <button
                        type="button"
                        className={styles.editBtn}
                        onClick={() => onEdit(trip)}
                        aria-label={`Editar viaje en ${platformLabel}`}
                      >
                        <span aria-hidden="true">✎</span>
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => onDelete(id)}
                        aria-label={`Eliminar viaje en ${platformLabel}`}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}