import type { SQLiteDatabase } from 'expo-sqlite';
import { hoyISO } from './format';

/**
 * Respaldo de los datos de un profesor en un archivo JSON (F4-T2): alumnos, horarios, paquetes, clases,
 * asistencias, reposiciones, notas, pagos y avisos de cobro. Al restaurar se reemplazan sus datos por los del
 * archivo; los ids se renumeran para no chocar con los de otras cuentas del teléfono. Los accesos de los tutores
 * y sus consultas no viajan (se vuelven a crear desde la ficha del alumno).
 */
export const FORMATO = 'claseagenda-respaldo';
export const VERSION_RESPALDO = 1;

type FilaJson = Record<string, string | number | null>;

export const TABLAS_RESPALDO = ['alumnos', 'horarios', 'paquetes', 'clases', 'reposiciones', 'asistencias', 'notas', 'pagos', 'avisos_cobro'] as const;
type Tabla = (typeof TABLAS_RESPALDO)[number];

export type Respaldo = { formato: typeof FORMATO; version: number; creado: string; profesor: string; tablas: Record<Tabla, FilaJson[]> };

export const MENSAJE_ARCHIVO_INVALIDO = 'El archivo no es un respaldo de ClaseAgenda';

const DE_ALUMNOS = 'SELECT id FROM alumnos WHERE profesor_id = ?';
const DE_CLASES = `SELECT id FROM clases WHERE alumno_id IN (${DE_ALUMNOS})`;

const CONSULTAS: Record<Tabla, string> = {
  alumnos: 'SELECT * FROM alumnos WHERE profesor_id = ? ORDER BY id',
  horarios: `SELECT * FROM horarios WHERE alumno_id IN (${DE_ALUMNOS}) ORDER BY id`,
  paquetes: `SELECT * FROM paquetes WHERE alumno_id IN (${DE_ALUMNOS}) ORDER BY id`,
  clases: `SELECT * FROM clases WHERE alumno_id IN (${DE_ALUMNOS}) ORDER BY id`,
  reposiciones: `SELECT * FROM reposiciones WHERE clase_id IN (${DE_CLASES}) ORDER BY id`,
  asistencias: `SELECT * FROM asistencias WHERE clase_id IN (${DE_CLASES}) ORDER BY id`,
  notas: `SELECT * FROM notas WHERE clase_id IN (${DE_CLASES}) ORDER BY id`,
  pagos: `SELECT * FROM pagos WHERE alumno_id IN (${DE_ALUMNOS}) ORDER BY id`,
  avisos_cobro: `SELECT * FROM avisos_cobro WHERE alumno_id IN (${DE_ALUMNOS})`,
};

export async function crearRespaldo(db: SQLiteDatabase, profesorId: number, nombre: string, ahora = new Date()): Promise<Respaldo> {
  const tablas = {} as Respaldo['tablas'];
  for (const t of TABLAS_RESPALDO) tablas[t] = await db.getAllAsync<FilaJson>(CONSULTAS[t], profesorId);
  return { formato: FORMATO, version: VERSION_RESPALDO, creado: ahora.toISOString(), profesor: nombre, tablas };
}

const esFila = (f: unknown): f is FilaJson => !!f && typeof f === 'object' && !Array.isArray(f);

/** Lee y valida el texto de un respaldo; lanza un error con mensaje claro si no sirve. */
export function leerRespaldo(texto: string): Respaldo {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  const r = datos as Partial<Respaldo>;
  if (!r || typeof r !== 'object' || r.formato !== FORMATO || !r.tablas || typeof r.tablas !== 'object') throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) throw new Error('El respaldo es de una versión más nueva de la app. Actualiza ClaseAgenda');
  for (const t of TABLAS_RESPALDO) {
    const filas = (r.tablas as Record<string, unknown>)[t];
    if (!Array.isArray(filas) || filas.some((f) => !esFila(f) || (t !== 'avisos_cobro' && typeof f.id !== 'number'))) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  return r as Respaldo;
}

export function resumenRespaldo(r: Respaldo) {
  const t = r.tablas;
  return { alumnos: t.alumnos.length, clases: t.clases.length, paquetes: t.paquetes.length, pagos: t.pagos.length, notas: t.notas.length };
}

/** Columnas que apuntan a otra tabla del respaldo (se traducen a los ids nuevos). */
const REFERENCIAS: Partial<Record<Tabla, Record<string, Tabla>>> = {
  horarios: { alumno_id: 'alumnos' },
  paquetes: { alumno_id: 'alumnos' },
  clases: { alumno_id: 'alumnos', horario_id: 'horarios' },
  reposiciones: { clase_id: 'clases' },
  asistencias: { clase_id: 'clases', paquete_id: 'paquetes' },
  notas: { clase_id: 'clases' },
  pagos: { alumno_id: 'alumnos', paquete_id: 'paquetes' },
  avisos_cobro: { alumno_id: 'alumnos' },
};

/** Reemplaza los datos del profesor por los del respaldo, en una sola transacción. */
export async function restaurarRespaldo(db: SQLiteDatabase, profesorId: number, r: Respaldo): Promise<void> {
  const mapas = Object.fromEntries(TABLAS_RESPALDO.map((t) => [t, new Map<number, number>()])) as Record<Tabla, Map<number, number>>;
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM alumnos WHERE profesor_id = ?', profesorId);
    for (const t of TABLAS_RESPALDO) {
      // Solo se aceptan columnas que existen en la tabla: un archivo alterado no puede inyectar SQL.
      const columnas = new Set((await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name));
      for (const fila of r.tablas[t]) {
        const v: FilaJson = { ...fila };
        delete v.id;
        if (t === 'alumnos') Object.assign(v, { profesor_id: profesorId, tutor_id: null });
        if (t === 'clases') v.reposicion_id = null;
        if (t === 'reposiciones') v.nueva_clase_id = null;
        for (const [col, destino] of Object.entries(REFERENCIAS[t] ?? {})) if (v[col] != null) v[col] = mapas[destino].get(Number(v[col])) ?? null;
        const cols = Object.keys(v).filter((c) => columnas.has(c));
        const res = await db.runAsync(`INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`, ...cols.map((c) => v[c]));
        if (typeof fila.id === 'number') mapas[t].set(fila.id, res.lastInsertRowId);
      }
    }
    // Enlaces circulares entre clases y reposiciones, una vez creadas ambas.
    for (const f of r.tablas.reposiciones) {
      const nueva = f.nueva_clase_id != null ? mapas.clases.get(Number(f.nueva_clase_id)) : undefined;
      const id = mapas.reposiciones.get(Number(f.id));
      if (nueva && id) await db.runAsync('UPDATE reposiciones SET nueva_clase_id = ? WHERE id = ?', nueva, id);
    }
    for (const f of r.tablas.clases) {
      const repo = f.reposicion_id != null ? mapas.reposiciones.get(Number(f.reposicion_id)) : undefined;
      const id = mapas.clases.get(Number(f.id));
      if (repo && id) await db.runAsync('UPDATE clases SET reposicion_id = ? WHERE id = ?', repo, id);
    }
  });
}

/** Nombre del archivo: claseagenda-respaldo-2026-12-24.json. */
export const nombreArchivo = (ahora = new Date()) => `claseagenda-respaldo-${hoyISO(ahora)}.json`;
