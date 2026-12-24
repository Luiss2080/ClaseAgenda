import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useSesion } from '../../auth';
import { colores } from '../../theme';
import { degradados } from '../../ui/tokens';
import { Text } from '../Texto';
import { FondoDegradado } from './FondoDegradado';
import { Pulsa } from './Pulsa';

type Icono = keyof typeof Ionicons.glyphMap;
type Item = { clave: string; titulo: string; icono: Icono; iconoActivo: Icono; ruta: Href };

const INICIO: Item = { clave: 'inicio', titulo: 'Inicio', icono: 'home-outline', iconoActivo: 'home', ruta: '/' };
const AGENDA: Item = { clave: 'agenda', titulo: 'Agenda', icono: 'calendar-outline', iconoActivo: 'calendar', ruta: '/agenda' };
const ALUMNOS: Item = { clave: 'alumnos', titulo: 'Alumnos', icono: 'people-outline', iconoActivo: 'people', ruta: '/alumnos' };
const AVANCE: Item = { clave: 'notas', titulo: 'Avance', icono: 'create-outline', iconoActivo: 'create', ruta: '/notas' };
const CONSULTAS: Item = { clave: 'consultas', titulo: 'Consultas', icono: 'chatbubbles-outline', iconoActivo: 'chatbubbles', ruta: '/consultas' };
const AJUSTES: Item = { clave: 'ajustes', titulo: 'Ajustes', icono: 'settings-outline', iconoActivo: 'settings', ruta: '/ajustes' };

/** Botón central elevado de cada rol (como «Pagar» en CrucePass). */
const CENTRO = {
  profesor: { clave: 'asistencia', titulo: 'Marcar', icono: 'checkmark-done' as Icono, ruta: '/asistencia' as Href },
  tutor: { clave: 'mis-hijos', titulo: 'Mis hijos', icono: 'happy' as Icono, ruta: '/mis-hijos' as Href },
};

/** Alto de la barra y cuánto sobresale el botón central. */
const ALTO_BARRA = 66;
const SOBRESALE = 26;
export const ALTO_TOTAL_BARRA = ALTO_BARRA + SOBRESALE;

/** Barra inferior oscura con botón central elevado: Marcar asistencia (profesor) o Mis hijos (tutor). */
export function BarraInferior({ activa }: { activa: string }) {
  const { usuario } = useSesion();
  const profesor = usuario?.rol !== 'tutor';
  const izquierda = profesor ? [INICIO, AGENDA] : [INICIO, AVANCE];
  const derecha = profesor ? [ALUMNOS, AJUSTES] : [CONSULTAS, AJUSTES];
  const centro = profesor ? CENTRO.profesor : CENTRO.tutor;

  const item = (i: Item) => {
    const esActiva = i.clave === activa;
    return (
      <Pressable
        key={i.clave}
        accessibilityRole="tab"
        accessibilityLabel={i.titulo}
        accessibilityState={{ selected: esActiva }}
        onPress={() => {
          if (!esActiva) router.navigate(i.ruta);
        }}
        className="flex-1 items-center justify-center gap-[3px]" style={{ height: ALTO_BARRA }}
      >
        <Ionicons name={esActiva ? i.iconoActivo : i.icono} size={24} color={esActiva ? colores.claro : '#A5B4CF'} />
        <Text className={`text-[12px] ${esActiva ? 'text-claro font-extra' : 'font-media text-[#A5B4CF]'}`} numberOfLines={1}>
          {i.titulo}
        </Text>
      </Pressable>
    );
  };

  return (
    <View className="mx-[12px]" style={{ height: ALTO_TOTAL_BARRA }} accessibilityRole="tablist">
      <View className="shadow-[0_6px_16px_rgba(0,0,0,0.25)] absolute left-0 right-0 bottom-0 rounded-[28px] bg-oscuro" style={{ height: ALTO_BARRA }}>
        <FondoDegradado colores={degradados.oscuro} radio={28} direccion="vertical" />
      </View>
      <View className="flex-1 flex-row items-end px-[6px]">
        {izquierda.map(item)}
        <Pulsa
          accessibilityLabel={centro.titulo}
          accessibilityState={{ selected: activa === centro.clave }}
          onPress={() => activa !== centro.clave && router.navigate(centro.ruta)}
          className="flex-[1.15] items-center justify-end pb-[9px] gap-[3px]" style={{ height: ALTO_TOTAL_BARRA }}
        >
          <View className="shadow-[0_4px_10px_rgba(109,40,217,0.45)] w-[62px] h-[62px] rounded-[31px] items-center justify-center border-[4px] border-fondo-claro dark:border-noche-fondo bg-primario">
            <FondoDegradado colores={degradados.icono} radio={31} />
            <Ionicons name={centro.icono} size={28} color={colores.blanco} />
          </View>
          <Text className="text-[12px] text-claro font-extra">{centro.titulo}</Text>
        </Pulsa>
        {derecha.map(item)}
      </View>
    </View>
  );
}
