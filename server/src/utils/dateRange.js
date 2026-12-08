export const PERIODOS_VALIDOS = ['hoy', 'semana', 'mes', 'año', 'ano'];

export function getDateRange(periodo, now = new Date(), anio = null) {
  if (anio !== null && anio !== undefined && anio !== '') {
    const yearNum = Number(anio);
    if (Number.isInteger(yearNum) && yearNum >= 1970 && yearNum <= 2100) {
      const start = new Date(yearNum, 0, 1, 0, 0, 0, 0);
      const end = new Date(yearNum + 1, 0, 1, 0, 0, 0, 0);
      return { $gte: start, $lt: end };
    }
  }

  const end = new Date(now);
  end.setHours(23, 59, 59, 999);

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);

  switch (periodo) {
    case 'hoy':
      break;

    case 'semana': {
      const day = start.getDay();
      const diff = day === 0 ? 6 : day - 1;
      start.setDate(start.getDate() - diff);
      break;
    }

    case 'mes':
      start.setDate(1);
      break;

    case 'año':
    case 'ano':
      start.setMonth(0, 1);
      break;

    default:
      break;
  }

  return { $gte: start, $lte: end };
}

/** @deprecated usa getDateRange */
export function getStartDate(periodo) {
  return getDateRange(periodo).$gte;
}