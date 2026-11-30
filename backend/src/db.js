const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = path.join(__dirname, '..', 'petcare.sqlite');
let db = null;

function saveDatabase() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// Helpers para ejecutar consultas SQL parametrizadas (previenen inyeccion SQL)
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function runSql(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  stmt.step();
  stmt.free();
  const idRow = queryOne('SELECT last_insert_rowid() AS id');
  saveDatabase();
  return idRow ? idRow.id : null;
}

async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.exec('PRAGMA foreign_keys = ON;');

  // Creacion de tablas relacionales e indices
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL UNIQUE,
      telefono TEXT NOT NULL,
      password TEXT NOT NULL,
      creado_en TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS mascotas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      especie TEXT NOT NULL,
      raza TEXT NOT NULL,
      edad INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reservas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mascota_id INTEGER NOT NULL,
      usuario_id INTEGER NOT NULL,
      servicio TEXT NOT NULL,
      veterinario TEXT NOT NULL,
      fecha TEXT NOT NULL,
      hora TEXT NOT NULL,
      estado TEXT NOT NULL DEFAULT 'CONFIRMADA',
      notas TEXT DEFAULT '',
      FOREIGN KEY (mascota_id) REFERENCES mascotas(id) ON DELETE CASCADE,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_reservas_agenda ON reservas(veterinario, fecha, hora);
  `);

  // Datos iniciales de prueba si la base de datos esta vacia
  const countUsers = queryOne('SELECT COUNT(*) AS total FROM usuarios');
  if (!countUsers || countUsers.total === 0) {
    const userId = runSql(
      'INSERT INTO usuarios (nombre, correo, telefono, password) VALUES (?, ?, ?, ?)',
      ['Andy Usuario Demo', 'demo@petcare.com', '3105551234', '123456']
    );

    const m1 = runSql(
      'INSERT INTO mascotas (nombre, especie, raza, edad, usuario_id) VALUES (?, ?, ?, ?, ?)',
      ['Max', 'Perro', 'Golden Retriever', 3, userId]
    );
    const m2 = runSql(
      'INSERT INTO mascotas (nombre, especie, raza, edad, usuario_id) VALUES (?, ?, ?, ?, ?)',
      ['Luna', 'Gato', 'Siamés', 2, userId]
    );

    runSql(
      'INSERT INTO reservas (mascota_id, usuario_id, servicio, veterinario, fecha, hora, estado, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [m1, userId, 'Vacunación anual', 'Dra. Camila Rojas', '2026-12-05', '10:00', 'CONFIRMADA', 'Refuerzo antirrábico']
    );
    runSql(
      'INSERT INTO reservas (mascota_id, usuario_id, servicio, veterinario, fecha, hora, estado, notas) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [m2, userId, 'Consulta general', 'Dr. Andrés Salazar', '2026-12-06', '14:30', 'CONFIRMADA', 'Control de peso y alimentación']
    );
  }

  saveDatabase();
  console.log('Base de datos SQLite PetCare inicializada correctamente.');
}

module.exports = { initDb, queryAll, queryOne, runSql };
