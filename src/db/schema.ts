// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE alumnos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT, materia TEXT, mensualidad REAL NOT NULL DEFAULT 0);
CREATE TABLE clases (id INTEGER PRIMARY KEY AUTOINCREMENT, alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE, fecha TEXT NOT NULL, hora TEXT NOT NULL, duracion_min INTEGER NOT NULL DEFAULT 60, estado TEXT NOT NULL DEFAULT 'pendiente', tema TEXT);
CREATE TABLE pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE, periodo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL);`,
  // v2: cuentas con rol (profesor y tutor), sesión y preferencias; alumnos de un profesor con tutor,
  // modalidad (paquete o mensual) y favorito; horarios fijos (HU-01), paquetes con saldo y aviso de
  // renovación (HU-02, HU-06), asistencias y reposiciones (HU-03), notas de avance (HU-04), avisos de la
  // app, avisos de cobro de mensualidades y consultas del tutor al profesor.
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, telefono TEXT, rol TEXT NOT NULL CHECK (rol IN ('profesor', 'tutor')), profesor_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, avatar TEXT, creado_en TEXT NOT NULL);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE preferencias (usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, valor TEXT NOT NULL, PRIMARY KEY (usuario_id, clave));
ALTER TABLE alumnos ADD COLUMN profesor_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE;
ALTER TABLE alumnos ADD COLUMN tutor_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE alumnos ADD COLUMN tutor_nombre TEXT;
ALTER TABLE alumnos ADD COLUMN tutor_telefono TEXT;
ALTER TABLE alumnos ADD COLUMN nivel TEXT;
ALTER TABLE alumnos ADD COLUMN modalidad TEXT NOT NULL DEFAULT 'paquete';
ALTER TABLE alumnos ADD COLUMN clases_paquete INTEGER NOT NULL DEFAULT 8;
ALTER TABLE alumnos ADD COLUMN precio_paquete REAL NOT NULL DEFAULT 0;
ALTER TABLE alumnos ADD COLUMN nota TEXT;
ALTER TABLE alumnos ADD COLUMN activo INTEGER NOT NULL DEFAULT 1;
ALTER TABLE alumnos ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE alumnos ADD COLUMN creado_en TEXT;
ALTER TABLE clases ADD COLUMN horario_id INTEGER;
ALTER TABLE clases ADD COLUMN reposicion_id INTEGER;
ALTER TABLE clases ADD COLUMN creado_en TEXT;
ALTER TABLE pagos ADD COLUMN paquete_id INTEGER;
ALTER TABLE pagos ADD COLUMN metodo TEXT NOT NULL DEFAULT 'efectivo';
ALTER TABLE pagos ADD COLUMN nota TEXT;
CREATE TABLE horarios (id INTEGER PRIMARY KEY AUTOINCREMENT, alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE, dia INTEGER NOT NULL CHECK (dia BETWEEN 1 AND 7), hora TEXT NOT NULL, duracion INTEGER NOT NULL CHECK (duracion > 0), desde TEXT NOT NULL);
CREATE TABLE paquetes (id INTEGER PRIMARY KEY AUTOINCREMENT, alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE, clases INTEGER NOT NULL CHECK (clases > 0), precio REAL NOT NULL CHECK (precio >= 0), vence TEXT, creado_en TEXT NOT NULL, ofrecido_en TEXT);
ALTER TABLE paquetes ADD COLUMN avisado_en TEXT;
CREATE TABLE asistencias (id INTEGER PRIMARY KEY AUTOINCREMENT, clase_id INTEGER NOT NULL UNIQUE REFERENCES clases(id) ON DELETE CASCADE, estado TEXT NOT NULL CHECK (estado IN ('presente', 'falta_avisada', 'falta', 'cancelada', 'libre')), descuenta INTEGER NOT NULL DEFAULT 0, paquete_id INTEGER REFERENCES paquetes(id) ON DELETE SET NULL, registrado_en TEXT NOT NULL);
CREATE TABLE reposiciones (id INTEGER PRIMARY KEY AUTOINCREMENT, clase_id INTEGER NOT NULL UNIQUE REFERENCES clases(id) ON DELETE CASCADE, fecha TEXT, nueva_clase_id INTEGER REFERENCES clases(id) ON DELETE SET NULL, creado_en TEXT NOT NULL);
CREATE TABLE notas (id INTEGER PRIMARY KEY AUTOINCREMENT, clase_id INTEGER NOT NULL UNIQUE REFERENCES clases(id) ON DELETE CASCADE, texto TEXT NOT NULL, valoracion INTEGER, fecha TEXT NOT NULL, editado_en TEXT);
CREATE TABLE avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, clave TEXT NOT NULL, tipo TEXT NOT NULL, titulo TEXT NOT NULL, mensaje TEXT NOT NULL, ruta TEXT, creado_en TEXT NOT NULL, leido_en TEXT, archivado INTEGER NOT NULL DEFAULT 0, UNIQUE (usuario_id, clave));
CREATE TABLE avisos_cobro (alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE, periodo TEXT NOT NULL, avisado_en TEXT NOT NULL, PRIMARY KEY (alumno_id, periodo));
CREATE TABLE consultas (id INTEGER PRIMARY KEY AUTOINCREMENT, alumno_id INTEGER NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE, tutor_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto' CHECK (estado IN ('abierto', 'en_revision', 'resuelto')), respuesta TEXT, creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL);
CREATE INDEX idx_alumnos_profesor ON alumnos (profesor_id, activo);
CREATE INDEX idx_alumnos_tutor ON alumnos (tutor_id);
CREATE INDEX idx_clases_alumno ON clases (alumno_id, fecha);
CREATE INDEX idx_clases_fecha ON clases (fecha, hora);
CREATE UNIQUE INDEX idx_clase_horario ON clases (horario_id, fecha) WHERE horario_id IS NOT NULL;
CREATE INDEX idx_pagos_alumno ON pagos (alumno_id, periodo);
CREATE INDEX idx_horarios_alumno ON horarios (alumno_id);
CREATE INDEX idx_paquetes_alumno ON paquetes (alumno_id, creado_en);
CREATE INDEX idx_asistencias_paquete ON asistencias (paquete_id);
CREATE INDEX idx_avisos_usuario ON avisos (usuario_id, archivado, creado_en);
CREATE INDEX idx_consultas_alumno ON consultas (alumno_id);`,
];

/** Tablas de datos de un profesor, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['alumnos', 'horarios', 'paquetes', 'clases', 'asistencias', 'reposiciones', 'notas', 'pagos', 'avisos_cobro', 'consultas'] as const;
