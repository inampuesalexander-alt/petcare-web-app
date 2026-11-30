import React, { useState, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { usePetCare } from '../context/PetCareContext';

const INITIAL_PET = { nombre: '', especie: 'Perro', raza: '', edad: '' };

export default function PerfilPage() {
  const { usuario, mascotas, reservas, loading, agregarMascota, borrarMascota, cancelarReserva, notificar } = usePetCare();
  const [form, setForm] = useState(INITIAL_PET);
  const [filtro, setFiltro] = useState('');
  const [guardando, setGuardando] = useState(false);

  // useMemo evita recalcular el filtro en cada renderizado si las dependencias no cambian
  const mascotasFiltradas = useMemo(() => {
    const q = filtro.trim().toLowerCase();
    if (!q) return mascotas;
    return mascotas.filter(
      (m) => m.nombre.toLowerCase().includes(q) || m.raza.toLowerCase().includes(q) || m.especie.toLowerCase().includes(q)
    );
  }, [mascotas, filtro]);

  if (!usuario) return <Navigate to="/login" replace />;

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCrearMascota = async (e) => {
    e.preventDefault();
    setGuardando(true);
    try {
      await agregarMascota({ ...form, edad: Number(form.edad) });
      setForm(INITIAL_PET);
    } catch (err) {
      notificar('error', err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="container page">
      <div className="page-header">
        <div>
          <h2>Perfil de {usuario.nombre}</h2>
          <p className="muted">{usuario.correo} · Tel: {usuario.telefono}</p>
        </div>
        <Link to="/reserva" className="btn btn-primary">+ Nueva Reserva</Link>
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Agregar Mascota</h3>
          <form onSubmit={handleCrearMascota} className="form-stack">
            <label>
              Nombre
              <input name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Ej. Toby" />
            </label>
            <label>
              Especie
              <select name="especie" value={form.especie} onChange={handleChange}>
                <option value="Perro">Perro</option>
                <option value="Gato">Gato</option>
                <option value="Conejo">Conejo</option>
                <option value="Ave">Ave</option>
              </select>
            </label>
            <label>
              Raza
              <input name="raza" value={form.raza} onChange={handleChange} required placeholder="Ej. Beagle" />
            </label>
            <label>
              Edad (años)
              <input type="number" name="edad" min="0" max="40" value={form.edad} onChange={handleChange} required />
            </label>
            <button type="submit" className="btn btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Registrar Mascota'}
            </button>
          </form>
        </div>

        <div className="stack-gap">
          <div className="card">
            <div className="card-header">
              <h3>Mis Mascotas ({mascotasFiltradas.length})</h3>
              <input
                type="search"
                placeholder="Buscar mascota..."
                value={filtro}
                onChange={(e) => setFiltro(e.target.value)}
                className="search-input"
              />
            </div>

            {loading ? (
              <p className="muted">Cargando...</p>
            ) : mascotasFiltradas.length === 0 ? (
              <p className="muted">No hay mascotas registradas.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nombre</th>
                      <th>Especie / Raza</th>
                      <th>Edad</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mascotasFiltradas.map((m) => (
                      <tr key={m.id}>
                        <td><strong>{m.nombre}</strong></td>
                        <td>{m.especie} · {m.raza}</td>
                        <td>{m.edad} años</td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => borrarMascota(m.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="card">
            <h3>Mis Reservas ({reservas.length})</h3>
            {reservas.length === 0 ? (
              <p className="muted">Aún no tienes citas reservadas.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Fecha / Hora</th>
                      <th>Mascota</th>
                      <th>Servicio</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservas.map((r) => (
                      <tr key={r.id}>
                        <td>{r.fecha} · {r.hora}</td>
                        <td><strong>{r.mascota_nombre}</strong></td>
                        <td>
                          {r.servicio}
                          <div className="subtext">{r.veterinario}</div>
                        </td>
                        <td>
                          <span className={`badge badge-${r.estado.toLowerCase()}`}>{r.estado}</span>
                        </td>
                        <td className="actions-row">
                          <Link to={`/confirmacion/${r.id}`} className="btn btn-sm btn-secondary">
                            Comprobante
                          </Link>
                          {r.estado === 'CONFIRMADA' && (
                            <button
                              className="btn btn-sm btn-danger"
                              onClick={() => cancelarReserva(r.id)}
                            >
                              Cancelar
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
