import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { Logro, DatoChip } from '../../src/components/clases/Datos';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, GraficoDona, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { usePaleta } from '../../src/components/vista';
import { datosReporte } from '../../src/db/informes';
import { moverPeriodo, periodoDe, textoMes } from '../../src/lib/agenda';
import { compartirPdf } from '../../src/lib/archivos';
import { abrirWhatsapp } from '../../src/lib/compartir';
import { porcionesAsistencia } from '../../src/lib/estadisticas';
import { fechaMedia } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { htmlReporte, textoReporte } from '../../src/lib/reporte';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

/** Reporte del mes para el tutor (HU-05): asistencia, saldo, pagos y notas; en PDF o por WhatsApp (RP-05). */
export default function ReporteAlumno() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const pal = usePaleta();
  const { avisar } = useDialogos();
  const { alumnoId } = useLocalSearchParams<{ alumnoId: string }>();
  const hoy = hoyISO();
  const [periodo, setPeriodo] = useState(periodoDe(hoy));
  const { datos, error, recargar } = useCarga(async () => (usuario ? datosReporte(db, usuario, Number(alumnoId), periodo, hoy) : null), [periodo]);
  const r = datos;
  const [generando, setGenerando] = useState(false);

  async function pdf() {
    if (!r) return;
    setGenerando(true);
    try {
      await compartirPdf(htmlReporte(r), `${r.titulo} - ${r.alumno}`);
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el PDF', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setGenerando(false);
    }
  }

  const reparto = r ? { presente: r.conteo.presente, avisada: r.conteo.falta_avisada, falta: r.conteo.falta, cancelada: r.conteo.cancelada, total: 0, porcentaje: 0 } : null;
  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Reporte del mes" subtitulo={r ? r.alumno : 'Cargando…'} onAtras={volver(router)} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-[14px]">
          <View className="flex-row items-center gap-[8px]">
            <Pulsa onPress={() => setPeriodo(moverPeriodo(periodo, -1))} accessibilityLabel="Mes anterior" className="w-[44px] h-[44px] rounded-[22px] items-center justify-center bg-fondo-claro dark:bg-noche-fondo">
              <Ionicons name="chevron-back" size={20} color={pal.marca} />
            </Pulsa>
            <Text className="flex-1 text-center text-[18px] font-extra text-tinta dark:text-noche-tinta">{textoMes(periodo)}</Text>
            <Pulsa onPress={() => setPeriodo(moverPeriodo(periodo, 1))} disabled={periodo >= periodoDe(hoy)} accessibilityLabel="Mes siguiente" className={`w-[44px] h-[44px] rounded-[22px] items-center justify-center bg-fondo-claro dark:bg-noche-fondo ${periodo >= periodoDe(hoy) ? 'opacity-40' : ''}`}>
              <Ionicons name="chevron-forward" size={20} color={pal.marca} />
            </Pulsa>
          </View>
          {r && reparto ? (
            r.vacio ? (
              <View className="items-center gap-[8px]">
                <Image source={imagenes.vacios.periodo} style={{ width: 150, height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                <Text className="text-[14.5px] text-gris dark:text-noche-gris text-center leading-[20px]">{r.vacio}</Text>
              </View>
            ) : (
              <GraficoDona porciones={porcionesAsistencia(reparto)} centro={r.asistencia != null ? `${r.asistencia}%` : 'Sin datos'} subCentro="asistencia" />
            )
          ) : null}
          {r ? (
            <View className="flex-row gap-[8px]">
              <DatoChip icono="checkmark-circle" etiqueta="Clases dictadas" valor={String(r.dictadas)} tono="exito" />
              <DatoChip icono="ticket" etiqueta="Saldo" valor={r.saldo ? `${r.saldo.quedan} de ${r.saldo.de}` : 'Mensual'} />
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : datos === undefined ? (
        <Cargando filas={2} />
      ) : !r ? (
        <Aviso titulo="Alumno no encontrado" mensaje="Puede que se haya borrado." icono="person-remove-outline" />
      ) : (
        <>
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Resumen" />
            <Hoja relleno={espacios.l}>
              <FilaDato etiqueta="Materia" valor={r.materia} />
              <FilaDato etiqueta="Faltas con aviso" valor={String(r.conteo.falta_avisada)} />
              <FilaDato etiqueta="Faltas sin aviso" valor={String(r.conteo.falta)} />
              <FilaDato etiqueta="Canceladas por el profesor" valor={String(r.conteo.cancelada)} />
              <FilaDato etiqueta="Logro promedio" valor={r.promedio != null ? `${r.promedio} de 5` : 'Sin valorar'} />
              <FilaDato etiqueta="Pagado en el mes" valor={formatearMonto(r.pagado)} separador={false} />
            </Hoja>
          </Aparece>

          {r.notas.length ? (
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo="Avance" subtitulo="Notas de cada clase" />
              {r.notas.map((n, i) => (
                <Hoja key={`${n.fecha}-${i}`} relleno={espacios.l} className="gap-[8px]">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">{fechaMedia(n.fecha)}{n.editado ? ' · corregida' : ''}</Text>
                    <Logro valor={n.valoracion} />
                  </View>
                  <Text className="text-[14.5px] text-tinta dark:text-noche-tinta leading-[21px]">{n.texto}</Text>
                </Hoja>
              ))}
            </Aparece>
          ) : null}

          <Aparece indice={3} className="gap-[8px]">
            <BotonDegradado texto="Compartir en PDF" icono="document-text" onPress={pdf} cargando={generando} />
            <BotonDegradado texto="Enviar resumen por WhatsApp" icono="logo-whatsapp" variante="contorno" onPress={() => void abrirWhatsapp(null, textoReporte(r))} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}
