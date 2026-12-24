import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { CalendarioMes } from '../src/components/agenda/CalendarioMes';
import { TiraSemana } from '../src/components/agenda/TiraSemana';
import { TarjetaClase } from '../src/components/clases/TarjetaClase';
import { useMarcar } from '../src/components/clases/useMarcar';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { usePaleta } from '../src/components/vista';
import { asegurarAgenda, clasesEntre } from '../src/db/agenda';
import { finDePeriodo, lunesDe, moverPeriodo, periodoDe, textoMes, textoSemana } from '../src/lib/agenda';
import { fechaLarga, sumarDias } from '../src/lib/fechas';
import { hoyISO, plural } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { Ionicons } from '@expo/vector-icons';

type Vista = 'semana' | 'mes';

/** Agenda del profesor (HU-01): semana o mes, con las clases de cada día y el marcado rápido. */
export default function Agenda() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const pal = usePaleta();
  const hoy = hoyISO();
  const [vista, setVista] = useState<Vista>('semana');
  const [elegido, setElegido] = useState(hoy);
  const lunes = lunesDe(elegido);
  const periodo = periodoDe(elegido);
  const desde = vista === 'semana' ? lunes : `${periodo}-01`;
  const hasta = vista === 'semana' ? sumarDias(lunes, 6) : finDePeriodo(periodo);

  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    if (!usuario) return [];
    await asegurarAgenda(db, usuario.id, desde < hoy ? hoy : desde, hasta);
    return clasesEntre(db, usuario, desde, hasta);
  }, [desde, hasta]);
  const abrirMarcar = useMarcar(() => void recargar());

  const conteo = useMemo(() => {
    const c: Record<string, number> = {};
    for (const x of datos ?? []) if (x.estado !== 'libre') c[x.fecha] = (c[x.fecha] ?? 0) + 1;
    return c;
  }, [datos]);
  const delDia = (datos ?? []).filter((c) => c.fecha === elegido);

  function mover(paso: number) {
    setElegido(vista === 'semana' ? sumarDias(elegido, paso * 7) : `${moverPeriodo(periodo, paso)}-01`);
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo="Agenda"
          subtitulo={vista === 'semana' ? textoSemana(lunes) : textoMes(periodo)}
          acciones={
            <>
              <BotonRedondo icono="repeat" etiqueta="Horarios fijos" onPress={() => router.push('/horarios/todos')} />
              <BotonRedondo icono="add" etiqueta="Agendar una clase" onPress={() => router.push(`/clase-form?fecha=${elegido}`)} />
            </>
          }
        />
      }
      barra="agenda"
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-[14px]">
          <View className="flex-row items-center gap-[8px]">
            <Pulsa onPress={() => mover(-1)} accessibilityLabel={vista === 'semana' ? 'Semana anterior' : 'Mes anterior'} className="w-[44px] h-[44px] rounded-[22px] items-center justify-center bg-fondo-claro dark:bg-noche-fondo">
              <Ionicons name="chevron-back" size={20} color={pal.marca} />
            </Pulsa>
            <View className="flex-1 items-center">
              <Chips<Vista> etiqueta="Vista" valor={vista} onCambiar={setVista} opciones={[{ valor: 'semana', texto: 'Semana', icono: 'calendar-number' }, { valor: 'mes', texto: 'Mes', icono: 'calendar' }]} />
            </View>
            <Pulsa onPress={() => mover(1)} accessibilityLabel={vista === 'semana' ? 'Semana siguiente' : 'Mes siguiente'} className="w-[44px] h-[44px] rounded-[22px] items-center justify-center bg-fondo-claro dark:bg-noche-fondo">
              <Ionicons name="chevron-forward" size={20} color={pal.marca} />
            </Pulsa>
          </View>
          {vista === 'semana' ? (
            <TiraSemana lunes={lunes} elegido={elegido} hoy={hoy} conteo={conteo} onElegir={setElegido} />
          ) : (
            <CalendarioMes periodo={periodo} elegido={elegido} hoy={hoy} conteo={conteo} onElegir={setElegido} />
          )}
          {elegido !== hoy ? (
            <Pulsa onPress={() => setElegido(hoy)} accessibilityLabel="Volver a hoy" className="self-center flex-row items-center gap-[6px] px-[14px] min-h-[40px] rounded-pildora bg-crema dark:bg-noche-suave">
              <Ionicons name="today" size={16} color={pal.marca} />
              <Text className="text-[13.5px] font-extra text-marca dark:text-noche-marca">Volver a hoy</Text>
            </Pulsa>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={1} className="gap-[12px]">
        <TituloSeccion titulo={fechaLarga(elegido)} subtitulo={datos ? plural(delDia.length, 'clase', 'clases') : undefined} />
        {error ? (
          <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
        ) : !datos ? (
          <Cargando filas={3} />
        ) : delDia.length ? (
          <Rejilla>
            {delDia.map((c) => (
              <TarjetaClase key={c.id} clase={c} onPress={() => router.push(`/clase/${c.id}`)} onMarcar={c.fecha <= hoy ? () => abrirMarcar(c) : undefined} />
            ))}
          </Rejilla>
        ) : (
          <Aviso titulo="Día libre" mensaje="No hay clases este día. Puedes agendar una clase suelta o una reposición." imagen={imagenes.vacios.clases} accion="Agendar una clase" iconoAccion="add-circle-outline" onAccion={() => router.push(`/clase-form?fecha=${elegido}`)} />
        )}
      </Aparece>
    </Pantalla>
  );
}
