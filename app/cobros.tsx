import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarAlumno } from '../src/components/clases/AvatarAlumno';
import { DatoChip } from '../src/components/clases/Datos';
import { FilaCobro } from '../src/components/clases/FilaCobro';
import { HojaPago, type Cobro } from '../src/components/clases/HojaPago';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BarraAvance, BotonRedondo, Cargando, Chips, Contador, EncabezadoApp, Hoja, Pantalla, Pulsa, Rejilla, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { usePaleta } from '../src/components/vista';
import { marcarAvisoCobro, mensualidades, paquetesPorCobrar, type Mensualidad } from '../src/db/paquetes';
import { moverPeriodo, periodoDe, textoMes } from '../src/lib/agenda';
import { faltaPaquete, resumenCobros } from '../src/lib/cobros';
import { compartirTexto } from '../src/lib/archivos';
import { abrirWhatsapp } from '../src/lib/compartir';
import { aCSV } from '../src/lib/csv';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { textoCobro } from '../src/lib/mensajes';
import { usePreferencias } from '../src/preferencias';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Filtro = 'todos' | 'deben' | 'pagados';

/** Cobros (HU-06): mensualidades del mes con su estado, avisos de cobro y paquetes con saldo por pagar. */
export default function Cobros() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { prefs } = usePreferencias();
  const { toast } = useDialogos();
  const pal = usePaleta();
  const uid = usuario?.id ?? 0;
  const hoy = hoyISO();
  const [periodo, setPeriodo] = useState(periodoDe(hoy));
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [cobro, setCobro] = useState<Cobro | null>(null);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => ({ mensuales: await mensualidades(db, uid, periodo, prefs.diaCobro), paquetes: await paquetesPorCobrar(db, uid) }), [periodo, prefs.diaCobro]);

  const lista = (datos?.mensuales ?? []).filter((m) => filtro === 'todos' || (filtro === 'pagados' ? m.estado === 'pagado' : m.estado !== 'pagado'));
  const r = resumenCobros(datos?.mensuales ?? []);

  async function avisar(m: Mensualidad) {
    const tel = m.tutor_telefono ?? m.telefono;
    if (!tel) return;
    await abrirWhatsapp(tel, textoCobro({ alumno: m.alumno, tutor: m.tutor_nombre, periodo, monto: m.falta }));
    await marcarAvisoCobro(db, uid, m.alumno_id, periodo);
    toast({ texto: 'Aviso de cobro enviado', icono: 'logo-whatsapp' });
    void recargar();
  }

  async function exportar() {
    const filas = (datos?.mensuales ?? []).map((m) => [m.alumno, m.cuota, m.pagado, m.falta, m.estado]);
    await compartirTexto(`cobros-${periodo}.csv`, aCSV(['Alumno', 'Cuota', 'Pagado', 'Falta', 'Estado'], filas), 'text/csv');
  }

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Cobros" subtitulo={textoMes(periodo)} onAtras={volver(router)} acciones={<BotonRedondo icono="share-outline" etiqueta="Exportar CSV" onPress={() => void exportar()} />} />}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-[12px]">
          <View className="flex-row items-center gap-[8px]">
            <Pulsa onPress={() => setPeriodo(moverPeriodo(periodo, -1))} accessibilityLabel="Mes anterior" className="w-[44px] h-[44px] rounded-[22px] items-center justify-center bg-fondo-claro dark:bg-noche-fondo">
              <Ionicons name="chevron-back" size={20} color={pal.marca} />
            </Pulsa>
            <View className="flex-1 items-center">
              <Text className="text-[13px] text-gris dark:text-noche-gris">Cobrado de mensualidades</Text>
              <Contador valor={r.cobrado} className="text-[36px] font-extra text-tinta dark:text-noche-tinta" adjustsFontSizeToFit numberOfLines={1} />
            </View>
            <Pulsa onPress={() => setPeriodo(moverPeriodo(periodo, 1))} accessibilityLabel="Mes siguiente" className="w-[44px] h-[44px] rounded-[22px] items-center justify-center bg-fondo-claro dark:bg-noche-fondo">
              <Ionicons name="chevron-forward" size={20} color={pal.marca} />
            </Pulsa>
          </View>
          <BarraAvance valor={r.esperado ? r.cobrado / r.esperado : 0} />
          <View className="flex-row gap-[8px]">
            <DatoChip icono="flag" etiqueta="Esperado" valor={formatearMonto(r.esperado)} />
            <DatoChip icono="alert-circle" etiqueta="Falta" valor={formatearMonto(r.pendiente)} tono={r.pendiente > 0 ? 'peligro' : 'exito'} />
          </View>
          <Text className="text-[12.5px] text-gris dark:text-noche-gris text-center">Desde el día {prefs.diaCobro} la mensualidad sin pagar pasa a «por cobrar». Cámbialo en Preferencias.</Text>
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          <Aparece indice={1} className="gap-[12px]">
            <TituloSeccion titulo="Mensualidades" subtitulo={`${r.alDia} al día · ${r.deben} deben`} />
            {datos.mensuales.length ? (
              <>
                <Chips<Filtro> etiqueta="Filtrar cobros" valor={filtro} onCambiar={setFiltro} opciones={[{ valor: 'todos', texto: 'Todos', contador: datos.mensuales.length }, { valor: 'deben', texto: 'Deben', contador: r.deben }, { valor: 'pagados', texto: 'Al día', contador: r.alDia }]} />
                {lista.length ? (
                  <Rejilla>
                    {lista.map((m) => (
                      <FilaCobro key={m.alumno_id} m={m} onPagar={() => setCobro({ alumnoId: m.alumno_id, alumno: m.alumno, telefono: m.tutor_telefono ?? m.telefono, concepto: 'mensual', periodo, sugerido: m.falta })} onAvisar={m.tutor_telefono ?? m.telefono ? () => void avisar(m) : undefined} />
                    ))}
                  </Rejilla>
                ) : (
                  <Aviso titulo="Nada en este filtro" mensaje="Cambia de filtro para ver al resto." imagen={imagenes.vacios.pagos} />
                )}
              </>
            ) : (
              <Aviso titulo="Sin alumnos mensuales" mensaje="Los alumnos con modalidad «Mensualidad» aparecen aquí cada mes." imagen={imagenes.ilustraciones.cobro} />
            )}
          </Aparece>

          {datos.paquetes.length ? (
            <Aparece indice={2} className="gap-[12px]">
              <TituloSeccion titulo="Paquetes por pagar" subtitulo="Vendidos con pago pendiente" />
              <Hoja relleno={espacios.m} className="gap-[4px]">
                {datos.paquetes.map((p) => (
                  <Pulsa key={p.id} onPress={() => setCobro({ alumnoId: p.alumno_id, alumno: p.alumno, telefono: p.tutor_telefono ?? p.telefono, concepto: 'paquete', paqueteId: p.id, sugerido: faltaPaquete(p), maximo: faltaPaquete(p) })} accessibilityLabel={`Cobrar paquete de ${p.alumno}`} className="flex-row items-center gap-[12px] p-[8px] min-h-[56px]">
                    <AvatarAlumno nombre={p.alumno} materia={p.materia} tamano={40} />
                    <View className="flex-1">
                      <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta" numberOfLines={1}>{p.alumno}</Text>
                      <Text className="text-[12.5px] text-gris dark:text-noche-gris">{p.clases} clases · pagó {formatearMonto(p.pagado)} de {formatearMonto(p.precio)}</Text>
                    </View>
                    <Text className="text-[14.5px] font-extra text-peligro dark:text-[#F87171]">{formatearMonto(faltaPaquete(p))}</Text>
                  </Pulsa>
                ))}
              </Hoja>
            </Aparece>
          ) : null}
        </>
      )}
      <HojaPago cobro={cobro} onCerrar={() => setCobro(null)} alGuardar={recargar} />
    </Pantalla>
  );
}
