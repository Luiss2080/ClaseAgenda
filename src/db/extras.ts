/** Preferencias, bienvenida, intentos del login, avisos de la app y consultas del tutor al profesor. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { lunesDe, periodoDe } from '../lib/agenda';
import { esEstadoConsulta, validarCambioEstado, validarConsulta, type EstadoConsulta } from '../lib/ayuda';
import { avisosProfesor, avisosTutor, recordatorios, type AvisoNuevo, type Recordatorio } from '../lib/avisos';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { leerEstado, type EstadoIntentos } from '../lib/intentos';
import { aFilas, leerPreferencias, type Preferencias } from '../lib/preferencias';
import type { Rol } from '../lib/roles';
import { saldoAlumno } from '../lib/alumnos';
import { hijosDeTutor } from './alumnos';
import { asegurarAgenda, clasesEntre } from './agenda';
import { reposiciones, sinMarcar } from './asistencia';
import { listarNotas } from './notas';
import { mensualidades, porRenovar } from './paquetes';

const ahora = () => new Date().toISOString();

// ---------- Preferencias ----------

export async function leerPrefs(db: SQLiteDatabase, usuarioId: number): Promise<Preferencias> {
  return leerPreferencias(await db.getAllAsync<{ clave: string; valor: string }>('SELECT clave, valor FROM preferencias WHERE usuario_id = ?', usuarioId));
}

export async function guardarPrefs(db: SQLiteDatabase, usuarioId: number, cambios: Partial<Preferencias>): Promise<void> {
  for (const f of aFilas(cambios)) {
    await db.runAsync('INSERT INTO preferencias (usuario_id, clave, valor) VALUES (?, ?, ?) ON CONFLICT(usuario_id, clave) DO UPDATE SET valor = excluded.valor', usuarioId, f.clave, f.valor);
  }
}

// ---------- Bienvenida guiada (una vez por teléfono) e intentos del login ----------

export async function bienvenidaVista(db: SQLiteDatabase): Promise<boolean> {
  return !!(await db.getFirstAsync("SELECT valor FROM sesion WHERE clave = 'bienvenida'"));
}

export async function marcarBienvenida(db: SQLiteDatabase): Promise<void> {
  await db.runAsync("INSERT INTO sesion (clave, valor) VALUES ('bienvenida', '1') ON CONFLICT(clave) DO UPDATE SET valor = '1'");
}

const claveIntentos = (usuario: string) => `intentos:${usuario.trim().toLowerCase()}`;

export async function leerIntentos(db: SQLiteDatabase, usuario: string): Promise<EstadoIntentos> {
  const f = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM sesion WHERE clave = ?', claveIntentos(usuario));
  return leerEstado(f?.valor ?? null);
}

export async function guardarIntentos(db: SQLiteDatabase, usuario: string, e: EstadoIntentos): Promise<void> {
  if (e.fallos === 0 && e.hasta === 0) await db.runAsync('DELETE FROM sesion WHERE clave = ?', claveIntentos(usuario));
  else await db.runAsync('INSERT INTO sesion (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', claveIntentos(usuario), JSON.stringify(e));
}

// ---------- Consultas del tutor ----------

export type Consulta = { id: number; alumno_id: number; tutor_id: number; tema: string; detalle: string; estado: EstadoConsulta; respuesta: string | null; creado_en: string; actualizado_en: string; alumno: string; tutor: string; telefono: string | null };

const SELECT_CONSULTA = `SELECT q.*, a.nombre AS alumno, u.nombre AS tutor, u.telefono FROM consultas q JOIN alumnos a ON a.id = q.alumno_id JOIN usuarios u ON u.id = q.tutor_id`;

export function consultasDe(db: SQLiteDatabase, usuarioId: number, rol: Rol): Promise<Consulta[]> {
  if (rol === 'tutor') return db.getAllAsync<Consulta>(`${SELECT_CONSULTA} WHERE q.tutor_id = ? ORDER BY q.actualizado_en DESC, q.id DESC`, usuarioId);
  return db.getAllAsync<Consulta>(`${SELECT_CONSULTA} WHERE a.profesor_id = ? ORDER BY CASE q.estado WHEN 'abierto' THEN 0 WHEN 'en_revision' THEN 1 ELSE 2 END, q.actualizado_en DESC`, usuarioId);
}

/** El tutor consulta sobre uno de sus hijos. */
export async function crearConsulta(db: SQLiteDatabase, tutorId: number, d: { alumnoId: number | null; tema: string; detalle: string }): Promise<number> {
  const primero = Object.values(validarConsulta(d))[0];
  if (primero) throw new Error(primero);
  if (!(await db.getFirstAsync('SELECT id FROM alumnos WHERE id = ? AND tutor_id = ?', d.alumnoId, tutorId))) throw new Error('Ese alumno no es tu hijo');
  const f = ahora();
  return (await db.runAsync('INSERT INTO consultas (alumno_id, tutor_id, tema, detalle, creado_en, actualizado_en) VALUES (?, ?, ?, ?, ?, ?)', d.alumnoId, tutorId, d.tema, d.detalle.trim(), f, f)).lastInsertRowId;
}

