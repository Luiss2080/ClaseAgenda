import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { AvatarAlumno } from '../../src/components/clases/AvatarAlumno';
import { Logro } from '../../src/components/clases/Datos';
import { EditorNota, type NotaEnEdicion } from '../../src/components/clases/EditorNota';
import { useMarcar } from '../../src/components/clases/useMarcar';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, EncabezadoApp, FilaDato, Hoja, Insignia, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { usePaleta } from '../../src/components/vista';
import { borrarClase, obtenerClase } from '../../src/db/agenda';
import { reposicionDeClase } from '../../src/db/asistencia';
import { notaDeClase } from '../../src/db/notas';
import { textoDuracion, textoRango } from '../../src/lib/agenda';
import { ESTADOS_CLASE } from '../../src/lib/clases';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { fechaLarga, fechaMedia } from '../../src/lib/fechas';
import { diaLocal, hoyISO } from '../../src/lib/format';
import { textoMateria } from '../../src/lib/materias';
import { textoRecordatorioClase } from '../../src/lib/mensajes';
import { espacios } from '../../src/ui/tokens';

/** Detalle de una clase: asistencia, tema, nota de avance (HU-04) y reposición (RP-03). */
export default function DetalleClase() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const pal = usePaleta();
  const { confirmar, toast, avisar, opciones } = useDialogos();
  const { id } = useLocalSearchParams<{ id: string }>();
  const claseId = Number(id);
  const profesor = usuario?.rol === 'profesor';
  const hoy = hoyISO();
  const [editar, setEditar] = useState<NotaEnEdicion | null>(null);
  const { datos, error, recargar } = useCarga(async () => {
    if (!usuario) return null;
    const clase = await obtenerClase(db, usuario, claseId);
    if (!clase) return null;
    const [nota, repo] = await Promise.all([notaDeClase(db, claseId), reposicionDeClase(db, claseId)]);
    return { clase, nota, repo };
  });
  const abrirMarcar = useMarcar(() => void recargar());
  const c = datos?.clase;
  const telefono = c ? (c.tutor_telefono ?? c.telefono) : null;

  function menu() {
    if (!c || !usuario) return;
    opciones(`${c.alumno} · ${fechaMedia(c.fecha)}`, [
      ...(c.estado === 'pendiente' ? [{ icono: 'create' as const, texto: c.horario_id ? 'Cambiar duración o tema' : 'Reprogramar', detalle: c.horario_id ? 'Para otro día, cancélala y agenda una reposición' : 'Otra fecha u hora', onPress: () => router.push(`/clase-form?id=${c.id}`) }] : []),
      ...(telefono ? [{ icono: 'logo-whatsapp' as const, texto: 'Recordar la clase por WhatsApp', onPress: () => void abrirWhatsapp(telefono, textoRecordatorioClase({ alumno: c.alumno, tutor: c.tutor_nombre, fecha: c.fecha, hora: c.hora, materia: textoMateria(c.materia) })) }] : []),
      ...(c.horario_id == null && c.estado === 'pendiente'
        ? [
            {
              icono: 'trash' as const,
              texto: 'Borrar clase',
              peligro: true,
              onPress: async () => {
                if (!(await confirmar({ titulo: '¿Borrar la clase?', mensaje: 'Si era una reposición, vuelve a quedar pendiente.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true }))) return;
                try {
                  await borrarClase(db, usuario.id, c.id);
                  toast({ texto: 'Clase borrada', icono: 'trash' });
                  volver(router)();
                } catch (e) {
                  void avisar({ titulo: 'No se pudo borrar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
                }
              },
            },
          ]
        : []),
    ]);
  }

  const e = c ? ESTADOS_CLASE[c.estado] : null;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Clase" subtitulo={c ? fechaLarga(c.fecha) : 'Cargando…'} onAtras={volver(router)} acciones={profesor && c ? <BotonRedondo icono="ellipsis-horizontal" etiqueta="Más opciones" onPress={menu} /> : undefined} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : datos === undefined ? (
        <Cargando filas={2} />
      ) : !c || !e || !datos ? (
        <Aviso titulo="Clase no encontrada" mensaje="Puede que se haya borrado." icono="calendar-clear-outline" accion="Volver" onAccion={volver(router)} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[14px]">
              <View className="flex-row items-center gap-[14px]">
                <AvatarAlumno nombre={c.alumno} materia={c.materia} tamano={60} />
                <View className="flex-1 gap-[2px]">
                  <Text className="text-[19px] font-extra text-tinta dark:text-noche-tinta">{c.alumno}</Text>
                  <Text className="text-[14px] text-gris dark:text-noche-gris">{textoMateria(c.materia)}</Text>
                </View>
                <Insignia texto={e.texto} tono={e.tono} icono={e.icono as keyof typeof Ionicons.glyphMap} />
              </View>
              <View>
                <FilaDato etiqueta="Horario" valor={textoRango(c.hora, c.duracion_min)} />
                <FilaDato etiqueta="Duración" valor={textoDuracion(c.duracion_min)} />
                <FilaDato etiqueta="Tipo" valor={c.reposicion_id ? 'Reposición' : c.horario_id ? 'Horario fijo' : 'Clase suelta'} />
                <FilaDato etiqueta="Tema" valor={c.tema ?? 'Sin tema'} separador={false} />
              </View>
              {c.estado !== 'pendiente' ? <Text className="text-[13.5px] text-gris dark:text-noche-gris leading-[19px]">{e.ayuda}</Text> : null}
              {profesor && c.fecha <= hoy ? <BotonDegradado texto={c.estado === 'pendiente' ? 'Marcar asistencia' : 'Cambiar la marca'} icono="checkmark-done" variante={c.estado === 'pendiente' ? 'marca' : 'contorno'} onPress={() => abrirMarcar(c)} /> : null}
            </Hoja>
          </Aparece>

          {datos.repo ? (
            <Aparece indice={1}>
              <Hoja relleno={espacios.l} className="gap-[10px]">
                <View className="flex-row items-center gap-[8px]">
                  <Ionicons name="refresh-circle" size={22} color={pal.marca} />
                  <Text className="flex-1 text-[15.5px] font-extra text-tinta dark:text-noche-tinta">{datos.repo.nueva_clase_id ? `Reposición el ${fechaMedia(datos.repo.fecha ?? c.fecha)}` : 'Reposición pendiente'}</Text>
                </View>
                <Text className="text-[13.5px] text-gris dark:text-noche-gris">Esta clase no descontó del paquete y se repone en otro día.</Text>
                {datos.repo.nueva_clase_id ? (
                  <BotonDegradado texto="Ver la reposición" icono="open-outline" variante="contorno" onPress={() => router.push(`/clase/${datos.repo!.nueva_clase_id}`)} />
                ) : profesor ? (
                  <BotonDegradado texto="Programar reposición" icono="calendar" onPress={() => router.push(`/clase-form?alumnoId=${c.alumno_id}&reposicionId=${datos.repo!.id}`)} />
                ) : null}
              </Hoja>
            </Aparece>
          ) : null}

          <Aparece indice={2} className="gap-[12px]">
            <TituloSeccion titulo="Nota de avance" subtitulo={datos.nota?.editado_en ? `Corregida el ${fechaMedia(diaLocal(datos.nota.editado_en))}` : undefined} />
            {datos.nota ? (
              <Hoja relleno={espacios.l} className="gap-[10px]">
                <Logro valor={datos.nota.valoracion} tamano={18} />
                <Text className="text-[15px] text-tinta dark:text-noche-tinta leading-[22px]">{datos.nota.texto}</Text>
                {profesor ? <BotonDegradado texto="Corregir nota" icono="create" variante="contorno" onPress={() => setEditar({ claseId: c.id, alumno: c.alumno, fecha: c.fecha, texto: datos.nota!.texto, valoracion: datos.nota!.valoracion, existe: true })} /> : null}
              </Hoja>
            ) : (
              <Aviso titulo="Sin nota todavía" mensaje={profesor ? 'Anota qué se trabajó: el tutor lo ve en su reporte.' : 'El profesor todavía no escribió la nota de esta clase.'} icono="create-outline" accion={profesor ? 'Escribir nota' : undefined} iconoAccion="create" onAccion={() => setEditar({ claseId: c.id, alumno: c.alumno, fecha: c.fecha, texto: '', valoracion: null, existe: false })} />
            )}
          </Aparece>
          {profesor ? <EditorNota nota={editar} onCerrar={() => setEditar(null)} alGuardar={recargar} /> : null}
        </>
      )}
    </Pantalla>
  );
}
