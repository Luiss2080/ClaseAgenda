/** Saldo del paquete y botón para registrar lo que falta pagar. */
import type { PaqueteConAlumno } from '../../db/paquetes';
import { faltaPaquete } from '../../lib/cobros';
import { formatearMonto } from '../../lib/format';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, BotonDegradado, Hoja } from '../ui';
import type { Cobro } from './HojaPago';
import { SaldoPaquete } from './SaldoPaquete';

export function ResumenPaquete({ paquete: p, hoy, onPagar }: { paquete: PaqueteConAlumno; hoy: string; onPagar: (c: Cobro) => void }) {
  const falta = faltaPaquete(p);
  return (
    <Aparece>
      <Hoja relleno={espacios.xl} curva className="gap-[12px]">
        <SaldoPaquete clases={p.clases} usadas={p.usadas} vence={p.vence} hoy={hoy} grande />
        {falta > 0 ? (
          <BotonDegradado
            texto={`Registrar pago (falta ${formatearMonto(falta)})`}
            icono="cash"
            onPress={() => onPagar({ alumnoId: p.alumno_id, alumno: p.alumno, telefono: p.tutor_telefono ?? p.telefono, concepto: 'paquete', paqueteId: p.id, sugerido: falta, maximo: falta })}
          />
        ) : (
          <Text className="text-[14px] font-negrita text-exito dark:text-[#4ADE80]">Pagado por completo</Text>
        )}
      </Hoja>
    </Aparece>
  );
}
