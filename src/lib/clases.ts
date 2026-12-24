/**
 * Asistencia y reposiciones (HU-03) y saldo de paquetes (HU-02, HU-06). Reglas puras:
 * - RP-03: una falta sin aviso descuenta la clase; la falta avisada y la clase cancelada por el profesor no
 *   descuentan y generan una reposición.
 * - RP-02: el saldo de un paquete nunca queda negativo; sin saldo, la clase queda «por cobrar» y la toma el
 *   próximo paquete que se venda.
 * - RP-06: el aviso de renovación sale una sola vez por paquete.
 */
import { diasEntre, esFechaValida } from './fechas';

export type EstadoClase = 'pendiente' | 'presente' | 'falta_avisada' | 'falta' | 'cancelada' | 'libre';
export type EstadoMarca = Exclude<EstadoClase, 'pendiente'>;
export type Tono = 'exito' | 'aviso' | 'peligro' | 'marca' | 'neutro';

export const ESTADOS_CLASE: Record<EstadoClase, { texto: string; corto: string; icono: string; tono: Tono; descuenta: boolean; reposicion: boolean; ayuda: string }> = {
  pendiente: { texto: 'Sin marcar', corto: 'Sin marcar', icono: 'ellipse-outline', tono: 'neutro', descuenta: false, reposicion: false, ayuda: 'Todavía no marcaste la asistencia.' },
  presente: { texto: 'Presente', corto: 'Presente', icono: 'checkmark-circle', tono: 'exito', descuenta: true, reposicion: false, ayuda: 'La clase se dictó: descuenta una del paquete.' },
  falta_avisada: { texto: 'Falta con aviso', corto: 'Avisó', icono: 'call', tono: 'aviso', descuenta: false, reposicion: true, ayuda: 'Avisó antes: no descuenta y queda una reposición pendiente.' },
  falta: { texto: 'Falta sin aviso', corto: 'Faltó', icono: 'close-circle', tono: 'peligro', descuenta: true, reposicion: false, ayuda: 'Una falta sin aviso descuenta la clase.' },
  cancelada: { texto: 'Cancelada por mí', corto: 'Cancelada', icono: 'ban', tono: 'marca', descuenta: false, reposicion: true, ayuda: 'La suspendiste tú: no descuenta y queda una reposición pendiente.' },
  libre: { texto: 'Sin clase (feriado)', corto: 'Feriado', icono: 'sunny', tono: 'neutro', descuenta: false, reposicion: false, ayuda: 'No hubo clase ese día: no descuenta ni genera reposición.' },
};

export const MARCAS: EstadoMarca[] = ['presente', 'falta_avisada', 'falta', 'cancelada', 'libre'];

export const esEstadoMarca = (v: string): v is EstadoMarca => (MARCAS as string[]).includes(v);

/** Qué pasa al marcar: si descuenta del paquete y si genera reposición (RP-03). */
export const reglaMarca = (estado: EstadoMarca) => ({ descuenta: ESTADOS_CLASE[estado].descuenta, reposicion: ESTADOS_CLASE[estado].reposicion });

// ---------- Paquetes ----------

/** Desde este saldo se avisa para renovar (HU-06: «quedan dos clases o menos»). */
export const UMBRAL_RENOVAR = 2;

export type PaqueteConUso = { id: number; clases: number; usadas: number; vence: string | null; creado_en: string; avisado_en?: string | null };

/** RP-02: el saldo nunca es negativo. */
export const saldoDe = (p: { clases: number; usadas: number }) => Math.max(0, p.clases - p.usadas);

export type EstadoPaquete = 'activo' | 'por_renovar' | 'agotado' | 'vencido';

export const ESTADOS_PAQUETE: Record<EstadoPaquete, { texto: string; tono: Tono; icono: string }> = {
  activo: { texto: 'Activo', tono: 'exito', icono: 'ticket' },
  por_renovar: { texto: 'Por renovar', tono: 'aviso', icono: 'hourglass' },
  agotado: { texto: 'Agotado', tono: 'peligro', icono: 'remove-circle' },
  vencido: { texto: 'Vencido', tono: 'neutro', icono: 'calendar-clear' },
};

