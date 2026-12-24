import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { esFechaValida, fechaLarga, fechaMedia, sumarDias } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { Campo, Chips } from '../ui';
import { usePaleta } from '../vista';

/** Dato grande con ícono para los resúmenes (como el saldo de CrucePass). */
export function DatoChip({
  icono,
  etiqueta,
  valor,
  tono,
}: {
  icono: keyof typeof Ionicons.glyphMap;
  etiqueta: string;
  valor: string;
  tono?: 'peligro' | 'exito' | 'aviso';
}) {
  const pal = usePaleta();
  const color =
    tono === 'peligro'
      ? pal.oscuro
        ? '#F87171'
        : colores.peligro
      : tono === 'exito'
        ? pal.oscuro
          ? '#4ADE80'
          : colores.exito
        : tono === 'aviso'
          ? pal.oscuro
            ? '#FBBF24'
            : '#B45309'
          : pal.marca;
  return (
    <View
      className="flex-1 flex-row items-center gap-[8px] bg-fondo-claro dark:bg-noche-fondo rounded-pildora py-[10px] px-[14px]"
      accessible
      accessibilityLabel={`${etiqueta}: ${valor}`}
    >
      <Ionicons name={icono} size={20} color={color} />
      <View className="shrink">
        <Text className="text-[12px] text-gris dark:text-noche-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text
          className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta"
          style={tono ? { color } : null}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {valor}
        </Text>
      </View>
    </View>
  );
}

/** Campo de fecha AAAA-MM-DD con atajos (hoy, ayer… o en una semana…) y la fecha escrita en palabras. */
export function CampoFecha({
  etiqueta,
  valor,
  onCambiar,
  error,
  atajos = 'pasado',
  opcional,
}: {
  etiqueta: string;
  valor: string;
  onCambiar: (v: string) => void;
  error?: string;
  atajos?: 'pasado' | 'futuro' | 'pronto';
  opcional?: boolean;
}) {
  const hoy = hoyISO();
  const opciones =
    atajos === 'pasado'
      ? [
          { valor: hoy, texto: 'Hoy' },
          { valor: sumarDias(hoy, -1), texto: 'Ayer' },
          { valor: sumarDias(hoy, -2), texto: 'Anteayer' },
        ]
      : atajos === 'pronto'
        ? [
            { valor: hoy, texto: 'Hoy' },
            { valor: sumarDias(hoy, 1), texto: 'Mañana' },
            { valor: sumarDias(hoy, 2), texto: 'Pasado mañana' },
            { valor: sumarDias(hoy, 7), texto: 'En una semana' },
          ]
        : [
            ...(opcional ? [{ valor: '', texto: 'Sin fecha' }] : []),
            { valor: sumarDias(hoy, 30), texto: 'En un mes' },
            { valor: sumarDias(hoy, 60), texto: 'En 2 meses' },
            { valor: sumarDias(hoy, 90), texto: 'En 3 meses' },
          ];
  const valida = esFechaValida(valor);
  return (
    <View className="gap-[8px]">
      <Campo
        etiqueta={etiqueta}
        icono="calendar"
        placeholder="AAAA-MM-DD"
        value={valor}
        onChangeText={onCambiar}
        error={error}
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        ayuda={
          valida
            ? `${fechaLarga(valor)} (${fechaMedia(valor)})`
            : opcional && !valor
              ? 'Sin vencimiento'
              : 'Formato año-mes-día, por ejemplo 2026-12-31'
        }
      />
      <Chips
        opciones={opciones}
        valor={opciones.some((o) => o.valor === valor) ? valor : null}
        onCambiar={onCambiar}
        etiqueta={`Atajos de ${etiqueta}`}
      />
    </View>
  );
}

/** Puntitos de logro (1 a 5) con texto para lectores de pantalla; sin estrellas emoji. */
export function Logro({ valor, tamano = 14 }: { valor: number | null; tamano?: number }) {
  const pal = usePaleta();
  if (!valor) return null;
  return (
    <View className="flex-row gap-[3px]" accessible accessibilityLabel={`Logro ${valor} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Ionicons
          key={n}
          name={n <= valor ? 'star' : 'star-outline'}
          size={tamano}
          color={n <= valor ? colores.dorado : pal.gris}
        />
      ))}
    </View>
  );
}
