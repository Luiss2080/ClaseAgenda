import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, Share, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaMovimiento } from '../src/components/clases/FilaMovimiento';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, Contador, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { useTramos, VerMas } from '../src/components/useTramos';
import { usePaleta } from '../src/components/vista';
import { movimientos } from '../src/db/informes';
import { fechaMedia } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { agruparPorFecha, filtrarMovimientos, totales, type FiltroMovimiento, type Movimiento, type Orden } from '../src/lib/historial';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

const ORDENES: { valor: Orden; texto: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { valor: 'reciente', texto: 'Más recientes primero', icono: 'arrow-down' },
  { valor: 'antiguo', texto: 'Más antiguos primero', icono: 'arrow-up' },
  { valor: 'monto', texto: 'Monto más alto primero', icono: 'cash' },
];

/** Historial: pagos, paquetes y clases marcadas, con filtros, búsqueda, orden, alumno y grupos por fecha. */
export default function Historial() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { prefs, cambiar } = usePreferencias();
  const { opciones } = useDialogos();
  const pal = usePaleta();
  const profesor = usuario?.rol === 'profesor';
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => movimientos(db, usuario!));
  const [tipo, setTipo] = useState<FiltroMovimiento>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState<Orden>('reciente');
  const [alumnoId, setAlumnoId] = useState<number | null>(null);
  const hoy = hoyISO();
  const lista = filtrarMovimientos(datos ?? [], { tipo, busqueda, alumnoId, orden });
  const t = totales(lista);
  const { visibles: filas, quedan, verMas } = useTramos(lista, `${tipo}|${busqueda}|${alumnoId}|${orden}`);
  const alumnos = [...new Map((datos ?? []).map((m) => [m.alumnoId, m.alumno])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const alumnoNombre = alumnos.find(([id]) => id === alumnoId)?.[1];
  const secciones = prefs.agruparHistorial && orden !== 'monto' ? agruparPorFecha(filas, hoy) : [{ titulo: '', items: filas }];
  const contar = (f: FiltroMovimiento) => filtrarMovimientos(datos ?? [], { tipo: f, busqueda: '', alumnoId }).length;

  function compartirLista() {
    const lineas = lista.slice(0, 60).map((m) => `${fechaMedia(m.fecha)} · ${m.titulo} · ${m.detalle}${m.monto ? ` · ${formatearMonto(m.monto)}` : ''}`);
    void Share.share({ message: `Historial ClaseAgenda${alumnoNombre ? ` · ${alumnoNombre}` : ''}\n\n${lineas.join('\n')}\n\nCobrado: ${formatearMonto(t.cobrado)} · Clases dictadas: ${t.clases}` });
  }

  function menuAlumnos() {
    opciones('Filtrar por alumno', [{ icono: 'people', texto: 'Todos', elegida: alumnoId == null, onPress: () => setAlumnoId(null) }, ...alumnos.map(([id, nombre]) => ({ icono: 'person-outline' as const, texto: nombre, elegida: alumnoId === id, onPress: () => setAlumnoId(id) }))]);
  }

  function menuOpciones() {
    opciones('Opciones del historial', [
      ...ORDENES.map((o) => ({ icono: o.icono, texto: o.texto, elegida: orden === o.valor, onPress: () => setOrden(o.valor) })),
      { icono: 'person', texto: alumnoNombre ? `Alumno: ${alumnoNombre}` : 'Filtrar por alumno', detalle: 'Ver solo uno', onPress: () => setTimeout(menuAlumnos, 350) },
      { icono: prefs.agruparHistorial ? 'list' : 'calendar', texto: prefs.agruparHistorial ? 'No agrupar por fecha' : 'Agrupar por fecha', onPress: () => void cambiar({ agruparHistorial: !prefs.agruparHistorial }) },
      { icono: 'share-social', texto: 'Compartir lo que se ve', detalle: `${lista.length} movimientos`, onPress: compartirLista },
    ]);
  }

  function menuFila(m: Movimiento) {
    opciones(m.titulo, [
      { icono: 'open-outline', texto: m.tipo === 'clase' && profesor ? 'Ver la clase' : 'Ver al alumno', onPress: () => router.push(m.ruta as never) },
      { icono: 'person', texto: `Solo ${m.alumno.split(' ')[0]}`, onPress: () => setAlumnoId(m.alumnoId) },
      { icono: 'share-social', texto: 'Compartir', onPress: () => void Share.share({ message: `${m.titulo} · ${m.detalle} · ${fechaMedia(m.fecha)}${m.monto ? ` · ${formatearMonto(m.monto)}` : ''}` }) },
    ]);
  }

  return (
    <Pantalla
      alFinal={verMas}
      encabezado={<EncabezadoApp titulo="Historial" subtitulo={profesor ? 'Pagos, paquetes y clases' : 'Pagos y clases de tus hijos'} onAtras={volver(router)} acciones={<BotonRedondo icono="options" etiqueta="Ordenar y filtrar" onPress={menuOpciones} />} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      <Aparece>
        <Hoja curva className="gap-[12px]">
          <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar alumno, tema o método" />
          <Chips<FiltroMovimiento>
            etiqueta="Filtrar por tipo"
            valor={tipo}
            onCambiar={setTipo}
            opciones={[
              { valor: 'todos', texto: 'Todo', contador: datos ? contar('todos') : undefined },
              { valor: 'pago', texto: 'Pagos', icono: 'cash-outline' },
              { valor: 'paquete', texto: 'Paquetes', icono: 'ticket-outline' },
              { valor: 'clase', texto: 'Clases', icono: 'school-outline' },
              { valor: 'faltas', texto: 'Faltas', icono: 'close-circle-outline', contador: datos ? contar('faltas') : undefined },
            ]}
          />
          {alumnoNombre ? (
            <Pulsa onPress={() => setAlumnoId(null)} accessibilityLabel={`Quitar filtro ${alumnoNombre}`} className="flex-row items-center gap-[6px] self-start bg-crema dark:bg-noche-suave rounded-pildora px-[12px] py-[6px]">
              <Ionicons name="person" size={15} color={pal.marca} />
              <Text className="text-[13.5px] font-extra text-marca dark:text-noche-marca">{alumnoNombre}</Text>
              <Ionicons name="close-circle" size={17} color={pal.marca} />
            </Pulsa>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={5} />
      ) : !datos.length ? (
        <Aviso titulo="Todavía no hay movimientos" mensaje="Los pagos, paquetes y clases marcadas aparecerán aquí." imagen={imagenes.vacios.pagos} />
      ) : !lista.length ? (
        <Aviso titulo="Sin resultados" mensaje="No hay movimientos con ese filtro." imagen={imagenes.vacios.busqueda} accion="Quitar filtros" onAccion={() => { setTipo('todos'); setBusqueda(''); setAlumnoId(null); }} />
      ) : (
        <>
          <Aparece indice={1} className="flex-row gap-[12px]">
            <View className="flex-1 bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[2px] shadow-hoja">
              <Text className="text-[12.5px] text-gris dark:text-noche-gris font-negrita">{profesor ? 'Cobrado' : 'Pagado'}</Text>
              <Contador valor={t.cobrado} className="text-[20px] font-extra text-exito dark:text-[#4ADE80]" numberOfLines={1} adjustsFontSizeToFit />
            </View>
            <View className="flex-1 bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[2px] shadow-hoja">
              <Text className="text-[12.5px] text-gris dark:text-noche-gris font-negrita">Clases dictadas</Text>
              <Contador valor={t.clases} formato={(n) => String(Math.round(n))} className="text-[20px] font-extra text-marca dark:text-noche-marca" numberOfLines={1} />
            </View>
          </Aparece>
          {secciones.map((s, si) => (
            <Aparece key={s.titulo || 'todo'} indice={Math.min(si, 6) + 2} className="gap-[8px]">
              {s.titulo ? <Text className="text-[13px] font-extra text-gris dark:text-noche-gris uppercase tracking-[0.6px] ml-[4px]">{s.titulo}</Text> : null}
              <Hoja relleno={espacios.m}>
                {s.items.map((m, i) => (
                  <View key={m.id}>
                    {i > 0 ? <Separador /> : null}
                    <FilaMovimiento m={m} onPress={() => router.push(m.ruta as never)} onLongPress={() => menuFila(m)} />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ))}
          <VerMas quedan={quedan} onPress={verMas} />
        </>
      )}
    </Pantalla>
  );
}
