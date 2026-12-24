import '../global.css';
import '../src/ui/nativewind';

import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '../src/auth';
import { DialogosProvider } from '../src/components/ui';
import { usePaleta } from '../src/components/vista';
import { DB_NAME } from '../src/db';
import { prepararBase } from '../src/db/preparar';
import { PreferenciasProvider } from '../src/preferencias';
import { colores } from '../src/theme';

function Cargando() {
  const pal = usePaleta();
  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: pal.fondo }}>
      <ActivityIndicator size="large" color={colores.secundario} />
    </View>
  );
}

/**
 * Navegación con rutas protegidas: sin sesión solo se ve el acceso; el profesor administra alumnos, agenda,
 * paquetes y cobros, y el tutor ve a sus hijos en solo lectura.
 */
function Raiz() {
  const { cargando, usuario } = useSesion();
  const pal = usePaleta();
  if (cargando) return <Cargando />;
  const profesor = usuario?.rol === 'profesor';
  const tutor = usuario?.rol === 'tutor';

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: pal.fondo } }}>
      <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
      <Stack.Protected guard={!!usuario}>
        {/* Las pestañas de la barra inferior cambian con fundido, como en CrucePass. */}
        <Stack.Screen name="index" options={{ animation: 'fade' }} />
        <Stack.Screen name="ajustes" options={{ animation: 'fade' }} />
        <Stack.Screen name="notas" options={{ animation: 'fade' }} />
        <Stack.Screen name="consultas" options={{ animation: 'fade' }} />
        <Stack.Screen name="alumno/[id]" />
        <Stack.Screen name="reporte/[alumnoId]" />
        <Stack.Screen name="notificaciones" />
        <Stack.Screen name="historial" />
        <Stack.Screen name="ayuda" />
        <Stack.Screen name="preferencias" />
        <Stack.Screen name="legal" />
        <Stack.Protected guard={profesor}>
          <Stack.Screen name="agenda" options={{ animation: 'fade' }} />
          <Stack.Screen name="alumnos" options={{ animation: 'fade' }} />
          <Stack.Screen name="asistencia" options={{ animation: 'fade' }} />
          <Stack.Screen name="alumno-form" />
          <Stack.Screen name="horarios/[alumnoId]" />
          <Stack.Screen name="clase/[id]" />
          <Stack.Screen name="clase-form" />
          <Stack.Screen name="paquetes" />
          <Stack.Screen name="paquete-form" />
          <Stack.Screen name="renovar" />
          <Stack.Screen name="cobros" />
          <Stack.Screen name="estadisticas" />
          <Stack.Screen name="respaldo" />
        </Stack.Protected>
        <Stack.Protected guard={tutor}>
          <Stack.Screen name="mis-hijos" options={{ animation: 'fade' }} />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  // Si las fuentes fallan, se sigue con la del sistema en vez de bloquear la app.
  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SQLiteProvider databaseName={DB_NAME} onInit={prepararBase}>
      <SesionProvider>
        <PreferenciasProvider>
          <DialogosProvider>
            <StatusBar style="light" />
            <Raiz />
          </DialogosProvider>
        </PreferenciasProvider>
      </SesionProvider>
    </SQLiteProvider>
  );
}
