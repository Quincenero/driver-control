// pages/Trips/TripFilters.jsx
import { Search, X } from 'lucide-react';
import styles from './TripFilters.module.css';

const PERIODOS = [
  { value: 'hoy', label: 'Hoy' },
  { value: 'semana', label: 'Esta semana' },
];

const PLATAFORMAS = ['', 'Uber', 'Cabify', 'Didi', 'Taxi'];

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

export default function TripFilters({
  filtros,
  onChange,
  onClear,
}) {
  const esFechaPersonalizada = Boolean(filtros.fecha);

  const handlePeriodo = (periodo) => {
    onChange({
      ...filtros,
      periodo,
      fecha: undefined,
      mes: undefined,
      ...(periodo !== 'año' ? { anio: undefined } : {}),
    });
  };

  const handleMes = (mes) => {
    const mesNum = mes ? Number(mes) : undefined;
    onChange({
      ...filtros,
      periodo: mesNum ? 'mes' : filtros.periodo,
      mes: mesNum,
      anio: mesNum ? (filtros.anio || currentYear) : filtros.anio,
      fecha: undefined,
    });
  };

  const handleAnio = (anio) => {
    const anioNum = anio ? Number(anio) : undefined;
    onChange({
      ...filtros,
      periodo: filtros.mes ? 'mes' : 'año',
      anio: anioNum,
      fecha: undefined,
    });
  };

  const handleFecha = (fecha) => {
    onChange({
      ...filtros,
      fecha: fecha || undefined,
      mes: undefined,
      anio: undefined,
    });
  };

  const handlePlataforma = (plataforma) => {
    onChange({ ...filtros, plataforma: plataforma || undefined });
  };

  const hayFiltrosActivos =
    Boolean(filtros.plataforma) ||
    Boolean(filtros.fecha) ||
    Boolean(filtros.mes) ||
    Boolean(filtros.anio) ||
    filtros.periodo !== 'hoy';

  return (
    <div className={styles.filters}>
      <div className={styles.row}>
        <div className={styles.periods}>
          {PERIODOS.map((p) => (
            <button
              key={p.value}
              type="button"
              className={`${styles.chip} ${
                filtros.periodo === p.value && !esFechaPersonalizada ? styles.active : ''
              }`}
              onClick={() => handlePeriodo(p.value)}
            >
              {p.label}
            </button>
          ))}

          <select
            aria-label="Seleccionar mes"
            className={styles.dateInput}
            value={filtros.mes || ''}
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
            className={styles.dateInput}
            value={filtros.anio || ''}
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
          <label className={styles.dateLabel} htmlFor="filtro-fecha">
            <Search size={14} />
            Fecha exacta
          </label>
          <input
            id="filtro-fecha"
            type="date"
            className={styles.dateInput}
            value={filtros.fecha || ''}
            onChange={(e) => handleFecha(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.row}>
        <div className={styles.platforms}>
          {PLATAFORMAS.map((p) => (
            <button
              key={p || 'todas'}
              type="button"
              className={`${styles.chip} ${
                (filtros.plataforma || '') === p ? styles.active : ''
              }`}
              onClick={() => handlePlataforma(p)}
            >
              {p || 'Todas'}
            </button>
          ))}
        </div>

        {hayFiltrosActivos && (
          <button
            type="button"
            className={styles.clearBtn}
            onClick={onClear}
          >
            <X size={14} />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}