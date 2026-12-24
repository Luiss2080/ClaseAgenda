import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { ClaseAgenda } from '../../db/agenda';
import { textoDuracion, textoRango } from '../../lib/agenda';
import { ESTADOS_CLASE } from '../../lib/clases';
import { textoMateria } from '../../lib/materias';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { usePaleta } from '../vista';
import { AvatarAlumno } from './AvatarAlumno';

type Props = {
  clase: ClaseAgenda;
  onPress: () => void;
  /** Botón rápido «Marcar» para las clases sin marcar (solo el profesor). */
  onMarcar?: () => void;
  /** Muestra la fecha arriba (listas de varios días). */
  conFecha?: string;
  /** Casilla para elegir varias clases y marcarlas juntas. */
  elegida?: boolean;
  onElegir?: () => void;
};

/** Tarjeta de una clase: hora, alumno con su materia, estado de asistencia y tema. */
export function TarjetaClase({ clase: c, onPress, onMarcar, conFecha, elegida, onElegir }: Props) {
  const pal = usePaleta();
  const e = ESTADOS_CLASE[c.estado];
  return (
    // La tarjeta no es un botón: el área principal, la casilla y «Marcar» son botones hermanos (en web no se anidan).
    <View className="bg-white dark:bg-noche-superficie rounded-tarjeta p-[14px] gap-[10px] shadow-hoja">
      <View className="flex-row items-center gap-[12px]">
        {onElegir ? (
          <Pulsa
            onPress={onElegir}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !!elegida }}
            accessibilityLabel={`Elegir la clase de ${c.alumno}`}
            className="w-[36px] h-[44px] -mr-[6px] items-center justify-center"
          >
            <Ionicons name={elegida ? 'checkbox' : 'square-outline'} size={24} color={pal.marca} />
          </Pulsa>
        ) : null}
        <Pulsa
          onPress={onPress}
          accessibilityLabel={`${c.alumno}, ${textoMateria(c.materia)}, ${conFecha ? `${conFecha}, ` : ''}${textoRango(c.hora, c.duracion_min)}, ${e.texto}`}
          className="flex-1 gap-[10px]"
        >
          <View className="flex-row items-center gap-[12px]">
            <View className="items-center w-[72px]">
              <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta">
                {c.hora}
              </Text>
              <Text className="text-[11.5px] font-negrita text-gris dark:text-noche-gris">
                {textoDuracion(c.duracion_min)}
              </Text>
            </View>
            <View className="w-[1px] self-stretch bg-linea dark:bg-noche-linea" />
            <AvatarAlumno nombre={c.alumno} materia={c.materia} tamano={44} />
            <View className="flex-1 gap-[2px]">
              <Text
                className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta"
                numberOfLines={1}
              >
                {c.alumno}
              </Text>
              <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
                {conFecha ? `${conFecha} · ` : ''}
                {textoMateria(c.materia)}
                {c.reposicion_id ? ' · reposición' : ''}
              </Text>
              <View className="flex-row mt-[2px]">
                <Insignia
                  texto={e.corto}
                  tono={e.tono}
                  icono={e.icono as keyof typeof Ionicons.glyphMap}
                />
              </View>
            </View>
          </View>
          {c.tema || c.nota_id ? (
            <View className="flex-row items-center gap-[6px]">
              <Ionicons name={c.nota_id ? 'create' : 'bookmark'} size={14} color={pal.marca} />
              <Text className="flex-1 text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
                {c.tema ? `Tema: ${c.tema}` : 'Con nota de avance'}
              </Text>
            </View>
          ) : null}
        </Pulsa>
      </View>
      {onMarcar && c.estado === 'pendiente' ? (
        <Pulsa
          onPress={onMarcar}
          accessibilityLabel={`Marcar asistencia de ${c.alumno}`}
          className="flex-row items-center justify-center gap-[6px] min-h-[44px] rounded-pildora bg-crema dark:bg-noche-suave border border-claro dark:border-noche-borde"
        >
          <Ionicons name="checkmark-done" size={18} color={pal.marca} />
          <Text className="text-[14px] font-extra text-marca dark:text-noche-marca">
            Marcar asistencia
          </Text>
        </Pulsa>
      ) : null}
    </View>
  );
}
