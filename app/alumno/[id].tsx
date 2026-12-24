import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { HojaAccesoTutor } from '../../src/components/alumno/HojaAccesoTutor';
import { ListaHorario, ListaPagos, ListaPaquetes } from '../../src/components/alumno/Secciones';
import { AvatarAlumno } from '../../src/components/clases/AvatarAlumno';
import { DatoChip } from '../../src/components/clases/Datos';
import { HojaPago, type Cobro } from '../../src/components/clases/HojaPago';
import { SaldoPaquete } from '../../src/components/clases/SaldoPaquete';
import { TarjetaClase } from '../../src/components/clases/TarjetaClase';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, Hoja, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { horariosDeAlumno, clasesDeAlumno } from '../../src/db/agenda';
import { borrarAlumno, obtenerAlumno, paqueteActual, quitarAccesoTutor } from '../../src/db/alumnos';
import { pagosDeAlumno, paquetesDeAlumno } from '../../src/db/paquetes';
import { periodoDe } from '../../src/lib/agenda';
import { faltaPaquete } from '../../src/lib/cobros';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { cuando } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { textoMateria } from '../../src/lib/materias';
import { ocultarTelefono } from '../../src/lib/mensajes';
import { colores } from '../../src/theme';
import { espacios } from '../../src/ui/tokens';

