// pages/Trips/TripForm.jsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import api from '../../api/axiosConfig';
import { useTrips } from '../../hooks/useTrips';
import TripList from './TripList';
import TripSummary from './TripSummary';
import TripFilters from './TripFilters';
import TripEditModal from './TripEditModal';
import styles from './TripForm.module.css';

const getLocalToday = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const FILTROS_DEFAULT = { periodo: 'hoy' };

export default function TripForm() {
  const today = getLocalToday();

  const [fecha, setFecha] = useState(today);
  const [hora, setHora] = useState('');
  const [plataforma, setPlataforma] = useState('Taxi');
  const [tipoPago, setTipoPago] = useState('efectivo');
  const [monto, setMonto] = useState('');
  const [loading, setLoading] = useState(false);
  const [slowRequest, setSlowRequest] = useState(false);
  const [error, setError] = useState('');

  const [filtros, setFiltros] = useState(FILTROS_DEFAULT);
  const [tripEditando, setTripEditando] = useState(null);

  const slowTimerRef = useRef(null);
  const navigate = useNavigate();

  const {
    trips,
    loading: loadingList,
    error: listError,
    refetch,
  } = useTrips(filtros);

  const isBusy = loading || loadingList;

  const clearSlowTimer = () => {
    if (slowTimerRef.current) {
      clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!isBusy) {
      clearSlowTimer();
      return;
    }

    slowTimerRef.current = setTimeout(() => {
      setSlowRequest(true);
    }, 3500);

    return () => {
      clearSlowTimer();
    };
  }, [isBusy]);

  const handleRefetch = async () => {
    clearSlowTimer();
    setSlowRequest(false);
    await refetch();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSlowRequest(false);

    const montoNum = Number(monto);
    if (!Number.isFinite(montoNum) || montoNum <= 0) {
      setError('Ingresá un monto válido mayor a 0');
      return;
    }

    setLoading(true);
    try {
      await api.post('/trips', {
        fecha,
        ...(hora ? { hora } : {}),
        plataforma,
        tipoPago,
        monto: montoNum,
      });
      setMonto('');
      setHora('');
      await handleRefetch();
    } catch (err) {
      clearSlowTimer();
      setSlowRequest(false);
      if (err.response?.status === 401) return;
      setError(err.response?.data?.message || 'Error al registrar el viaje');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar este viaje?')) return;
    setError('');
    setSlowRequest(false);
    try {
      await api.delete(`/trips/${id}`);
      await handleRefetch();
    } catch (err) {
      clearSlowTimer();
      setSlowRequest(false);
      if (err.response?.status === 401) return;
      setError(err.response?.data?.message || 'Error al eliminar el viaje');
    }
  };

  const handleSaved = async () => {
    setTripEditando(null);
    await handleRefetch();
  };

  return (
    <div className={styles.formContainer}>
      <header className={styles.formHeader}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => navigate('/dashboard')}
        >
          <ArrowLeft size={16} />
          Volver
        </button>
        <h2 className={styles.formTitle}>
          Nuevo <span>Viaje</span>
        </h2>
      </header>

      <form className={styles.formCard} onSubmit={handleSubmit}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="fecha">
              Fecha
            </label>
            <input
              id="fecha"
              type="date"
              className={styles.formInput}
              value={fecha}
              max={today}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="hora">
              Hora <span className={styles.optional}>(opcional)</span>
            </label>
            <input
              id="hora"
              type="time"
              className={styles.formInput}
              value={hora}
              onChange={(e) => setHora(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="plataforma">
              Plataforma
            </label>
            <select
              id="plataforma"
              className={styles.formSelect}
              value={plataforma}
              onChange={(e) => setPlataforma(e.target.value)}
            >
              <option value="Uber">Uber</option>
              <option value="Cabify">Cabify</option>
              <option value="Didi">Didi</option>
              <option value="Taxi">Taxi</option>
            </select>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel} htmlFor="tipoPago">
              Tipo de Pago
            </label>
            <select
              id="tipoPago"
              className={styles.formSelect}
              value={tipoPago}
              onChange={(e) => setTipoPago(e.target.value)}
            >
              <option value="efectivo">Efectivo</option>
              <option value="tarjeta de crédito">Tarjeta de crédito</option>
              <option value="tarjeta de débito">Tarjeta de débito</option>
              <option value="App de pago">Pago por app</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.formLabel} htmlFor="monto">
            Monto
          </label>
          <input
            id="monto"
            type="number"
            className={styles.formInput}
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            min="0.01"
            step="0.01"
            inputMode="decimal"
            placeholder="0.00"
            required
          />
        </div>

        {isBusy && slowRequest && (
          <p className={styles.formLabel} role="status">
            Conectando con el servidor, puede tardar unos segundos si estaba en reposo…
          </p>
        )}

        {error && (
          <div className={styles.formError} role="alert">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <div className={styles.formActions}>
          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? (
              <>
                <span className={styles.spinner} />
                Guardando…
              </>
            ) : (
              <>
                <Save size={16} />
                Guardar Viaje
              </>
            )}
          </button>
        </div>
      </form>

      <section className={styles.listSection}>
        <header className={styles.listHeader}>
          <h3 className={styles.listTitle}>
            Historial
            {trips.length > 0 && (
              <span className={styles.listCount}> · {trips.length}</span>
            )}
          </h3>
        </header>

        <TripFilters
          filtros={filtros}
          onChange={setFiltros}
          onClear={() => setFiltros(FILTROS_DEFAULT)}
        />

        <TripSummary trips={trips} filtros={filtros} />

        <TripList
          trips={trips}
          loading={loadingList}
          error={listError}
          onEdit={setTripEditando}
          onDelete={handleDelete}
        />
      </section>

      {tripEditando && (
        <TripEditModal
          key={tripEditando._id || tripEditando.id}
          trip={tripEditando}
          onClose={() => setTripEditando(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}