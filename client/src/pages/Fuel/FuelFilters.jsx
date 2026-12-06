// pages/Fuel/FuelFilters.jsx
import { Search, X } from 'lucide-react';
import styles from './FuelFilters.module.css';

const PERIODOS = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'semana', label: 'Esta semana' },
  { value: 'mes', label: 'Este mes' },
  { value: 'año', label: 'Este año' },
];

const TIPOS = ['', 'Nafta', 'Diesel', 'GNC', 'Eléctrico'];

export default function FuelFilters({ filtros = {}, onChange, onClear }) {
  const safeFiltros = filtros ?? {};
  const currentPeriodo = safeFiltros.periodo || 'hoy';
  const esFechaPersonalizada = Boolean(safeFiltros.fecha);

  const handlePeriodo = (periodo) => {
    onChange?.({ ...safeFiltros, periodo, fecha: undefined });
  };

  const handleFecha = (fecha) => {
    onChange?.({ ...safeFiltros, fecha: fecha || undefined });
  };

  const handleTipo = (tipo) => {
    onChange?.({ ...safeFiltros, tipo: tipo || undefined });
  };

  const hayFiltrosActivos =
    Boolean(safeFiltros.tipo) ||
    Boolean(safeFiltros.fecha) ||
    currentPeriodo !== 'hoy';

  return (
    <div className={styles.filters}>
      <div className={styles.row}>
        <div
          className={styles.periods}
          role="group"
          aria-label="Filtrar por período"
        >
          {PERIODOS.map((p) => {
            const isActive =
              currentPeriodo === p.value && !esFechaPersonalizada;
            return (
              <button
                key={p.value}
                type="button"
                className={`${styles.chip} ${isActive ? styles.active : ''}`}
                onClick={() => handlePeriodo(p.value)}
                aria-pressed={isActive}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className={styles.customDate}>
          <label className={styles.dateLabel} htmlFor="fuel-filtro-fecha">
            <Search size={14} aria-hidden="true" />
            Fecha exacta
          </label>
          <input
            id="fuel-filtro-fecha"
            type="date"
            className={styles.dateInput}
            value={safeFiltros.fecha || ''}
            onChange={(e) => handleFecha(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.row}>
        <div
          className={styles.types}
          role="group"
          aria-label="Filtrar por tipo de combustible"
        >
          {TIPOS.map((t) => {
            const isActive = (safeFiltros.tipo || '') === t;
            return (
              <button
                key={t || 'todos'}
                type="button"
                className={`${styles.chip} ${isActive ? styles.active : ''}`}
                onClick={() => handleTipo(t)}
                aria-pressed={isActive}
              >
                {t || 'Todos'}
              </button>
            );
          })}
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={onClear}
          >
            <X size={14} aria-hidden="true" />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}