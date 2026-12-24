import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { Text } from '../Texto';
import { usePaleta } from '../vista';

/** Pasos numerados con ícono (estado vacío del inicio y de las listas). */
export function Pasos({ pasos }: { pasos: [keyof typeof Ionicons.glyphMap, string][] }) {
  const pal = usePaleta();
  return (
    <View className="gap-[8px]">
      {pasos.map(([icono, texto], i) => (
        <View key={texto} className="flex-row items-center gap-[8px] bg-fondo-claro dark:bg-noche-fondo rounded-pildora py-[8px] px-[10px]">
          <View className="w-[24px] h-[24px] rounded-[12px] bg-marca items-center justify-center">
            <Text className="text-white font-extra text-[12.5px]">{i + 1}</Text>
          </View>
          <Ionicons name={icono} size={18} color={pal.marca} />
          <Text className="flex-1 text-[13.5px] font-negrita text-tinta dark:text-noche-tinta">{texto}</Text>
        </View>
      ))}
    </View>
  );
}
