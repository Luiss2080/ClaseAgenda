import type { SQLiteDatabase } from 'expo-sqlite';

import { sembrarDemo } from './demo';
import { migrarBaseDeDatos } from './index';
import { MODO_DEMO } from '../modoDemo';

/** Una sola preparación a la vez por base: en web el proveedor puede montarse dos veces. */
const enCurso = new WeakMap<SQLiteDatabase, Promise<void>>();

async function preparar(db: SQLiteDatabase): Promise<void> {
  await migrarBaseDeDatos(db);
  if (MODO_DEMO) await sembrarDemo(db);
}

/**
 * Prepara la base al abrir la app: migra y, en modo demostración, crea las cuentas y datos de demostración.
 * Es una función fija (fuera de los componentes): si cambiara en cada render, SQLiteProvider cerraría y
 * reabriría la base y la app volvería sola al inicio al cambiar una preferencia.
 */
export function prepararBase(db: SQLiteDatabase): Promise<void> {
  const previa = enCurso.get(db);
  if (previa) return previa;
  const p = preparar(db).finally(() => enCurso.delete(db));
  enCurso.set(db, p);
  return p;
}
