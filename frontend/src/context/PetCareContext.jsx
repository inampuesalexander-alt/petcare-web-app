import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { petcareApi } from '../api';

const PetCareContext = createContext(null);

const usuarioGuardado = (() => {
  try {
    return JSON.parse(localStorage.getItem('petcare_user'));
  } catch {
    return null;
  }
})();

const initialState = {
  usuario: usuarioGuardado,
  mascotas: [],
  reservas: [],
  loading: false,
  notification: null
};

// Reducer central para gestionar estados complejos de forma predecible
function petCareReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'LOGIN_SUCCESS':
      return { ...state, usuario: action.payload };
    case 'LOGOUT':
      return { ...state, usuario: null, mascotas: [], reservas: [] };
    case 'SET_DATA':
      return {
        ...state,
        mascotas: action.payload.mascotas,
        reservas: action.payload.reservas,
        loading: false
      };
    case 'SET_NOTIFICATION':
      return { ...state, notification: action.payload };
    case 'CLEAR_NOTIFICATION':
      return { ...state, notification: null };
    default:
      return state;
  }
}

export function PetCareProvider({ children }) {
  const [state, dispatch] = useReducer(petCareReducer, initialState);

  const notificar = useCallback((type, text) => {
    dispatch({ type: 'SET_NOTIFICATION', payload: { type, text } });
  }, []);

  const limpiarNotificacion = useCallback(() => {
    dispatch({ type: 'CLEAR_NOTIFICATION' });
  }, []);

  // Carga paralela de mascotas y reservas con Promise.all y AbortController
  const cargarDatosUsuario = useCallback(async (usuarioId, signal) => {
    if (!usuarioId) return;
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const [mRes, rRes] = await Promise.all([
        petcareApi.getMascotas(usuarioId, signal),
        petcareApi.getReservas(usuarioId, signal)
      ]);
      dispatch({
        type: 'SET_DATA',
        payload: { mascotas: mRes.data, reservas: rRes.data }
      });
    } catch (err) {
      if (err.code !== 'ERR_CANCELED') {
        dispatch({ type: 'SET_LOADING', payload: false });
        notificar('error', err.message);
      }
    }
  }, [notificar]);

  // Efecto: sincroniza los datos del usuario cuando inicia sesion
  useEffect(() => {
    if (!state.usuario?.id) return;
    const controller = new AbortController();
    cargarDatosUsuario(state.usuario.id, controller.signal);
    return () => controller.abort();
  }, [state.usuario, cargarDatosUsuario]);

  // Efecto: cierra automaticamente las alertas despues de 4 segundos
  useEffect(() => {
    if (!state.notification) return;
    const timer = setTimeout(() => dispatch({ type: 'CLEAR_NOTIFICATION' }), 4000);
    return () => clearTimeout(timer);
  }, [state.notification]);

  const iniciarSesion = useCallback(async (credenciales) => {
    const res = await petcareApi.login(credenciales);
    localStorage.setItem('petcare_user', JSON.stringify(res.data.usuario));
    dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.usuario });
    notificar('success', `Bienvenido(a), ${res.data.usuario.nombre}.`);
    return res.data.usuario;
  }, [notificar]);

  const registrarUsuario = useCallback(async (datos) => {
    const res = await petcareApi.registro(datos);
    localStorage.setItem('petcare_user', JSON.stringify(res.data.usuario));
    dispatch({ type: 'LOGIN_SUCCESS', payload: res.data.usuario });
    notificar('success', 'Cuenta creada e inicio de sesión exitoso.');
    return res.data.usuario;
  }, [notificar]);

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem('petcare_user');
    dispatch({ type: 'LOGOUT' });
    notificar('success', 'Sesión cerrada correctamente.');
  }, [notificar]);

  const agregarMascota = useCallback(async (datos) => {
    await petcareApi.crearMascota({ ...datos, usuarioId: state.usuario.id });
    await cargarDatosUsuario(state.usuario.id);
    notificar('success', `Mascota "${datos.nombre}" registrada en tu perfil.`);
  }, [state.usuario, cargarDatosUsuario, notificar]);

  const borrarMascota = useCallback(async (id) => {
    await petcareApi.eliminarMascota(id);
    await cargarDatosUsuario(state.usuario.id);
    notificar('success', 'Mascota eliminada correctamente.');
  }, [state.usuario, cargarDatosUsuario, notificar]);

  const agendarReserva = useCallback(async (datos) => {
    const res = await petcareApi.crearReserva({ ...datos, usuarioId: state.usuario.id });
    await cargarDatosUsuario(state.usuario.id);
    notificar('success', 'Reserva confirmada con éxito.');
    return res.data;
  }, [state.usuario, cargarDatosUsuario, notificar]);

  const cancelarReserva = useCallback(async (id) => {
    await petcareApi.cambiarEstadoReserva(id, 'CANCELADA');
    await cargarDatosUsuario(state.usuario.id);
    notificar('success', 'La reserva fue cancelada.');
  }, [state.usuario, cargarDatosUsuario, notificar]);

  return (
    <PetCareContext.Provider
      value={{
        ...state,
        notificar,
        limpiarNotificacion,
        iniciarSesion,
        registrarUsuario,
        cerrarSesion,
        agregarMascota,
        borrarMascota,
        agendarReserva,
        cancelarReserva
      }}
    >
      {children}
    </PetCareContext.Provider>
  );
}

export function usePetCare() {
  const ctx = useContext(PetCareContext);
  if (!ctx) throw new Error('usePetCare debe usarse dentro de PetCareProvider');
  return ctx;
}