/** El profesor avanza el estado (y responde al resolver). */
export async function cambiarEstadoConsulta(db: SQLiteDatabase, profesorId: number, id: number, nuevo: EstadoConsulta, respuesta: string): Promise<void> {
  const q = await db.getFirstAsync<{ estado: string }>('SELECT q.estado FROM consultas q JOIN alumnos a ON a.id = q.alumno_id WHERE q.id = ? AND a.profesor_id = ?', id, profesorId);
  if (!q || !esEstadoConsulta(q.estado)) throw new Error('La consulta ya no existe');
  const error = validarCambioEstado(q.estado, nuevo, respuesta);
  if (error) throw new Error(error);
  await db.runAsync('UPDATE consultas SET estado = ?, respuesta = COALESCE(?, respuesta), actualizado_en = ? WHERE id = ?', nuevo, respuesta.trim() || null, ahora(), id);
}

/** El tutor retira una consulta que todavía no se revisó. */
export async function borrarConsulta(db: SQLiteDatabase, tutorId: number, id: number): Promise<void> {
  await db.runAsync("DELETE FROM consultas WHERE id = ? AND tutor_id = ? AND estado = 'abierto'", id, tutorId);
}

// ---------- Avisos ----------

export type FilaAviso = { id: number; clave: string; tipo: string; titulo: string; mensaje: string; ruta: string | null; creado_en: string; leido_en: string | null };

/** Calcula los avisos de la cuenta a partir de sus datos. */
export async function calcularAvisos(db: SQLiteDatabase, usuarioId: number, rol: Rol, diaCobro: number, hoy = hoyISO()): Promise<AvisoNuevo[]> {
  const usuario = { id: usuarioId, rol };
  const consultas = await consultasDe(db, usuarioId, rol);
  if (rol === 'profesor') {
    await asegurarAgenda(db, usuarioId, lunesDe(hoy), sumarDias(lunesDe(hoy), 13), hoy);
    const renovar = await porRenovar(db, usuarioId, hoy);
    const cobros = (await mensualidades(db, usuarioId, periodoDe(hoy), diaCobro, hoy)).filter((m) => m.estado === 'vencido');
    return avisosProfesor(
      {
        porRenovar: renovar.map((p) => ({ paqueteId: p.id, alumnoId: p.alumno_id, alumno: p.alumno, saldo: p.saldo })),
        cobros: cobros.map((c) => ({ alumnoId: c.alumno_id, alumno: c.alumno, periodo: periodoDe(hoy), falta: c.falta })),
        sinMarcar: (await sinMarcar(db, usuarioId, hoy)).length,
        reposiciones: (await reposiciones(db, usuarioId)).filter((r) => r.nueva_clase_id == null).map((r) => ({ claseId: r.clase_id, alumno: r.alumno, fecha: r.fecha })),
        clasesHoy: (await clasesEntre(db, usuario, hoy, hoy)).filter((c) => c.estado !== 'libre' && c.estado !== 'cancelada').length,
        consultas: consultas.map((c) => ({ id: c.id, tutor: c.tutor, alumno: c.alumno, estado: c.estado })),
      },
      hoy,
    );
  }
  const hijos = await hijosDeTutor(db, usuarioId, hoy);
  const proximas = (await clasesEntre(db, usuario, hoy, sumarDias(hoy, 1))).filter((c) => c.estado === 'pendiente');
  return avisosTutor(
    {
      hijos: hijos.map((h) => ({ alumnoId: h.id, nombre: h.nombre.split(' ')[0], paqueteId: h.modalidad === 'paquete' ? h.paquete_id : null, saldo: saldoAlumno(h) })),
      proximas: proximas.map((c) => ({ claseId: c.id, alumnoId: c.alumno_id, alumno: c.alumno.split(' ')[0], fecha: c.fecha, hora: c.hora })),
      notas: (await listarNotas(db, usuario)).slice(0, 20).map((n) => ({ id: n.id, alumno: n.alumno.split(' ')[0], fecha: n.fecha })),
      consultas: consultas.map((c) => ({ id: c.id, alumno: c.alumno, estado: c.estado })),
    },
    hoy,
  );
}

