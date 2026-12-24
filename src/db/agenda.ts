/** Horarios fijos y clases (HU-01): la agenda se arma desde los horarios y avisa los cruces (RP-01). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { buscarCruces, DIAS_ADELANTE, fechasDeHorario, normalizarHora, validarBloque, type Bloque } from '../lib/agenda';
import type { EstadoClase } from '../lib/clases';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import type { Usuario } from './cuentas';
import { exigirAlumno } from './alumnos';

export type Horario = { id: number; alumno_id: number; dia: number; hora: string; duracion: number; desde: string };
export type HorarioConAlumno = Horario & { alumno: string; materia: string | null };

export type ClaseAgenda = {
  id: number;
  alumno_id: number;
  alumno: string;
  materia: string | null;
  telefono: string | null;
  tutor_nombre: string | null;
  tutor_telefono: string | null;
  fecha: string;
  hora: string;
  duracion_min: number;
  estado: EstadoClase;
  tema: string | null;
  horario_id: number | null;
  reposicion_id: number | null;
  nota_id: number | null;
};

export type Cruce = Bloque & { id: number };
export type ResultadoBloque = { ok: true; id: number } | { ok: false; error: string; campo?: string } | { ok: false; cruces: Cruce[] };

const primerError = (e: object) => Object.entries(e)[0] as [string, string] | undefined;

export function horariosDeAlumno(db: SQLiteDatabase, alumnoId: number): Promise<Horario[]> {
  return db.getAllAsync<Horario>('SELECT * FROM horarios WHERE alumno_id = ? ORDER BY dia, hora', alumnoId);
}

export function horariosDelProfesor(db: SQLiteDatabase, profesorId: number): Promise<HorarioConAlumno[]> {
  return db.getAllAsync<HorarioConAlumno>(
    'SELECT h.*, a.nombre AS alumno, a.materia FROM horarios h JOIN alumnos a ON a.id = h.alumno_id WHERE a.profesor_id = ? AND a.activo = 1 ORDER BY h.dia, h.hora',
    profesorId,
  );
}

/** Crea las clases que faltan entre dos fechas desde los horarios fijos (sin pasar de 5 semanas adelante). */
export async function asegurarAgenda(db: SQLiteDatabase, profesorId: number, desde: string, hasta: string, hoy = hoyISO()): Promise<void> {
  const limite = sumarDias(hoy, DIAS_ADELANTE);
  const fin = hasta < limite ? hasta : limite;
  if (fin < desde) return;
  const horarios = await horariosDelProfesor(db, profesorId);
  const ahora = new Date().toISOString();
  for (const h of horarios) {
    for (const f of fechasDeHorario(h, desde, fin)) {
      await db.runAsync(
        "INSERT OR IGNORE INTO clases (alumno_id, fecha, hora, duracion_min, estado, horario_id, creado_en) VALUES (?, ?, ?, ?, 'pendiente', ?, ?)",
        h.alumno_id, f, h.hora, h.duracion, h.id, ahora,
      );
    }
  }
}

/** Guarda un horario fijo; si se cruza con otro y no se pidió forzar, devuelve los cruces (RP-01). */
export async function guardarHorario(db: SQLiteDatabase, profesorId: number, d: { id?: number; alumnoId: number | null; dia: number | null; hora: string; duracion: number }, forzar = false, hoy = hoyISO()): Promise<ResultadoBloque> {
  const e = primerError(validarBloque({ alumnoId: d.alumnoId, dia: d.dia, hora: d.hora, duracion: d.duracion }));
  if (e) return { ok: false, campo: e[0], error: e[1] };
  await exigirAlumno(db, profesorId, d.alumnoId!);
  const hora = normalizarHora(d.hora)!;
  if (!forzar) {
    const mismos = (await horariosDelProfesor(db, profesorId)).filter((h) => h.dia === d.dia).map((h) => ({ id: h.id, alumno: h.alumno, hora: h.hora, duracion: h.duracion }));
    const cruces = buscarCruces({ id: d.id, hora, duracion: d.duracion }, mismos);
    if (cruces.length) return { ok: false, cruces };
  }
  let id = d.id ?? 0;
  await db.withTransactionAsync(async () => {
    if (d.id) {
      await db.runAsync("DELETE FROM clases WHERE horario_id = ? AND estado = 'pendiente' AND fecha >= ?", d.id, hoy);
      await db.runAsync('UPDATE horarios SET dia = ?, hora = ?, duracion = ?, desde = ? WHERE id = ?', d.dia, hora, d.duracion, hoy, d.id);
    } else {
      id = (await db.runAsync('INSERT INTO horarios (alumno_id, dia, hora, duracion, desde) VALUES (?, ?, ?, ?, ?)', d.alumnoId, d.dia, hora, d.duracion, hoy)).lastInsertRowId;
    }
  });
  return { ok: true, id };
}

/** Borra el horario y sus clases futuras sin marcar; las pasadas quedan en el historial. */
export async function borrarHorario(db: SQLiteDatabase, profesorId: number, id: number, hoy = hoyISO()): Promise<void> {
  const h = await db.getFirstAsync<Horario>('SELECT h.* FROM horarios h JOIN alumnos a ON a.id = h.alumno_id WHERE h.id = ? AND a.profesor_id = ?', id, profesorId);
  if (!h) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM clases WHERE horario_id = ? AND estado = 'pendiente' AND fecha >= ?", id, hoy);
    await db.runAsync('DELETE FROM horarios WHERE id = ?', id);
  });
}

