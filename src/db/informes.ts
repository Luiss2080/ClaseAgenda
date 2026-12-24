/** Consultas para el historial, las estadísticas y el reporte para padres (HU-05). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { finDePeriodo } from '../lib/agenda';
import { ESTADOS_CLASE, saldoDe, type EstadoClase } from '../lib/clases';
import type { ClaseEst, PagoEst } from '../lib/estadisticas';
import { formatearMonto } from '../lib/format';
import type { Movimiento } from '../lib/historial';
import { textoMateria } from '../lib/materias';
import { textoMetodo } from '../lib/mensajes';
import { armarReporte, type Reporte } from '../lib/reporte';
import type { Usuario } from './cuentas';
import { obtenerAlumno } from './alumnos';

type U = Pick<Usuario, 'id' | 'rol'>;
const columna = (u: U) => (u.rol === 'profesor' ? 'a.profesor_id' : 'a.tutor_id');

/** Pagos, paquetes vendidos y clases marcadas de la cuenta (el tutor ve solo lo de sus hijos). */
export async function movimientos(db: SQLiteDatabase, u: U): Promise<Movimiento[]> {
  const col = columna(u);
  const pagos = await db.getAllAsync<{ id: number; alumno_id: number; alumno: string; periodo: string; monto: number; fecha: string; metodo: string; paquete_id: number | null }>(
    `SELECT g.*, a.nombre AS alumno FROM pagos g JOIN alumnos a ON a.id = g.alumno_id WHERE ${col} = ?`,
    u.id,
  );
  const paquetes = await db.getAllAsync<{ id: number; alumno_id: number; alumno: string; clases: number; precio: number; creado_en: string }>(
    `SELECT p.*, a.nombre AS alumno FROM paquetes p JOIN alumnos a ON a.id = p.alumno_id WHERE ${col} = ?`,
    u.id,
  );
  const clases = await db.getAllAsync<{ id: number; alumno_id: number; alumno: string; fecha: string; hora: string; estado: EstadoClase; tema: string | null }>(
    `SELECT c.id, c.alumno_id, a.nombre AS alumno, c.fecha, c.hora, c.estado, c.tema FROM clases c JOIN alumnos a ON a.id = c.alumno_id WHERE ${col} = ? AND c.estado NOT IN ('pendiente', 'libre')`,
    u.id,
  );
  return [
    ...pagos.map<Movimiento>((p) => ({ id: `g${p.id}`, tipo: 'pago', fecha: p.fecha, monto: p.monto, titulo: `Pago de ${p.alumno}`, detalle: `${p.paquete_id ? 'Paquete' : `Mensualidad ${p.periodo}`} · ${textoMetodo(p.metodo)}`, alumnoId: p.alumno_id, alumno: p.alumno, ruta: `/alumno/${p.alumno_id}`, estado: null })),
    ...paquetes.map<Movimiento>((p) => ({ id: `p${p.id}`, tipo: 'paquete', fecha: p.creado_en.slice(0, 10), monto: p.precio, titulo: `Paquete de ${p.clases} clases`, detalle: `${p.alumno} · ${formatearMonto(p.precio)}`, alumnoId: p.alumno_id, alumno: p.alumno, ruta: `/alumno/${p.alumno_id}`, estado: null })),
    ...clases.map<Movimiento>((c) => ({ id: `c${c.id}`, tipo: 'clase', fecha: c.fecha, monto: 0, titulo: `${ESTADOS_CLASE[c.estado].texto}: ${c.alumno}`, detalle: `${c.hora}${c.tema ? ` · ${c.tema}` : ''}`, alumnoId: c.alumno_id, alumno: c.alumno, ruta: u.rol === 'profesor' ? `/clase/${c.id}` : `/alumno/${c.alumno_id}`, estado: c.estado })),
  ];
}

/** Datos crudos de las estadísticas del profesor. */
export async function datosEstadisticas(db: SQLiteDatabase, profesorId: number): Promise<{ clases: ClaseEst[]; pagos: PagoEst[]; alumnos: number }> {
  const clases = await db.getAllAsync<{ fecha: string; estado: EstadoClase; materia: string | null }>('SELECT c.fecha, c.estado, a.materia FROM clases c JOIN alumnos a ON a.id = c.alumno_id WHERE a.profesor_id = ?', profesorId);
  const pagos = await db.getAllAsync<PagoEst>('SELECT g.fecha, g.monto FROM pagos g JOIN alumnos a ON a.id = g.alumno_id WHERE a.profesor_id = ?', profesorId);
  const n = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM alumnos WHERE profesor_id = ? AND activo = 1', profesorId);
  return { clases: clases.map((c) => ({ fecha: c.fecha, estado: c.estado, materia: textoMateria(c.materia) })), pagos, alumnos: n?.n ?? 0 };
}

/** Reúne asistencia, saldo, pagos y notas de un alumno en un mes (HU-05). null si la cuenta no puede verlo. */
export async function datosReporte(db: SQLiteDatabase, u: U, alumnoId: number, periodo: string, hoy: string): Promise<Reporte | null> {
  const a = await obtenerAlumno(db, u, alumnoId, hoy);
  if (!a) return null;
  const desde = `${periodo}-01`;
  const hasta = finDePeriodo(periodo);
  const clases = await db.getAllAsync<{ fecha: string; hora: string; estado: EstadoClase; tema: string | null }>('SELECT fecha, hora, estado, tema FROM clases WHERE alumno_id = ? AND fecha BETWEEN ? AND ? ORDER BY fecha, hora', alumnoId, desde, hasta);
  const notas = await db.getAllAsync<{ fecha: string; texto: string; valoracion: number | null; editado_en: string | null }>(
    'SELECT n.fecha, n.texto, n.valoracion, n.editado_en FROM notas n JOIN clases c ON c.id = n.clase_id WHERE c.alumno_id = ? AND n.fecha BETWEEN ? AND ? ORDER BY n.fecha',
    alumnoId,
    desde,
    hasta,
  );
  const pagado = await db.getFirstAsync<{ v: number }>('SELECT COALESCE(SUM(monto), 0) AS v FROM pagos WHERE alumno_id = ? AND fecha BETWEEN ? AND ?', alumnoId, desde, hasta);
  const profesor = await db.getFirstAsync<{ nombre: string }>('SELECT nombre FROM usuarios WHERE id = ?', a.profesor_id);
  return armarReporte({
    alumno: a.nombre,
    materia: textoMateria(a.materia),
    nivel: a.nivel,
    tutor: a.tutor_nombre,
    profesor: profesor?.nombre ?? 'Tu profesor',
    periodo,
    clases,
    notas: notas.map((n) => ({ fecha: n.fecha, texto: n.texto, valoracion: n.valoracion, editado: !!n.editado_en })),
    saldo: a.modalidad === 'paquete' && a.paquete_id != null ? { quedan: saldoDe({ clases: a.paquete_clases ?? 0, usadas: a.paquete_usadas ?? 0 }), de: a.paquete_clases ?? 0, vence: a.paquete_vence } : null,
    pagado: pagado?.v ?? 0,
  });
}
