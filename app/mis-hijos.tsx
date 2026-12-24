import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarAlumno } from '../src/components/clases/AvatarAlumno';
import { SaldoPaquete } from '../src/components/clases/SaldoPaquete';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, Rejilla } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { hijosDeTutor } from '../src/db/alumnos';
import { cuando } from '../src/lib/fechas';
import { formatearMonto, hoyISO, plural } from '../src/lib/format';
import { textoMateria } from '../src/lib/materias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Mis hijos (tutor, solo lectura): saldo del paquete, próxima clase, avance y reporte de cada uno. */
export default function MisHijos() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const hoy = hoyISO();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => hijosDeTutor(db, usuario?.id ?? 0));

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Mis hijos" subtitulo={datos ? plural(datos.length, 'alumno a tu cargo', 'alumnos a tu cargo') : 'Cargando…'} />} barra="mis-hijos" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={2} />
      ) : !datos.length ? (
        <Aviso titulo="Aún no hay alumnos a tu cargo" mensaje="Pídele al profesor que te dé acceso desde la ficha de tu hijo." imagen={imagenes.vacios.alumnos} />
      ) : (
        <Rejilla>
          {datos.map((h, i) => (
            <Aparece key={h.id} indice={i}>
              <Hoja relleno={espacios.xl} curva={i === 0} className="gap-[14px]">
                <View className="flex-row items-center gap-[12px]">
                  <AvatarAlumno nombre={h.nombre} materia={h.materia} tamano={56} />
                  <View className="flex-1">
                    <Text className="text-[18px] font-extra text-tinta dark:text-noche-tinta">{h.nombre}</Text>
                    <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                      {textoMateria(h.materia)}
                      {h.nivel ? ` · ${h.nivel}` : ''}
                    </Text>
                  </View>
                </View>
                {h.modalidad === 'paquete' && h.paquete_id != null ? <SaldoPaquete clases={h.paquete_clases ?? 0} usadas={h.paquete_usadas ?? 0} vence={h.paquete_vence} hoy={hoy} /> : null}
                <View>
                  <FilaDato etiqueta="Próxima clase" valor={h.proxima_fecha ? `${cuando(h.proxima_fecha, hoy)} ${h.proxima_hora}` : 'Sin agendar'} />
                  <FilaDato etiqueta="Cómo paga" valor={h.modalidad === 'mensual' ? `${formatearMonto(h.mensualidad)} por mes` : 'Paquete de clases'} />
                  <FilaDato etiqueta="Clases por cobrar" valor={String(h.por_cobrar)} color={h.por_cobrar ? colores.peligro : undefined} separador={false} />
                </View>
                <View className="gap-[8px]">
                  <BotonDegradado texto="Ver ficha y agenda" icono="person" onPress={() => router.push(`/alumno/${h.id}`)} />
                  <View className="flex-row gap-[8px]">
                    <BotonDegradado texto="Avance" icono="create" variante="contorno" onPress={() => router.push(`/notas?alumnoId=${h.id}`)} className="flex-1" />
                    <BotonDegradado texto="Reporte" icono="document-text" variante="contorno" onPress={() => router.push(`/reporte/${h.id}`)} className="flex-1" />
                  </View>
                </View>
              </Hoja>
            </Aparece>
          ))}
        </Rejilla>
      )}
    </Pantalla>
  );
}
