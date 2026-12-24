/**
 * Marcado de asistencia y reposiciones (HU-03) con el descuento del paquete (HU-02, RP-02, RP-03) y el aviso
 * de renovación una sola vez por paquete (HU-06, RP-06).
 */
import type { SQLiteDatabase } from 'expo-sqlite';

import { debeAvisarRenovacion, elegirPaquete, reglaMarca, saldoDe, type EstadoMarca } from '../lib/clases';
import { hoyISO } from '../lib/format';
import { exigirAlumno, paquetesCon } from './alumnos';
import { obtenerClase, type ClaseAgenda } from './agenda';

export type ResultadoMarca = {
  /** Saldo del paquete que pagó la clase después de marcar (null si no descontó o es mensual). */
  saldo: number | null;
  /** RP-02: la clase descontaba pero no había saldo; queda por cobrar. */
  sinSaldo: boolean;
  /** RP-06: es la primera vez que este paquete llega al umbral (se avisa una sola vez). */
  avisarRenovacion: { paqueteId: number; saldo: number } | null;
  reposicion: boolean;
};

/** Marca de un solo saque (o cambia) la asistencia de una clase. */
export async function marcarClase(db: SQLiteDatabase, profesorId: number, claseId: number, estado: EstadoMarca): Promise<ResultadoMarca> {
  const clase = await obtenerClase(db, { id: profesorId, rol: 'profesor' }, claseId);
  if (!clase) throw new Error('La clase ya no existe');
  const alumno = await exigirAlumno(db, profesorId, clase.alumno_id);
  const repo = await db.getFirstAsync<{ id: number; nueva_clase_id: number | null }>('SELECT id, nueva_clase_id FROM reposiciones WHERE clase_id = ?', claseId);
  const regla = reglaMarca(estado);
  if (repo?.nueva_clase_id && !regla.reposicion) throw new Error('Esta clase ya tiene su reposición programada. Borra la reposición antes de cambiar la asistencia');

  const resultado: ResultadoMarca = { saldo: null, sinSaldo: false, avisarRenovacion: null, reposicion: regla.reposicion };
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM asistencias WHERE clase_id = ?', claseId);
    if (!regla.reposicion && repo) await db.runAsync('DELETE FROM reposiciones WHERE id = ?', repo.id);
    const descuenta = regla.descuenta && alumno.modalidad === 'paquete';
    let paqueteId: number | null = null;
    if (descuenta) {
      const p = elegirPaquete(await paquetesCon(db, 'p.alumno_id = ?', alumno.id), clase.fecha);
      if (p) {
        paqueteId = p.id;
        resultado.saldo = saldoDe({ clases: p.clases, usadas: p.usadas + 1 });
        if (debeAvisarRenovacion({ clases: p.clases, usadas: p.usadas + 1, avisado_en: p.avisado_en })) {
          // RP-06: el UPDATE solo cambia si todavía no se avisó; así no se avisa dos veces.
          const r = await db.runAsync('UPDATE paquetes SET avisado_en = ? WHERE id = ? AND avisado_en IS NULL', new Date().toISOString(), p.id);
          if (r.changes) resultado.avisarRenovacion = { paqueteId: p.id, saldo: resultado.saldo };
        }
      } else resultado.sinSaldo = true;
    }
    await db.runAsync('INSERT INTO asistencias (clase_id, estado, descuenta, paquete_id, registrado_en) VALUES (?, ?, ?, ?, ?)', claseId, estado, descuenta ? 1 : 0, paqueteId, new Date().toISOString());
    if (regla.reposicion && !repo) await db.runAsync('INSERT INTO reposiciones (clase_id, creado_en) VALUES (?, ?)', claseId, new Date().toISOString());
    await db.runAsync('UPDATE clases SET estado = ? WHERE id = ?', estado, claseId);
  });
  return resultado;
}

