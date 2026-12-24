/**
 * Reporte para padres (HU-05): reúne asistencia, saldo y notas del período en una vista previa y un PDF.
 * RP-05: si no hubo clases en el período, el reporte lo explica en lugar de quedar vacío.
 */
import { textoMes } from './agenda';
import { ESTADOS_CLASE, type EstadoClase } from './clases';
import { fechaCorta } from './fechas';
import { formatearMonto, plural } from './format';

export type ClaseReporte = { fecha: string; hora: string; estado: EstadoClase; tema: string | null };
export type NotaReporte = { fecha: string; texto: string; valoracion: number | null; editado: boolean };

export type DatosReporte = {
  alumno: string;
  materia: string;
  nivel: string | null;
  tutor: string | null;
  profesor: string;
  periodo: string;
  clases: ClaseReporte[];
  notas: NotaReporte[];
  /** Saldo del paquete activo al día de hoy; null si el alumno paga mensualidad. */
  saldo: { quedan: number; de: number; vence: string | null } | null;
  pagado: number;
};

export type Reporte = DatosReporte & {
  titulo: string;
  conteo: Record<'presente' | 'falta_avisada' | 'falta' | 'cancelada' | 'pendiente', number>;
  dictadas: number;
  /** Porcentaje de asistencia sobre las clases que el alumno debía tomar (presente ÷ presente + faltas). */
  asistencia: number | null;
  promedio: number | null;
  /** RP-05: explicación cuando no hubo clases en el período. */
  vacio: string | null;
};

export function armarReporte(d: DatosReporte): Reporte {
  const conteo = { presente: 0, falta_avisada: 0, falta: 0, cancelada: 0, pendiente: 0 };
  for (const c of d.clases) if (c.estado in conteo) conteo[c.estado as keyof typeof conteo]++;
  const base = conteo.presente + conteo.falta + conteo.falta_avisada;
  const valoradas = d.notas.filter((n) => n.valoracion != null);
  const reales = d.clases.filter((c) => c.estado !== 'libre');
  return {
    ...d,
    titulo: `Reporte de ${textoMes(d.periodo)}`,
    conteo,
    dictadas: conteo.presente,
    asistencia: base ? Math.round((conteo.presente / base) * 100) : null,
    promedio: valoradas.length ? Math.round((valoradas.reduce((s, n) => s + (n.valoracion ?? 0), 0) / valoradas.length) * 10) / 10 : null,
    vacio: reales.length ? null : `Sin clases en el período: ${d.alumno.split(' ')[0]} no tuvo clases programadas en ${textoMes(d.periodo)}. El saldo y los pagos se muestran igual para que estén al día.`,
  };
}

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const estrellas = (n: number | null) => (n == null ? '' : `Logro ${n} de 5`);

/** Texto corto para mandar por WhatsApp. */
export function textoReporte(r: Reporte): string {
  const lineas = [`${r.titulo} · ${r.alumno} (${r.materia})`];
  if (r.vacio) lineas.push(r.vacio);
  else {
    lineas.push(`Clases dictadas: ${r.dictadas} · Faltas con aviso: ${r.conteo.falta_avisada} · Faltas sin aviso: ${r.conteo.falta}`);
    if (r.asistencia != null) lineas.push(`Asistencia: ${r.asistencia} %`);
  }
  if (r.saldo) lineas.push(`Saldo del paquete: ${plural(r.saldo.quedan, 'clase', 'clases')} de ${r.saldo.de}`);
  if (r.notas.length) {
    lineas.push('', 'Lo que trabajamos:');
    for (const n of r.notas.slice(0, 6)) lineas.push(`• ${fechaCorta(n.fecha)}: ${n.texto}`);
  }
  lineas.push('', `— ${r.profesor}, con ClaseAgenda`);
  return lineas.join('\n');
}

/** HTML del PDF (expo-print). Colores de marca, tabla de clases, notas y saldo. */
export function htmlReporte(r: Reporte, logo?: string): string {
  const filasClases = r.clases
    .map((c) => `<tr><td>${fechaCorta(c.fecha)}</td><td>${c.hora}</td><td>${escapar(ESTADOS_CLASE[c.estado].texto)}</td><td>${escapar(c.tema ?? '')}</td></tr>`)
    .join('');
  const filasNotas = r.notas
    .map((n) => `<li><b>${fechaCorta(n.fecha)}</b> ${n.valoracion ? `<span class="est">${estrellas(n.valoracion)}</span>` : ''}<br/>${escapar(n.texto)}${n.editado ? ' <i>(corregida)</i>' : ''}</li>`)
    .join('');
  const tarjeta = (t: string, v: string) => `<div class="kpi"><div class="v">${escapar(v)}</div><div class="t">${escapar(t)}</div></div>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"/><title>${escapar(r.titulo)}</title><style>
body{font-family:Helvetica,Arial,sans-serif;color:#0f172a;margin:28px}
.cab{display:flex;align-items:center;gap:14px;border-bottom:4px solid #8b5cf6;padding-bottom:12px}
.cab img{width:56px;height:56px;border-radius:14px}
h1{font-size:22px;margin:0;color:#4c1d95}h2{font-size:15px;color:#6d28d9;margin:22px 0 8px}
.sub{color:#64748b;font-size:13px}
.kpis{display:flex;gap:10px;margin-top:16px}.kpi{flex:1;background:#f5f3ff;border-radius:14px;padding:12px;text-align:center}
.kpi .v{font-size:20px;font-weight:800;color:#6d28d9}.kpi .t{font-size:11px;color:#64748b}
table{width:100%;border-collapse:collapse;font-size:12px}th{background:#6d28d9;color:#fff;text-align:left;padding:6px}
td{border-bottom:1px solid #e2e8f0;padding:6px}ul{padding-left:18px;font-size:12.5px}li{margin-bottom:8px}
.est{color:#f59e0b}.vacio{background:#fef3c7;border-radius:12px;padding:12px;font-size:13px}
.pie{margin-top:28px;color:#64748b;font-size:11px;border-top:1px solid #e2e8f0;padding-top:8px}
</style></head><body>
<div class="cab">${logo ? `<img src="${logo}"/>` : ''}<div><h1>${escapar(r.titulo)}</h1><div class="sub">${escapar(r.alumno)} · ${escapar(r.materia)}${r.nivel ? ` · ${escapar(r.nivel)}` : ''}${r.tutor ? ` · Tutor: ${escapar(r.tutor)}` : ''}</div></div></div>
${r.vacio ? `<p class="vacio">${escapar(r.vacio)}</p>` : ''}
<div class="kpis">${tarjeta('Clases dictadas', String(r.dictadas))}${tarjeta('Asistencia', r.asistencia == null ? '—' : `${r.asistencia} %`)}${tarjeta('Saldo del paquete', r.saldo ? `${r.saldo.quedan} de ${r.saldo.de}` : 'Mensual')}${tarjeta('Pagado en el mes', formatearMonto(r.pagado))}</div>
${r.clases.length ? `<h2>Asistencia</h2><table><tr><th>Fecha</th><th>Hora</th><th>Estado</th><th>Tema</th></tr>${filasClases}</table>` : ''}
<h2>Notas de avance</h2>${r.notas.length ? `<ul>${filasNotas}</ul>` : '<p class="sub">Sin notas en el período.</p>'}
<div class="pie">Preparado por ${escapar(r.profesor)} con ClaseAgenda.</div>
</body></html>`;
}
