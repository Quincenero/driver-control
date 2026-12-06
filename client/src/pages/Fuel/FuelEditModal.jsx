// pages/Fuel/FuelEditModal.jsx
import { useEffect, useId, useState } from 'react';
import { Save, X, AlertCircle } from 'lucide-react';
import api from '../../api/axiosConfig';
import { messageFor } from '../../hooks/queryHelpers';
import styles from './FuelEditModal.module.css';

const toInputDate = (v) => {
  if (!v) return '';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

export default function FuelEditModal({ fuel, onClose, onSaved }) {
  const titleId = useId();
  const [tipo, setTipo] = useState(fuel?.tipo || 'Nafta');
  const [total, setTotal] = useState(() =>
    fuel?.total != null ? String(fuel.total) : ''
  );
  const [lugarCarga, setLugarCarga] = useState(fuel?.lugarCarga || '');
  const [fecha, setFecha] = useState(() => toInputDate(fuel?.fecha));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!fuel) return;
    const handler = (e) => {
      if (e.key === 'Escape' && !loading) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [fuel, loading, onClose]);

  if (!fuel) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const totalNum = Number(total);
    if (!Number.isFinite(totalNum) || totalNum <= 0) {
      setError('Ingresá un total válido mayor a 0');
      return;
    }

    const trimmedLugar = lugarCarga.trim();
    if (!trimmedLugar) {
      setError('Ingresá el lugar de carga');
      return;
    }

    setLoading(true);
    try {
      const id = fuel._id || fuel.id;
      const res = await api.put(`/fuel/${id}`, {
        tipo,
        total: totalNum,
        lugarCarga: trimmedLugar,
        fecha,
      });
      onSaved?.(res.data?.fuel);
    } catch (err) {
      setError(messageFor(err, 'Error al actualizar el combustible'));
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
            Editar Combustible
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
              <label className={styles.label} htmlFor="edit-tipo">
                Tipo
              </label>
              <select
                id="edit-tipo"
                className={styles.select}
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                disabled={loading}
              >
                <option value="Nafta">Nafta</option>
                <option value="Diesel">Diesel</option>
                <option value="GNC">GNC</option>
                <option value="Eléctrico">Eléctrico</option>
              </select>
            </div>
          </div>

          <div className={styles.group}>
            <label className={styles.label} htmlFor="edit-total">
              Total
            </label>
            <input
              id="edit-total"
              type="number"
              className={styles.input}
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              min="0.01"
              step="0.01"
              inputMode="decimal"
              disabled={loading}
              required
            />
          </div>

          <div className={styles.group}>
            <label className={styles.label} htmlFor="edit-lugar">
              Lugar de carga
            </label>
            <input
              id="edit-lugar"
              type="text"
              className={styles.input}
              value={lugarCarga}
              onChange={(e) => setLugarCarga(e.target.value)}
              placeholder="Ej: YPF Av. Corrientes"
              maxLength={120}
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