import { Image, View } from 'react-native';

import { MATERIAS } from '../../ui/imagenes';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

/** Rejilla de materias con su ilustración (4 por fila en teléfono, 8 en tablet). */
export function SelectorMateria({ valor, onCambiar, error }: { valor: string; onCambiar: (v: string) => void; error?: string }) {
  return (
    <View className="gap-[8px]">
      <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Materia</Text>
      <View className="flex-row flex-wrap gap-[8px]" accessibilityRole="radiogroup">
        {MATERIAS.map((m) => {
          const activa = valor === m.valor;
          return (
            <Pulsa
              key={m.valor}
              onPress={() => onCambiar(m.valor)}
              accessibilityRole="radio"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={m.texto}
              className={`w-[23%] min-w-[72px] grow items-center gap-[4px] p-[8px] rounded-[18px] border-[1.5px] ${activa ? 'border-marca bg-crema dark:bg-noche-suave' : 'border-linea dark:border-noche-linea bg-white dark:bg-noche-superficie'}`}
            >
              <Image source={m.imagen} style={{ width: 48, height: 48 }} resizeMode="contain" accessibilityIgnoresInvertColors />
              <Text className={`text-[12px] font-extra text-center ${activa ? 'text-marca dark:text-noche-marca' : 'text-tinta dark:text-noche-tinta'}`} numberOfLines={1}>
                {m.texto}
              </Text>
            </Pulsa>
          );
        })}
      </View>
      {error ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{error}</Text> : null}
    </View>
  );
}
