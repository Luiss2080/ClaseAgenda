/** Alumnos del profesor (alta, edición, archivo, favoritos, borrado) y acceso del tutor. */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { Alumno, AlumnoResumen, FormAlumno } from '../lib/alumnos';
import { validarAlumno, valoresAlumno } from '../lib/alumnos';
import { elegirPaquete, type PaqueteConUso } from '../lib/clases';
import { hoyISO } from '../lib/format';
import { validarClave, validarUsuario } from '../lib/roles';
import { buscarUsuario, crearUsuario, MENSAJE_USUARIO_EXISTE, type Usuario } from './cuentas';

export type PaqueteFila = PaqueteConUso & { alumno_id: number; precio: number; pagado: number; ofrecido_en: string | null; avisado_en: string | null };

/** Paquetes con lo usado (clases que descontaron) y lo pagado, de los alumnos indicados por la condición. */
export function paquetesCon(db: SQLiteDatabase, condicion: string, ...args: (number | string)[]): Promise<PaqueteFila[]> {
  return db.getAllAsync<PaqueteFila>(
    `SELECT p.*, (SELECT COUNT(*) FROM asistencias s WHERE s.paquete_id = p.id AND s.descuenta = 1) AS usadas,
       (SELECT COALESCE(SUM(g.monto), 0) FROM pagos g WHERE g.paquete_id = p.id) AS pagado
     FROM paquetes p WHERE ${condicion} ORDER BY p.creado_en, p.id`,
    ...args,
  );
}

/** Paquete que se muestra: el que paga la próxima clase o, si no hay, el último vendido. */
export function paqueteActual<T extends PaqueteConUso>(paquetes: T[], hoy: string): T | null {
  return (elegirPaquete(paquetes, hoy) as T | null) ?? paquetes[paquetes.length - 1] ?? null;
}

async function resumir(db: SQLiteDatabase, alumnos: (Alumno & { tutor_usuario: string | null })[], hoy: string): Promise<AlumnoResumen[]> {
  if (!alumnos.length) return [];
  const ids = alumnos.map((a) => a.id).join(',');
  const paquetes = await paquetesCon(db, `p.alumno_id IN (${ids})`);
  const extra = await db.getAllAsync<{ id: number; por_cobrar: number; proxima_fecha: string | null; proxima_hora: string | null; horarios: number }>(
    `SELECT a.id,
       (SELECT COUNT(*) FROM asistencias s JOIN clases c ON c.id = s.clase_id WHERE c.alumno_id = a.id AND s.descuenta = 1 AND s.paquete_id IS NULL) AS por_cobrar,
       (SELECT c.fecha FROM clases c WHERE c.alumno_id = a.id AND c.estado = 'pendiente' AND c.fecha >= ? ORDER BY c.fecha, c.hora LIMIT 1) AS proxima_fecha,
       (SELECT c.hora FROM clases c WHERE c.alumno_id = a.id AND c.estado = 'pendiente' AND c.fecha >= ? ORDER BY c.fecha, c.hora LIMIT 1) AS proxima_hora,
       (SELECT COUNT(*) FROM horarios h WHERE h.alumno_id = a.id) AS horarios
     FROM alumnos a WHERE a.id IN (${ids})`,
    hoy,
    hoy,
  );
  const porId = new Map(extra.map((e) => [e.id, e]));
  return alumnos.map((a) => {
    const p = paqueteActual(
      paquetes.filter((x) => x.alumno_id === a.id),
      hoy,
    );
    const e = porId.get(a.id);
    return {
      ...a,
      paquete_id: p?.id ?? null,
      paquete_clases: p?.clases ?? null,
      paquete_usadas: p?.usadas ?? null,
      paquete_vence: p?.vence ?? null,
      por_cobrar: a.modalidad === 'paquete' ? (e?.por_cobrar ?? 0) : 0,
      proxima_fecha: e?.proxima_fecha ?? null,
      proxima_hora: e?.proxima_hora ?? null,
      horarios: e?.horarios ?? 0,
    };
  });
}

const SELECT = 'SELECT a.*, u.usuario AS tutor_usuario FROM alumnos a LEFT JOIN usuarios u ON u.id = a.tutor_id';

export async function listarAlumnos(db: SQLiteDatabase, profesorId: number, hoy = hoyISO()): Promise<AlumnoResumen[]> {
  return resumir(db, await db.getAllAsync(`${SELECT} WHERE a.profesor_id = ? ORDER BY a.nombre`, profesorId), hoy);
}

export async function hijosDeTutor(db: SQLiteDatabase, tutorId: number, hoy = hoyISO()): Promise<AlumnoResumen[]> {
  return resumir(db, await db.getAllAsync(`${SELECT} WHERE a.tutor_id = ? AND a.activo = 1 ORDER BY a.nombre`, tutorId), hoy);
}

/** El alumno, si la cuenta puede verlo: el profesor dueño o su tutor. */
export async function obtenerAlumno(db: SQLiteDatabase, usuario: Pick<Usuario, 'id' | 'rol'>, id: number, hoy = hoyISO()): Promise<AlumnoResumen | null> {
  const col = usuario.rol === 'profesor' ? 'a.profesor_id' : 'a.tutor_id';
  const fila = await db.getFirstAsync<Alumno & { tutor_usuario: string | null }>(`${SELECT} WHERE a.id = ? AND ${col} = ?`, id, usuario.id);
  return fila ? ((await resumir(db, [fila], hoy))[0] ?? null) : null;
}

