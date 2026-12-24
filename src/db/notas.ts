/** Notas de avance (HU-04): una por clase, fechada con la fecha de la clase; corregir conserva la fecha (RP-04). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { validarNota } from '../lib/clases';
import type { Usuario } from './cuentas';
import { obtenerClase } from './agenda';

export type Nota = {
  id: number;
  clase_id: number;
  texto: string;
  valoracion: number | null;
  fecha: string;
  editado_en: string | null;
  alumno_id: number;
  alumno: string;
  materia: string | null;
  hora: string;
  tema: string | null;
  estado: string;
};

const SELECT = `SELECT n.*, c.alumno_id, a.nombre AS alumno, a.materia, c.hora, c.tema, c.estado
  FROM notas n JOIN clases c ON c.id = n.clase_id JOIN alumnos a ON a.id = c.alumno_id`;

/** Notas que puede ver la cuenta (las de sus alumnos o las de sus hijos), de la más nueva a la más vieja. */
export function listarNotas(db: SQLiteDatabase, usuario: Pick<Usuario, 'id' | 'rol'>, alumnoId?: number | null): Promise<Nota[]> {
  const col = usuario.rol === 'profesor' ? 'a.profesor_id' : 'a.tutor_id';
  if (alumnoId != null) return db.getAllAsync<Nota>(`${SELECT} WHERE ${col} = ? AND c.alumno_id = ? ORDER BY n.fecha DESC, c.hora DESC`, usuario.id, alumnoId);
  return db.getAllAsync<Nota>(`${SELECT} WHERE ${col} = ? ORDER BY n.fecha DESC, c.hora DESC`, usuario.id);
}

export function notaDeClase(db: SQLiteDatabase, claseId: number): Promise<Nota | null> {
  return db.getFirstAsync<Nota>(`${SELECT} WHERE n.clase_id = ?`, claseId);
}

/**
 * Escribe la nota de la clase o la corrige. La primera vez queda fechada con el día de la clase; al corregir
 * cambia el texto y se guarda la hora de la corrección, pero la fecha no cambia (RP-04).
 */
export async function guardarNota(db: SQLiteDatabase, profesorId: number, claseId: number, texto: string, valoracion: number | null): Promise<'creada' | 'corregida'> {
  const error = validarNota(texto, valoracion);
  if (error) throw new Error(error);
  const clase = await obtenerClase(db, { id: profesorId, rol: 'profesor' }, claseId);
  if (!clase) throw new Error('La clase ya no existe');
  const previa = await db.getFirstAsync<{ id: number }>('SELECT id FROM notas WHERE clase_id = ?', claseId);
  if (previa) {
    await db.runAsync('UPDATE notas SET texto = ?, valoracion = ?, editado_en = ? WHERE id = ?', texto.trim(), valoracion, new Date().toISOString(), previa.id);
    return 'corregida';
  }
  await db.runAsync('INSERT INTO notas (clase_id, texto, valoracion, fecha) VALUES (?, ?, ?, ?)', claseId, texto.trim(), valoracion, clase.fecha);
  return 'creada';
}

export async function borrarNota(db: SQLiteDatabase, profesorId: number, id: number): Promise<void> {
  await db.runAsync('DELETE FROM notas WHERE id = ? AND clase_id IN (SELECT c.id FROM clases c JOIN alumnos a ON a.id = c.alumno_id WHERE a.profesor_id = ?)', id, profesorId);
}
