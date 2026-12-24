import { Image, View } from 'react-native';

import { iniciales } from '../../lib/alumnos';
import { materia } from '../../ui/imagenes';
import { Text } from '../Texto';

/** Avatar del alumno: la ilustración de su materia en un círculo lila, con sus iniciales en una pastilla. */
export function AvatarAlumno({ nombre, materia: valor, tamano = 48 }: { nombre: string; materia: string | null; tamano?: number }) {
  const m = materia(valor);
  return (
    <View className="items-center justify-center" style={{ width: tamano, height: tamano }} accessible accessibilityLabel={`${nombre}, ${m.texto}`}>
      <View className="bg-crema dark:bg-noche-suave items-center justify-center overflow-hidden border border-claro dark:border-noche-borde" style={{ width: tamano, height: tamano, borderRadius: tamano / 2 }}>
        <Image source={m.imagen} style={{ width: tamano * 0.86, height: tamano * 0.86 }} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <View className="absolute -bottom-[3px] -right-[4px] min-w-[22px] h-[18px] px-[4px] rounded-[9px] bg-marca border-[2px] border-white dark:border-noche-superficie items-center justify-center">
        <Text className="text-white text-[9px] font-extra">{iniciales(nombre)}</Text>
      </View>
    </View>
  );
}
