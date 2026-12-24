import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp } from '../ui';
import { DETALLE_MAX, TEMAS_CONSULTA, type validarConsulta } from '../../lib/ayuda';

export type FormConsulta = { alumnoId: number | null; tema: string; detalle: string };

type Props = {
  form: FormConsulta | null;
  setForm: (f: FormConsulta | null) => void;
  errores: ReturnType<typeof validarConsulta>;
  enviando: boolean;
  onEnviar: () => void;
  hijos: { id: number; nombre: string }[];
};

/** Hoja para que el tutor le escriba al profesor sobre uno de sus hijos (hijo, tema y detalle). */
export function HojaNuevaConsulta({ form, setForm, errores, enviando, onEnviar, hijos }: Props) {
  return (
    <HojaApp visible={!!form} titulo="Nueva consulta" subtitulo="Le llega al profesor de tu hijo" onCerrar={() => setForm(null)}>
      {form ? (
        <View className="gap-[16px] pt-[12px]">
          <View className="gap-[8px]">
            <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">¿Sobre quién?</Text>
            <Chips etiqueta="Hijo" valor={form.alumnoId} onCambiar={(v) => setForm({ ...form, alumnoId: v })} opciones={hijos.map((h) => ({ valor: h.id, texto: h.nombre }))} />
            {errores.alumno ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errores.alumno}</Text> : null}
          </View>
          <View className="gap-[8px]">
            <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Tema</Text>
            <Chips
              etiqueta="Tema"
              valor={form.tema || null}
              onCambiar={(v) => setForm({ ...form, tema: v })}
              opciones={TEMAS_CONSULTA.map((t) => ({ valor: t.valor, texto: t.texto, icono: t.icono as keyof typeof Ionicons.glyphMap }))}
            />
            {errores.tema ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errores.tema}</Text> : null}
          </View>
          <Campo
            etiqueta="Tu consulta"
            icono="create"
            placeholder="Por ejemplo: ¿podemos pasar la clase del lunes al sábado?"
            value={form.detalle}
            onChangeText={(t) => setForm({ ...form, detalle: t })}
            error={errores.detalle}
            multiline
            maxLength={DETALLE_MAX}
            ayuda={`${form.detalle.trim().length}/${DETALLE_MAX}`}
          />
          <BotonDegradado texto="Enviar consulta" icono="paper-plane" onPress={onEnviar} cargando={enviando} />
        </View>
      ) : null}
    </HojaApp>
  );
}
