/** Teléfonos, WhatsApp y textos que se comparten con los padres (recordatorio, renovación, cobro, reporte). */
import { textoMes } from './agenda';
import { fechaLarga } from './fechas';
import { formatearMonto, plural } from './format';

// ---------- Teléfonos y WhatsApp ----------

/** Deja solo dígitos y agrega el 591 de Bolivia a los celulares de 8 dígitos. */
export function normalizarTelefono(telefono: string | null | undefined): string | null {
  const digitos = (telefono ?? '').replace(/\D/g, '');
  if (!digitos) return null;
  if (digitos.length === 8 && /^[67]/.test(digitos)) return `591${digitos}`;
  return digitos;
}

/** Vacío es válido (el teléfono es opcional); si se escribe, debe ser un celular boliviano. */
export function validarTelefono(telefono: string): string | null {
  const t = telefono.trim();
  if (!t) return null;
  const digitos = t.replace(/[\s()+-]/g, '');
  if (!/^\d+$/.test(digitos)) return 'Usa solo números, espacios o el signo +';
  if (/^[67]\d{7}$/.test(digitos) || /^591[67]\d{7}$/.test(digitos)) return null;
  return 'Escribe un celular de 8 dígitos (por ejemplo 71234567)';
}

export function enlaceWhatsapp(telefono: string | null | undefined, texto: string): string {
  const numero = normalizarTelefono(telefono);
  return `https://wa.me/${numero ?? ''}?text=${encodeURIComponent(texto)}`;
}

/** Oculta el teléfono: 71234567 -> 7123••67. */
export function ocultarTelefono(telefono: string | null | undefined): string {
  const t = (telefono ?? '').replace(/\D/g, '');
  if (t.length < 6) return '••••';
  return `${t.slice(0, 4)}••${t.slice(-2)}`;
}

const nombreCorto = (n: string) => n.trim().split(/\s+/)[0] ?? n;

// ---------- Mensajes ----------

export function textoRecordatorioClase(d: { alumno: string; tutor?: string | null; fecha: string; hora: string; materia: string }): string {
  const saludo = d.tutor ? `Hola ${nombreCorto(d.tutor)}` : `Hola ${nombreCorto(d.alumno)}`;
  return `${saludo}, te recuerdo la clase de ${d.materia} de ${nombreCorto(d.alumno)} el ${fechaLarga(d.fecha)} a las ${d.hora}. ¡Nos vemos!`;
}

/** Ofrecer un paquete nuevo cuando quedan pocas clases (HU-06). */
export function textoRenovacion(d: { alumno: string; tutor?: string | null; saldo: number; clases: number; precio: number }): string {
  const saludo = d.tutor ? `Hola ${nombreCorto(d.tutor)}` : `Hola ${nombreCorto(d.alumno)}`;
  const quedan = d.saldo === 0 ? 'ya no le quedan clases' : `le ${d.saldo === 1 ? 'queda' : 'quedan'} ${plural(d.saldo, 'clase', 'clases')}`;
  return `${saludo}, a ${nombreCorto(d.alumno)} ${quedan} del paquete. Para no cortar la continuidad, te ofrezco renovar con un paquete de ${plural(d.clases, 'clase', 'clases')} por ${formatearMonto(d.precio)}. ¿Lo reservamos?`;
}

/** Aviso de cobro de la mensualidad. */
export function textoCobro(d: { alumno: string; tutor?: string | null; periodo: string; monto: number }): string {
  const saludo = d.tutor ? `Hola ${nombreCorto(d.tutor)}` : `Hola ${nombreCorto(d.alumno)}`;
  return `${saludo}, te recuerdo que está pendiente la mensualidad de ${textoMes(d.periodo)} de ${nombreCorto(d.alumno)}: ${formatearMonto(d.monto)}. ¡Gracias!`;
}

export function textoReciboPago(d: { alumno: string; concepto: string; monto: number; fecha: string; metodo: string; profesor: string }): string {
  return [
    `Recibo de pago`,
    `Alumno: ${d.alumno}`,
    `Concepto: ${d.concepto}`,
    `Monto: ${formatearMonto(d.monto)} (${textoMetodo(d.metodo)})`,
    `Fecha: ${d.fecha.split('-').reverse().join('/')}`,
    `Recibió: ${d.profesor}`,
    '— Enviado con ClaseAgenda',
  ].join('\n');
}

export const METODOS = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
] as const;

export const textoMetodo = (v: string) => METODOS.find((m) => m.valor === v)?.texto ?? 'Efectivo';
