/** Centro de ayuda: preguntas frecuentes y consultas del tutor al profesor con su estado. */
import type { Rol } from './roles';

export type Pregunta = { id: string; icono: string; pregunta: string; respuesta: string; rol?: Rol };

export const PREGUNTAS: Pregunta[] = [
  {
    id: 'horario',
    icono: 'calendar',
    pregunta: '¿Cómo armo la agenda de la semana?',
    respuesta: 'Abre la ficha del alumno y agrega sus horarios fijos (día, hora y duración). La agenda arma sola las clases de cada semana. Si dos clases se cruzan, la app te avisa antes de guardar.',
    rol: 'profesor',
  },
  {
    id: 'paquete',
    icono: 'ticket',
    pregunta: '¿Cómo funciona el saldo del paquete?',
    respuesta: 'Cuando vendes un paquete de, por ejemplo, 8 clases, cada clase dictada descuenta una. El saldo nunca queda negativo: si se acaba, las clases siguientes quedan «por cobrar» y las toma el próximo paquete que vendas.',
  },
  {
    id: 'faltas',
    icono: 'call',
    pregunta: '¿Qué pasa si el alumno falta?',
    respuesta: 'Si avisó antes, la clase no descuenta y queda una reposición pendiente para programarla otro día. Una falta sin aviso descuenta la clase. Si la cancelas tú, tampoco descuenta y se repone.',
  },
  {
    id: 'notas',
    icono: 'create',
    pregunta: '¿Puedo corregir una nota de avance?',
    respuesta: 'Sí. Al corregirla se cambia el texto pero conserva la fecha de la clase; queda marcada como «corregida» para que se sepa.',
    rol: 'profesor',
  },
  {
    id: 'reporte',
    icono: 'document-text',
    pregunta: '¿Qué trae el reporte del mes?',
    respuesta: 'Reúne la asistencia, el saldo del paquete, lo pagado y las notas de avance del mes en un PDF que se puede compartir. Si en ese mes no hubo clases, el reporte lo explica.',
  },
  {
    id: 'renovar',
    icono: 'hourglass',
    pregunta: '¿Cuándo me avisa para renovar?',
    respuesta: 'Cuando a un paquete le quedan dos clases o menos aparece en «Por renovar» y te llega un aviso, una sola vez por paquete. Desde ahí puedes ofrecer la renovación por WhatsApp.',
    rol: 'profesor',
  },
  {
    id: 'mensual',
    icono: 'cash',
    pregunta: '¿Y los alumnos que pagan por mes?',
    respuesta: 'Elige «Mensualidad» en su ficha. En Cobros ves quién pagó el mes y quién no; desde el día de cobro que elijas en Preferencias, las cuotas sin pagar se avisan como pendientes.',
    rol: 'profesor',
  },
  {
    id: 'datos',
    icono: 'shield-checkmark',
    pregunta: '¿Dónde se guardan los datos?',
    respuesta: 'Solo en este teléfono, sin internet. El profesor puede guardar un respaldo en un archivo y restaurarlo. Los tutores solo ven a sus propios hijos.',
  },
  {
    id: 'consulta',
    icono: 'chatbubbles',
    pregunta: '¿Cómo le pregunto algo al profesor?',
    respuesta: 'Desde Consultas envía tu pregunta sobre un hijo: le llega al profesor, que la revisa y te responde. Puedes seguir su estado ahí mismo.',
    rol: 'tutor',
  },
];

/** Preguntas que ve cada rol. */
export const preguntasPara = (rol: Rol) => PREGUNTAS.filter((p) => !p.rol || p.rol === rol);

export const TEMAS_CONSULTA = [
  { valor: 'horario', texto: 'Cambiar un horario', icono: 'calendar' },
  { valor: 'reposicion', texto: 'Reponer una clase', icono: 'refresh' },
  { valor: 'pago', texto: 'Un pago o el saldo', icono: 'receipt' },
  { valor: 'avance', texto: 'El avance', icono: 'trending-up' },
  { valor: 'otro', texto: 'Otro tema', icono: 'ellipsis-horizontal-circle' },
] as const;

export type TemaConsulta = (typeof TEMAS_CONSULTA)[number]['valor'];
export const textoTema = (v: string) => TEMAS_CONSULTA.find((t) => t.valor === v)?.texto ?? 'Otro tema';

export type EstadoConsulta = 'abierto' | 'en_revision' | 'resuelto';

export const ESTADOS_CONSULTA: Record<EstadoConsulta, { texto: string; tono: 'aviso' | 'marca' | 'exito'; icono: string; paso: number }> = {
  abierto: { texto: 'Enviada', tono: 'aviso', icono: 'paper-plane', paso: 0 },
  en_revision: { texto: 'En revisión', tono: 'marca', icono: 'eye', paso: 1 },
  resuelto: { texto: 'Respondida', tono: 'exito', icono: 'checkmark-circle', paso: 2 },
};

export const esEstadoConsulta = (v: string): v is EstadoConsulta => v in ESTADOS_CONSULTA;

export const DETALLE_MIN = 10;
export const DETALLE_MAX = 500;

export function validarConsulta(d: { alumnoId: number | null; tema: string; detalle: string }): Partial<Record<'alumno' | 'tema' | 'detalle', string>> {
  const e: Partial<Record<'alumno' | 'tema' | 'detalle', string>> = {};
  if (d.alumnoId == null) e.alumno = 'Elige a tu hijo';
  if (!TEMAS_CONSULTA.some((t) => t.valor === d.tema)) e.tema = 'Elige un tema';
  const largo = d.detalle.trim().length;
  if (largo < DETALLE_MIN) e.detalle = `Cuenta tu consulta (al menos ${DETALLE_MIN} caracteres)`;
  else if (largo > DETALLE_MAX) e.detalle = `Máximo ${DETALLE_MAX} caracteres`;
  return e;
}

/** El profesor solo avanza el estado: enviada → en revisión → respondida. Responder pide un texto. */
export function validarCambioEstado(actual: EstadoConsulta, nuevo: EstadoConsulta, respuesta: string): string | null {
  if (ESTADOS_CONSULTA[nuevo].paso <= ESTADOS_CONSULTA[actual].paso) return 'La consulta ya está en ese estado';
  if (nuevo === 'resuelto' && respuesta.trim().length < 3) return 'Escribe la respuesta para el tutor';
  return null;
}
