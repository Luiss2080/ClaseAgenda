import { View } from 'react-native';

import { DURACIONES, textoDuracion } from '../../lib/agenda';
import { Text } from '../Texto';
import { Campo, Chips } from '../ui';

const HORAS = ['08:00', '10:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

type Props = { hora: string; duracion: number; onHora: (h: string) => void; onDuracion: (d: number) => void; errorHora?: string; errorDuracion?: string };

/** Hora de inicio con atajos y duración en chips (horario fijo y clase suelta). */
export function CamposBloque({ hora, duracion, onHora, onDuracion, errorHora, errorDuracion }: Props) {
  return (
    <View className="gap-[16px]">
      <View className="gap-[8px]">
        <Campo etiqueta="Hora de inicio" icono="time" placeholder="15:30" value={hora} onChangeText={onHora} error={errorHora} keyboardType="numbers-and-punctuation" maxLength={5} />
        <Chips etiqueta="Horas frecuentes" valor={HORAS.includes(hora) ? hora : null} onCambiar={onHora} opciones={HORAS.map((h) => ({ valor: h, texto: h }))} />
      </View>
      <View className="gap-[8px]">
        <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Duración</Text>
        <Chips<number> etiqueta="Duración" valor={duracion} onCambiar={onDuracion} opciones={DURACIONES.map((d) => ({ valor: d, texto: textoDuracion(d) }))} />
        {errorDuracion ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errorDuracion}</Text> : null}
      </View>
    </View>
  );
}
