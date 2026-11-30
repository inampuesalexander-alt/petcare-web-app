import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';
import PerfilPage from './pages/PerfilPage';
import ReservaPage from './pages/ReservaPage';
import ConfirmacionPage from './pages/ConfirmacionPage';
import { usePetCare } from './context/PetCareContext';

export default function App() {
  const { notification, limpiarNotificacion } = usePetCare();

  return (
    <div className="app-layout">
      <Navbar />

      {notification && (
        <div className="container">
          <div className={`toast toast-${notification.type}`} role="alert">
            <span>{notification.text}</span>
            <button onClick={limpiarNotificacion} className="toast-close">×</button>
          </div>
        </div>
      )}

      <main className="main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/registro" element={<RegistroPage />} />
          <Route path="/perfil" element={<PerfilPage />} />
          <Route path="/reserva" element={<ReservaPage />} />
          <Route path="/confirmacion/:id" element={<ConfirmacionPage />} />
          <Route
            path="*"
            element={
              <div className="container auth-wrapper">
                <div className="card auth-card">
                  <h2>404 — Página no encontrada</h2>
                  <p className="muted">La ruta que buscas no existe en PetCare.</p>
                  <Link to="/" className="btn btn-primary">Ir al inicio</Link>
                </div>
              </div>
            }
          />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container">
          PetCare © 2026 — Aplicación Web Full-Stack (ReactJS + Node.js + SQLite + Swagger)
        </div>
      </footer>
    </div>
  );
}
