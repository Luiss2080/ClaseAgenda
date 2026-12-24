import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { ESTADOS_CLASE, type EstadoClase } from '../../lib/clases';
import { fechaMedia } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import type { Movimiento } from '../../lib/historial';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { usePaleta } from '../vista';

const ICONOS = { pago: 'cash', paquete: 'ticket', clase: 'school' } as const;

/** Fila del historial: pago, paquete vendido o clase marcada. */
export function FilaMovimiento({ m, onPress, onLongPress }: { m: Movimiento; onPress: () => void; onLongPress: () => void }) {
  const pal = usePaleta();
  const e = m.estado ? ESTADOS_CLASE[m.estado as EstadoClase] : null;
  return (
    <Pulsa onPress={onPress} onLongPress={onLongPress} accessibilityLabel={`${m.titulo}, ${m.detalle}, ${fechaMedia(m.fecha)}`} accessibilityHint="Mantén presionado para más opciones" className="flex-row items-center gap-[12px] py-[8px] min-h-[64px]">
      <View className={`w-[44px] h-[44px] rounded-icono items-center justify-center ${m.tipo === 'pago' ? 'bg-[#DCFCE7] dark:bg-[rgba(22,163,74,0.18)]' : 'bg-crema dark:bg-noche-suave'}`}>
        <Ionicons name={ICONOS[m.tipo]} size={22} color={m.tipo === 'pago' ? colores.exito : pal.marca} />
      </View>
      <View className="flex-1 gap-[2px]">
        <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{m.titulo}</Text>
        <Text className="text-[12.5px] text-gris dark:text-noche-gris" numberOfLines={1}>{m.detalle}</Text>
        <Text className="text-[12.5px] text-gris dark:text-noche-gris">{fechaMedia(m.fecha)}</Text>
      </View>
      {m.tipo === 'clase' && e ? (
        <Insignia texto={e.corto} tono={e.tono} />
      ) : (
        <Text className="text-[14.5px] font-extra text-marca dark:text-noche-marca" style={m.tipo === 'pago' && { color: colores.exito }}>{formatearMonto(m.monto)}</Text>
      )}
    </Pulsa>
  );
}
