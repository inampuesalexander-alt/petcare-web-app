const express = require('express');
const { queryAll, queryOne, runSql } = require('./db');
const { AppError } = require('./errorHandler');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ==========================================
// 1. AUTENTICACION (REGISTRO Y LOGIN)
// ==========================================
router.post('/auth/registro', (req, res, next) => {
  try {
    const { nombre, correo, telefono, password } = req.body;
    const errores = {};

    if (!nombre || nombre.trim().length < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres.';
    if (!correo || !EMAIL_REGEX.test(correo.trim())) errores.correo = 'Ingrese un correo electrónico válido.';
    if (!telefono || telefono.trim().length < 7) errores.telefono = 'Ingrese un teléfono válido (mínimo 7 dígitos).';
    if (!password || password.length < 6) errores.password = 'La contraseña debe tener al menos 6 caracteres.';

    if (Object.keys(errores).length > 0) {
      throw new AppError('Error de validación en los datos de registro.', 400, errores);
    }

    const correoNormalizado = correo.trim().toLowerCase();
    const existente = queryOne('SELECT id FROM usuarios WHERE correo = ?', [correoNormalizado]);
    if (existente) {
      throw new AppError('Ya existe una cuenta registrada con este correo electrónico.', 409);
    }

    const nuevoId = runSql(
      'INSERT INTO usuarios (nombre, correo, telefono, password) VALUES (?, ?, ?, ?)',
      [nombre.trim(), correoNormalizado, telefono.trim(), password]
    );

    const usuario = queryOne('SELECT id, nombre, correo, telefono FROM usuarios WHERE id = ?', [nuevoId]);
    res.status(201).json({ ok: true, usuario });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/login', (req, res, next) => {
  try {
    const { correo, password } = req.body;
    if (!correo || !password) {
      throw new AppError('Debe ingresar correo y contraseña.', 400);
    }

    const usuario = queryOne(
      'SELECT id, nombre, correo, telefono, password FROM usuarios WHERE correo = ?',
      [correo.trim().toLowerCase()]
    );

    if (!usuario || usuario.password !== password) {
      throw new AppError('Correo electrónico o contraseña incorrectos.', 401);
    }

    const { password: _, ...usuarioSeguro } = usuario;
    res.json({ ok: true, usuario: usuarioSeguro });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 2. MASCOTAS (PERFIL)
// ==========================================
router.get('/mascotas', (req, res, next) => {
  try {
    const { usuarioId } = req.query;
    const mascotas = usuarioId
      ? queryAll('SELECT * FROM mascotas WHERE usuario_id = ? ORDER BY id DESC', [Number(usuarioId)])
      : queryAll('SELECT * FROM mascotas ORDER BY id DESC');
    res.json(mascotas);
  } catch (err) {
    next(err);
  }
});

router.post('/mascotas', (req, res, next) => {
  try {
    const { nombre, especie, raza, edad, usuarioId } = req.body;
    const errores = {};

    if (!nombre || nombre.trim().length < 2) errores.nombre = 'El nombre es obligatorio.';
    if (!especie || !especie.trim()) errores.especie = 'La especie es obligatoria.';
    if (!raza || !raza.trim()) errores.raza = 'La raza es obligatoria.';
    if (edad === undefined || Number.isNaN(Number(edad)) || Number(edad) < 0 || Number(edad) > 40) {
      errores.edad = 'La edad debe estar entre 0 y 40 años.';
    }
    if (!usuarioId) errores.usuarioId = 'Debe indicar el usuario propietario.';

    if (Object.keys(errores).length > 0) {
      throw new AppError('Datos de mascota inválidos.', 400, errores);
    }

    const dueno = queryOne('SELECT id FROM usuarios WHERE id = ?', [Number(usuarioId)]);
    if (!dueno) {
      throw new AppError(`No existe el usuario con ID ${usuarioId}.`, 404);
    }

    const id = runSql(
      'INSERT INTO mascotas (nombre, especie, raza, edad, usuario_id) VALUES (?, ?, ?, ?, ?)',
      [nombre.trim(), especie.trim(), raza.trim(), Number(edad), Number(usuarioId)]
    );

    const creada = queryOne('SELECT * FROM mascotas WHERE id = ?', [id]);
    res.status(201).json(creada);
  } catch (err) {
    next(err);
  }
});

router.delete('/mascotas/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const existe = queryOne('SELECT id FROM mascotas WHERE id = ?', [id]);
    if (!existe) {
      throw new AppError(`Mascota con ID ${id} no encontrada.`, 404);
    }
    runSql('DELETE FROM mascotas WHERE id = ?', [id]);
    res.json({ ok: true, message: 'Mascota eliminada correctamente.' });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// 3. RESERVAS (AGENDAMIENTO Y CONFIRMACION)
// ==========================================
router.get('/reservas', (req, res, next) => {
  try {
    const { usuarioId } = req.query;
    const sqlBase = `
      SELECT r.*, m.nombre AS mascota_nombre, m.especie AS mascota_especie, u.nombre AS usuario_nombre
      FROM reservas r
      JOIN mascotas m ON r.mascota_id = m.id
      JOIN usuarios u ON r.usuario_id = u.id
    `;
    const reservas = usuarioId
      ? queryAll(`${sqlBase} WHERE r.usuario_id = ? ORDER BY r.fecha ASC, r.hora ASC`, [Number(usuarioId)])
      : queryAll(`${sqlBase} ORDER BY r.fecha ASC, r.hora ASC`);
    res.json(reservas);
  } catch (err) {
    next(err);
  }
});

router.get('/reservas/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const reserva = queryOne(
      `SELECT r.*, m.nombre AS mascota_nombre, m.especie AS mascota_especie, m.raza AS mascota_raza,
              u.nombre AS usuario_nombre, u.correo AS usuario_correo, u.telefono AS usuario_telefono
       FROM reservas r
       JOIN mascotas m ON r.mascota_id = m.id
       JOIN usuarios u ON r.usuario_id = u.id
       WHERE r.id = ?`,
      [id]
    );
    if (!reserva) {
      throw new AppError(`No se encontró la reserva con código #${id}.`, 404);
    }
    res.json(reserva);
  } catch (err) {
    next(err);
  }
});

router.post('/reservas', (req, res, next) => {
  try {
    const { mascotaId, usuarioId, servicio, veterinario, fecha, hora, notas } = req.body;
    const errores = {};

    if (!mascotaId) errores.mascotaId = 'Seleccione una mascota.';
    if (!usuarioId) errores.usuarioId = 'Usuario no identificado.';
    if (!servicio) errores.servicio = 'Seleccione un servicio veterinario.';
    if (!veterinario) errores.veterinario = 'Seleccione un veterinario.';
    if (!fecha) errores.fecha = 'Seleccione una fecha.';
    if (!hora) errores.hora = 'Seleccione una hora.';

    if (Object.keys(errores).length > 0) {
      throw new AppError('Complete todos los campos obligatorios de la reserva.', 400, errores);
    }

    const mascota = queryOne('SELECT id FROM mascotas WHERE id = ?', [Number(mascotaId)]);
    if (!mascota) {
      throw new AppError('La mascota seleccionada no existe.', 404);
    }

    // Algoritmo de deteccion de conflictos de horario por veterinario
    const conflicto = queryOne(
      `SELECT id FROM reservas
       WHERE veterinario = ? AND fecha = ? AND hora = ? AND estado != 'CANCELADA'`,
      [veterinario.trim(), fecha.trim(), hora.trim()]
    );
    if (conflicto) {
      throw new AppError(
        `El veterinario ${veterinario} ya tiene una reserva confirmada el ${fecha} a las ${hora}. Seleccione otro horario.`,
        409
      );
    }

    const id = runSql(
      `INSERT INTO reservas (mascota_id, usuario_id, servicio, veterinario, fecha, hora, estado, notas)
       VALUES (?, ?, ?, ?, ?, ?, 'CONFIRMADA', ?)`,
      [Number(mascotaId), Number(usuarioId), servicio.trim(), veterinario.trim(), fecha.trim(), hora.trim(), (notas || '').trim()]
    );

    const creada = queryOne(
      `SELECT r.*, m.nombre AS mascota_nombre, m.especie AS mascota_especie, u.nombre AS usuario_nombre
       FROM reservas r
       JOIN mascotas m ON r.mascota_id = m.id
       JOIN usuarios u ON r.usuario_id = u.id
       WHERE r.id = ?`,
      [id]
    );

    res.status(201).json(creada);
  } catch (err) {
    next(err);
  }
});

router.patch('/reservas/:id', (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { estado } = req.body;
    const permitidos = ['CONFIRMADA', 'COMPLETADA', 'CANCELADA'];

    if (!permitidos.includes(estado)) {
      throw new AppError(`Estado inválido. Valores permitidos: ${permitidos.join(', ')}.`, 400);
    }

    const existe = queryOne('SELECT id FROM reservas WHERE id = ?', [id]);
    if (!existe) {
      throw new AppError(`Reserva con ID ${id} no encontrada.`, 404);
    }

    runSql('UPDATE reservas SET estado = ? WHERE id = ?', [estado, id]);
    const actualizada = queryOne('SELECT * FROM reservas WHERE id = ?', [id]);
    res.json(actualizada);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
