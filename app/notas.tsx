import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarAlumno } from '../src/components/clases/AvatarAlumno';
import { Logro } from '../src/components/clases/Datos';
import { EditorNota, type NotaEnEdicion } from '../src/components/clases/EditorNota';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { listarAlumnos, hijosDeTutor } from '../src/db/alumnos';
import { borrarNota, listarNotas, type Nota } from '../src/db/notas';
import { hoyISO, plural } from '../src/lib/format';
import { agruparPorFecha, sinTildes } from '../src/lib/historial';
import { textoMateria } from '../src/lib/materias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Notas de avance (HU-04): por alumno, buscables y agrupadas por fecha; el profesor las corrige (RP-04). */
export default function Notas() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, confirmar, toast } = useDialogos();
  const params = useLocalSearchParams<{ alumnoId?: string }>();
  const profesor = usuario?.rol === 'profesor';
  const hoy = hoyISO();
  const [alumnoId, setAlumnoId] = useState<number | null>(params.alumnoId ? Number(params.alumnoId) : null);
  const [busqueda, setBusqueda] = useState('');
  const [editar, setEditar] = useState<NotaEnEdicion | null>(null);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    if (!usuario) return null;
    const alumnos = profesor ? (await listarAlumnos(db, usuario.id)).filter((a) => a.activo) : await hijosDeTutor(db, usuario.id);
    return { alumnos, notas: await listarNotas(db, usuario) };
  });

  const q = sinTildes(busqueda.trim());
  const lista = (datos?.notas ?? []).filter((n) => (alumnoId == null || n.alumno_id === alumnoId) && (!q || sinTildes(`${n.texto} ${n.tema ?? ''} ${n.alumno}`).includes(q)));
  const grupos = agruparPorFecha(lista, hoy);

  function menu(n: Nota) {
    if (!profesor || !usuario) return router.push(`/clase/${n.clase_id}`);
    opciones(`${n.alumno} · ${n.fecha}`, [
      { icono: 'create', texto: 'Corregir', detalle: 'Conserva la fecha de la clase', onPress: () => setEditar({ claseId: n.clase_id, alumno: n.alumno, fecha: n.fecha, texto: n.texto, valoracion: n.valoracion, existe: true }) },
      { icono: 'open-outline', texto: 'Ver la clase', onPress: () => router.push(`/clase/${n.clase_id}`) },
      {
        icono: 'trash',
        texto: 'Borrar nota',
        peligro: true,
        onPress: async () => {
          if (await confirmar({ titulo: '¿Borrar la nota?', mensaje: 'El tutor dejará de verla en el reporte.', icono: 'trash-outline', textoAceptar: 'Borrar', peligro: true })) {
            await borrarNota(db, usuario.id, n.id);
            toast({ texto: 'Nota borrada', icono: 'trash' });
            void recargar();
          }
        },
      },
    ]);
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Notas de avance" subtitulo={datos ? plural(lista.length, 'nota', 'notas') : 'Cargando…'} onAtras={profesor ? volver(router) : undefined} />}
      barra={profesor ? undefined : 'notas'}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {datos?.notas.length ? (
        <Aparece>
          <Hoja relleno={espacios.l} curva className="gap-[12px]">
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar en las notas" />
            {datos.alumnos.length > 1 ? <Chips etiqueta="Alumno" valor={alumnoId ?? 0} onCambiar={(v) => setAlumnoId(v || null)} opciones={[{ valor: 0, texto: 'Todos' }, ...datos.alumnos.map((a) => ({ valor: a.id, texto: a.nombre.split(' ')[0] }))]} /> : null}
            {alumnoId ? <BotonDegradado texto="Ver el reporte del mes" icono="document-text" variante="contorno" onPress={() => router.push(`/reporte/${alumnoId}`)} /> : null}
          </Hoja>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.notas.length ? (
        <Aviso titulo="Sin notas todavía" mensaje={profesor ? 'Después de cada clase, anota qué se trabajó desde el detalle de la clase.' : 'Cuando el profesor anote el avance de una clase, lo verás aquí.'} imagen={imagenes.vacios.notas} accion={profesor ? 'Ir a la agenda' : undefined} iconoAccion="calendar" onAccion={() => router.push('/agenda')} />
      ) : !grupos.length ? (
        <Aviso titulo="Sin resultados" mensaje="Prueba con otra palabra o elige otro alumno." imagen={imagenes.vacios.busqueda} />
      ) : (
        grupos.map((g, i) => (
          <Aparece key={g.titulo} indice={Math.min(i, 6) + 1} className="gap-[10px]">
            <TituloSeccion titulo={g.titulo} />
            {g.items.map((n) => (
              <Pulsa key={n.id} onPress={() => menu(n)} accessibilityLabel={`Nota de ${n.alumno}: ${n.texto}`} className="bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[10px] shadow-hoja">
                <View className="flex-row items-center gap-[10px]">
                  <AvatarAlumno nombre={n.alumno} materia={n.materia} tamano={40} />
                  <View className="flex-1">
                    <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">{n.alumno}</Text>
                    <Text className="text-[12.5px] text-gris dark:text-noche-gris">
                      {textoMateria(n.materia)} · {n.hora}
                      {n.tema ? ` · ${n.tema}` : ''}
                    </Text>
                  </View>
                  {n.editado_en ? <Insignia texto="Corregida" tono="neutro" icono="create" /> : null}
                </View>
                <Logro valor={n.valoracion} />
                <Text className="text-[14.5px] text-tinta dark:text-noche-tinta leading-[21px]">{n.texto}</Text>
              </Pulsa>
            ))}
          </Aparece>
        ))
      )}
      {profesor ? <EditorNota nota={editar} onCerrar={() => setEditar(null)} alGuardar={recargar} /> : null}
    </Pantalla>
  );
}
