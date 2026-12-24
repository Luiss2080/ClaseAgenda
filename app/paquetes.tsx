import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarAlumno } from '../src/components/clases/AvatarAlumno';
import { DatoChip } from '../src/components/clases/Datos';
import { SaldoPaquete } from '../src/components/clases/SaldoPaquete';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { paquetesDelProfesor } from '../src/db/paquetes';
import { estadoPaquete, type EstadoPaquete } from '../src/lib/clases';
import { faltaPaquete } from '../src/lib/cobros';
import { formatearMonto, hoyISO, plural } from '../src/lib/format';
import { sinTildes } from '../src/lib/historial';
import { textoMateria } from '../src/lib/materias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | EstadoPaquete;

/** Paquetes vendidos (HU-02): saldo de cada uno, lo cobrado y lo que falta pagar. */
export default function Paquetes() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const hoy = hoyISO();
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => paquetesDelProfesor(db, usuario?.id ?? 0));
  const [filtro, setFiltro] = useState<Filtro>('activo');
  const [busqueda, setBusqueda] = useState('');

  const todos = (datos ?? []).filter((p) => p.activo);
  const q = sinTildes(busqueda.trim());
  const lista = todos.filter((p) => (filtro === 'todos' || estadoPaquete(p, hoy) === filtro) && (!q || sinTildes(p.alumno).includes(q)));
  const contar = (f: EstadoPaquete) => todos.filter((p) => estadoPaquete(p, hoy) === f).length;
  const vendido = todos.reduce((s, p) => s + p.precio, 0);
  const falta = todos.reduce((s, p) => s + faltaPaquete(p), 0);

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Paquetes" subtitulo={datos ? plural(todos.length, 'paquete vendido', 'paquetes vendidos') : 'Cargando…'} onAtras={volver(router)} acciones={<BotonRedondo icono="add" etiqueta="Vender paquete" onPress={() => router.push('/paquete-form')} />} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !todos.length ? (
        <Aviso titulo="Aún no vendiste paquetes" mensaje="Un paquete es un grupo de clases pagadas por adelantado: cada clase marcada descuenta una." imagen={imagenes.vacios.paquetes} accion="Vender paquete" iconoAccion="ticket" onAccion={() => router.push('/paquete-form')} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} curva className="gap-[12px]">
              <View className="flex-row gap-[8px]">
                <DatoChip icono="ticket" etiqueta="Vendido" valor={formatearMonto(vendido)} />
                <DatoChip icono="alert-circle" etiqueta="Falta cobrar" valor={formatearMonto(falta)} tono={falta > 0 ? 'peligro' : 'exito'} />
              </View>
              <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por alumno" />
              <Chips<Filtro>
                etiqueta="Filtrar paquetes"
                valor={filtro}
                onCambiar={setFiltro}
                opciones={[
                  { valor: 'activo', texto: 'Activos', contador: contar('activo') },
                  { valor: 'por_renovar', texto: 'Por renovar', contador: contar('por_renovar') },
                  { valor: 'agotado', texto: 'Agotados', contador: contar('agotado') },
                  { valor: 'vencido', texto: 'Vencidos', contador: contar('vencido') },
                  { valor: 'todos', texto: 'Todos', contador: todos.length },
                ]}
              />
            </Hoja>
          </Aparece>
          {lista.length ? (
            <Rejilla>
              {lista.map((p, i) => (
                <Aparece key={p.id} indice={Math.min(i, 8) + 1}>
                  <Pulsa onPress={() => router.push(`/paquete-form?id=${p.id}`)} accessibilityLabel={`Paquete de ${p.alumno}`} className="bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[12px] shadow-hoja">
                    <View className="flex-row items-center gap-[12px]">
                      <AvatarAlumno nombre={p.alumno} materia={p.materia} tamano={44} />
                      <View className="flex-1">
                        <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{p.alumno}</Text>
                        <Text className="text-[13px] text-gris dark:text-noche-gris">
                          {textoMateria(p.materia)} · {formatearMonto(p.precio)}
                          {faltaPaquete(p) > 0 ? ` · falta ${formatearMonto(faltaPaquete(p))}` : ' · pagado'}
                        </Text>
                      </View>
                    </View>
                    <SaldoPaquete clases={p.clases} usadas={p.usadas} vence={p.vence} hoy={hoy} />
                  </Pulsa>
                </Aparece>
              ))}
            </Rejilla>
          ) : (
            <Aviso titulo="Nada en este filtro" mensaje="Cambia de filtro o de búsqueda." imagen={imagenes.vacios.busqueda} />
          )}
        </>
      )}
    </Pantalla>
  );
}
