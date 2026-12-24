import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { saldoAlumno, type AlumnoResumen } from '../../lib/alumnos';
import { UMBRAL_RENOVAR } from '../../lib/clases';
import { cuando } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { textoMateria } from '../../lib/materias';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Insignia, Pulsa } from '../ui';
import { usePaleta } from '../vista';
import { AvatarAlumno } from './AvatarAlumno';

type Props = {
  alumno: AlumnoResumen;
  hoy: string;
  onPress: () => void;
  onFavorito?: () => void;
  onMenu?: () => void;
};

/** Fila de un alumno: materia, saldo del paquete (o mensualidad), próxima clase y favorito. */
export function TarjetaAlumno({ alumno: a, hoy, onPress, onFavorito, onMenu }: Props) {
  const pal = usePaleta();
  const saldo = saldoAlumno(a);
  const estado = !a.activo
    ? { texto: 'Archivado', tono: 'neutro' as const }
    : a.modalidad === 'mensual'
      ? { texto: `${formatearMonto(a.mensualidad)}/mes`, tono: 'marca' as const }
      : saldo == null
        ? { texto: 'Sin paquete', tono: 'peligro' as const }
        : saldo <= UMBRAL_RENOVAR
          ? {
              texto: saldo ? `Quedan ${saldo}` : 'Sin clases',
              tono: saldo ? ('aviso' as const) : ('peligro' as const),
            }
          : { texto: `Quedan ${saldo}`, tono: 'exito' as const };
  return (
    // Botones hermanos: la estrella no va dentro del botón de la tarjeta (en web no se anidan).
    <View className="flex-row items-center bg-white dark:bg-noche-superficie rounded-tarjeta pr-[8px] shadow-hoja min-h-[76px]">
      <Pulsa
        onPress={onPress}
        onLongPress={onMenu}
        accessibilityLabel={`${a.nombre}, ${textoMateria(a.materia)}, ${estado.texto}`}
        className="flex-1 flex-row items-center gap-[12px] p-[14px]"
      >
        <AvatarAlumno nombre={a.nombre} materia={a.materia} />
        <View className="flex-1 gap-[3px]">
          <Text
            className="text-[16px] font-extra text-tinta dark:text-noche-tinta"
            numberOfLines={1}
          >
            {a.nombre}
          </Text>
          <Text className="text-[13px] text-gris dark:text-noche-gris" numberOfLines={1}>
            {textoMateria(a.materia)}
            {a.nivel ? ` · ${a.nivel}` : ''}
          </Text>
          <View className="flex-row items-center gap-[6px] flex-wrap">
            <Insignia texto={estado.texto} tono={estado.tono} />
            {a.por_cobrar > 0 ? (
              <Insignia texto={`${a.por_cobrar} por cobrar`} tono="peligro" icono="alert-circle" />
            ) : null}
            {a.proxima_fecha ? (
              <Text className="text-[12.5px] text-gris dark:text-noche-gris">
                {cuando(a.proxima_fecha, hoy)} {a.proxima_hora}
              </Text>
            ) : null}
          </View>
        </View>
      </Pulsa>
      {onFavorito ? (
        <Pulsa
          onPress={onFavorito}
          hitSlop={10}
          accessibilityLabel={
            a.favorito ? `Quitar a ${a.nombre} de favoritos` : `Marcar a ${a.nombre} como favorito`
          }
          accessibilityState={{ selected: !!a.favorito }}
          className="w-[44px] h-[44px] items-center justify-center"
        >
          <Ionicons
            name={a.favorito ? 'star' : 'star-outline'}
            size={22}
            color={a.favorito ? colores.dorado : pal.gris}
          />
        </Pulsa>
      ) : null}
    </View>
  );
}
