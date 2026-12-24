/** Agenda semanal (HU-01): días, horas, cruces de clases (RP-01) y fechas que genera un horario fijo. */
import { esFechaValida, fechaDeISO, sumarDias } from './fechas';
import { hoyISO } from './format';

export type Dia = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** 1 = lunes … 7 = domingo (la semana empieza el lunes). */
export const DIAS_SEMANA: { valor: Dia; texto: string; corto: string }[] = [
  { valor: 1, texto: 'Lunes', corto: 'Lun' },
  { valor: 2, texto: 'Martes', corto: 'Mar' },
  { valor: 3, texto: 'Miércoles', corto: 'Mié' },
  { valor: 4, texto: 'Jueves', corto: 'Jue' },
  { valor: 5, texto: 'Viernes', corto: 'Vie' },
  { valor: 6, texto: 'Sábado', corto: 'Sáb' },
  { valor: 7, texto: 'Domingo', corto: 'Dom' },
];

export const textoDia = (dia: number) => DIAS_SEMANA.find((d) => d.valor === dia)?.texto ?? '';

/** Día de la semana de una fecha AAAA-MM-DD (1 = lunes … 7 = domingo). */
export function diaSemana(iso: string): Dia {
  const d = fechaDeISO(iso).getDay();
  return (d === 0 ? 7 : d) as Dia;
}

/** Lunes de la semana de la fecha. */
export const lunesDe = (iso: string) => sumarDias(iso, 1 - diaSemana(iso));

/** Las 7 fechas de la semana que empieza en `lunes`. */
export const diasDeSemana = (lunes: string) => Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));

/** true si el texto es una hora válida HH:MM (24 h). */
export const esHora = (h: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h.trim());

