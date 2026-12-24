/**
 * Avisos de la app (la campana del inicio). Se calculan a partir de los datos y se guardan con una clave
 * estable: el mismo hecho no se repite y lo leído sigue leído al volver a calcular. RP-06: el aviso de
 * renovación usa la clave del paquete, así no se avisa dos veces por el mismo paquete.
 */
import { textoMes } from './agenda';
import { ESTADOS_CONSULTA, type EstadoConsulta } from './ayuda';
import { UMBRAL_RENOVAR } from './clases';
import { fechaMedia, sumarDias } from './fechas';
import { formatearMonto, plural } from './format';

export type TipoAviso = 'renovar' | 'cobro' | 'sin_marcar' | 'reposicion' | 'hoy' | 'consulta' | 'nota' | 'clase';

export type AvisoNuevo = { clave: string; tipo: TipoAviso; titulo: string; mensaje: string; ruta: string | null };

export const TIPOS_AVISO: Record<TipoAviso, { texto: string; icono: string; tono: 'peligro' | 'aviso' | 'exito' | 'marca' }> = {
  renovar: { texto: 'Por renovar', icono: 'hourglass', tono: 'aviso' },
  cobro: { texto: 'Cobros', icono: 'cash', tono: 'peligro' },
  sin_marcar: { texto: 'Sin marcar', icono: 'checkbox', tono: 'aviso' },
  reposicion: { texto: 'Reposiciones', icono: 'refresh', tono: 'marca' },
  hoy: { texto: 'Clases de hoy', icono: 'today', tono: 'marca' },
  consulta: { texto: 'Consultas', icono: 'chatbubbles', tono: 'marca' },
  nota: { texto: 'Avance', icono: 'create', tono: 'exito' },
  clase: { texto: 'Próxima clase', icono: 'alarm', tono: 'marca' },
};

export type DatosProfesor = {
  porRenovar: { paqueteId: number; alumnoId: number; alumno: string; saldo: number }[];
  cobros: { alumnoId: number; alumno: string; periodo: string; falta: number }[];
  sinMarcar: number;
  reposiciones: { claseId: number; alumno: string; fecha: string }[];
  clasesHoy: number;
  consultas: { id: number; tutor: string; alumno: string; estado: EstadoConsulta }[];
};

/** Avisos del profesor: renovaciones, cobros vencidos, clases sin marcar, reposiciones, el día y consultas. */
export function avisosProfesor(d: DatosProfesor, hoy: string): AvisoNuevo[] {
  const lista: AvisoNuevo[] = [];
  for (const c of d.consultas.filter((x) => x.estado === 'abierto')) {
    lista.push({ clave: `consulta:${c.id}`, tipo: 'consulta', titulo: `Consulta de ${c.tutor}`, mensaje: `Sobre ${c.alumno}. Respóndela desde Consultas.`, ruta: '/consultas' });
  }
  for (const p of d.porRenovar.filter((x) => x.saldo <= UMBRAL_RENOVAR)) {
    lista.push({
      clave: `renovar:p${p.paqueteId}`,
      tipo: 'renovar',
      titulo: `${p.alumno} está por terminar su paquete`,
      mensaje: p.saldo === 0 ? 'No le quedan clases. Ofrécele otro paquete para no cortar la continuidad.' : `Le ${p.saldo === 1 ? 'queda' : 'quedan'} ${plural(p.saldo, 'clase', 'clases')}. Ofrécele otro paquete.`,
      ruta: '/renovar',
    });
  }
  for (const c of d.cobros) {
    lista.push({ clave: `cobro:a${c.alumnoId}:${c.periodo}`, tipo: 'cobro', titulo: `Mensualidad pendiente de ${c.alumno}`, mensaje: `Falta cobrar ${formatearMonto(c.falta)} de ${textoMes(c.periodo)}.`, ruta: '/cobros' });
  }
  if (d.sinMarcar > 0) {
    lista.push({ clave: `sin_marcar:${hoy}`, tipo: 'sin_marcar', titulo: `${plural(d.sinMarcar, 'clase pasada', 'clases pasadas')} sin marcar`, mensaje: 'Marca la asistencia para que el saldo de los paquetes quede al día.', ruta: '/asistencia' });
  }
  for (const r of d.reposiciones) {
    lista.push({ clave: `reposicion:c${r.claseId}`, tipo: 'reposicion', titulo: `Reposición pendiente de ${r.alumno}`, mensaje: `La clase del ${fechaMedia(r.fecha)} quedó por reponer. Prográmala en la agenda.`, ruta: '/asistencia' });
  }
  if (d.clasesHoy > 0) {
    lista.push({ clave: `hoy:${hoy}`, tipo: 'hoy', titulo: `Hoy tienes ${plural(d.clasesHoy, 'clase', 'clases')}`, mensaje: 'Revisa la agenda del día y marca la asistencia al terminar cada una.', ruta: '/agenda' });
  }
  return lista;
}

