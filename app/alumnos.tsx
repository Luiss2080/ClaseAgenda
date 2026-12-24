import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl } from 'react-native';

import { useSesion } from '../src/auth';
import { TarjetaAlumno } from '../src/components/clases/TarjetaAlumno';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Cargando, Chips, DeslizarFila, EncabezadoApp, Hoja, Pantalla, Rejilla, useDialogos } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { alternarFavorito, archivarAlumno, listarAlumnos } from '../src/db/alumnos';
import { filtrarAlumnos, saldoAlumno, type AlumnoResumen, type FiltroAlumno, type OrdenAlumno } from '../src/lib/alumnos';
import { UMBRAL_RENOVAR } from '../src/lib/clases';
import { abrirWhatsapp } from '../src/lib/compartir';
import { hoyISO, plural } from '../src/lib/format';
import { filasVisibles, quedan } from '../src/lib/tramos';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const ORDENES: { valor: OrdenAlumno; texto: string; icono: 'text' | 'ticket' | 'time' }[] = [
  { valor: 'nombre', texto: 'Por nombre (favoritos primero)', icono: 'text' },
  { valor: 'saldo', texto: 'Por saldo (menos clases primero)', icono: 'ticket' },
  { valor: 'proxima', texto: 'Por próxima clase', icono: 'time' },
];

