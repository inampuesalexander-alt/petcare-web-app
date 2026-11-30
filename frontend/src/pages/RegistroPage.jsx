import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePetCare } from '../context/PetCareContext';

export default function RegistroPage() {
  const { registrarUsuario, notificar } = usePetCare();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', correo: '', telefono: '', password: '' });
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await registrarUsuario(form);
      navigate('/perfil');
    } catch (err) {
      notificar('error', err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="container auth-wrapper">
      <div className="card auth-card">
        <h2>Crear Cuenta en PetCare</h2>
        <p className="muted">Registra tus datos para administrar tus mascotas y agendar citas.</p>

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Nombre completo
            <input name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Ej. Ana María López" />
          </label>
          <label>
            Correo electrónico
            <input type="email" name="correo" value={form.correo} onChange={handleChange} required placeholder="ana@correo.com" />
          </label>
          <label>
            Teléfono
            <input name="telefono" value={form.telefono} onChange={handleChange} required placeholder="3101234567" />
          </label>
          <label>
            Contraseña (mínimo 6 caracteres)
            <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
          </label>
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? 'Creando cuenta...' : 'Registrarme'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </section>
  );
}