/** Acepta «9», «9:5», «930» o «09:30» y devuelve «09:30» (o null si no es una hora). */
export function normalizarHora(texto: string): string | null {
  const t = texto.trim().replace('.', ':').replace('h', '');
  let h: number;
  let m: number;
  if (/^\d{1,2}$/.test(t)) [h, m] = [Number(t), 0];
  else if (/^\d{3,4}$/.test(t)) [h, m] = [Number(t.slice(0, -2)), Number(t.slice(-2))];
  else if (/^\d{1,2}:\d{1,2}$/.test(t)) [h, m] = t.split(':').map(Number) as [number, number];
  else return null;
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const aMinutos = (hora: string) => {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
};

export const deMinutos = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/** «15:00 – 16:30». */
export const textoRango = (hora: string, duracion: number) => `${hora} – ${deMinutos(aMinutos(hora) + duracion)}`;

/** «1 h 30 min». */
export function textoDuracion(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return [h ? `${h} h` : '', m ? `${m} min` : ''].filter(Boolean).join(' ') || '0 min';
}

export const DURACIONES = [30, 45, 60, 90, 120] as const;

export type Bloque = { id?: number; alumno: string; hora: string; duracion: number };

/** Dos bloques del mismo día se cruzan si uno empieza antes de que termine el otro. */
export function seCruzan(a: { hora: string; duracion: number }, b: { hora: string; duracion: number }): boolean {
  const ia = aMinutos(a.hora);
  const ib = aMinutos(b.hora);
  return ia < ib + b.duracion && ib < ia + a.duracion;
}

/** RP-01: bloques del mismo día que se cruzan con el nuevo (se ignora el mismo id al editar). */
export function buscarCruces<T extends Bloque>(nuevo: { id?: number; hora: string; duracion: number }, existentes: T[]): T[] {
  return existentes.filter((e) => (nuevo.id == null || e.id !== nuevo.id) && seCruzan(nuevo, e));
}

/** Texto del aviso de cruce: «Se cruza con Ana (15:00 – 16:00).». */
export function textoCruce(cruces: Bloque[]): string {
  const lista = cruces.map((c) => `${c.alumno} (${textoRango(c.hora, c.duracion)})`).join(', ');
  return `Se avisa si dos clases se cruzan: esta clase se cruza con ${lista}.`;
}

export type ErroresHorario = Partial<Record<'alumno' | 'dia' | 'hora' | 'duracion' | 'fecha', string>>;

/** Valida un horario fijo (día de la semana) o una clase suelta (fecha). */
export function validarBloque(d: { alumnoId: number | null; dia?: number | null; fecha?: string; hora: string; duracion: string | number }): ErroresHorario {
  const e: ErroresHorario = {};
  if (d.alumnoId == null) e.alumno = 'Elige el alumno';
  if (d.dia !== undefined && (d.dia == null || d.dia < 1 || d.dia > 7)) e.dia = 'Elige el día';
  if (d.fecha !== undefined && !esFechaValida(d.fecha.trim())) e.fecha = 'Usa una fecha como 2026-12-31';
  if (!d.hora.trim()) e.hora = 'Completa este campo';
  else if (!normalizarHora(d.hora)) e.hora = 'Usa una hora como 15:30';
  const dur = Number(d.duracion);
  if (!Number.isInteger(dur) || dur < 15 || dur > 300) e.duracion = 'Entre 15 y 300 minutos';
  return e;
}

/** Fechas entre `desde` y `hasta` (inclusive) en que cae un horario fijo, sin pasar de su fecha de inicio. */
export function fechasDeHorario(h: { dia: number; desde: string }, desde: string, hasta: string): string[] {
  const fechas: string[] = [];
  let f = sumarDias(desde, (h.dia - diaSemana(desde) + 7) % 7);
  while (f <= hasta) {
    if (f >= h.desde) fechas.push(f);
    f = sumarDias(f, 7);
  }
  return fechas;
}

/** Hasta cuántos días por delante se arma la agenda desde los horarios fijos. */
export const DIAS_ADELANTE = 35;

/** Semanas del mes para la vista de calendario: filas de 7 fechas (null fuera del mes). */
export function mesCalendario(periodo: string): (string | null)[][] {
  const primero = `${periodo}-01`;
  const filas: (string | null)[][] = [];
  let f = lunesDe(primero);
  while (f.slice(0, 7) <= periodo) {
    filas.push(diasDeSemana(f).map((d) => (d.slice(0, 7) === periodo ? d : null)));
    f = sumarDias(f, 7);
  }
  return filas;
}

/** «lun 14» para la tira de días. */
export function etiquetaDia(iso: string): { corto: string; numero: string } {
  return { corto: DIAS_SEMANA[diaSemana(iso) - 1].corto, numero: String(Number(iso.slice(8, 10))) };
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** «14 – 20 de diciembre» o «28 dic – 3 ene». */
export function textoSemana(lunes: string): string {
  const fin = sumarDias(lunes, 6);
  const [m1, m2] = [Number(lunes.slice(5, 7)) - 1, Number(fin.slice(5, 7)) - 1];
  const d1 = Number(lunes.slice(8, 10));
  const d2 = Number(fin.slice(8, 10));
  return m1 === m2 ? `${d1} – ${d2} de ${MESES[m1]}` : `${d1} ${MESES[m1].slice(0, 3)} – ${d2} ${MESES[m2].slice(0, 3)}`;
}

/** «diciembre 2026». */
export const textoMes = (periodo: string) => `${MESES[Number(periodo.slice(5, 7)) - 1]} ${periodo.slice(0, 4)}`;

export const periodoDe = (iso: string = hoyISO()) => iso.slice(0, 7);

/** Mes anterior o siguiente de un período AAAA-MM. */
export function moverPeriodo(periodo: string, meses: number): string {
  const [a, m] = periodo.split('-').map(Number);
  const d = new Date(a, m - 1 + meses, 1, 12);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

/** Último día del período AAAA-MM. */
export function finDePeriodo(periodo: string): string {
  const [a, m] = periodo.split('-').map(Number);
  return `${periodo}-${String(new Date(a, m, 0).getDate()).padStart(2, '0')}`;
}
