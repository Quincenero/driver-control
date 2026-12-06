import styles from './MetricCard.module.css';

export function MetricCard({
  icon: Icon,
  color,
  label,
  value,
  sub,
  positive,
  change,
  energy,
}) {
  const valueToneClass =
    positive === true
      ? styles.positive
      : positive === false
      ? styles.negative
      : '';

  const hasEnergy = typeof energy === 'number' && Number.isFinite(energy);
  const clampedEnergy = hasEnergy ? Math.max(0, Math.min(100, energy)) : 0;

  return (
    <article className={styles.metricCard}>
      <div
        className={styles.metricIcon}
        style={{ background: color ? `${color}25` : undefined }}
        aria-hidden="true"
      >
        {Icon && <Icon size={22} color={color} aria-hidden="true" />}
      </div>

      <div className={styles.metricContent}>
        <span className={styles.metricLabel}>{label}</span>
        <span className={`${styles.metricValue} ${valueToneClass}`}>
          {value}
        </span>

        {hasEnergy && (
          <div
            className={styles.energyBar}
            role="progressbar"
            aria-valuenow={clampedEnergy}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
          >
            <div
              className={styles.energyFill}
              style={{ width: `${clampedEnergy}%` }}
            />
          </div>
        )}

        {sub && <span className={styles.metricSub}>{sub}</span>}

        {change?.text && (
          <span
            className={`${styles.metricChange} ${
              change.positive === true
                ? styles.positive
                : change.positive === false
                ? styles.negative
                : ''
            }`}
          >
            {change.text}
          </span>
        )}
      </div>
    </article>
  );
}