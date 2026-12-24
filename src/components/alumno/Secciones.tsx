import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { PaqueteFila } from '../../db/alumnos';
import type { Horario } from '../../db/agenda';
import type { Pago } from '../../db/paquetes';
import { textoDia, textoRango, textoMes } from '../../lib/agenda';
import { ESTADOS_PAQUETE, estadoPaquete, precioPorClase, saldoDe } from '../../lib/clases';
import { faltaPaquete } from '../../lib/cobros';
import { fechaMedia } from '../../lib/fechas';
import { formatearMonto } from '../../lib/format';
import { textoMetodo } from '../../lib/mensajes';
import { Text } from '../Texto';
import { Hoja, Insignia, Pulsa, Separador } from '../ui';
import { usePaleta } from '../vista';
import { espacios } from '../../ui/tokens';

/** Bloques del horario fijo de la semana. */
export function ListaHorario({ horarios }: { horarios: Horario[] }) {
  const pal = usePaleta();
  if (!horarios.length) return <Text className="text-[14px] text-gris dark:text-noche-gris">Sin horario fijo: sus clases se agendan sueltas.</Text>;
  return (
    <View className="flex-row flex-wrap gap-[8px]">
      {horarios.map((h) => (
        <View key={h.id} className="flex-row items-center gap-[6px] bg-crema dark:bg-noche-suave border border-claro dark:border-noche-borde rounded-pildora px-[12px] py-[8px]">
          <Ionicons name="repeat" size={15} color={pal.marca} />
          <Text className="text-[13.5px] font-extra text-tinta dark:text-noche-tinta">
            {textoDia(h.dia)} {textoRango(h.hora, h.duracion)}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Historial de paquetes con su saldo, lo que falta pagar y el precio por clase. */
export function ListaPaquetes({ paquetes, hoy, onPress }: { paquetes: PaqueteFila[]; hoy: string; onPress?: (p: PaqueteFila) => void }) {
  return (
    <Hoja relleno={espacios.m}>
      {paquetes.map((p, i) => {
        const e = ESTADOS_PAQUETE[estadoPaquete(p, hoy)];
        const falta = faltaPaquete(p);
        return (
          <View key={p.id}>
            {i ? <Separador /> : null}
            <Pulsa onPress={onPress ? () => onPress(p) : undefined} disabled={!onPress} accessibilityLabel={`Paquete de ${p.clases} clases, quedan ${saldoDe(p)}, ${e.texto}`} className="flex-row items-center gap-[12px] p-[8px] min-h-[60px]">
              <View className="flex-1 gap-[2px]">
                <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">
                  {p.clases} clases · quedan {saldoDe(p)}
                </Text>
                <Text className="text-[12.5px] text-gris dark:text-noche-gris">
                  Desde el {fechaMedia(p.creado_en.slice(0, 10))} · {formatearMonto(precioPorClase(p))} por clase{falta > 0 ? ` · falta pagar ${formatearMonto(falta)}` : ''}
                </Text>
              </View>
              <Insignia texto={e.texto} tono={e.tono} />
            </Pulsa>
          </View>
        );
      })}
    </Hoja>
  );
}

/** Pagos recibidos del alumno. */
export function ListaPagos({ pagos, onPress }: { pagos: Pago[]; onPress?: (p: Pago) => void }) {
  const pal = usePaleta();
  return (
    <Hoja relleno={espacios.m}>
      {pagos.map((p, i) => (
        <View key={p.id}>
          {i ? <Separador /> : null}
          <Pulsa onPress={onPress ? () => onPress(p) : undefined} disabled={!onPress} accessibilityLabel={`Pago de ${formatearMonto(p.monto)} el ${fechaMedia(p.fecha)}`} className="flex-row items-center gap-[12px] p-[8px] min-h-[56px]">
            <View className="w-[38px] h-[38px] rounded-[19px] bg-crema dark:bg-noche-suave items-center justify-center">
              <Ionicons name="cash" size={18} color={pal.marca} />
            </View>
            <View className="flex-1">
              <Text className="text-[14.5px] font-extra text-tinta dark:text-noche-tinta">{p.paquete_id ? 'Paquete de clases' : `Mensualidad de ${textoMes(p.periodo)}`}</Text>
              <Text className="text-[12.5px] text-gris dark:text-noche-gris">
                {fechaMedia(p.fecha)} · {textoMetodo(p.metodo)}
                {p.nota ? ` · ${p.nota}` : ''}
              </Text>
            </View>
            <Text className="text-[15px] font-extra text-exito dark:text-[#4ADE80]">{formatearMonto(p.monto)}</Text>
          </Pulsa>
        </View>
      ))}
    </Hoja>
  );
}
