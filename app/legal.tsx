import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, Pantalla } from '../src/components/ui';
import { volver } from '../src/components/useCarga';
import { NOMBRE } from '../src/theme';
import { espacios } from '../src/ui/tokens';

type Seccion = 'terminos' | 'privacidad' | 'acerca';

const TEXTOS: Record<Exclude<Seccion, 'acerca'>, { titulo: string; parrafos: string[] }[]> = {
  terminos: [
    {
      titulo: 'Qué hace la app',
      parrafos: [
        `${NOMBRE} ayuda a organizar clases particulares: alumnos, horarios, paquetes con saldo, asistencia, reposiciones, notas de avance, mensualidades y reportes para los padres. No cobra ni mueve dinero: los pagos se hacen entre las personas, como siempre.`,
      ],
    },
    {
      titulo: 'El profesor',
      parrafos: [
        'El profesor es responsable de cargar datos correctos: horarios, asistencia, pagos y notas. Cada clase marcada descuenta del paquete según las reglas de la app (la falta sin aviso descuenta; la falta avisada se repone).',
      ],
    },
    {
      titulo: 'Los tutores',
      parrafos: [
        'Cada tutor ve solo a sus hijos: agenda, saldo del paquete, asistencia, notas y reportes. Si algo no coincide, puede enviar una consulta al profesor desde Consultas.',
      ],
    },
  ],
  privacidad: [
    {
      titulo: 'Dónde están tus datos',
      parrafos: [
        'Todo se guarda solo en este teléfono, en una base local. La app funciona sin internet y no envía tus datos a ningún servidor.',
      ],
    },
    {
      titulo: 'Qué ven los demás',
      parrafos: [
        'Un tutor nunca ve a otros alumnos ni sus datos. El profesor guarda solo lo necesario para las clases y puede borrar a un alumno con todo lo suyo cuando quiera.',
      ],
    },
    {
      titulo: 'Contraseñas y respaldo',
      parrafos: [
        'Las contraseñas se guardan cifradas con sal. El respaldo es un archivo que tú eliges dónde guardar; trátalo como un documento privado.',
      ],
    },
    {
      titulo: 'Notificaciones',
      parrafos: [
        'Los recordatorios se programan en el propio teléfono. Puedes apagarlos en Preferencias cuando quieras.',
      ],
    },
  ],
};

/** Términos, privacidad y acerca de (con la versión instalada). */
export default function Legal() {
  const [seccion, setSeccion] = useState<Seccion>('terminos');
  const version = Constants.expoConfig?.version ?? '—';
  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Términos y privacidad"
          subtitulo={`${NOMBRE} ${version}`}
          onAtras={volver(router)}
        />
      }
    >
      <Aparece>
        <Hoja>
          <Chips<Seccion>
            etiqueta="Sección"
            valor={seccion}
            onCambiar={setSeccion}
            opciones={[
              { valor: 'terminos', texto: 'Términos', icono: 'document-text-outline' },
              { valor: 'privacidad', texto: 'Privacidad', icono: 'shield-checkmark-outline' },
              { valor: 'acerca', texto: 'Acerca de', icono: 'information-circle-outline' },
            ]}
          />
        </Hoja>
      </Aparece>
      {seccion === 'acerca' ? (
        <Aparece key="acerca" indice={1}>
          <Hoja relleno={espacios.xl} curva className="gap-[12px]">
            <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta">{NOMBRE}</Text>
            <View className="flex-row justify-between">
              <Text className="text-[14.5px] text-gris dark:text-noche-gris">Versión</Text>
              <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta">{version}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-[14.5px] text-gris dark:text-noche-gris">Funciona sin internet</Text>
              <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta">Sí</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-[14.5px] text-gris dark:text-noche-gris">Datos</Text>
              <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta">Solo en este teléfono</Text>
            </View>
            <Text className="text-[14.5px] text-gris dark:text-noche-gris leading-[21px]">
              Hecha para profesores particulares e institutos pequeños de Bolivia.
            </Text>
          </Hoja>
        </Aparece>
      ) : (
        TEXTOS[seccion].map((b, i) => (
          <Aparece key={`${seccion}-${b.titulo}`} indice={i + 1}>
            <Hoja relleno={espacios.xl} className="gap-[8px]">
              <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta">{b.titulo}</Text>
              {b.parrafos.map((p) => (
                <Text key={p} className="text-[14.5px] text-gris dark:text-noche-gris leading-[21px]">
                  {p}
                </Text>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
    </Pantalla>
  );
}
