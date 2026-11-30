import React from 'react';
import { Link } from 'react-router-dom';
import { usePetCare } from '../context/PetCareContext';

export default function HomePage() {
  const { usuario } = usePetCare();

  return (
    <section className="container page">
      <div className="hero">
        <span className="hero-tag">Clínica Veterinaria Digital</span>
        <h1>Cuidamos la salud de tus mascotas en un solo lugar</h1>
        <p>
          Administra el perfil de tus mascotas, agenda citas veterinarias en línea sin cruces de horario
          y consulta tu comprobante de confirmación al instante.
        </p>
        <div className="hero-actions">
          {usuario ? (
            <>
              <Link to="/reserva" className="btn btn-primary">Reservar una cita</Link>
              <Link to="/perfil" className="btn btn-secondary">Ir a mi perfil</Link>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">Iniciar sesión</Link>
              <Link to="/registro" className="btn btn-secondary">Crear cuenta gratis</Link>
            </>
          )}
        </div>
      </div>

      <div className="features-grid">
        <article className="card">
          <h3>Perfil de Mascotas</h3>
          <p>Centraliza la especie, raza y edad de cada paciente conectado en tiempo real a la base de datos.</p>
        </article>
        <article className="card">
          <h3>Reservas Inteligentes</h3>
          <p>El Back-end verifica automáticamente la disponibilidad del veterinario para evitar citas duplicadas.</p>
        </article>
        <article className="card">
          <h3>Confirmación Instantánea</h3>
          <p>Al reservar obtienes una ruta de confirmación única con el resumen completo de tu consulta.</p>
        </article>
      </div>
    </section>
  );
}
