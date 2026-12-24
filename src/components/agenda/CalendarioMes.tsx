import { View } from 'react-native';

import { DIAS_SEMANA, mesCalendario } from '../../lib/agenda';
import { Text } from '../Texto';
import { Pulsa } from '../ui';

type Props = { periodo: string; elegido: string; hoy: string; conteo: Record<string, number>; onElegir: (iso: string) => void };

/** Calendario del mes (lunes a domingo) con un punto por día que tiene clases. */
export function CalendarioMes({ periodo, elegido, hoy, conteo, onElegir }: Props) {
  return (
    <View className="gap-[4px]">
      <View className="flex-row">
        {DIAS_SEMANA.map((d) => (
          <Text key={d.valor} className="flex-1 text-center text-[12px] font-negrita text-gris dark:text-noche-gris">
            {d.corto}
          </Text>
        ))}
      </View>
      {mesCalendario(periodo).map((semana, i) => (
        <View key={i} className="flex-row">
          {semana.map((d, j) => {
            if (!d) return <View key={j} className="flex-1 h-[46px]" />;
            const n = conteo[d] ?? 0;
            const activo = d === elegido;
            return (
              <Pulsa
                key={d}
                onPress={() => onElegir(d)}
                accessibilityLabel={`Día ${Number(d.slice(8))}, ${n} ${n === 1 ? 'clase' : 'clases'}`}
                accessibilityState={{ selected: activo }}
                className={`flex-1 h-[46px] m-[1px] items-center justify-center rounded-[14px] ${activo ? 'bg-marca' : d === hoy ? 'bg-crema dark:bg-noche-suave' : ''}`}
              >
                <Text className={`text-[15px] font-extra ${activo ? 'text-white' : 'text-tinta dark:text-noche-tinta'}`}>{Number(d.slice(8))}</Text>
                {n ? (
                  <View className="flex-row gap-[2px] mt-[2px]">
                    {Array.from({ length: Math.min(n, 3) }, (_, k) => (
                      <View key={k} className={`h-[5px] w-[5px] rounded-[3px] ${activo ? 'bg-white' : 'bg-marca'}`} />
                    ))}
                  </View>
                ) : null}
              </Pulsa>
            );
          })}
        </View>
      ))}
    </View>
  );
}