/** Alumnos del profesor: buscador, filtros con contador, orden, favoritos y archivar deslizando. */
export default function Alumnos() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { opciones, toast } = useDialogos();
  const uid = usuario?.id ?? 0;
  const hoy = hoyISO();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => listarAlumnos(db, uid));
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroAlumno>('activos');
  const [orden, setOrden] = useState<OrdenAlumno>('nombre');
  const [tramos, setTramos] = useState(1);

  const todos = datos ?? [];
  const lista = filtrarAlumnos(todos, { busqueda, filtro, orden });
  const visibles = lista.slice(0, filasVisibles(lista.length, tramos));
  const activos = todos.filter((a) => a.activo);
  const contar = (f: FiltroAlumno) => filtrarAlumnos(todos, { busqueda: '', filtro: f, orden }).length;

  async function favorito(a: AlumnoResumen) {
    const ahora = await alternarFavorito(db, uid, a.id);
    toast({ texto: ahora ? `${a.nombre.split(' ')[0]} en favoritos` : 'Quitado de favoritos', icono: ahora ? 'star' : 'star-outline' });
    void recargar();
  }

  async function archivar(a: AlumnoResumen) {
    await archivarAlumno(db, uid, a.id, !!a.activo);
    void recargar();
    toast({
      texto: a.activo ? `${a.nombre.split(' ')[0]} archivado` : `${a.nombre.split(' ')[0]} vuelve a la lista`,
      icono: 'archive',
      accion: 'Deshacer',
      onAccion: () => void archivarAlumno(db, uid, a.id, !a.activo).then(recargar),
    });
  }

  function menu(a: AlumnoResumen) {
    const s = saldoAlumno(a);
    const telefono = a.tutor_telefono ?? a.telefono;
    opciones(a.nombre, [
      { icono: 'person', texto: 'Ver ficha', detalle: 'Paquetes, pagos, notas y horarios', onPress: () => router.push(`/alumno/${a.id}`) },
      { icono: 'calendar', texto: 'Horario fijo', detalle: plural(a.horarios, 'bloque por semana', 'bloques por semana'), onPress: () => router.push(`/horarios/${a.id}`) },
      ...(a.modalidad === 'paquete' ? [{ icono: 'ticket' as const, texto: 'Vender paquete', detalle: s != null && s <= UMBRAL_RENOVAR ? 'Le toca renovar' : 'Nuevo paquete de clases', onPress: () => router.push(`/paquete-form?alumnoId=${a.id}`) }] : []),
      ...(telefono ? [{ icono: 'logo-whatsapp' as const, texto: 'Escribir por WhatsApp', detalle: a.tutor_nombre ?? a.nombre, onPress: () => void abrirWhatsapp(telefono, `Hola ${(a.tutor_nombre ?? a.nombre).split(' ')[0]}, `) }] : []),
      { icono: a.favorito ? 'star-outline' : 'star', texto: a.favorito ? 'Quitar de favoritos' : 'Marcar como favorito', onPress: () => void favorito(a) },
      { icono: 'archive', texto: a.activo ? 'Archivar' : 'Volver a la lista', detalle: a.activo ? 'Deja de dar clases; se guarda su historial' : undefined, onPress: () => void archivar(a) },
    ]);
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Alumnos"
          subtitulo={datos ? plural(activos.length, 'alumno activo', 'alumnos activos') : 'Cargando…'}
          acciones={
            <>
              <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={() => opciones('Ordenar alumnos', ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, elegida: orden === o.valor, onPress: () => setOrden(o.valor) })))} />
              <BotonRedondo icono="person-add" etiqueta="Nuevo alumno" onPress={() => router.push('/alumno-form')} />
            </>
          }
        />
      }
      barra="alumnos"
      alFinal={() => quedan(lista.length, tramos) > 0 && setTramos((t) => t + 1)}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {todos.length ? (
        <Aparece>
          <Hoja relleno={espacios.l} curva className="gap-[12px]">
            <Buscador valor={busqueda} onCambiar={(t) => { setBusqueda(t); setTramos(1); }} placeholder="Buscar por nombre, materia o tutor" />
            <Chips<FiltroAlumno>
              etiqueta="Filtrar alumnos"
              valor={filtro}
              onCambiar={(f) => { setFiltro(f); setTramos(1); }}
              opciones={[
                { valor: 'activos', texto: 'Activos', contador: contar('activos') },
                { valor: 'favoritos', texto: 'Favoritos', icono: 'star', contador: contar('favoritos') },
                { valor: 'por_renovar', texto: 'Por renovar', icono: 'hourglass', contador: contar('por_renovar') },
                { valor: 'por_cobrar', texto: 'Por cobrar', icono: 'alert-circle', contador: contar('por_cobrar') },
                { valor: 'mensual', texto: 'Mensuales', icono: 'calendar', contador: contar('mensual') },
                { valor: 'archivados', texto: 'Archivados', icono: 'archive', contador: contar('archivados') },
              ]}
            />
          </Hoja>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={4} />
      ) : !todos.length ? (
        <Aviso titulo="Todavía no tienes alumnos" mensaje="Agrega a tu primer alumno con su materia y modalidad de cobro." imagen={imagenes.vacios.alumnos} accion="Agregar alumno" iconoAccion="person-add" onAccion={() => router.push('/alumno-form')} />
      ) : !lista.length ? (
        <Aviso titulo={busqueda ? 'Sin resultados' : 'Nadie en este filtro'} mensaje={busqueda ? 'Prueba con otro nombre o materia.' : 'Cambia de filtro para ver al resto.'} imagen={busqueda ? imagenes.vacios.busqueda : imagenes.vacios.favoritos} />
      ) : (
        <>
          <Rejilla>
            {visibles.map((a, i) => (
              <Aparece key={a.id} indice={Math.min(i, 8) + 1}>
                <DeslizarFila
                  acciones={[
                    { texto: a.favorito ? 'Quitar' : 'Favorito', icono: 'star', color: colores.dorado, onPress: () => void favorito(a) },
                    { texto: a.activo ? 'Archivar' : 'Activar', icono: 'archive', color: colores.secundario, onPress: () => void archivar(a) },
                  ]}
                >
                  <TarjetaAlumno alumno={a} hoy={hoy} onPress={() => router.push(`/alumno/${a.id}`)} onFavorito={() => void favorito(a)} onMenu={() => menu(a)} />
                </DeslizarFila>
              </Aparece>
            ))}
          </Rejilla>
          {quedan(lista.length, tramos) > 0 ? <BotonDegradado texto={`Ver ${Math.min(30, quedan(lista.length, tramos))} más`} variante="contorno" icono="chevron-down" onPress={() => setTramos((t) => t + 1)} /> : null}
          <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">Desliza a la izquierda o mantén presionado para más opciones.</Text>
        </>
      )}
    </Pantalla>
  );
}
