/** Paquetes con saldo (HU-02), pagos y mensualidades, y la lista «Por renovar» (HU-06). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { numero, saldoDe, UMBRAL_RENOVAR, validarPaquete } from '../lib/clases';
import { estadoMensualidad, validarPago, type EstadoCobro } from '../lib/cobros';
import { hoyISO } from '../lib/format';
import { periodoDe } from '../lib/agenda';
import { exigirAlumno, paqueteActual, paquetesCon, type PaqueteFila } from './alumnos';
import { asignarPorCobrar } from './asistencia';

export type PaqueteConAlumno = PaqueteFila & { alumno: string; materia: string | null; tutor_nombre: string | null; tutor_telefono: string | null; telefono: string | null; activo: number };

export function paquetesDeAlumno(db: SQLiteDatabase, alumnoId: number): Promise<PaqueteFila[]> {
  return paquetesCon(db, 'p.alumno_id = ?', alumnoId);
}

/** Todos los paquetes del profesor con su alumno (del más nuevo al más viejo). */
export async function paquetesDelProfesor(db: SQLiteDatabase, profesorId: number): Promise<PaqueteConAlumno[]> {
  const paquetes = await paquetesCon(db, 'p.alumno_id IN (SELECT id FROM alumnos WHERE profesor_id = ?)', profesorId);
  const alumnos = await db.getAllAsync<{ id: number; nombre: string; materia: string | null; tutor_nombre: string | null; tutor_telefono: string | null; telefono: string | null; activo: number }>(
    'SELECT id, nombre, materia, tutor_nombre, tutor_telefono, telefono, activo FROM alumnos WHERE profesor_id = ?',
    profesorId,
  );
  const porId = new Map(alumnos.map((a) => [a.id, a]));
  return paquetes
    .map((p) => {
      const a = porId.get(p.alumno_id)!;
      return { ...p, alumno: a.nombre, materia: a.materia, tutor_nombre: a.tutor_nombre, tutor_telefono: a.tutor_telefono, telefono: a.telefono, activo: a.activo };
    })
    .reverse();
}

export type DatosPaquete = { alumnoId: number | null; clases: string; precio: string; vence: string; pago: string; metodo: string };

/** Vende un paquete; si se indica un pago lo registra, y las clases dictadas sin saldo pasan a este paquete. */
export async function venderPaquete(db: SQLiteDatabase, profesorId: number, d: DatosPaquete, hoy = hoyISO()): Promise<{ id: number; asignadas: number }> {
  const e = Object.values(validarPaquete(d, hoy))[0];
  if (e) throw new Error(e);
  await exigirAlumno(db, profesorId, d.alumnoId!);
  const clases = Number(d.clases);
  const precio = numero(d.precio) ?? 0;
  const pago = numero(d.pago) ?? 0;
  let id = 0;
  let asignadas = 0;
  await db.withTransactionAsync(async () => {
    id = (await db.runAsync('INSERT INTO paquetes (alumno_id, clases, precio, vence, creado_en) VALUES (?, ?, ?, ?, ?)', d.alumnoId, clases, precio, d.vence.trim() || null, new Date().toISOString())).lastInsertRowId;
    if (pago > 0) await db.runAsync('INSERT INTO pagos (alumno_id, periodo, monto, fecha, paquete_id, metodo) VALUES (?, ?, ?, ?, ?, ?)', d.alumnoId, periodoDe(hoy), pago, hoy, id, d.metodo);
    asignadas = await asignarPorCobrar(db, d.alumnoId!, id, clases);
  });
  return { id, asignadas };
}

async function exigirPaquete(db: SQLiteDatabase, profesorId: number, id: number): Promise<PaqueteFila> {
  const p = (await paquetesCon(db, 'p.id = ? AND p.alumno_id IN (SELECT id FROM alumnos WHERE profesor_id = ?)', id, profesorId))[0];
  if (!p) throw new Error('Ese paquete ya no existe');
  return p;
}

/** Corrige un paquete. RP-02: no se puede dejar con menos clases de las ya usadas. */
export async function editarPaquete(db: SQLiteDatabase, profesorId: number, id: number, d: { clases: string; precio: string; vence: string }): Promise<void> {
  const p = await exigirPaquete(db, profesorId, id);
  // Un vencimiento que no cambió se acepta aunque ya haya pasado.
  const venceIgual = (d.vence.trim() || null) === p.vence;
  const e = Object.values(validarPaquete({ alumnoId: p.alumno_id, clases: d.clases, precio: d.precio, vence: d.vence, pago: '' }, venceIgual ? '0000-01-01' : hoyISO()))[0];
  if (e) throw new Error(e);
  const clases = Number(d.clases);
  if (clases < p.usadas) throw new Error(`El saldo no queda negativo: ya se usaron ${p.usadas} clases de este paquete`);
  const precio = numero(d.precio) ?? 0;
  if (precio < p.pagado) throw new Error('El precio no puede ser menor a lo ya pagado');
  await db.runAsync('UPDATE paquetes SET clases = ?, precio = ?, vence = ?, avisado_en = CASE WHEN ? - ? > ? THEN NULL ELSE avisado_en END WHERE id = ?', clases, precio, d.vence.trim() || null, clases, p.usadas, UMBRAL_RENOVAR, id);
}

/** Borra el paquete: sus pagos se borran y las clases que pagó quedan por cobrar. */
export async function borrarPaquete(db: SQLiteDatabase, profesorId: number, id: number): Promise<void> {
  await exigirPaquete(db, profesorId, id);
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM pagos WHERE paquete_id = ?', id);
    await db.runAsync('DELETE FROM paquetes WHERE id = ?', id);
  });
}

