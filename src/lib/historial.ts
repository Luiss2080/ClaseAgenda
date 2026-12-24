/** Historial de movimientos: pagos, paquetes vendidos y clases marcadas, con filtros, búsqueda y grupos por fecha. */
import { diasEntre, fechaDeISO } from './fechas';

export type TipoMovimiento = 'pago' | 'paquete' | 'clase';

export type Movimiento = {
  id: string;
  tipo: TipoMovimiento;
  fecha: string;
  /** Monto en Bs (0 en las clases). */
  monto: number;
  titulo: string;
  detalle: string;
  alumnoId: number;
  alumno: string;
  /** Ruta que abre el movimiento. */
  ruta: string;
  /** Solo clases: el estado marcado. */
  estado: string | null;
};

export type Orden = 'reciente' | 'antiguo' | 'monto';
export type FiltroMovimiento = 'todos' | TipoMovimiento | 'faltas';

export const sinTildes = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function filtrarMovimientos(lista: Movimiento[], f: { tipo: FiltroMovimiento; busqueda: string; alumnoId?: number | null; orden?: Orden }): Movimiento[] {
  const q = sinTildes(f.busqueda.trim());
  const res = lista
    .filter((m) => (f.tipo === 'todos' ? true : f.tipo === 'faltas' ? m.tipo === 'clase' && (m.estado === 'falta' || m.estado === 'falta_avisada') : m.tipo === f.tipo))
    .filter((m) => f.alumnoId == null || m.alumnoId === f.alumnoId)
    .filter((m) => !q || sinTildes(`${m.titulo} ${m.detalle} ${m.alumno}`).includes(q));
  const orden = f.orden ?? 'reciente';
  return res.sort((a, b) => (orden === 'monto' ? b.monto - a.monto : orden === 'antiguo' ? a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id) : b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id)));
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Título del grupo de fecha: Hoy, Ayer, Esta semana, o «diciembre 2026». */
export function tituloFecha(iso: string, hoy: string): string {
  const d = diasEntre(iso, hoy);
  if (d === 0) return 'Hoy';
  if (d === 1) return 'Ayer';
  if (d > 1 && d < 7) return 'Esta semana';
  if (d < 0) return 'Próximamente';
  const f = fechaDeISO(iso);
  return `${MESES[f.getMonth()]} ${f.getFullYear()}`.replace(/^./, (c) => c.toUpperCase());
}

/** Agrupa una lista ya ordenada conservando el orden. */
export function agruparPorFecha<T extends { fecha: string }>(lista: T[], hoy: string): { titulo: string; items: T[] }[] {
  const grupos: { titulo: string; items: T[] }[] = [];
  for (const m of lista) {
    const titulo = tituloFecha(m.fecha, hoy);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.titulo === titulo) ultimo.items.push(m);
    else grupos.push({ titulo, items: [m] });
  }
  return grupos;
}

/** Totales de una lista de movimientos. */
export function totales(lista: Movimiento[]) {
  const suma = (l: Movimiento[]) => Math.round(l.reduce((s, m) => s + m.monto, 0) * 100) / 100;
  return { cobrado: suma(lista.filter((m) => m.tipo === 'pago')), vendido: suma(lista.filter((m) => m.tipo === 'paquete')), clases: lista.filter((m) => m.tipo === 'clase' && m.estado === 'presente').length, cantidad: lista.length };
}
