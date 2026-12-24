/**
 * Mensualidades y cobros. Los alumnos de modalidad «mensual» pagan una cuota por mes (período AAAA-MM);
 * los de «paquete» pagan cada paquete. Lo cobrado y lo pendiente se calculan desde los pagos (RB-05).
 */
import { esFechaValida } from './fechas';
import { numero } from './clases';

export type Modalidad = 'paquete' | 'mensual';

export const MODALIDADES: { valor: Modalidad; texto: string; detalle: string; icono: string }[] = [
  { valor: 'paquete', texto: 'Paquete de clases', detalle: 'Paga N clases por adelantado', icono: 'ticket' },
  { valor: 'mensual', texto: 'Mensualidad', detalle: 'Paga una cuota fija por mes', icono: 'calendar' },
];

export type EstadoCobro = 'pagado' | 'parcial' | 'pendiente' | 'vencido';

export const ESTADOS_COBRO: Record<EstadoCobro, { texto: string; tono: 'exito' | 'aviso' | 'peligro' | 'neutro'; icono: string }> = {
  pagado: { texto: 'Pagado', tono: 'exito', icono: 'checkmark-circle' },
  parcial: { texto: 'Pago parcial', tono: 'aviso', icono: 'pie-chart' },
  pendiente: { texto: 'Pendiente', tono: 'neutro', icono: 'time' },
  vencido: { texto: 'Por cobrar', tono: 'peligro', icono: 'alert-circle' },
};

const redondear = (n: number) => Math.round(n * 100) / 100;

/**
 * Estado de la mensualidad de un período: pagado si cubre la cuota; si no, vencido desde el día de cobro del
 * mes (preferencia) o si el período ya pasó.
 */
export function estadoMensualidad(d: { cuota: number; pagado: number; periodo: string }, hoy: string, diaCobro: number): { estado: EstadoCobro; falta: number } {
  const falta = redondear(Math.max(0, d.cuota - d.pagado));
  if (d.cuota <= 0 || falta === 0) return { estado: 'pagado', falta: 0 };
  const corte = `${d.periodo}-${String(diaCobro).padStart(2, '0')}`;
  const vencido = hoy.slice(0, 7) > d.periodo || hoy >= corte;
  if (d.pagado > 0) return { estado: vencido ? 'vencido' : 'parcial', falta };
  return { estado: vencido ? 'vencido' : 'pendiente', falta };
}

/** Lo que falta pagar de un paquete (nunca negativo). */
export const faltaPaquete = (p: { precio: number; pagado: number }) => redondear(Math.max(0, p.precio - p.pagado));

export type ErroresPago = Partial<Record<'monto' | 'periodo' | 'fecha', string>>;

/** Valida un pago: monto mayor a cero, período AAAA-MM y fecha real; no puede pasar lo que falta (si se indica). */
export function validarPago(d: { monto: string; periodo: string; fecha: string; maximo?: number | null }): ErroresPago {
  const e: ErroresPago = {};
  const monto = numero(d.monto);
  if (!d.monto.trim()) e.monto = 'Completa este campo';
  else if (monto == null || monto <= 0) e.monto = 'Escribe un monto mayor a cero';
  else if (d.maximo != null && monto > d.maximo + 0.001) e.monto = `No puede ser mayor a lo que falta (Bs ${d.maximo.toFixed(2).replace('.', ',')})`;
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(d.periodo.trim())) e.periodo = 'Usa un mes como 2026-12';
  if (!esFechaValida(d.fecha.trim())) e.fecha = 'Usa una fecha como 2026-12-31';
  return e;
}

export type ResumenCobros = { esperado: number; cobrado: number; pendiente: number; alDia: number; deben: number };

/** Totales del mes a partir de la lista de mensualidades. */
export function resumenCobros(lista: { cuota: number; pagado: number; estado: EstadoCobro }[]): ResumenCobros {
  const esperado = redondear(lista.reduce((s, x) => s + x.cuota, 0));
  const cobrado = redondear(lista.reduce((s, x) => s + Math.min(x.pagado, x.cuota), 0));
  return { esperado, cobrado, pendiente: redondear(esperado - cobrado), alDia: lista.filter((x) => x.estado === 'pagado').length, deben: lista.filter((x) => x.estado !== 'pagado').length };
}