export type PorRenovar = PaqueteConAlumno & { saldo: number };

/** HU-06: alumnos activos de paquete cuyo paquete actual tiene dos clases o menos. */
export async function porRenovar(db: SQLiteDatabase, profesorId: number, hoy = hoyISO()): Promise<PorRenovar[]> {
  const todos = await paquetesDelProfesor(db, profesorId);
  const modalidad = new Map((await db.getAllAsync<{ id: number; modalidad: string }>('SELECT id, modalidad FROM alumnos WHERE profesor_id = ?', profesorId)).map((a) => [a.id, a.modalidad]));
  const res: PorRenovar[] = [];
  for (const alumnoId of new Set(todos.map((p) => p.alumno_id))) {
    const lista = todos.filter((p) => p.alumno_id === alumnoId).reverse();
    const actual = paqueteActual(lista, hoy);
    if (!actual || !actual.activo || modalidad.get(alumnoId) !== 'paquete') continue;
    const saldo = saldoDe(actual);
    if (saldo <= UMBRAL_RENOVAR) res.push({ ...actual, saldo });
  }
  return res.sort((a, b) => a.saldo - b.saldo || a.alumno.localeCompare(b.alumno));
}

/** Registra que se ofreció la renovación por WhatsApp (para no repetir el ofrecimiento). */
export async function marcarOfrecido(db: SQLiteDatabase, profesorId: number, id: number): Promise<void> {
  await exigirPaquete(db, profesorId, id);
  await db.runAsync('UPDATE paquetes SET ofrecido_en = ? WHERE id = ?', new Date().toISOString(), id);
}

// ---------- Pagos ----------

export type Pago = { id: number; alumno_id: number; periodo: string; monto: number; fecha: string; paquete_id: number | null; metodo: string; nota: string | null };

export function pagosDeAlumno(db: SQLiteDatabase, alumnoId: number): Promise<Pago[]> {
  return db.getAllAsync<Pago>('SELECT * FROM pagos WHERE alumno_id = ? ORDER BY fecha DESC, id DESC', alumnoId);
}

export type DatosPago = { alumnoId: number; monto: string; periodo: string; fecha: string; metodo: string; paqueteId: number | null; nota: string; maximo?: number | null };

export async function registrarPago(db: SQLiteDatabase, profesorId: number, d: DatosPago): Promise<number> {
  const e = Object.values(validarPago(d))[0];
  if (e) throw new Error(e);
  await exigirAlumno(db, profesorId, d.alumnoId);
  if (d.paqueteId != null) await exigirPaquete(db, profesorId, d.paqueteId);
  const r = await db.runAsync('INSERT INTO pagos (alumno_id, periodo, monto, fecha, paquete_id, metodo, nota) VALUES (?, ?, ?, ?, ?, ?, ?)', d.alumnoId, d.periodo.trim(), numero(d.monto), d.fecha.trim(), d.paqueteId, d.metodo, d.nota.trim() || null);
  return r.lastInsertRowId;
}

export async function borrarPago(db: SQLiteDatabase, profesorId: number, id: number): Promise<void> {
  await db.runAsync('DELETE FROM pagos WHERE id = ? AND alumno_id IN (SELECT id FROM alumnos WHERE profesor_id = ?)', id, profesorId);
}

export type Mensualidad = { alumno_id: number; alumno: string; materia: string | null; tutor_nombre: string | null; tutor_telefono: string | null; telefono: string | null; cuota: number; pagado: number; estado: EstadoCobro; falta: number; avisado_en: string | null };

/** Mensualidades del período: cuánto pagó cada alumno mensual y si está al día. */
export async function mensualidades(db: SQLiteDatabase, profesorId: number, periodo: string, diaCobro: number, hoy = hoyISO()): Promise<Mensualidad[]> {
  const filas = await db.getAllAsync<Omit<Mensualidad, 'estado' | 'falta'>>(
    `SELECT a.id AS alumno_id, a.nombre AS alumno, a.materia, a.tutor_nombre, a.tutor_telefono, a.telefono, a.mensualidad AS cuota,
       (SELECT COALESCE(SUM(monto), 0) FROM pagos g WHERE g.alumno_id = a.id AND g.periodo = ? AND g.paquete_id IS NULL) AS pagado,
       (SELECT avisado_en FROM avisos_cobro c WHERE c.alumno_id = a.id AND c.periodo = ?) AS avisado_en
     FROM alumnos a WHERE a.profesor_id = ? AND a.activo = 1 AND a.modalidad = 'mensual' ORDER BY a.nombre`,
    periodo,
    periodo,
    profesorId,
  );
  return filas.map((f) => ({ ...f, ...estadoMensualidad({ cuota: f.cuota, pagado: f.pagado, periodo }, hoy, diaCobro) }));
}

/** Guarda que se mandó el aviso de cobro del período (se muestra «Avisado el …»). */
export async function marcarAvisoCobro(db: SQLiteDatabase, profesorId: number, alumnoId: number, periodo: string): Promise<void> {
  await exigirAlumno(db, profesorId, alumnoId);
  await db.runAsync('INSERT INTO avisos_cobro (alumno_id, periodo, avisado_en) VALUES (?, ?, ?) ON CONFLICT(alumno_id, periodo) DO UPDATE SET avisado_en = excluded.avisado_en', alumnoId, periodo, new Date().toISOString());
}

/** Paquetes vendidos con saldo de pago pendiente. */
export async function paquetesPorCobrar(db: SQLiteDatabase, profesorId: number): Promise<PaqueteConAlumno[]> {
  return (await paquetesDelProfesor(db, profesorId)).filter((p) => p.activo && p.precio - p.pagado > 0.001);
}
