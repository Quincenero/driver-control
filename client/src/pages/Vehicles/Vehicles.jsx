// src/pages/Vehicles.jsx
import { useEffect, useId, useState } from 'react';
import {
  Plus,
  Car,
  Pencil,
  Trash2,
  X,
  Gauge,
} from 'lucide-react';
import {
  useVehicles,
  useCreateVehicle,
  useUpdateVehicle,
  useDeleteVehicle,
} from '../../hooks/useVehicles';
import { messageFor } from '../../hooks/queryHelpers';
import styles from './Vehicles.module.css';

const FUEL_LABELS = {
  nafta: 'Nafta',
  diesel: 'Diesel',
  gnc: 'GNC',
  hibrido: 'Híbrido',
  electrico: 'Eléctrico',
};

const STATUS_LABELS = {
  activo: 'Activo',
  inactivo: 'Inactivo',
  mantenimiento: 'En mantenimiento',
  baja: 'Dado de baja',
};

const createEmptyForm = () => ({
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  plate: '',
  color: '',
  fuelType: 'nafta',
  status: 'activo',
  odometer: 0,
  notes: '',
});

function VehicleFormModal({ open, onClose, initial }) {
  const titleId = useId();
  const [form, setForm] = useState(() =>
    initial ? { ...createEmptyForm(), ...initial } : createEmptyForm()
  );
  const [submitError, setSubmitError] = useState('');

  const create = useCreateVehicle();
  const update = useUpdateVehicle();
  const isPending = Boolean(create.isPending || update.isPending);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (e.key === 'Escape' && !isPending) onClose?.();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, isPending, onClose]);

  if (!open) return null;

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const payload = {
      ...form,
      brand: String(form.brand || '').trim(),
      model: String(form.model || '').trim(),
      year: Number(form.year),
      plate: String(form.plate || '')
        .toUpperCase()
        .replace(/\s+/g, ''),
      color: String(form.color || '').trim(),
      odometer: Number(form.odometer) || 0,
      notes: String(form.notes || '').trim(),
    };

    try {
      const id = initial?._id || initial?.id;
      if (id) {
        await update.mutateAsync({ id, ...payload });
      } else {
        await create.mutateAsync(payload);
      }
      onClose?.();
    } catch (err) {
      setSubmitError(messageFor(err, 'No se pudo guardar el vehículo'));
    }
  };

  const isEditing = Boolean(initial?._id || initial?.id);

  return (
    <div
      className={styles.modalOverlay}
      onClick={(e) => {
        if (e.target === e.currentTarget && !isPending) onClose?.();
      }}
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className={styles.modalHeader}>
          <h2 id={titleId}>
            {isEditing ? 'Editar vehículo' : 'Nuevo vehículo'}
          </h2>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={onClose}
            disabled={isPending}
            aria-label="Cerrar"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.row}>
            <label className={styles.field}>
              <span>Marca *</span>
              <input
                type="text"
                required
                maxLength={50}
                value={form.brand}
                onChange={(e) => set('brand', e.target.value)}
                placeholder="Toyota"
                disabled={isPending}
              />
            </label>
            <label className={styles.field}>
              <span>Modelo *</span>
              <input
                type="text"
                required
                maxLength={80}
                value={form.model}
                onChange={(e) => set('model', e.target.value)}
                placeholder="Corolla"
                disabled={isPending}
              />
            </label>
          </div>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Año *</span>
              <input
                type="number"
                required
                min={2006}
                max={new Date().getFullYear() + 1}
                value={form.year}
                onChange={(e) => set('year', Number(e.target.value))}
                disabled={isPending}
              />
            </label>
            <label className={styles.field}>
              <span>Patente *</span>
              <input
                type="text"
                required
                maxLength={8}
                value={form.plate}
                onChange={(e) =>
                  set('plate', e.target.value.toUpperCase().replace(/\s/g, ''))
                }
                placeholder="AB123CD"
                className={styles.plateInput}
                disabled={isPending}
              />
            </label>
          </div>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Color</span>
              <input
                type="text"
                maxLength={30}
                value={form.color}
                onChange={(e) => set('color', e.target.value)}
                placeholder="Blanco"
                disabled={isPending}
              />
            </label>
            <label className={styles.field}>
              <span>Combustible</span>
              <select
                value={form.fuelType}
                onChange={(e) => set('fuelType', e.target.value)}
                disabled={isPending}
              >
                {Object.entries(FUEL_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className={styles.row}>
            <label className={styles.field}>
              <span>Odómetro (km)</span>
              <input
                type="number"
                min={0}
                value={form.odometer}
                onChange={(e) => set('odometer', Number(e.target.value))}
                disabled={isPending}
              />
            </label>
            <label className={styles.field}>
              <span>Estado</span>
              <select
                value={form.status}
                onChange={(e) => set('status', e.target.value)}
                disabled={isPending}
              >
                {Object.entries(STATUS_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className={styles.field}>
            <span>Notas</span>
            <textarea
              rows={2}
              maxLength={500}
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              disabled={isPending}
            />
          </label>

          {submitError && (
            <div className={styles.error} role="alert" aria-live="assertive">
              {submitError}
            </div>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={onClose}
              disabled={isPending}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={isPending}
            >
              {isPending ? 'Guardando…' : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Vehicles() {
  const { vehicles, loading, error } = useVehicles();
  const removeVehicle = useDeleteVehicle();
  const [modal, setModal] = useState(null);
  const [actionError, setActionError] = useState('');

  const safeVehicles = Array.isArray(vehicles) ? vehicles : [];
  const hasVehicles = safeVehicles.length > 0;

  const openCreate = () => {
    setActionError('');
    setModal({ mode: 'create' });
  };

  const openEdit = (vehicle) => {
    setActionError('');
    setModal({ mode: 'edit', vehicle });
  };

  const closeModal = () => setModal(null);

  const handleDelete = async (vehicle) => {
    const id = vehicle?._id || vehicle?.id;
    if (!id || removeVehicle.isPending) return;

    const label = [vehicle?.brand, vehicle?.model, vehicle?.plate]
      .filter(Boolean)
      .join(' ');
    if (
      !window.confirm(
        `¿Dar de baja ${label ? `${label}` : 'este vehículo'}?`
      )
    ) {
      return;
    }

    setActionError('');
    try {
      await removeVehicle.mutateAsync(id);
    } catch (err) {
      setActionError(messageFor(err, 'No se pudo eliminar el vehículo'));
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <Car size={22} aria-hidden="true" />
          </div>
          <div>
            <h1>
              <span className={styles.titleAccent}>Mis</span> vehículos
            </h1>
            <p className={styles.subtitle}>
              Cargá tus autos para asociarlos a los documentos y viajes
            </p>
          </div>
        </div>

        <button
          type="button"
          className={styles.btnPrimary}
          onClick={openCreate}
        >
          <Plus size={16} aria-hidden="true" /> Nuevo vehículo
        </button>
      </header>

      {actionError && (
        <div className={styles.stateError} role="alert" aria-live="assertive">
          {actionError}
        </div>
      )}

      {loading && (
        <div className={styles.state} role="status" aria-live="polite">
          Cargando vehículos…
        </div>
      )}

      {error && (
        <div className={styles.stateError} role="alert" aria-live="assertive">
          {error}
        </div>
      )}

      {!loading && !error && !hasVehicles && (
        <div className={styles.empty}>
          <Car size={40} aria-hidden="true" />
          <p>No tenés vehículos cargados.</p>
          <small>
            Agregá tu primer auto para empezar a registrar viajes, combustible
            y documentación.
          </small>
          <button
            type="button"
            className={styles.btnPrimary}
            onClick={openCreate}
          >
            <Plus size={16} aria-hidden="true" /> Agregar vehículo
          </button>
        </div>
      )}

      {hasVehicles && (
        <div className={styles.grid}>
          {safeVehicles.map((v, index) => {
            const id = v?._id || v?.id;
            const odometerNum = Number(v?.odometer) || 0;

            return (
              <article key={id || index} className={styles.card}>
                <header className={styles.cardHeader}>
                  <div className={styles.cardIcon}>
                    <Car size={22} aria-hidden="true" />
                  </div>
                  <div className={styles.cardTitle}>
                    <h3>
                      {v?.brand || ''} {v?.model || ''}
                    </h3>
                    <span className={styles.cardYear}>{v?.year || '—'}</span>
                  </div>
                  <span
                    className={`${styles.statusChip} ${
                      v?.status === 'activo' ? styles.statusActive : ''
                    }`}
                  >
                    {STATUS_LABELS[v?.status] ?? v?.status ?? 'Sin estado'}
                  </span>
                </header>

                <dl className={styles.cardBody}>
                  <div>
                    <dt>Patente</dt>
                    <dd className={styles.plate}>{v?.plate || '—'}</dd>
                  </div>
                  <div>
                    <dt>Combustible</dt>
                    <dd>
                      {FUEL_LABELS[v?.fuelType] ?? v?.fuelType ?? '—'}
                    </dd>
                  </div>
                  {v?.color && (
                    <div>
                      <dt>Color</dt>
                      <dd>{v.color}</dd>
                    </div>
                  )}
                  {odometerNum > 0 && (
                    <div>
                      <dt>Odómetro</dt>
                      <dd className={styles.odometer}>
                        <Gauge size={13} aria-hidden="true" />{' '}
                        {odometerNum.toLocaleString('es-AR')} km
                      </dd>
                    </div>
                  )}
                </dl>

                <footer className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.btnGhost}
                    onClick={() => openEdit(v)}
                    disabled={Boolean(removeVehicle.isPending)}
                  >
                    <Pencil size={14} aria-hidden="true" /> Editar
                  </button>
                  <button
                    type="button"
                    className={styles.btnDanger}
                    onClick={() => handleDelete(v)}
                    disabled={Boolean(removeVehicle.isPending)}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Dar de baja
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {modal && (
        <VehicleFormModal
          key={
            modal.mode === 'edit'
              ? modal.vehicle?._id || modal.vehicle?.id || 'edit'
              : 'create'
          }
          open
          onClose={closeModal}
          initial={modal.vehicle ?? null}
        />
      )}
    </div>
  );
}