/** Ficha del alumno: saldo, horario, próximas clases, paquetes, pagos y acceso del tutor. */
export default function FichaAlumno() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const { id } = useLocalSearchParams<{ id: string }>();
  const alumnoId = Number(id);
  const profesor = usuario?.rol === 'profesor';
  const hoy = hoyISO();
  const [cobro, setCobro] = useState<Cobro | null>(null);
  const [acceso, setAcceso] = useState(false);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    if (!usuario) return null;
    const alumno = await obtenerAlumno(db, usuario, alumnoId);
    if (!alumno) return null;
    const [horarios, clases, paquetes, pagos] = await Promise.all([horariosDeAlumno(db, alumnoId), clasesDeAlumno(db, alumnoId), paquetesDeAlumno(db, alumnoId), profesor ? pagosDeAlumno(db, alumnoId) : Promise.resolve([])]);
    return { alumno, horarios, paquetes, pagos, proximas: clases.filter((c) => c.fecha >= hoy).reverse().slice(0, 3), actual: paqueteActual(paquetes, hoy) };
  });
  const a = datos?.alumno;
  const telefono = a?.tutor_telefono ?? a?.telefono ?? null;

  function menu() {
    if (!a || !usuario) return;
    opciones(a.nombre, [
      { icono: 'create', texto: 'Editar datos', onPress: () => router.push(`/alumno-form?id=${a.id}`) },
      { icono: 'calendar', texto: 'Horario fijo', onPress: () => router.push(`/horarios/${a.id}`) },
      { icono: 'key', texto: a.tutor_usuario ? `Acceso del tutor: ${a.tutor_usuario}` : 'Dar acceso al tutor', detalle: a.tutor_usuario ? 'Toca para quitarlo' : 'Cuenta de solo lectura', onPress: () => (a.tutor_usuario ? void quitar() : setAcceso(true)) },
      {
        icono: 'trash',
        texto: 'Borrar alumno',
        detalle: 'Con sus clases, paquetes, pagos y notas',
        peligro: true,
        onPress: async () => {
          if (await confirmar({ titulo: `¿Borrar a ${a.nombre}?`, mensaje: 'Se borra con todo su historial y no se puede deshacer. Si solo dejó las clases, mejor archívalo.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true })) {
            await borrarAlumno(db, usuario.id, a.id);
            toast({ texto: 'Alumno borrado', icono: 'trash' });
            volver(router)();
          }
        },
      },
    ]);
  }

  async function quitar() {
    if (!a || !usuario) return;
    if (await confirmar({ titulo: '¿Quitar el acceso?', mensaje: `${a.tutor_nombre ?? 'El tutor'} ya no verá a ${a.nombre.split(' ')[0]}.`, icono: 'key-outline', textoAceptar: 'Quitar', peligro: true })) {
      await quitarAccesoTutor(db, usuario.id, a.id);
      toast({ texto: 'Acceso quitado', icono: 'key' });
      void recargar();
    }
  }

  function cobrar() {
    if (!a || !datos) return;
    if (a.modalidad === 'mensual') {
      setCobro({ alumnoId: a.id, alumno: a.nombre, telefono, concepto: 'mensual', periodo: periodoDe(hoy), sugerido: a.mensualidad });
      return;
    }
    const p = datos.paquetes.find((x) => faltaPaquete(x) > 0);
    if (!p) return router.push(`/paquete-form?alumnoId=${a.id}`);
    setCobro({ alumnoId: a.id, alumno: a.nombre, telefono, concepto: 'paquete', paqueteId: p.id, sugerido: faltaPaquete(p), maximo: faltaPaquete(p) });
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo={a?.nombre ?? 'Alumno'} subtitulo={a ? `${textoMateria(a.materia)}${a.nivel ? ` · ${a.nivel}` : ''}` : 'Cargando…'} onAtras={volver(router)} acciones={profesor && a ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : undefined} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : datos === undefined ? (
        <Cargando filas={3} />
      ) : !a || !datos ? (
        <Aviso titulo="Alumno no encontrado" mensaje="Puede que se haya borrado." icono="person-remove-outline" accion="Volver" onAccion={volver(router)} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[16px]">
              <View className="flex-row items-center gap-[14px]">
                <AvatarAlumno nombre={a.nombre} materia={a.materia} tamano={64} />
                <View className="flex-1 gap-[2px]">
                  <Text className="text-[19px] font-extra text-tinta dark:text-noche-tinta">{a.nombre}</Text>
                  <Text className="text-[13.5px] text-gris dark:text-noche-gris">{a.tutor_nombre ? `Tutor: ${a.tutor_nombre}${profesor && a.tutor_telefono ? ` · ${ocultarTelefono(a.tutor_telefono)}` : ''}` : 'Sin tutor registrado'}</Text>
                  {a.proxima_fecha ? <Text className="text-[13.5px] font-negrita text-marca dark:text-noche-marca">Próxima clase {cuando(a.proxima_fecha, hoy)} {a.proxima_hora}</Text> : null}
                </View>
              </View>
              {a.modalidad === 'paquete' ? (
                datos.actual ? <SaldoPaquete clases={datos.actual.clases} usadas={datos.actual.usadas} vence={datos.actual.vence} hoy={hoy} grande /> : <Text className="text-[14.5px] font-negrita text-peligro dark:text-[#F87171]">Sin paquete activo{a.por_cobrar ? ` · ${a.por_cobrar} clases por cobrar` : ''}</Text>
              ) : (
                <View className="flex-row gap-[8px]">
                  <DatoChip icono="calendar" etiqueta="Mensualidad" valor={formatearMonto(a.mensualidad)} />
                  <DatoChip icono="alert-circle" etiqueta="Por cobrar" valor={String(a.por_cobrar)} tono={a.por_cobrar ? 'peligro' : 'exito'} />
                </View>
              )}
              {profesor ? (
                <View className="gap-[8px]">
                  {a.modalidad === 'paquete' ? <BotonDegradado texto="Vender paquete" icono="ticket" onPress={() => router.push(`/paquete-form?alumnoId=${a.id}`)} /> : null}
                  <BotonDegradado texto="Registrar pago" icono="cash" variante={a.modalidad === 'paquete' ? 'contorno' : 'marca'} onPress={cobrar} />
                  {telefono ? <BotonDegradado texto="Escribir por WhatsApp" icono="logo-whatsapp" variante="contorno" onPress={() => void abrirWhatsapp(telefono, `Hola ${(a.tutor_nombre ?? a.nombre).split(' ')[0]}, `)} /> : null}
                </View>
              ) : null}
            </Hoja>
          </Aparece>

          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Horario fijo" accion={profesor ? 'Editar' : undefined} onAccion={() => router.push(`/horarios/${a.id}`)} />
            <Hoja relleno={espacios.l}>
              <ListaHorario horarios={datos.horarios} />
            </Hoja>
          </Aparece>

          <Aparece indice={2} className="gap-[12px]">
            <TituloSeccion titulo="Próximas clases" accion="Reporte del mes" onAccion={() => router.push(`/reporte/${a.id}`)} />
            {datos.proximas.length ? (
              <Rejilla>
                {datos.proximas.map((c) => (
                  <TarjetaClase key={c.id} clase={c} conFecha={cuando(c.fecha, hoy)} onPress={() => router.push(`/clase/${c.id}`)} />
                ))}
              </Rejilla>
            ) : (
              <Text className="text-[14px] text-gris dark:text-noche-gris px-[4px]">No hay clases agendadas.</Text>
            )}
          </Aparece>

          {datos.paquetes.length ? (
            <Aparece indice={3} className="gap-[12px]">
              <TituloSeccion titulo="Paquetes" subtitulo="Del más nuevo al más viejo" />
              <ListaPaquetes paquetes={datos.paquetes} hoy={hoy} onPress={profesor ? (p) => router.push(`/paquete-form?id=${p.id}`) : undefined} />
            </Aparece>
          ) : null}

          {datos.pagos.length ? (
            <Aparece indice={4} className="gap-[12px]">
              <TituloSeccion titulo="Pagos" />
              <ListaPagos pagos={datos.pagos.slice(0, 10)} />
            </Aparece>
          ) : null}

          <Aparece indice={5}>
            <BotonDegradado texto="Ver notas de avance" icono="create" variante="contorno" onPress={() => router.push(`/notas?alumnoId=${a.id}`)} />
          </Aparece>

          {profesor ? (
            <>
              <HojaPago cobro={cobro} onCerrar={() => setCobro(null)} alGuardar={recargar} />
              <HojaAccesoTutor alumno={a} visible={acceso} onCerrar={() => setAcceso(false)} alGuardar={recargar} />
            </>
          ) : null}
        </>
      )}
    </Pantalla>
  );
}
