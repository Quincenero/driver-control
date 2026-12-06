// src/pages/Profile/Profile.jsx
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { messageFor } from '../../hooks/queryHelpers';
import { ActiveVehicleCard } from '../../components/ActiveVehicleCard';
import styles from './Profile.module.css';

function ProfileForm({ user, onSave, onLogout }) {
  const [formData, setFormData] = useState({
    lastName: user?.lastName || '',
    phone: user?.phone || '',
    birthDate: user?.birthDate ? String(user.birthDate).split('T')[0] : '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      await onSave?.(formData);
      setMessage('Perfil actualizado correctamente');
    } catch (err) {
      setError(messageFor(err, 'Error al actualizar perfil'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {message && (
        <div className={styles.success} role="status" aria-live="polite">
          {message}
        </div>
      )}
      {error && (
        <div className={styles.error} role="alert" aria-live="assertive">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label htmlFor="profile-name">Nombre</label>
          <input
            id="profile-name"
            type="text"
            value={user?.name || ''}
            disabled
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="lastName">Apellido</label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            placeholder="Apellido (opcional)"
            disabled={loading}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="phone">Teléfono</label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+54 11 1234-5678"
            disabled={loading}
          />
        </div>

        <div className={styles.formGroup}>
          <label htmlFor="birthDate">Fecha de nacimiento</label>
          <input
            type="date"
            id="birthDate"
            name="birthDate"
            value={formData.birthDate}
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          className={styles.submitBtn}
          disabled={loading}
        >
          {loading ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>

      <section className={styles.vehicleSection} aria-label="Mi vehículo">
        <h2 className={styles.sectionTitle}>Mi vehículo</h2>
        <ActiveVehicleCard />
      </section>

      <button
        type="button"
        onClick={onLogout}
        className={styles.logoutBtn}
        disabled={loading}
      >
        Cerrar sesión
      </button>
    </>
  );
}

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();

  if (!user) {
    return (
      <div className={styles.profileContainer} role="status" aria-live="polite">
        <div>Cargando...</div>
      </div>
    );
  }

  return (
    <div className={styles.profileContainer}>
      <div className={styles.profileCard}>
        <h1>Mi Perfil</h1>
        <p>{user.email || ''}</p>
        <ProfileForm
          key={user._id || user.id || user.email}
          user={user}
          onSave={updateProfile}
          onLogout={logout}
        />
      </div>
    </div>
  );
}