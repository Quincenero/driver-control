// pages/Maintenance/MaintenanceSummary.jsx
import { useMemo } from 'react';
import { useMaintenanceSummary } from '../../hooks/useMaintenances';

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

const formatCurrency = (v) => currencyFormatter.format(Number(v) || 0);

export default function MaintenanceSummary({
  className = '',
  errorClassName = '',
}) {
  const { summary, loading, error } = useMaintenanceSummary('mes');

  const safeSummary = useMemo(
    () => (Array.isArray(summary) ? summary : []),
    [summary]
  );

  if (loading) {
    return (
      <p role="status" aria-live="polite">
        Cargando…
      </p>
    );
  }

  if (error) {
    return (
      <p role="alert" aria-live="assertive" className={errorClassName}>
        {error}
      </p>
    );
  }

  return (
    <section className={className} aria-label="Resumen de mantenimiento">
      <h2>Resumen de Mantenimiento</h2>
      {safeSummary.length === 0 ? (
        <p>Sin datos.</p>
      ) : (
        <ul>
          {safeSummary.map((item, index) => (
            <li key={item?.name || item?._id || index}>
              {item?.name || 'Sin especificar'}: {formatCurrency(item?.value)}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}