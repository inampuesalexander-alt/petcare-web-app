import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { usePetCare } from '../context/PetCareContext';

export default function Navbar() {
  const { usuario, cerrarSesion } = usePetCare();
  const navigate = useNavigate();

  const handleLogout = () => {
    cerrarSesion();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <NavLink to="/" className="brand">
          <span className="brand-icon">🐾</span>
          <strong>PetCare</strong>
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            Inicio
          </NavLink>
          {usuario ? (
            <>
              <NavLink to="/perfil" className={({ isActive }) => (isActive ? 'active' : '')}>
                Mi Perfil
              </NavLink>
              <NavLink to="/reserva" className={({ isActive }) => (isActive ? 'active' : '')}>
                Reservar Cita
              </NavLink>
              <button onClick={handleLogout} className="btn btn-sm btn-outline">
                Salir ({usuario.nombre.split(' ')[0]})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : '')}>
                Iniciar Sesión
              </NavLink>
              <NavLink to="/registro" className="btn btn-sm btn-primary">
                Registrarse
              </NavLink>
            </>
          )}
          <a
            href="https://petcare-web-app.onrender.com/api-docs"
            target="_blank"
            rel="noreferrer"
            className="swagger-pill"
          >
            Swagger API ↗
          </a>
        </nav>
      </div>
    </header>
  );
}
