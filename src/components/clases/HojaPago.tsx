import { useState } from 'react';
import { View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../../auth';
import { registrarPago } from '../../db/paquetes';
import { periodoDe, textoMes } from '../../lib/agenda';
import { validarPago, type ErroresPago } from '../../lib/cobros';
import { formatearMonto, hoyISO } from '../../lib/format';
import { METODOS, textoMetodo, textoReciboPago } from '../../lib/mensajes';
import { abrirWhatsapp } from '../../lib/compartir';
import { Text } from '../Texto';
import { BotonDegradado, Campo, Chips, HojaApp, useDialogos } from '../ui';
import { CampoFecha } from './Datos';

/** Qué se cobra: la mensualidad de un período o el saldo de un paquete. */
export type Cobro = {
  alumnoId: number;
  alumno: string;
  telefono: string | null;
  concepto: 'mensual' | 'paquete';
  periodo?: string;
  paqueteId?: number | null;
  sugerido: number;
  maximo?: number | null;
};

/** Hoja para registrar un pago (HU-06) con método y, al guardar, la opción de mandar el recibo por WhatsApp. */
export function HojaPago({
  cobro,
  onCerrar,
  alGuardar,
}: {
  cobro: Cobro | null;
  onCerrar: () => void;
  alGuardar: () => void;
}) {
  return (
    <HojaApp
      visible={!!cobro}
      titulo="Registrar pago"
      subtitulo={
        cobro
          ? `${cobro.alumno} · ${cobro.concepto === 'mensual' && cobro.periodo ? textoMes(cobro.periodo) : 'paquete'}`
          : ''
      }
      onCerrar={onCerrar}
    >
      {cobro ? (
        <FormularioPago
          key={`${cobro.alumnoId}-${cobro.paqueteId ?? ''}-${cobro.periodo ?? ''}`}
          cobro={cobro}
          onCerrar={onCerrar}
          alGuardar={alGuardar}
        />
      ) : null}
    </HojaApp>
  );
}

/** Campos del pago; se crea de nuevo cada vez que se abre la hoja, con el monto sugerido. */
function FormularioPago({
  cobro,
  onCerrar,
  alGuardar,
}: {
  cobro: Cobro;
  onCerrar: () => void;
  alGuardar: () => void;
}) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, avisar, confirmar } = useDialogos();
  const [monto, setMonto] = useState(cobro.sugerido > 0 ? String(cobro.sugerido) : '');
  const [fecha, setFecha] = useState(hoyISO());
  const [metodo, setMetodo] = useState<string>('efectivo');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<ErroresPago>({});
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!usuario) return;
    const periodo = cobro.periodo ?? periodoDe(fecha);
    const datos = {
      alumnoId: cobro.alumnoId,
      monto,
      periodo,
      fecha,
      metodo,
      paqueteId: cobro.paqueteId ?? null,
      nota,
      maximo: cobro.maximo,
    };
    const e = validarPago(datos);
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      await registrarPago(db, usuario.id, datos);
      onCerrar();
      alGuardar();
      toast({ texto: 'Pago registrado', icono: 'checkmark-circle' });
      const concepto =
        cobro.concepto === 'mensual' ? `Mensualidad de ${textoMes(periodo)}` : 'Paquete de clases';
      if (
        cobro.telefono &&
        (await confirmar({
          titulo: '¿Enviar el recibo?',
          mensaje: `Se abre WhatsApp con el recibo de ${formatearMonto(Number(monto.replace(',', '.')))} para ${cobro.alumno.split(' ')[0]}.`,
          icono: 'logo-whatsapp',
          textoAceptar: 'Enviar',
          textoCancelar: 'Ahora no',
        }))
      ) {
        void abrirWhatsapp(
          cobro.telefono,
          textoReciboPago({
            alumno: cobro.alumno,
            concepto,
            monto: Number(monto.replace(',', '.')),
            fecha,
            metodo,
            profesor: usuario.nombre,
          }),
        );
      }
    } catch (err) {
      void avisar({
        titulo: 'No se pudo registrar',
        mensaje: err instanceof Error ? err.message : undefined,
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <View className="gap-[16px] pt-[12px]">
      <Campo
        etiqueta="Monto"
        icono="cash"
        sufijo="Bs"
        placeholder="0"
        value={monto}
        onChangeText={setMonto}
        error={errores.monto}
        keyboardType="decimal-pad"
        maxLength={9}
        ayuda={cobro.maximo != null ? `Falta pagar ${formatearMonto(cobro.maximo)}` : undefined}
      />
      <CampoFecha
        etiqueta="Fecha del pago"
        valor={fecha}
        onCambiar={setFecha}
        error={errores.fecha}
      />
      <View className="gap-[8px]">
        <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Método</Text>
        <Chips
          etiqueta="Método de pago"
          valor={metodo}
          onCambiar={setMetodo}
          opciones={METODOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))}
        />
      </View>
      <Campo
        etiqueta="Nota (opcional)"
        icono="document-text"
        placeholder={`Por ejemplo: ${textoMetodo(metodo)} en mano`}
        value={nota}
        onChangeText={setNota}
        maxLength={120}
      />
      <BotonDegradado
        texto="Guardar pago"
        icono="checkmark-circle"
        onPress={guardar}
        cargando={guardando}
      />
    </View>
  );
}
