// src/utils/formatters.js
const formatterCache = new Map();

const getNumberFormatter = (locale, options) => {
  const key = `${locale}|${JSON.stringify(options)}`;
  if (!formatterCache.has(key)) {
    formatterCache.set(key, new Intl.NumberFormat(locale, options));
  }
  return formatterCache.get(key);
};

const toSafeNumber = (value) => {
  if (value === null || value === undefined || value === '' || typeof value === 'boolean') {
    return 0;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : 0;
};

export const formatCurrency = (n, locale = 'es-AR', currency = 'ARS') => {
  const value = toSafeNumber(n);
  return getNumberFormatter(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value);
};

export const formatNumber = (n, locale = 'es-AR') => {
  const value = toSafeNumber(n);
  return getNumberFormatter(locale, {
    maximumFractionDigits: 2,
  }).format(value);
};