export type DatosTutor = {
  hijos: { alumnoId: number; nombre: string; paqueteId: number | null; saldo: number | null }[];
  proximas: { claseId: number; alumnoId: number; alumno: string; fecha: string; hora: string }[];
  notas: { id: number; alumno: string; fecha: string }[];
  consultas: { id: number; alumno: string; estado: EstadoConsulta }[];
};

/** Avisos del tutor: saldo bajo del paquete, clase de hoy o mañana, notas nuevas y consultas atendidas. */
export function avisosTutor(d: DatosTutor, hoy: string): AvisoNuevo[] {
  const lista: AvisoNuevo[] = [];
  for (const c of d.consultas.filter((x) => x.estado !== 'abierto')) {
    lista.push({ clave: `consulta:${c.id}:${c.estado}`, tipo: 'consulta', titulo: `Tu consulta sobre ${c.alumno}: ${ESTADOS_CONSULTA[c.estado].texto.toLowerCase()}`, mensaje: c.estado === 'resuelto' ? 'El profesor te respondió. Toca para leer la respuesta.' : 'El profesor la está revisando.', ruta: '/consultas' });
  }
  for (const h of d.hijos) {
    if (h.paqueteId != null && h.saldo != null && h.saldo <= UMBRAL_RENOVAR) {
      lista.push({ clave: `saldo:p${h.paqueteId}`, tipo: 'renovar', titulo: `A ${h.nombre} le ${h.saldo === 1 ? 'queda' : 'quedan'} ${plural(h.saldo, 'clase', 'clases')}`, mensaje: 'Coordina con el profesor la renovación del paquete.', ruta: `/alumno/${h.alumnoId}` });
    }
  }
  const manana = sumarDias(hoy, 1);
  for (const c of d.proximas.filter((x) => x.fecha === hoy || x.fecha === manana)) {
    lista.push({ clave: `clase:c${c.claseId}`, tipo: 'clase', titulo: `Clase de ${c.alumno} ${c.fecha === hoy ? 'hoy' : 'mañana'} a las ${c.hora}`, mensaje: fechaMedia(c.fecha), ruta: `/alumno/${c.alumnoId}` });
  }
  for (const n of d.notas.filter((x) => x.fecha >= sumarDias(hoy, -7))) {
    lista.push({ clave: `nota:${n.id}`, tipo: 'nota', titulo: `Nueva nota de avance de ${n.alumno}`, mensaje: `Clase del ${fechaMedia(n.fecha)}.`, ruta: '/notas' });
  }
  return lista;
}

export const sinLeer = (lista: { leido_en: string | null }[]) => lista.filter((a) => !a.leido_en).length;

export type FiltroAviso = 'todos' | 'sin_leer' | TipoAviso;

export function filtrarAvisos<T extends { tipo: string; leido_en: string | null }>(lista: T[], filtro: FiltroAviso): T[] {
  if (filtro === 'todos') return lista;
  if (filtro === 'sin_leer') return lista.filter((a) => !a.leido_en);
  return lista.filter((a) => a.tipo === filtro);
}

export type Recordatorio = { id: string; fecha: string; hora: string; titulo: string; mensaje: string };

/** Notificaciones del teléfono: resumen del día del profesor y recordatorio de clase del tutor (30 min antes). */
export function recordatorios(clases: { id: number; alumno: string; fecha: string; hora: string }[], rol: 'profesor' | 'tutor', hoy: string): Recordatorio[] {
  const futuras = clases.filter((c) => c.fecha >= hoy && c.fecha <= sumarDias(hoy, 7));
  if (rol === 'tutor') {
    return futuras.map((c) => {
      const [h, m] = c.hora.split(':').map(Number);
      const antes = Math.max(0, h * 60 + m - 30);
      return { id: `clase-${c.id}`, fecha: c.fecha, hora: `${String(Math.floor(antes / 60)).padStart(2, '0')}:${String(antes % 60).padStart(2, '0')}`, titulo: `Clase de ${c.alumno} a las ${c.hora}`, mensaje: 'Recuerda preparar sus materiales.' };
    });
  }
  const porDia = new Map<string, number>();
  for (const c of futuras) porDia.set(c.fecha, (porDia.get(c.fecha) ?? 0) + 1);
  return [...porDia.entries()].map(([fecha, n]) => ({ id: `dia-${fecha}`, fecha, hora: '07:30', titulo: `Hoy tienes ${plural(n, 'clase', 'clases')}`, mensaje: 'Abre la agenda para ver los horarios y marcar la asistencia.' }));
}
