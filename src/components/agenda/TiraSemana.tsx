import { View } from 'react-native';

import { diasDeSemana, etiquetaDia } from '../../lib/agenda';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

type Props = { lunes: string; elegido: string; hoy: string; conteo: Record<string, number>; onElegir: (iso: string) => void };

/** Tira de los 7 días de la semana con la cantidad de clases de cada día. */
export function TiraSemana({ lunes, elegido, hoy, conteo, onElegir }: Props) {
  return (
    <View className="flex-row gap-[6px]">
      {diasDeSemana(lunes).map((d) => {
        const e = etiquetaDia(d);
        const activo = d === elegido;
        const n = conteo[d] ?? 0;
        return (
          <Pulsa
            key={d}
            onPress={() => onElegir(d)}
            accessibilityLabel={`${e.corto} ${e.numero}, ${n} ${n === 1 ? 'clase' : 'clases'}`}
            accessibilityState={{ selected: activo }}
            className={`flex-1 items-center py-[10px] rounded-[18px] min-h-[64px] border ${activo ? 'bg-marca border-marca' : d === hoy ? 'bg-crema dark:bg-noche-suave border-claro dark:border-noche-borde' : 'bg-fondo-claro dark:bg-noche-fondo border-transparent'}`}
          >
            <Text className={`text-[11.5px] font-negrita ${activo ? 'text-white' : 'text-gris dark:text-noche-gris'}`}>{e.corto}</Text>
            <Text className={`text-[18px] font-extra ${activo ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{e.numero}</Text>
            <View className={`mt-[2px] h-[6px] w-[6px] rounded-[3px] ${n ? (activo ? 'bg-white' : 'bg-marca') : 'bg-transparent'}`} />
          </Pulsa>
        );
      })}
    </View>
  );
}
