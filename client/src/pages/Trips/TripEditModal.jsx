// pages/Trips/TripEditModal.jsx
import { useEffect, useId, useState } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';
import api from '../../api/axiosConfig';
import { messageFor } from '../../hooks/queryHelpers';
import styles from './TripEditModal.module.css';

const toInputDate = (v) => {
  if (!v) return '';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const toInputTime = (v) => {
  if (!v) return '';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
};

export default function TripEditModal({ trip, onClose, onSaved }) {
  const titleId = useId();
  const [fecha, setFecha] = useState(() => toInputDate(trip?.fecha));
  const [hora, setHora] = useState(() => toInputTime(trip?.fecha));
  const [plataforma, setPlataforma] = useState(
    () => trip?.plataforma || 'Taxi'
  );
  const [tipoPago, setTipoPago] = useState(
    () => trip?.tipoPago || 'efectivo'
  );
  const [monto, setMonto] = useState(() =>
    trip?.monto != null ? String(trip.monto) : ''
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!trip) return;
    const handler = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [trip, loading, onClose]);

  if (!trip) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const montoNum = Number(monto);
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      setError('Ingresá un monto válido mayor a 0');
      return;
    }

    setLoading(true);
    try {
      const id = trip._id || trip.id;
      const res = await api.put(`/trips/${id}`, {
        fecha,
        hora: hora || undefined,
        plataforma,
        tipoPago,
        monto: montoNum,
      });
      onSaved?.(res.data?.trip);
    } catch (err) {
      setError(messageFor(err, 'Error al actualizar el viaje'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose();
      }}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className={styles.header}>
          <h3 id={titleId} className={styles.title}>
            Editar Viaje
          </h3>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            disabled={loading}
            aria-label="Cerrar"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.row}>
            <div className={styles.group}>
              <label className={styles.label} htmlFor="edit-fecha">
                Fecha
              </label>
              <input
                id="edit-fecha"
                type="date"
                className={styles.input}
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className={styles.group}>
              <label className={styles.label} htmlFor="edit-hora">
                Hora
              </label>
              <input
                id="edit-hora"
                type="time"
                className={styles.input}
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.group}>
              <label className={styles.label} htmlFor="edit-plataforma">
                Plataforma
              </label>
              <select
                id="edit-plataforma"
                className={styles.select}
                value={plataforma}
                onChange={(e) => setPlataforma(e.target.value)}
                disabled={loading}
              >
                <option value="Uber">Uber</option>
                <option value="Cabify">Cabify</option>
                <option value="Didi">Didi</option>
                <option value="Taxi">Taxi</option>
              </select>
            </div>

            <div className={styles.group}>
              <label className={styles.label} htmlFor="edit-tipoPago">
                Tipo de Pago
              </label>
              <select
                id="edit-tipoPago"
                className={styles.select}
                value={tipoPago}
                onChange={(e) => setTipoPago(e.target.value)}
                disabled={loading}
              >
                <option value="efectivo">Efectivo</option>
                <option value="tarjeta de crédito">Tarjeta de crédito</option>
                <option value="tarjeta de débito">Tarjeta de débito</option>
                <option value="App de pago">Pago por app</option>
                <option value="transferencia">Transferencia</option>
              </select>
            </div>
          </div>

          <div className={styles.group}>
            <label className={styles.label} htmlFor="edit-monto">
              Monto
            </label>
            <input
              id="edit-monto"
              type="number"
              className={styles.input}
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              min="0.01"
              step="0.01"
              inputMode="decimal"
              disabled={loading}
              required
            />
          </div>

          {error && (
            <div className={styles.error} role="alert" aria-live="assertive">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.saveBtn}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  Guardando…
                </>
              ) : (
                <>
                  <Save size={16} aria-hidden="true" />
                  Guardar cambios
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}