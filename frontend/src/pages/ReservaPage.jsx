import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { usePetCare } from '../context/PetCareContext';

export default function ReservaPage() {
  const { usuario, mascotas, agendarReserva, notificar } = usePetCare();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    mascotaId: '',
    servicio: 'Consulta general',
    veterinario: 'Dra. Camila Rojas',
    fecha: '2026-12-10',
    hora: '10:00',
    notas: ''
  });
  const [enviando, setEnviando] = useState(false);

  if (!usuario) return <Navigate to="/login" replace />;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEnviando(true);
    try {
      const reservaCreada = await agendarReserva({
        ...form,
        mascotaId: Number(form.mascotaId)
      });
      navigate(`/confirmacion/${reservaCreada.id}`);
    } catch (err) {
      notificar('error', err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="container auth-wrapper">
      <div className="card form-card">
        <h2>Reservar Cita Veterinaria</h2>
        <p className="muted">
          Selecciona tu mascota, especialidad y horario. El sistema valida automáticamente si el veterinario está libre.
        </p>

        <form onSubmit={handleSubmit} className="form-grid">
          <label className="full">
            Mascota *
            <select name="mascotaId" value={form.mascotaId} onChange={handleChange} required>
              <option value="">Seleccione una mascota...</option>
              {mascotas.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} ({m.especie} - {m.raza})
                </option>
              ))}
            </select>
          </label>

          <label>
            Servicio *
            <select name="servicio" value={form.servicio} onChange={handleChange}>
              <option value="Consulta general">Consulta general</option>
              <option value="Vacunación anual">Vacunación anual</option>
              <option value="Desparasitación">Desparasitación</option>
              <option value="Baño y peluquería">Baño y peluquería</option>
              <option value="Control odontológico">Control odontológico</option>
            </select>
          </label>

          <label>
            Veterinario *
            <select name="veterinario" value={form.veterinario} onChange={handleChange}>
              <option value="Dra. Camila Rojas">Dra. Camila Rojas</option>
              <option value="Dr. Andrés Salazar">Dr. Andrés Salazar</option>
              <option value="Dra. Valentina Pardo">Dra. Valentina Pardo</option>
            </select>
          </label>

          <label>
            Fecha *
            <input type="date" name="fecha" value={form.fecha} onChange={handleChange} required />
          </label>

          <label>
            Hora *
            <select name="hora" value={form.hora} onChange={handleChange}>
              <option value="09:00">09:00</option>
              <option value="10:00">10:00</option>
              <option value="11:00">11:00</option>
              <option value="14:30">14:30</option>
              <option value="16:00">16:00</option>
            </select>
          </label>

          <label className="full">
            Notas adicionales
            <textarea
              name="notas"
              rows="3"
              value={form.notas}
              onChange={handleChange}
              placeholder="Síntomas, alergias o indicaciones especiales..."
            />
          </label>

          <div className="full">
            <button type="submit" className="btn btn-primary" disabled={enviando || mascotas.length === 0}>
              {enviando ? 'Validando agenda...' : 'Confirmar Reserva'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
