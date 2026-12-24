/** Estadísticas del profesor: clases e ingresos por mes, asistencia y materias (gráficos de Estadísticas). */
import { moverPeriodo, textoMes } from './agenda';
import type { EstadoClase } from './clases';

export type Barra = { clave: string; etiqueta: string; valor: number; meta?: number; resaltada?: boolean };
export type Porcion = { clave: string; texto: string; valor: number; color: string };

/** Inicio y fin (0 a 1) de cada porción de la dona. */
export function arcos(porciones: { valor: number }[]): { inicio: number; fin: number }[] {
  const total = porciones.reduce((s, p) => s + p.valor, 0);
  let inicio = 0;
  return porciones.map((p) => {
    const fin = total ? inicio + p.valor / total : inicio;
    const arco = { inicio, fin };
    inicio = fin;
    return arco;
  });
}

export const maximo = (barras: Barra[]) => Math.max(1, ...barras.map((b) => Math.max(b.valor, b.meta ?? 0)));

export type ClaseEst = { fecha: string; estado: EstadoClase; materia: string };
export type PagoEst = { fecha: string; monto: number };

/** Últimos `n` meses terminando en `periodo` (del más viejo al actual). */
export const ultimosMeses = (periodo: string, n: number) => Array.from({ length: n }, (_, i) => moverPeriodo(periodo, i - n + 1));

const corto = (p: string) => textoMes(p).slice(0, 3).replace(/^./, (c) => c.toUpperCase());

export function clasesPorMes(clases: ClaseEst[], periodo: string, n = 6): Barra[] {
  return ultimosMeses(periodo, n).map((p) => ({ clave: p, etiqueta: corto(p), valor: clases.filter((c) => c.fecha.startsWith(p) && c.estado === 'presente').length, resaltada: p === periodo }));
}

export function ingresosPorMes(pagos: PagoEst[], periodo: string, n = 6): Barra[] {
  return ultimosMeses(periodo, n).map((p) => ({ clave: p, etiqueta: corto(p), valor: Math.round(pagos.filter((x) => x.fecha.startsWith(p)).reduce((s, x) => s + x.monto, 0) * 100) / 100, resaltada: p === periodo }));
}

/** Reparto de las clases marcadas por estado (sin las pendientes ni los feriados). */
export function repartoAsistencia(clases: ClaseEst[]) {
  const cuenta = (e: EstadoClase) => clases.filter((c) => c.estado === e).length;
  const presente = cuenta('presente');
  const avisada = cuenta('falta_avisada');
  const falta = cuenta('falta');
  const cancelada = cuenta('cancelada');
  const total = presente + avisada + falta + cancelada;
  const base = presente + avisada + falta;
  return { presente, avisada, falta, cancelada, total, porcentaje: base ? Math.round((presente / base) * 100) : 0 };
}

/** Porciones de la dona de asistencia (solo las que tienen valor). */
export function porcionesAsistencia(r: ReturnType<typeof repartoAsistencia>): Porcion[] {
  return [
    { clave: 'presente', texto: 'Presente', valor: r.presente, color: '#16a34a' },
    { clave: 'avisada', texto: 'Falta con aviso', valor: r.avisada, color: '#f59e0b' },
    { clave: 'falta', texto: 'Falta sin aviso', valor: r.falta, color: '#dc2626' },
    { clave: 'cancelada', texto: 'Cancelada', valor: r.cancelada, color: '#a78bfa' },
  ].filter((p) => p.valor > 0);
}

/** Clases dictadas por materia, de más a menos. */
export function porMateria(clases: ClaseEst[]): { materia: string; valor: number }[] {
  const m = new Map<string, number>();
  for (const c of clases) if (c.estado === 'presente') m.set(c.materia, (m.get(c.materia) ?? 0) + 1);
  return [...m.entries()].map(([materia, valor]) => ({ materia, valor })).sort((a, b) => b.valor - a.valor);
}

/** Variación porcentual entre el mes actual y el anterior (null si el anterior es 0). */
export function variacion(actual: number, anterior: number): number | null {
  if (!anterior) return null;
  return Math.round(((actual - anterior) / anterior) * 100);
}