const SELECT_CLASE = `SELECT c.*, a.nombre AS alumno, a.materia, a.telefono, a.tutor_nombre, a.tutor_telefono, n.id AS nota_id
  FROM clases c JOIN alumnos a ON a.id = c.alumno_id LEFT JOIN notas n ON n.clase_id = c.id`;

/** Clases del profesor (o de los hijos del tutor) entre dos fechas, en orden. */
export function clasesEntre(db: SQLiteDatabase, usuario: Pick<Usuario, 'id' | 'rol'>, desde: string, hasta: string): Promise<ClaseAgenda[]> {
  const col = usuario.rol === 'profesor' ? 'a.profesor_id' : 'a.tutor_id';
  return db.getAllAsync<ClaseAgenda>(`${SELECT_CLASE} WHERE ${col} = ? AND c.fecha BETWEEN ? AND ? ORDER BY c.fecha, c.hora`, usuario.id, desde, hasta);
}

export function clasesDeAlumno(db: SQLiteDatabase, alumnoId: number): Promise<ClaseAgenda[]> {
  return db.getAllAsync<ClaseAgenda>(`${SELECT_CLASE} WHERE c.alumno_id = ? ORDER BY c.fecha DESC, c.hora DESC`, alumnoId);
}

export function obtenerClase(db: SQLiteDatabase, usuario: Pick<Usuario, 'id' | 'rol'>, id: number): Promise<ClaseAgenda | null> {
  const col = usuario.rol === 'profesor' ? 'a.profesor_id' : 'a.tutor_id';
  return db.getFirstAsync<ClaseAgenda>(`${SELECT_CLASE} WHERE c.id = ? AND ${col} = ?`, id, usuario.id);
}

/** Clases de una fecha que ocupan el horario (las canceladas y los feriados no cuentan para los cruces). */
async function ocupadas(db: SQLiteDatabase, profesorId: number, fecha: string, sinId?: number): Promise<Cruce[]> {
  const filas = await clasesEntre(db, { id: profesorId, rol: 'profesor' }, fecha, fecha);
  return filas.filter((c) => c.id !== sinId && c.estado !== 'cancelada' && c.estado !== 'libre').map((c) => ({ id: c.id, alumno: c.alumno, hora: c.hora, duracion: c.duracion_min }));
}

export type DatosClase = { id?: number; alumnoId: number | null; fecha: string; hora: string; duracion: number; tema: string; reposicionId?: number | null };

/** Programa (o reprograma) una clase suelta; avisa si se cruza con otra del mismo día (RP-01). */
export async function guardarClase(db: SQLiteDatabase, profesorId: number, d: DatosClase, forzar = false): Promise<ResultadoBloque> {
  const e = primerError(validarBloque({ alumnoId: d.alumnoId, fecha: d.fecha, hora: d.hora, duracion: d.duracion }));
  if (e) return { ok: false, campo: e[0], error: e[1] };
  await exigirAlumno(db, profesorId, d.alumnoId!);
  const hora = normalizarHora(d.hora)!;
  const fecha = d.fecha.trim();
  if (!forzar) {
    const cruces = buscarCruces({ hora, duracion: d.duracion }, await ocupadas(db, profesorId, fecha, d.id));
    if (cruces.length) return { ok: false, cruces };
  }
  const tema = d.tema.trim() || null;
  if (d.id) {
    const previa = await obtenerClase(db, { id: profesorId, rol: 'profesor' }, d.id);
    if (!previa) return { ok: false, error: 'La clase ya no existe' };
    if (previa.estado !== 'pendiente') return { ok: false, error: 'Solo se puede reprogramar una clase sin marcar' };
    if (previa.horario_id != null && (previa.fecha !== fecha || previa.hora !== hora)) return { ok: false, error: 'Es una clase de un horario fijo: cancélala y programa una reposición' };
    await db.runAsync('UPDATE clases SET fecha = ?, hora = ?, duracion_min = ?, tema = ? WHERE id = ?', fecha, hora, d.duracion, tema, d.id);
    return { ok: true, id: d.id };
  }
  let id = 0;
  await db.withTransactionAsync(async () => {
    id = (await db.runAsync("INSERT INTO clases (alumno_id, fecha, hora, duracion_min, estado, tema, reposicion_id, creado_en) VALUES (?, ?, ?, ?, 'pendiente', ?, ?, ?)", d.alumnoId, fecha, hora, d.duracion, tema, d.reposicionId ?? null, new Date().toISOString())).lastInsertRowId;
    if (d.reposicionId) await db.runAsync('UPDATE reposiciones SET fecha = ?, nueva_clase_id = ? WHERE id = ?', fecha, id, d.reposicionId);
  });
  return { ok: true, id };
}

/** Borra una clase suelta sin marcar. Las de un horario fijo no se borran: se marcan como feriado o se cancelan. */
export async function borrarClase(db: SQLiteDatabase, profesorId: number, id: number): Promise<void> {
  const c = await obtenerClase(db, { id: profesorId, rol: 'profesor' }, id);
  if (!c) return;
  if (c.horario_id != null) throw new Error('Es una clase de un horario fijo: márcala como feriado o cancélala');
  if (c.estado !== 'pendiente') throw new Error('La clase ya está marcada: desmárcala antes de borrarla');
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE reposiciones SET fecha = NULL, nueva_clase_id = NULL WHERE nueva_clase_id = ?', id);
    await db.runAsync('DELETE FROM clases WHERE id = ?', id);
  });
}