/** Notificaciones del teléfono a programar para la cuenta (la semana que viene). */
export async function calcularRecordatorios(db: SQLiteDatabase, usuarioId: number, rol: Rol, hoy = hoyISO()): Promise<Recordatorio[]> {
  if (rol === 'profesor') await asegurarAgenda(db, usuarioId, hoy, sumarDias(hoy, 7), hoy);
  const clases = (await clasesEntre(db, { id: usuarioId, rol }, hoy, sumarDias(hoy, 7))).filter((c) => c.estado === 'pendiente');
  return recordatorios(clases.map((c) => ({ id: c.id, alumno: c.alumno.split(' ')[0], fecha: c.fecha, hora: c.hora })), rol, hoy);
}

/** Guarda los avisos nuevos (los ya conocidos se ignoran) y devuelve la lista sin archivar. */
export async function sincronizarAvisos(db: SQLiteDatabase, usuarioId: number, nuevos: AvisoNuevo[]): Promise<FilaAviso[]> {
  const f = ahora();
  for (const a of nuevos) {
    await db.runAsync('INSERT OR IGNORE INTO avisos (usuario_id, clave, tipo, titulo, mensaje, ruta, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?)', usuarioId, a.clave, a.tipo, a.titulo, a.mensaje, a.ruta, f);
  }
  return listarAvisos(db, usuarioId);
}

export function listarAvisos(db: SQLiteDatabase, usuarioId: number): Promise<FilaAviso[]> {
  return db.getAllAsync<FilaAviso>('SELECT id, clave, tipo, titulo, mensaje, ruta, creado_en, leido_en FROM avisos WHERE usuario_id = ? AND archivado = 0 ORDER BY creado_en DESC, id DESC', usuarioId);
}

export async function marcarAviso(db: SQLiteDatabase, usuarioId: number, id: number, leido: boolean): Promise<void> {
  await db.runAsync('UPDATE avisos SET leido_en = ? WHERE id = ? AND usuario_id = ?', leido ? ahora() : null, id, usuarioId);
}

export async function marcarTodosLeidos(db: SQLiteDatabase, usuarioId: number): Promise<number> {
  return (await db.runAsync('UPDATE avisos SET leido_en = ? WHERE usuario_id = ? AND leido_en IS NULL AND archivado = 0', ahora(), usuarioId)).changes;
}

/** Archivar oculta el aviso (y no vuelve: la clave sigue guardada). Se puede deshacer. */
export async function archivarAviso(db: SQLiteDatabase, usuarioId: number, id: number, archivado: boolean): Promise<void> {
  await db.runAsync('UPDATE avisos SET archivado = ?, leido_en = COALESCE(leido_en, ?) WHERE id = ? AND usuario_id = ?', archivado ? 1 : 0, ahora(), id, usuarioId);
}