/** Comprueba que el alumno sea del profesor; si no, lanza un error claro. */
export async function exigirAlumno(db: SQLiteDatabase, profesorId: number, alumnoId: number): Promise<Alumno> {
  const a = await db.getFirstAsync<Alumno>('SELECT * FROM alumnos WHERE id = ? AND profesor_id = ?', alumnoId, profesorId);
  if (!a) throw new Error('Ese alumno no es tuyo o ya no existe');
  return a;
}

export async function crearAlumno(db: SQLiteDatabase, profesorId: number, d: FormAlumno): Promise<number> {
  const e = Object.values(validarAlumno(d))[0];
  if (e) throw new Error(e);
  const v = valoresAlumno(d);
  const r = await db.runAsync(
    `INSERT INTO alumnos (nombre, telefono, materia, nivel, modalidad, mensualidad, clases_paquete, precio_paquete, tutor_nombre, tutor_telefono, nota, profesor_id, creado_en)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    v.nombre, v.telefono, v.materia, v.nivel, v.modalidad, v.mensualidad, v.clases_paquete, v.precio_paquete, v.tutor_nombre, v.tutor_telefono, v.nota, profesorId, new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

export async function actualizarAlumno(db: SQLiteDatabase, profesorId: number, id: number, d: FormAlumno): Promise<void> {
  const e = Object.values(validarAlumno(d))[0];
  if (e) throw new Error(e);
  await exigirAlumno(db, profesorId, id);
  const v = valoresAlumno(d);
  await db.runAsync(
    `UPDATE alumnos SET nombre = ?, telefono = ?, materia = ?, nivel = ?, modalidad = ?, mensualidad = ?, clases_paquete = ?, precio_paquete = ?, tutor_nombre = ?, tutor_telefono = ?, nota = ? WHERE id = ?`,
    v.nombre, v.telefono, v.materia, v.nivel, v.modalidad, v.mensualidad, v.clases_paquete, v.precio_paquete, v.tutor_nombre, v.tutor_telefono, v.nota, id,
  );
}

/** Archivar saca al alumno de la agenda (y borra sus clases futuras sin marcar); se puede reactivar. */
export async function archivarAlumno(db: SQLiteDatabase, profesorId: number, id: number, archivar: boolean, hoy = hoyISO()): Promise<void> {
  await exigirAlumno(db, profesorId, id);
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE alumnos SET activo = ? WHERE id = ?', archivar ? 0 : 1, id);
    if (archivar) await db.runAsync("DELETE FROM clases WHERE alumno_id = ? AND estado = 'pendiente' AND fecha >= ?", id, hoy);
  });
}

export async function alternarFavorito(db: SQLiteDatabase, profesorId: number, id: number): Promise<boolean> {
  const a = await exigirAlumno(db, profesorId, id);
  await db.runAsync('UPDATE alumnos SET favorito = ? WHERE id = ?', a.favorito ? 0 : 1, id);
  return !a.favorito;
}

/** Borra al alumno con todo lo suyo (horarios, clases, asistencias, notas, paquetes, pagos y consultas). */
export async function borrarAlumno(db: SQLiteDatabase, profesorId: number, id: number): Promise<void> {
  await exigirAlumno(db, profesorId, id);
  await db.runAsync('DELETE FROM alumnos WHERE id = ?', id);
}

export type ResultadoAcceso = { ok: true; usuario: string } | { ok: false; error: string; campo?: 'usuario' | 'clave' };

/**
 * Da acceso de solo lectura al tutor: crea su cuenta (rol tutor, dependiente del profesor) o, si el usuario ya
 * es un tutor de este profesor, le suma este hijo.
 */
export async function darAccesoTutor(db: SQLiteDatabase, profesorId: number, alumnoId: number, d: { usuario: string; clave: string; nombre: string; telefono: string | null }): Promise<ResultadoAcceso> {
  const a = await exigirAlumno(db, profesorId, alumnoId);
  const eu = validarUsuario(d.usuario);
  if (eu) return { ok: false, error: eu, campo: 'usuario' };
  const existente = await buscarUsuario(db, d.usuario);
  if (existente) {
    if (existente.rol !== 'tutor' || existente.profesor_id !== profesorId) return { ok: false, error: MENSAJE_USUARIO_EXISTE, campo: 'usuario' };
    await db.runAsync('UPDATE alumnos SET tutor_id = ? WHERE id = ?', existente.id, alumnoId);
    return { ok: true, usuario: existente.usuario };
  }
  const ec = validarClave(d.clave);
  if (ec) return { ok: false, error: ec, campo: 'clave' };
  const id = await crearUsuario(db, { usuario: d.usuario, clave: d.clave, nombre: d.nombre.trim() || a.tutor_nombre || `Tutor de ${a.nombre}`, rol: 'tutor', telefono: d.telefono ?? a.tutor_telefono, profesorId });
  await db.runAsync('UPDATE alumnos SET tutor_id = ? WHERE id = ?', id, alumnoId);
  return { ok: true, usuario: d.usuario.trim() };
}

/** Quita el acceso del tutor a este alumno; si ya no tiene hijos, se borra su cuenta. */
export async function quitarAccesoTutor(db: SQLiteDatabase, profesorId: number, alumnoId: number): Promise<void> {
  const a = await exigirAlumno(db, profesorId, alumnoId);
  if (a.tutor_id == null) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE alumnos SET tutor_id = NULL WHERE id = ?', alumnoId);
    const quedan = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM alumnos WHERE tutor_id = ?', a.tutor_id);
    if (!quedan?.n) await db.runAsync("DELETE FROM usuarios WHERE id = ? AND rol = 'tutor'", a.tutor_id);
  });
}
