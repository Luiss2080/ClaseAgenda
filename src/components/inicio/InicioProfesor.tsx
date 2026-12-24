import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import type { ReactNode } from 'react';
import { Image, RefreshControl, View } from 'react-native';

import { useSesion } from '../../auth';
import { asegurarAgenda, clasesEntre } from '../../db/agenda';
import { listarAlumnos } from '../../db/alumnos';
import { sinMarcar } from '../../db/asistencia';
import { mensualidades, porRenovar } from '../../db/paquetes';
import { periodoDe } from '../../lib/agenda';
import { resumenCobros } from '../../lib/cobros';
import { fechaLarga, sumarDias } from '../../lib/fechas';
import { formatearMonto, hoyISO, plural } from '../../lib/format';
import { usePreferencias } from '../../preferencias';
import { colores } from '../../theme';
import { imagenes } from '../../ui/imagenes';
import { espacios } from '../../ui/tokens';
import { AvatarAlumno } from '../clases/AvatarAlumno';
import { DatoChip } from '../clases/Datos';
import { Pasos } from '../clases/Pasos';
import { TarjetaClase } from '../clases/TarjetaClase';
import { useMarcar } from '../clases/useMarcar';
import { Text } from '../Texto';
import { AccesoRapido, Aparece, Aviso, BotonDegradado, Cargando, Contador, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion } from '../ui';
import { useCarga } from '../useCarga';

type Props = { encabezado: () => ReactNode; alCambiar: () => void };

/** Inicio del profesor: el día de hoy, lo que falta marcar, cobrar y renovar, y accesos rápidos. */
export function InicioProfesor({ encabezado, alCambiar }: Props) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const uid = usuario?.id ?? 0;
  const hoy = hoyISO();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    await asegurarAgenda(db, uid, sumarDias(hoy, -7), sumarDias(hoy, 35));
    const u = { id: uid, rol: 'profesor' as const };
    const [alumnos, deHoy, manana, renovar, cobros, pendientes] = await Promise.all([
      listarAlumnos(db, uid),
      clasesEntre(db, u, hoy, hoy),
      clasesEntre(db, u, sumarDias(hoy, 1), sumarDias(hoy, 1)),
      porRenovar(db, uid),
      mensualidades(db, uid, periodoDe(hoy), prefs.diaCobro),
      sinMarcar(db, uid),
    ]);
    return { alumnos: alumnos.filter((a) => a.activo), deHoy, manana, renovar, cobros: resumenCobros(cobros), pendientes };
  });
  const abrirMarcar = useMarcar(() => {
    void recargar();
    alCambiar();
  });

  const porCobrar = datos?.cobros.pendiente ?? 0;
  const marcadasHoy = datos?.deHoy.filter((c) => c.estado !== 'pendiente').length ?? 0;

  return (
    <Pantalla encabezado={encabezado()} solape={36} barra="inicio" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Revisa el espacio del teléfono e intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.alumnos.length ? (
        <Aparece>
          <Hoja relleno={espacios.xl} curva className="gap-[12px]">
            <Image source={imagenes.ilustraciones.bienvenida} style={{ width: '100%', height: 170 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <Text className="text-[22px] font-extra text-tinta dark:text-noche-tinta text-center">Tu agenda empieza aquí</Text>
            <Text className="text-[14.5px] text-gris dark:text-noche-gris text-center leading-[20px]">Sin cuaderno ni chats perdidos: horarios, paquetes, asistencia y avance de cada alumno.</Text>
            <Pasos pasos={[['person-add', 'Agrega a tu alumno con su materia'], ['calendar', 'Ponle su horario fijo de la semana'], ['ticket', 'Véndele un paquete y marca cada clase']]} />
            <BotonDegradado texto="Agregar mi primer alumno" icono="person-add" onPress={() => router.push('/alumno-form')} />
          </Hoja>
        </Aparece>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[12px]">
              <View className="flex-row items-center gap-[12px]">
                <Image source={imagenes.logo} style={{ width: 44, height: 44, borderRadius: 12 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="text-[17px] font-extra text-tinta dark:text-noche-tinta">Clases de hoy</Text>
                  <Text className="text-[13.5px] text-gris dark:text-noche-gris">{fechaLarga(hoy)}</Text>
                </View>
              </View>
              <View className="flex-row items-end gap-[8px]">
                <Contador valor={datos.deHoy.length} formato={(n) => String(Math.round(n))} className="text-[44px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" />
                <Text className="mb-[10px] text-[15px] font-negrita text-gris dark:text-noche-gris">{datos.deHoy.length === 1 ? 'clase' : 'clases'} · {marcadasHoy} marcadas</Text>
              </View>
              <View className="flex-row gap-[8px]">
                <DatoChip icono="hourglass" etiqueta="Por renovar" valor={plural(datos.renovar.length, 'alumno', 'alumnos')} tono={datos.renovar.length ? 'aviso' : 'exito'} />
                <DatoChip icono="cash" etiqueta="Por cobrar" valor={formatearMonto(porCobrar)} tono={porCobrar > 0 ? 'peligro' : 'exito'} />
              </View>
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="flex-row gap-[12px]">
            <AccesoRapido icono="checkmark-done" titulo="Marcar" detalle={`${datos.pendientes.length} pendientes`} onPress={() => router.push('/asistencia')} />
            <AccesoRapido icono="person-add" titulo="Alumno" detalle="nuevo" onPress={() => router.push('/alumno-form')} />
            <AccesoRapido icono="cash" titulo="Cobros" detalle="del mes" onPress={() => router.push('/cobros')} />
          </Aparece>

          <Aparece indice={2} className="gap-[12px]">
            <TituloSeccion titulo="Hoy" subtitulo="Toca una clase para marcarla" accion="Ver agenda" onAccion={() => router.push('/agenda')} />
            {datos.deHoy.length ? (
              <Rejilla>
                {datos.deHoy.map((c) => (
                  <TarjetaClase key={c.id} clase={c} onPress={() => abrirMarcar(c)} onMarcar={() => abrirMarcar(c)} />
                ))}
              </Rejilla>
            ) : (
              <Aviso titulo="Hoy no tienes clases" mensaje={datos.manana.length ? `Mañana tienes ${plural(datos.manana.length, 'clase', 'clases')}.` : 'Aprovecha para preparar material o programar reposiciones.'} imagen={imagenes.vacios.clases} accion="Agendar una clase" iconoAccion="add-circle-outline" onAccion={() => router.push('/clase-form')} />
            )}
          </Aparece>

          {datos.renovar.length ? (
            <Aparece indice={3} className="gap-[12px]">
              <TituloSeccion titulo="Por renovar" subtitulo="Paquetes con dos clases o menos" accion="Ver todos" onAccion={() => router.push('/renovar')} />
              <Hoja relleno={espacios.m} className="gap-[4px]">
                {datos.renovar.slice(0, 4).map((p) => (
                  <Pulsa key={p.id} onPress={() => router.push(`/alumno/${p.alumno_id}`)} accessibilityLabel={`${p.alumno}, quedan ${p.saldo}`} className="flex-row items-center gap-[12px] p-[8px] min-h-[56px]">
                    <AvatarAlumno nombre={p.alumno} materia={p.materia} tamano={40} />
                    <Text className="flex-1 text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{p.alumno}</Text>
                    <Text className="text-[14px] font-extra" style={{ color: p.saldo === 0 ? colores.peligro : '#B45309' }}>
                      {p.saldo === 0 ? 'Sin clases' : `Quedan ${p.saldo}`}
                    </Text>
                  </Pulsa>
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
