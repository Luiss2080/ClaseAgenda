import type { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../../auth';
import type { ClaseAgenda } from '../../db/agenda';
import { desmarcarClase, marcarClase } from '../../db/asistencia';
import { ESTADOS_CLASE, MARCAS, type EstadoMarca } from '../../lib/clases';
import { plural } from '../../lib/format';
import { useDialogos } from '../ui';

/**
 * Menú para marcar la asistencia de una clase (HU-03) con las reglas a la vista: qué descuenta y qué
 * genera reposición. Avisa cuando el paquete se queda sin saldo (RP-02) o llega a renovar (RP-06).
 */
export function useMarcar(alCambiar: () => void) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, toast, avisar } = useDialogos();

  async function marcar(c: ClaseAgenda, estado: EstadoMarca) {
    if (!usuario) return;
    try {
      const r = await marcarClase(db, usuario.id, c.id, estado);
      alCambiar();
      if (r.sinSaldo) {
        void avisar({ titulo: 'Sin saldo en el paquete', mensaje: `${c.alumno.split(' ')[0]} no tiene clases disponibles. La clase queda por cobrar y se descontará del próximo paquete.`, tipo: 'aviso' });
      } else if (r.avisarRenovacion) {
        const s = r.avisarRenovacion.saldo;
        void avisar({ titulo: 'Momento de renovar', mensaje: `A ${c.alumno.split(' ')[0]} ${s === 1 ? 'le queda' : 'le quedan'} ${plural(s, 'clase', 'clases')}. Ofrécele otro paquete desde «Por renovar».`, tipo: 'aviso' });
      } else {
        toast({ texto: `${ESTADOS_CLASE[estado].texto}${r.saldo != null ? ` · quedan ${r.saldo}` : ''}${r.reposicion ? ' · reposición pendiente' : ''}`, icono: ESTADOS_CLASE[estado].icono as keyof typeof Ionicons.glyphMap });
      }
    } catch (e) {
      void avisar({ titulo: 'No se pudo marcar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  return function abrir(c: ClaseAgenda) {
    opciones(`${c.alumno} · ${c.hora}`, [
      ...MARCAS.map((m) => ({
        icono: ESTADOS_CLASE[m].icono as keyof typeof Ionicons.glyphMap,
        texto: ESTADOS_CLASE[m].texto,
        detalle: ESTADOS_CLASE[m].ayuda,
        elegida: c.estado === m,
        onPress: () => void marcar(c, m),
      })),
      ...(c.estado !== 'pendiente'
        ? [
            {
              icono: 'arrow-undo' as const,
              texto: 'Quitar la marca',
              detalle: 'Devuelve la clase al paquete',
              onPress: async () => {
                if (!usuario) return;
                await desmarcarClase(db, usuario.id, c.id);
                alCambiar();
                toast({ texto: 'Marca quitada', icono: 'arrow-undo' });
              },
            },
          ]
        : []),
      { icono: 'open-outline' as const, texto: 'Ver la clase', detalle: 'Nota de avance, tema y reposición', onPress: () => router.push(`/clase/${c.id}`) },
    ]);
  };
}
