import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { usePetCare } from '../context/PetCareContext';

export default function LoginPage() {
  const { iniciarSesion, notificar } = usePetCare();
  const navigate = useNavigate();
  const [correo, setCorreo] = useState('demo@petcare.com');
  const [password, setPassword] = useState('123456');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      await iniciarSesion({ correo, password });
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
        <h2>Iniciar Sesión en PetCare</h2>
        <p className="muted">Usa la cuenta demo precargada o inicia sesión con tu cuenta registrada.</p>

        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Correo electrónico
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              required
              placeholder="tu@correo.com"
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••"
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <p className="auth-footer">
          ¿Aún no tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>
      </div>
    </section>
  );
}
