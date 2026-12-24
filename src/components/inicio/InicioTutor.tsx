import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import type { ReactNode } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { useSesion } from '../../auth';
import { asegurarAgenda, clasesEntre } from '../../db/agenda';
import { hijosDeTutor } from '../../db/alumnos';
import { listarNotas } from '../../db/notas';
import { cuando, fechaMedia, sumarDias } from '../../lib/fechas';
import { hoyISO } from '../../lib/format';
import { textoMateria } from '../../lib/materias';
import { colores } from '../../theme';
import { imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { AvatarAlumno } from '../clases/AvatarAlumno';
import { Logro } from '../clases/Datos';
import { SaldoPaquete } from '../clases/SaldoPaquete';
import { TarjetaClase } from '../clases/TarjetaClase';
import { Text } from '../Texto';
import { AccesoRapido, Aparece, Aviso, Cargando, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion } from '../ui';
import { useCarga } from '../useCarga';

/** Inicio del tutor: el saldo y la próxima clase de cada hijo, las clases de la semana y la última nota. */
export function InicioTutor({ encabezado }: { encabezado: () => ReactNode }) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const hoy = hoyISO();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    if (!usuario) return null;
    if (usuario.profesor_id) await asegurarAgenda(db, usuario.profesor_id, hoy, sumarDias(hoy, 14));
    const [hijos, proximas, notas] = await Promise.all([hijosDeTutor(db, usuario.id), clasesEntre(db, usuario, hoy, sumarDias(hoy, 7)), listarNotas(db, usuario)]);
    return { hijos, proximas, notas: notas.slice(0, 2) };
  });

  return (
    <Pantalla encabezado={encabezado()} solape={36} barra="inicio" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.hijos.length ? (
        <Aviso titulo="Aún no hay alumnos a tu cargo" mensaje="Pídele al profesor que te dé acceso desde la ficha de tu hijo." imagen={imagenes.vacios.alumnos} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[16px]">
              {datos.hijos.map((h, i) => (
                <Pulsa key={h.id} onPress={() => router.push(`/alumno/${h.id}`)} accessibilityLabel={`Ver a ${h.nombre}`} className={`gap-[12px] ${i ? 'pt-[16px] border-t border-linea dark:border-noche-linea' : ''}`}>
                  <View className="flex-row items-center gap-[12px]">
                    <AvatarAlumno nombre={h.nombre} materia={h.materia} tamano={52} />
                    <View className="flex-1">
                      <Text className="text-[18px] font-extra text-tinta dark:text-noche-tinta">{h.nombre}</Text>
                      <Text className="text-[13.5px] text-gris dark:text-noche-gris">
                        {textoMateria(h.materia)}
                        {h.proxima_fecha ? ` · próxima ${cuando(h.proxima_fecha, hoy)} ${h.proxima_hora}` : ''}
                      </Text>
                    </View>
                  </View>
                  {h.modalidad === 'paquete' && h.paquete_id != null ? (
                    <SaldoPaquete clases={h.paquete_clases ?? 0} usadas={h.paquete_usadas ?? 0} vence={h.paquete_vence} hoy={hoy} />
                  ) : (
                    <Text className="text-[13.5px] text-gris dark:text-noche-gris">{h.modalidad === 'mensual' ? 'Paga por mensualidad' : 'Sin paquete activo'}</Text>
                  )}
                </Pulsa>
              ))}
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="create" titulo="Avance" detalle="notas" onPress={() => router.push('/notas')} />
            <AccesoRapido icono="document-text" titulo="Reporte" detalle="del mes" onPress={() => router.push(`/reporte/${datos.hijos[0].id}`)} />
            <AccesoRapido icono="chatbubbles" titulo="Consultar" detalle="al profesor" onPress={() => router.push('/consultas')} />
          </Aparece>

          <Aparece indice={2} className="gap-[12px]">
            <TituloSeccion titulo="Esta semana" subtitulo="Las clases de los próximos 7 días" />
            {datos.proximas.length ? (
              <Rejilla>
                {datos.proximas.map((c) => (
                  <TarjetaClase key={c.id} clase={c} conFecha={cuando(c.fecha, hoy)} onPress={() => router.push(`/clase/${c.id}`)} />
                ))}
              </Rejilla>
            ) : (
              <Aviso titulo="Sin clases esta semana" mensaje="Cuando el profesor agende una clase la verás aquí." imagen={imagenes.vacios.clases} />
            )}
          </Aparece>

          {datos.notas.length ? (
            <Aparece indice={3} className="gap-[12px]">
              <TituloSeccion titulo="Último avance" accion="Ver todo" onAccion={() => router.push('/notas')} />
              {datos.notas.map((n) => (
                <Hoja key={n.id} relleno={espacios.l} className="gap-[8px]">
                  <View className="flex-row items-center gap-[8px]">
                    <Image source={imagenes.ilustraciones.notas} style={{ width: 36, height: 36 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                    <Text className="flex-1 text-[15px] font-extra text-tinta dark:text-noche-tinta">{n.alumno.split(' ')[0]} · {fechaMedia(n.fecha)}</Text>
                    <Logro valor={n.valoracion} />
                  </View>
                  <Text className="text-[14.5px] text-tinta dark:text-noche-tinta leading-[20px]" numberOfLines={3}>{n.texto}</Text>
                </Hoja>
              ))}
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
