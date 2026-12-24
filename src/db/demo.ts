import type { SQLiteDatabase } from 'expo-sqlite';

import { moverPeriodo, periodoDe } from '../lib/agenda';
import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { ALUMNOS_DEMO, CUENTAS_DEMO, NOTAS_DEMO } from '../lib/demo';
import { asegurarAgenda, guardarClase } from './agenda';
import { marcarClase } from './asistencia';
import { buscarUsuario, crearUsuario } from './cuentas';
import { guardarNota } from './notas';
import { venderPaquete } from './paquetes';

const MARCA = 'demo_sembrado';

/**
 * Crea las cuentas de demostración y, una sola vez, los alumnos de Lucía con fechas relativas a hoy: cinco
 * semanas de clases marcadas (presentes, faltas con y sin aviso, una cancelada y un feriado), notas de avance,
 * paquetes con saldo (uno por renovar y uno con clases por cobrar), mensualidades y consultas del tutor.
 * Andrés queda sin datos para mostrar los estados vacíos.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy = hoyISO()): Promise<void> {
  const ids: Record<string, number> = {};
  for (const c of CUENTAS_DEMO.filter((x) => x.rol === 'profesor')) {
    const existente = await buscarUsuario(db, c.usuario);
    ids[c.usuario] = existente ? existente.id : await crearUsuario(db, c);
  }
  const tutor = CUENTAS_DEMO.find((c) => c.rol === 'tutor')!;
  const t = await buscarUsuario(db, tutor.usuario);
  ids[tutor.usuario] = t ? t.id : await crearUsuario(db, { ...tutor, profesorId: ids.lucia });
  if (await db.getFirstAsync('SELECT valor FROM sesion WHERE clave = ?', MARCA)) return;
  await db.runAsync('INSERT INTO sesion (clave, valor) VALUES (?, ?)', MARCA, hoy);

  const prof = ids.lucia;
  const inicio = sumarDias(hoy, -35);
  const alumnos: { id: number; demo: (typeof ALUMNOS_DEMO)[number] }[] = [];
  for (const a of ALUMNOS_DEMO) {
    const r = await db.runAsync(
      `INSERT INTO alumnos (nombre, telefono, materia, nivel, modalidad, mensualidad, clases_paquete, precio_paquete, tutor_nombre, tutor_telefono, tutor_id, nota, activo, favorito, profesor_id, creado_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      a.nombre, a.telefono, a.materia, a.nivel, a.modalidad, a.modalidad === 'mensual' ? a.monto : 0, a.clasesPaquete, a.modalidad === 'paquete' ? a.monto : 0,
      a.tutor?.nombre ?? null, a.tutor?.telefono ?? null, a.tutor?.cuenta ? ids[a.tutor.cuenta] : null, a.nota ?? null, a.archivado ? 0 : 1, a.favorito ? 1 : 0, prof, `${sumarDias(hoy, -40)}T12:00:00.000Z`,
    );
    alumnos.push({ id: r.lastInsertRowId, demo: a });
    for (const h of a.horarios) await db.runAsync('INSERT INTO horarios (alumno_id, dia, hora, duracion, desde) VALUES (?, ?, ?, ?, ?)', r.lastInsertRowId, h.dia, h.hora, h.duracion, inicio);
    for (const p of a.paquetes) {
      const venta = sumarDias(hoy, -p.hace);
      const v = await venderPaquete(db, prof, { alumnoId: r.lastInsertRowId, clases: String(p.clases), precio: String(a.monto), vence: sumarDias(venta, 90), pago: String(p.pago), metodo: p.hace % 2 ? 'qr' : 'efectivo' }, venta);
      await db.runAsync('UPDATE paquetes SET creado_en = ? WHERE id = ?', `${venta}T10:00:00.000Z`, v.id);
    }
  }

  await asegurarAgenda(db, prof, inicio, sumarDias(hoy, 35), hoy);
  // Las clases de los dos últimos días quedan sin marcar (para «Marcado rápido y pendientes»).
  const corte = sumarDias(hoy, -2);
  let notas = 0;
  for (const { id, demo } of alumnos.filter((x) => !x.demo.archivado)) {
    const pasadas = await db.getAllAsync<{ id: number; fecha: string }>('SELECT id, fecha FROM clases WHERE alumno_id = ? AND fecha < ? ORDER BY fecha, hora', id, corte);
    for (const [i, c] of pasadas.entries()) {
      const estado = demo.marcas[i] ?? 'presente';
      await marcarClase(db, prof, c.id, estado);
      const textos = NOTAS_DEMO[demo.materia] ?? [];
      if (estado === 'presente' && textos.length && i % 3 !== 2) {
        await guardarNota(db, prof, c.id, textos[notas % textos.length], 3 + (notas % 3));
        notas++;
      }
    }
  }

  // Reposición de Valentina ya programada para pasado mañana; las demás quedan por programar.
  const valentina = alumnos[0].id;
  const repo = await db.getFirstAsync<{ id: number }>('SELECT r.id FROM reposiciones r JOIN clases c ON c.id = r.clase_id WHERE c.alumno_id = ?', valentina);
  if (repo) await guardarClase(db, prof, { alumnoId: valentina, fecha: sumarDias(hoy, 2), hora: '11:00', duracion: 60, tema: 'Reposición', reposicionId: repo.id }, true);

  // Mensualidades: Camila debe el mes actual; Joaquín está al día.
  const mes = periodoDe(hoy);
  const anterior = moverPeriodo(mes, -1);
  const pago = (alumnoId: number, periodo: string, monto: number, fecha: string, metodo: string) =>
    db.runAsync('INSERT INTO pagos (alumno_id, periodo, monto, fecha, metodo) VALUES (?, ?, ?, ?, ?)', alumnoId, periodo, monto, fecha, metodo);
  await pago(alumnos[2].id, anterior, 300, `${anterior}-05`, 'transferencia');
  await pago(alumnos[5].id, anterior, 350, `${anterior}-03`, 'efectivo');
  await pago(alumnos[5].id, mes, 350, `${mes}-02`, 'qr');

  // Consultas del tutor Roberto: una respondida y otra recién enviada.
  const f = (d: number) => `${sumarDias(hoy, d)}T15:00:00.000Z`;
  await db.runAsync(
    "INSERT INTO consultas (alumno_id, tutor_id, tema, detalle, estado, respuesta, creado_en, actualizado_en) VALUES (?, ?, 'horario', ?, 'resuelto', ?, ?, ?)",
    alumnos[1].id, ids.roberto, '¿Mateo podría pasar su clase del martes al miércoles por el horario del colegio?', 'Sí, desde la próxima semana lo veo los miércoles a las 15:00. Te confirmo por aquí.', f(-9), f(-8),
  );
  await db.runAsync(
    "INSERT INTO consultas (alumno_id, tutor_id, tema, detalle, creado_en, actualizado_en) VALUES (?, ?, 'reposicion', ?, ?, ?)",
    alumnos[0].id, ids.roberto, 'Valentina tiene un acto en el colegio el próximo lunes. ¿Se puede reponer esa clase el sábado?', f(-1), f(-1),
  );
}