/** Vuelve la clase a «sin marcar» (deshacer). La reposición pendiente sin programar se quita. */
export async function desmarcarClase(db: SQLiteDatabase, profesorId: number, claseId: number): Promise<void> {
  const clase = await obtenerClase(db, { id: profesorId, rol: 'profesor' }, claseId);
  if (!clase) return;
  const repo = await db.getFirstAsync<{ nueva_clase_id: number | null }>('SELECT nueva_clase_id FROM reposiciones WHERE clase_id = ?', claseId);
  if (repo?.nueva_clase_id) throw new Error('Esta clase ya tiene su reposición programada. Borra la reposición antes de desmarcar');
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM asistencias WHERE clase_id = ?', claseId);
    await db.runAsync('DELETE FROM reposiciones WHERE clase_id = ?', claseId);
    await db.runAsync("UPDATE clases SET estado = 'pendiente' WHERE id = ?", claseId);
  });
}

export type ReposicionPendiente = { id: number; clase_id: number; alumno_id: number; alumno: string; materia: string | null; fecha: string; hora: string; duracion_min: number; estado: string; programada: string | null; nueva_clase_id: number | null };

/** Reposiciones del profesor: pendientes de programar primero, luego las ya programadas sin dictar. */
export function reposiciones(db: SQLiteDatabase, profesorId: number): Promise<ReposicionPendiente[]> {
  return db.getAllAsync<ReposicionPendiente>(
    `SELECT r.id, r.clase_id, c.alumno_id, a.nombre AS alumno, a.materia, c.fecha, c.hora, c.duracion_min, c.estado, r.fecha AS programada, r.nueva_clase_id
     FROM reposiciones r JOIN clases c ON c.id = r.clase_id JOIN alumnos a ON a.id = c.alumno_id
     LEFT JOIN clases n ON n.id = r.nueva_clase_id
     WHERE a.profesor_id = ? AND a.activo = 1 AND (r.nueva_clase_id IS NULL OR n.estado = 'pendiente')
     ORDER BY r.nueva_clase_id IS NOT NULL, c.fecha`,
    profesorId,
  );
}

/** Clases pasadas (o de hoy ya empezadas) que todavía no se marcaron. */
export function sinMarcar(db: SQLiteDatabase, profesorId: number, hoy = hoyISO()): Promise<ClaseAgenda[]> {
  return db.getAllAsync<ClaseAgenda>(
    `SELECT c.*, a.nombre AS alumno, a.materia, a.telefono, a.tutor_nombre, a.tutor_telefono, NULL AS nota_id
     FROM clases c JOIN alumnos a ON a.id = c.alumno_id
     WHERE a.profesor_id = ? AND a.activo = 1 AND c.estado = 'pendiente' AND c.fecha < ? ORDER BY c.fecha DESC, c.hora DESC LIMIT 200`,
    profesorId,
    hoy,
  );
}

/** Al vender un paquete, las clases dictadas sin saldo (por cobrar) pasan a pagarse con él, las más viejas primero. */
export async function asignarPorCobrar(db: SQLiteDatabase, alumnoId: number, paqueteId: number, cupo: number): Promise<number> {
  const pendientes = await db.getAllAsync<{ id: number }>(
    'SELECT s.id FROM asistencias s JOIN clases c ON c.id = s.clase_id WHERE c.alumno_id = ? AND s.descuenta = 1 AND s.paquete_id IS NULL ORDER BY c.fecha, c.hora LIMIT ?',
    alumnoId,
    cupo,
  );
  for (const p of pendientes) await db.runAsync('UPDATE asistencias SET paquete_id = ? WHERE id = ?', paqueteId, p.id);
  return pendientes.length;
}

/** Marca varias clases del día de una vez (por ejemplo, todas presentes). */
export async function marcarVarias(db: SQLiteDatabase, profesorId: number, ids: number[], estado: EstadoMarca): Promise<ResultadoMarca[]> {
  const res: ResultadoMarca[] = [];
  for (const id of ids) res.push(await marcarClase(db, profesorId, id, estado));
  return res;
}

/** Reposición que generó una clase (falta con aviso o cancelada), si la hay. */
export function reposicionDeClase(db: SQLiteDatabase, claseId: number): Promise<{ id: number; fecha: string | null; nueva_clase_id: number | null } | null> {
  return db.getFirstAsync('SELECT id, fecha, nueva_clase_id FROM reposiciones WHERE clase_id = ?', claseId);
}
