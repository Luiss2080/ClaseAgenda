import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Recordatorio } from '../lib/avisos';

export type ResultadoRecordatorios = 'programados' | 'apagados' | 'sin_permiso' | 'no_disponible';

// Con la app abierta, el teléfono también muestra el recordatorio (si no, solo llega con la app cerrada).
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
}

/** Máximo de notificaciones programadas a la vez (iOS admite 64). */
const MAXIMO = 40;

/**
 * Reprograma las notificaciones locales del teléfono: borra las anteriores y agenda cada recordatorio en
 * su día y hora (las que ya pasaron se saltan). En el navegador no hay notificaciones programadas.
 */
export async function programarRecordatorios(lista: Recordatorio[], activas: boolean): Promise<ResultadoRecordatorios> {
  if (Platform.OS === 'web') return 'no_disponible';
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!activas) return 'apagados';
    let permiso = await Notifications.getPermissionsAsync();
    if (!permiso.granted && permiso.canAskAgain) permiso = await Notifications.requestPermissionsAsync();
    if (!permiso.granted) return 'sin_permiso';
    const ahora = Date.now();
    for (const r of lista.slice(0, MAXIMO)) {
      const [a, m, d] = r.fecha.split('-').map(Number);
      const [h, mi] = r.hora.split(':').map(Number);
      const cuando = new Date(a, m - 1, d, h, mi, 0);
      if (cuando.getTime() <= ahora) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: r.id,
        content: { title: r.titulo, body: r.mensaje },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: cuando },
      });
    }
    return 'programados';
  } catch (e) {
    console.error(e);
    return 'no_disponible';
  }
}

/** Notificación inmediata del teléfono (aviso de renovación al bajar el saldo, HU-06). En web no hace nada. */
export async function notificarAhora(titulo: string, mensaje: string, activas: boolean): Promise<void> {
  if (Platform.OS === 'web' || !activas) return;
  try {
    const permiso = await Notifications.getPermissionsAsync();
    if (!permiso.granted) return;
    await Notifications.scheduleNotificationAsync({ content: { title: titulo, body: mensaje }, trigger: null });
  } catch (e) {
    console.error(e);
  }
}
