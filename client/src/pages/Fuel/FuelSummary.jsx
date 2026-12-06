// pages/Fuel/FuelSummary.jsx
import { useMemo } from 'react';
import { useFuelSummary } from '../../hooks/useFuels';

const currencyFormatter = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
});

const formatCurrency = (v) => currencyFormatter.format(Number(v) || 0);

export default function FuelSummary({ className = '', errorClassName = '' }) {
  const { summary, loading, error } = useFuelSummary('hoy');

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
    <section className={className} aria-label="Resumen de combustible">
      <h2>Resumen de Combustible</h2>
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