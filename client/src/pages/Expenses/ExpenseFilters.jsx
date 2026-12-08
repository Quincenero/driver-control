// pages/Expenses/ExpenseFilters.jsx
import { Search, X } from 'lucide-react';
import styles from './ExpenseFilters.module.css';

const PERIODOS = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'semana', label: 'Esta semana' },
  { value: 'mes', label: 'Este mes' },
  { value: 'año', label: 'Este año' },
];

const MESES = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
];

const currentYear = new Date().getFullYear();
const ANIOS = Array.from({ length: 5 }, (_, i) => currentYear - i);

const CATEGORIAS = ['', 'Peaje', 'Lavado', 'Otro'];

export default function ExpenseFilters({ filtros = {}, onChange, onClear }) {
  const safeFiltros = filtros ?? {};
  const currentPeriodo = safeFiltros.periodo || 'hoy';
  const esFechaPersonalizada = Boolean(safeFiltros.fecha);
  const tieneMes = Boolean(safeFiltros.mes);
  const tieneAnio = Boolean(safeFiltros.anio);

  const handlePeriodo = (periodo) => {
    onChange?.({
      ...safeFiltros,
      periodo,
      mes: undefined,
      anio: undefined,
      fecha: undefined,
    });
  };

  const handleMes = (value) => {
    const mesNum = value ? Number(value) : undefined;
    onChange?.({
      ...safeFiltros,
      periodo: mesNum ? 'mes' : safeFiltros.anio ? 'año' : 'hoy',
      mes: mesNum,
      anio: mesNum ? currentYear : undefined,
      fecha: undefined,
    });
  };

  const handleAnio = (value) => {
    const anioNum = value ? Number(value) : undefined;
    onChange?.({
      ...safeFiltros,
      periodo: safeFiltros.mes ? 'mes' : anioNum ? 'año' : 'hoy',
      anio: anioNum,
      fecha: undefined,
    });
  };

  const handleFecha = (fecha) => {
    onChange?.({
      ...safeFiltros,
      fecha: fecha || undefined,
      ...(fecha ? { mes: undefined, anio: undefined } : {}),
    });
  };

  const handleCategory = (category) => {
    onChange?.({ ...safeFiltros, category: category || undefined });
  };

  const hayFiltrosActivos =
    Boolean(safeFiltros.category) ||
    tieneMes ||
    tieneAnio ||
    esFechaPersonalizada ||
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
              currentPeriodo === p.value &&
              !esFechaPersonalizada &&
              !tieneMes &&
              !tieneAnio;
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

          <select
            aria-label="Seleccionar mes"
            className={styles.select}
            value={safeFiltros.mes ?? ''}
            onChange={(e) => handleMes(e.target.value)}
          >
            <option value="">Mes</option>
            {MESES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Seleccionar año"
            className={styles.select}
            value={safeFiltros.anio ?? ''}
            onChange={(e) => handleAnio(e.target.value)}
          >
            <option value="">Año ({currentYear})</option>
            {ANIOS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.customDate}>
          <label className={styles.dateLabel} htmlFor="expense-filtro-fecha">
            <Search size={14} aria-hidden="true" />
            Fecha exacta
          </label>
          <input
            id="expense-filtro-fecha"
            type="date"
            className={styles.dateInput}
            value={safeFiltros.fecha || ''}
            onChange={(e) => handleFecha(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.row}>
        <div
          className={styles.categories}
          role="group"
          aria-label="Filtrar por categoría"
        >
          {CATEGORIAS.map((c) => {
            const isActive = (safeFiltros.category || '') === c;
            return (
              <button
                key={c || 'todas'}
                type="button"
                className={`${styles.chip} ${isActive ? styles.active : ''}`}
                onClick={() => handleCategory(c)}
                aria-pressed={isActive}
              >
                {c || 'Todas'}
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