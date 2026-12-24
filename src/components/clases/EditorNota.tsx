import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../../auth';
import { guardarNota } from '../../db/notas';
import { NOTA_MAX, validarNota } from '../../lib/clases';
import { fechaMedia } from '../../lib/fechas';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp, Pulsa, useDialogos } from '../ui';
import { usePaleta } from '../vista';

export type NotaEnEdicion = {
  claseId: number;
  alumno: string;
  fecha: string;
  texto: string;
  valoracion: number | null;
  existe: boolean;
};

/** Hoja para escribir o corregir la nota de avance de una clase (HU-04). Al corregir, la fecha no cambia (RP-04). */
export function EditorNota({
  nota,
  onCerrar,
  alGuardar,
}: {
  nota: NotaEnEdicion | null;
  onCerrar: () => void;
  alGuardar: () => void;
}) {
  return (
    <HojaApp
      visible={!!nota}
      titulo={nota?.existe ? 'Corregir nota' : 'Nota de avance'}
      subtitulo={nota ? `${nota.alumno} · clase del ${fechaMedia(nota.fecha)}` : ''}
      onCerrar={onCerrar}
    >
      {nota ? (
        <FormularioNota key={nota.claseId} nota={nota} onCerrar={onCerrar} alGuardar={alGuardar} />
      ) : null}
    </HojaApp>
  );
}

function FormularioNota({
  nota,
  onCerrar,
  alGuardar,
}: {
  nota: NotaEnEdicion;
  onCerrar: () => void;
  alGuardar: () => void;
}) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast } = useDialogos();
  const pal = usePaleta();
  const [texto, setTexto] = useState(nota.texto);
  const [valoracion, setValoracion] = useState<number | null>(nota.valoracion);
  const [error, setError] = useState<string | undefined>();
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!usuario) return;
    const e = validarNota(texto, valoracion);
    setError(e ?? undefined);
    if (e) return;
    setGuardando(true);
    try {
      const r = await guardarNota(db, usuario.id, nota.claseId, texto, valoracion);
      onCerrar();
      alGuardar();
      toast({
        texto: r === 'corregida' ? 'Nota corregida (conserva su fecha)' : 'Nota de avance guardada',
        icono: 'create',
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <View className="gap-[16px] pt-[12px]">
      <Campo
        etiqueta="¿Qué se trabajó?"
        icono="create"
        placeholder="Por ejemplo: repasamos fracciones; le cuesta el común denominador"
        value={texto}
        onChangeText={setTexto}
        error={error}
        multiline
        maxLength={NOTA_MAX}
        ayuda={`${texto.trim().length}/${NOTA_MAX}`}
      />
      <View className="gap-[8px]">
        <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">
          Logro de la clase (opcional)
        </Text>
        <View className="flex-row gap-[6px]" accessibilityRole="radiogroup">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pulsa
              key={n}
              onPress={() => setValoracion(valoracion === n ? null : n)}
              accessibilityRole="radio"
              accessibilityState={{ selected: valoracion === n }}
              accessibilityLabel={`Logro ${n} de 5`}
              className="w-[48px] h-[48px] items-center justify-center rounded-[24px] bg-fondo-claro dark:bg-noche-fondo"
            >
              <Ionicons
                name={valoracion != null && n <= valoracion ? 'star' : 'star-outline'}
                size={26}
                color={valoracion != null && n <= valoracion ? colores.dorado : pal.gris}
              />
            </Pulsa>
          ))}
        </View>
      </View>
      <BotonDegradado
        texto={nota.existe ? 'Guardar corrección' : 'Guardar nota'}
        icono="checkmark-circle"
        onPress={guardar}
        cargando={guardando}
      />
    </View>
  );
}
