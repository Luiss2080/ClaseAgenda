import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { DatoChip } from '../src/components/clases/Datos';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraAvance, Cargando, Chips, Contador, EncabezadoApp, GraficoBarras, GraficoDona, Hoja, Pantalla, Rejilla, TituloSeccion } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { datosEstadisticas } from '../src/db/informes';
import { periodoDe, textoMes } from '../src/lib/agenda';
import { clasesPorMes, ingresosPorMes, porcionesAsistencia, porMateria, repartoAsistencia, ultimosMeses, variacion } from '../src/lib/estadisticas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Rango = 3 | 6 | 12;

/** Estadísticas del profesor: clases e ingresos por mes, asistencia y materias, con gráficos animados. */
export default function Estadisticas() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const periodo = periodoDe(hoyISO());
  const [rango, setRango] = useState<Rango>(6);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => datosEstadisticas(db, usuario?.id ?? 0));

  const meses = ultimosMeses(periodo, rango);
  const enRango = (datos?.clases ?? []).filter((c) => meses.some((m) => c.fecha.startsWith(m)) && c.fecha <= hoyISO());
  const clases = datos ? clasesPorMes(datos.clases, periodo, rango) : [];
  const ingresos = datos ? ingresosPorMes(datos.pagos, periodo, rango) : [];
  const reparto = repartoAsistencia(enRango);
  const materias = porMateria(enRango);
  const maxMateria = Math.max(1, ...materias.map((m) => m.valor));
  const ingresoMes = ingresos[ingresos.length - 1]?.valor ?? 0;
  const cambio = variacion(ingresoMes, ingresos[ingresos.length - 2]?.valor ?? 0);
  const vacio = datos && !datos.clases.some((c) => c.estado !== 'pendiente') && !datos.pagos.length;

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Estadísticas" subtitulo={`Últimos ${rango} meses`} onAtras={volver(router)} />} refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={4} />
      ) : vacio ? (
        <Aviso titulo="Aún no hay datos" mensaje="Cuando marques clases y registres pagos, aquí verás cómo te va mes a mes." imagen={imagenes.ilustraciones.reporte} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-[12px]">
              <Text className="text-[13.5px] text-gris dark:text-noche-gris">Ingresos de {textoMes(periodo)}</Text>
              <View className="flex-row items-end gap-[10px]">
                <Contador valor={ingresoMes} className="text-[38px] font-extra text-tinta dark:text-noche-tinta -tracking-[1px]" adjustsFontSizeToFit numberOfLines={1} />
                {cambio != null ? (
                  <View className="flex-row items-center gap-[2px] mb-[10px]">
                    <Ionicons name={cambio >= 0 ? 'trending-up' : 'trending-down'} size={18} color={cambio >= 0 ? colores.exito : colores.peligro} />
                    <Text className="text-[14px] font-extra" style={{ color: cambio >= 0 ? colores.exito : colores.peligro }}>{cambio >= 0 ? '+' : ''}{cambio}%</Text>
                  </View>
                ) : null}
              </View>
              <View className="flex-row gap-[8px]">
                <DatoChip icono="people" etiqueta="Alumnos activos" valor={String(datos.alumnos)} />
                <DatoChip icono="checkmark-circle" etiqueta="Asistencia" valor={`${reparto.porcentaje}%`} tono={reparto.porcentaje >= 80 ? 'exito' : 'aviso'} />
              </View>
              <Chips<Rango> etiqueta="Rango" valor={rango} onCambiar={setRango} opciones={[{ valor: 3, texto: '3 meses' }, { valor: 6, texto: '6 meses' }, { valor: 12, texto: '12 meses' }]} />
            </Hoja>
          </Aparece>

          <Rejilla>
            <Aparece indice={1} className="gap-[12px]">
              <TituloSeccion titulo="Clases dictadas" subtitulo="Presentes por mes" />
              <Hoja relleno={espacios.l}>
                <GraficoBarras barras={clases} etiqueta="Clases dictadas por mes" />
              </Hoja>
            </Aparece>
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo="Ingresos" subtitulo="Pagos recibidos por mes" />
              <Hoja relleno={espacios.l}>
                <GraficoBarras barras={ingresos} formato={montoCorto} etiqueta="Ingresos por mes" />
              </Hoja>
            </Aparece>
          </Rejilla>

          <Rejilla>
            <Aparece indice={3} className="gap-[12px]">
              <TituloSeccion titulo="Asistencia" subtitulo={`${reparto.total} clases marcadas`} />
              <Hoja relleno={espacios.l}>
                {reparto.total ? <GraficoDona porciones={porcionesAsistencia(reparto)} centro={`${reparto.porcentaje}%`} subCentro="presente" /> : <Text className="text-[14px] text-gris dark:text-noche-gris">Sin clases marcadas en el rango.</Text>}
              </Hoja>
            </Aparece>
            <Aparece indice={4} className="gap-[12px]">
              <TituloSeccion titulo="Por materia" subtitulo="Clases dictadas" />
              <Hoja relleno={espacios.l} className="gap-[12px]">
                {materias.length ? (
                  materias.map((m, i) => (
                    <View key={m.materia} className="gap-[4px]">
                      <View className="flex-row justify-between">
                        <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">{m.materia}</Text>
                        <Text className="text-[13.5px] font-negrita text-gris dark:text-noche-gris">{m.valor}</Text>
                      </View>
                      <BarraAvance valor={m.valor / maxMateria} demora={i * 90} />
                    </View>
                  ))
                ) : (
                  <Text className="text-[14px] text-gris dark:text-noche-gris">Sin clases dictadas en el rango.</Text>
                )}
              </Hoja>
            </Aparece>
          </Rejilla>
          <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">Total del rango: {formatearMonto(ingresos.reduce((s, b) => s + b.valor, 0))}</Text>
        </>
      )}
    </Pantalla>
  );
}