export function estadoPaquete(p: { clases: number; usadas: number; vence: string | null }, hoy: string): EstadoPaquete {
  const saldo = saldoDe(p);
  if (saldo === 0) return 'agotado';
  if (p.vence && p.vence < hoy) return 'vencido';
  return saldo <= UMBRAL_RENOVAR ? 'por_renovar' : 'activo';
}

/** Paquete que paga una clase de esa fecha: el más antiguo con saldo y sin vencer. null si no hay (RP-02). */
export function elegirPaquete(paquetes: PaqueteConUso[], fecha: string): PaqueteConUso | null {
  const ordenados = [...paquetes].sort((a, b) => a.creado_en.localeCompare(b.creado_en) || a.id - b.id);
  return ordenados.find((p) => saldoDe(p) > 0 && (!p.vence || p.vence >= fecha)) ?? null;
}

/** RP-06: avisar solo si el saldo bajó al umbral y ese paquete todavía no se avisó. */
export const debeAvisarRenovacion = (p: { clases: number; usadas: number; avisado_en?: string | null }) => saldoDe(p) <= UMBRAL_RENOVAR && !p.avisado_en;

export type ErroresPaquete = Partial<Record<'alumno' | 'clases' | 'precio' | 'vence' | 'pago', string>>;

export function validarPaquete(d: { alumnoId: number | null; clases: string; precio: string; vence: string; pago: string }, hoy: string): ErroresPaquete {
  const e: ErroresPaquete = {};
  if (d.alumnoId == null) e.alumno = 'Elige el alumno';
  const clases = Number(d.clases);
  if (!d.clases.trim()) e.clases = 'Completa este campo';
  else if (!Number.isInteger(clases) || clases < 1 || clases > 100) e.clases = 'Entre 1 y 100 clases';
  const precio = numero(d.precio);
  if (!d.precio.trim()) e.precio = 'Completa este campo';
  else if (precio == null || precio < 0) e.precio = 'Escribe un monto válido (0 o más)';
  if (d.vence.trim()) {
    if (!esFechaValida(d.vence.trim())) e.vence = 'Usa una fecha como 2026-12-31';
    else if (d.vence.trim() < hoy) e.vence = 'El vencimiento no puede ser anterior a hoy';
  }
  if (d.pago.trim()) {
    const pago = numero(d.pago);
    if (pago == null || pago < 0) e.pago = 'Escribe un monto válido';
    else if (precio != null && pago > precio) e.pago = 'El pago no puede ser mayor que el precio';
  }
  return e;
}

/** Lee un monto escrito con coma o punto; null si no es un número. */
export function numero(texto: string): number | null {
  const t = texto.trim().replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

/** Días que faltan para el vencimiento (negativo si ya venció). */
export const diasParaVencer = (vence: string | null, hoy: string) => (vence ? diasEntre(hoy, vence) : null);

/** Precio de cada clase del paquete, redondeado a centavos. */
export const precioPorClase = (p: { clases: number; precio: number }) => (p.clases ? Math.round((p.precio / p.clases) * 100) / 100 : 0);

// ---------- Notas de avance (HU-04) ----------

export const NOTA_MIN = 3;
export const NOTA_MAX = 1000;

export function validarNota(texto: string, valoracion: number | null): string | null {
  const t = texto.trim();
  if (!t) return 'Completa este campo';
  if (t.length < NOTA_MIN) return `Escribe al menos ${NOTA_MIN} caracteres`;
  if (t.length > NOTA_MAX) return `Máximo ${NOTA_MAX} caracteres`;
  if (valoracion != null && (!Number.isInteger(valoracion) || valoracion < 1 || valoracion > 5)) return 'La valoración va de 1 a 5';
  return null;
}

/** RP-04: corregir una nota cambia el texto y marca la edición, pero conserva su fecha original. */
export function corregirNota<T extends { texto: string; fecha: string; editado_en: string | null; valoracion: number | null }>(nota: T, texto: string, valoracion: number | null, ahora: string): T {
  return { ...nota, texto: texto.trim(), valoracion, fecha: nota.fecha, editado_en: ahora };
}
