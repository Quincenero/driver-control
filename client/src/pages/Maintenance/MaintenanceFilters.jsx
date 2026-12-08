// pages/Maintenance/MaintenanceFilters.jsx
import { Search, X } from 'lucide-react';
import styles from './MaintenanceFilters.module.css';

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

const TIPOS = [
  '',
  'Aceite',
  'Frenos',
  'Neumáticos',
  'Filtros',
  'Batería',
  'Service',
  'Otro',
];

export default function MaintenanceFilters({
  filtros = {},
  onChange,
  onClear,
}) {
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

  const handleTipo = (tipo) => {
    onChange?.({ ...safeFiltros, tipo: tipo || undefined });
  };

  const hayFiltrosActivos =
    Boolean(safeFiltros.tipo) ||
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
          aria-label="Filtrar mantenimiento por período"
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
          <label
            className={styles.dateLabel}
            htmlFor="maintenance-filtro-fecha"
          >
            <Search size={14} aria-hidden="true" />
            Fecha exacta
          </label>
          <input
            id="maintenance-filtro-fecha"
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
          aria-label="Filtrar mantenimiento por tipo"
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