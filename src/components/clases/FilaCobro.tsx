import type { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { Mensualidad } from '../../db/paquetes';
import { ESTADOS_COBRO } from '../../lib/cobros';
import { fechaMedia } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { Text } from '../Texto';
import { BotonDegradado, Hoja, Insignia } from '../ui';
import { espacios } from '../../ui/tokens';
import { AvatarAlumno } from './AvatarAlumno';

type Props = { m: Mensualidad; onPagar: () => void; onAvisar?: () => void };

/** Mensualidad de un alumno en el mes: cuánto pagó, cuánto falta y las acciones de cobro. */
export function FilaCobro({ m, onPagar, onAvisar }: Props) {
  const e = ESTADOS_COBRO[m.estado];
  return (
    <Hoja relleno={espacios.l} className="gap-[12px]">
      <View className="flex-row items-center gap-[12px]">
        <AvatarAlumno nombre={m.alumno} materia={m.materia} tamano={44} />
        <View className="flex-1">
          <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{m.alumno}</Text>
          <Text className="text-[13px] text-gris dark:text-noche-gris">
            Pagó {formatearMonto(m.pagado)} de {formatearMonto(m.cuota)}
            {m.avisado_en ? ` · avisado el ${fechaMedia(m.avisado_en.slice(0, 10))}` : ''}
          </Text>
        </View>
        <Insignia texto={e.texto} tono={e.tono} icono={e.icono as keyof typeof Ionicons.glyphMap} />
      </View>
      {m.estado !== 'pagado' ? (
        <View className="flex-row gap-[8px]">
          <BotonDegradado texto={`Cobrar ${formatearMonto(m.falta)}`} icono="cash" onPress={onPagar} className="flex-1" />
          {onAvisar ? <BotonDegradado texto="Avisar" icono="logo-whatsapp" variante="contorno" onPress={onAvisar} className="flex-1" /> : null}
        </View>
      ) : null}
    </Hoja>
  );
}
