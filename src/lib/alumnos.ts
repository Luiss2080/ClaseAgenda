/** Alumnos: validación del formulario (alta y edición) y filtros de la lista. */
import { numero, saldoDe, UMBRAL_RENOVAR } from './clases';
import type { Modalidad } from './cobros';
import { sinTildes } from './historial';
import { validarTelefono } from './mensajes';

export type Alumno = {
  id: number;
  nombre: string;
  telefono: string | null;
  materia: string | null;
  mensualidad: number;
  profesor_id: number | null;
  tutor_id: number | null;
  tutor_nombre: string | null;
  tutor_telefono: string | null;
  nivel: string | null;
  modalidad: Modalidad;
  clases_paquete: number;
  precio_paquete: number;
  nota: string | null;
  activo: number;
  favorito: number;
  creado_en: string | null;
};

/** Alumno con su resumen para listas: paquete activo, clases por cobrar y próxima clase. */
export type AlumnoResumen = Alumno & {
  paquete_id: number | null;
  paquete_clases: number | null;
  paquete_usadas: number | null;
  paquete_vence: string | null;
  /** Clases dictadas sin paquete que las pague (RP-02). */
  por_cobrar: number;
  proxima_fecha: string | null;
  proxima_hora: string | null;
  horarios: number;
  tutor_usuario: string | null;
};

export const saldoAlumno = (a: AlumnoResumen) => (a.paquete_id == null ? null : saldoDe({ clases: a.paquete_clases ?? 0, usadas: a.paquete_usadas ?? 0 }));

export type FormAlumno = {
  nombre: string;
  telefono: string;
  materia: string;
  nivel: string;
  modalidad: Modalidad;
  mensualidad: string;
  clasesPaquete: string;
  precioPaquete: string;
  tutorNombre: string;
  tutorTelefono: string;
  nota: string;
};

export type ErroresAlumno = Partial<Record<keyof FormAlumno, string>>;

export function validarAlumno(d: FormAlumno): ErroresAlumno {
  const e: ErroresAlumno = {};
  const nombre = d.nombre.trim();
  if (!nombre) e.nombre = 'Completa este campo';
  else if (nombre.length > 60) e.nombre = 'Usa como máximo 60 caracteres';
  const tel = validarTelefono(d.telefono);
  if (tel) e.telefono = tel;
  if (!d.materia.trim()) e.materia = 'Elige la materia';
  if (d.nivel.trim().length > 40) e.nivel = 'Usa como máximo 40 caracteres';
  if (d.modalidad === 'mensual') {
    const m = numero(d.mensualidad);
    if (!d.mensualidad.trim()) e.mensualidad = 'Completa este campo';
    else if (m == null || m <= 0) e.mensualidad = 'Escribe un monto mayor a cero';
  } else {
    const c = Number(d.clasesPaquete);
    if (!Number.isInteger(c) || c < 1 || c > 100) e.clasesPaquete = 'Entre 1 y 100 clases';
    const p = numero(d.precioPaquete);
    if (!d.precioPaquete.trim()) e.precioPaquete = 'Completa este campo';
    else if (p == null || p < 0) e.precioPaquete = 'Escribe un monto válido (0 o más)';
  }
  if (d.tutorNombre.trim().length > 60) e.tutorNombre = 'Usa como máximo 60 caracteres';
  const telTutor = validarTelefono(d.tutorTelefono);
  if (telTutor) e.tutorTelefono = telTutor;
  if (d.nota.trim().length > 300) e.nota = 'Máximo 300 caracteres';
  return e;
}

/** Valores que se guardan a partir del formulario ya validado. */
export function valoresAlumno(d: FormAlumno) {
  const mensual = d.modalidad === 'mensual';
  return {
    nombre: d.nombre.trim(),
    telefono: d.telefono.trim() || null,
    materia: d.materia.trim(),
    nivel: d.nivel.trim() || null,
    modalidad: d.modalidad,
    mensualidad: mensual ? (numero(d.mensualidad) ?? 0) : 0,
    clases_paquete: mensual ? 8 : Number(d.clasesPaquete),
    precio_paquete: mensual ? 0 : (numero(d.precioPaquete) ?? 0),
    tutor_nombre: d.tutorNombre.trim() || null,
    tutor_telefono: d.tutorTelefono.trim() || null,
    nota: d.nota.trim() || null,
  };
}

export type FiltroAlumno = 'activos' | 'favoritos' | 'por_renovar' | 'por_cobrar' | 'mensual' | 'archivados';
export type OrdenAlumno = 'nombre' | 'saldo' | 'proxima';

export function filtrarAlumnos(lista: AlumnoResumen[], f: { busqueda: string; filtro: FiltroAlumno; orden: OrdenAlumno }): AlumnoResumen[] {
  const q = sinTildes(f.busqueda.trim());
  const res = lista.filter((a) => {
    if (f.filtro === 'archivados') return !a.activo;
    if (!a.activo) return false;
    if (f.filtro === 'favoritos') return !!a.favorito;
    if (f.filtro === 'mensual') return a.modalidad === 'mensual';
    if (f.filtro === 'por_cobrar') return a.por_cobrar > 0;
    if (f.filtro === 'por_renovar') {
      const s = saldoAlumno(a);
      return a.modalidad === 'paquete' && (s == null || s <= UMBRAL_RENOVAR);
    }
    return true;
  });
  const filtrada = q ? res.filter((a) => sinTildes(`${a.nombre} ${a.materia ?? ''} ${a.nivel ?? ''} ${a.tutor_nombre ?? ''}`).includes(q)) : res;
  const saldo = (a: AlumnoResumen) => saldoAlumno(a) ?? (a.modalidad === 'mensual' ? 999 : -1);
  return filtrada.sort((a, b) => {
    if (f.orden === 'saldo') return saldo(a) - saldo(b) || a.nombre.localeCompare(b.nombre);
    if (f.orden === 'proxima') return `${a.proxima_fecha ?? '9999'}${a.proxima_hora ?? ''}`.localeCompare(`${b.proxima_fecha ?? '9999'}${b.proxima_hora ?? ''}`) || a.nombre.localeCompare(b.nombre);
    return b.favorito - a.favorito || a.nombre.localeCompare(b.nombre);
  });
}

/** Iniciales para el avatar del alumno: «Ana Rojas» → «AR». */
export const iniciales = (nombre: string) =>
  nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
