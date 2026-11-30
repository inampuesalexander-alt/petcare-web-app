import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { petcareApi } from '../api';

export default function ConfirmacionPage() {
  const { id } = useParams();
  const [reserva, setReserva] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function cargar() {
      setLoading(true);
      setError(null);
      try {
        const res = await petcareApi.getReservaById(id, controller.signal);
        setReserva(res.data);
      } catch (err) {
        if (err.code !== 'ERR_CANCELED') setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    cargar();
    return () => controller.abort();
  }, [id]);

  if (loading) return <div className="container page muted">Cargando comprobante...</div>;

  if (error || !reserva) {
    return (
      <section className="container auth-wrapper">
        <div className="card auth-card">
          <h2>Comprobante no encontrado</h2>
          <p className="muted">{error}</p>
          <Link to="/perfil" className="btn btn-primary">Volver a mi perfil</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="container auth-wrapper">
      <div className="card form-card">
        <div className="confirm-header">
          <span className={`badge badge-${reserva.estado.toLowerCase()}`}>{reserva.estado}</span>
          <h2>Comprobante de Reserva #{reserva.id}</h2>
          <p className="muted">Tu cita ha sido registrada correctamente en la base de datos de PetCare.</p>
        </div>

        <dl className="summary-grid">
          <div><dt>Propietario</dt><dd>{reserva.usuario_nombre}</dd></div>
          <div><dt>Mascota</dt><dd>{reserva.mascota_nombre} ({reserva.mascota_especie})</dd></div>
          <div><dt>Servicio</dt><dd>{reserva.servicio}</dd></div>
          <div><dt>Veterinario</dt><dd>{reserva.veterinario}</dd></div>
          <div><dt>Fecha</dt><dd>{reserva.fecha}</dd></div>
          <div><dt>Hora</dt><dd>{reserva.hora}</dd></div>
        </dl>

        {reserva.notas && (
          <div className="notes-box">
            <strong>Notas:</strong> {reserva.notas}
          </div>
        )}

        <div className="hero-actions" style={{ marginTop: '1.5rem' }}>
          <Link to="/perfil" className="btn btn-primary">Ver en mi perfil</Link>
          <Link to="/reserva" className="btn btn-secondary">Agendar otra cita</Link>
        </div>
      </div>
    </section>
  );
}
