import { View } from 'react-native';

import { ESTADOS_PAQUETE, estadoPaquete, saldoDe } from '../../lib/clases';
import { fechaMedia } from '../../lib/fechas';
import { plural } from '../../lib/format';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { BarraAvance, Contador, Insignia } from '../ui';

type Props = { clases: number; usadas: number; vence: string | null; hoy: string; grande?: boolean };

/** Saldo del paquete (HU-02): «quedan X de N», barra que crece y el estado (activo, por renovar, agotado). */
export function SaldoPaquete({ clases, usadas, vence, hoy, grande }: Props) {
  const saldo = saldoDe({ clases, usadas });
  const estado = estadoPaquete({ clases, usadas, vence }, hoy);
  const e = ESTADOS_PAQUETE[estado];
  const color = estado === 'activo' ? colores.secundario : estado === 'por_renovar' ? colores.dorado : estado === 'agotado' ? colores.peligro : colores.textoSuave;
  return (
    <View className="gap-[8px]" accessible accessibilityLabel={`Saldo del paquete: ${plural(saldo, 'clase', 'clases')} de ${clases}. ${e.texto}`}>
      <View className="flex-row items-end justify-between gap-[8px]">
        <View className="flex-row items-end gap-[6px]">
          <Contador valor={saldo} formato={(n) => String(Math.round(n))} className={`${grande ? 'text-[40px]' : 'text-[26px]'} font-extra text-tinta dark:text-noche-tinta`} />
          <Text className={`${grande ? 'text-[16px] mb-[8px]' : 'text-[14px] mb-[4px]'} font-negrita text-gris dark:text-noche-gris`}>de {clases} clases</Text>
        </View>
        <Insignia texto={e.texto} tono={e.tono} icono={e.icono as never} />
      </View>
      <BarraAvance valor={clases ? saldo / clases : 0} color={color} />
      <Text className="text-[12.5px] text-gris dark:text-noche-gris">
        {plural(usadas, 'clase usada', 'clases usadas')}
        {vence ? ` · vence el ${fechaMedia(vence)}` : ' · sin vencimiento'}
      </Text>
    </View>
  );
}
