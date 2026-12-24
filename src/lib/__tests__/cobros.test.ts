import { estadoMensualidad, faltaPaquete, resumenCobros, validarPago } from '../cobros';

describe('cobros', () => {
  it('la mensualidad vence desde el día de cobro elegido', () => {
    expect(estadoMensualidad({ cuota: 300, pagado: 0, periodo: '2026-12' }, '2026-12-03', 5)).toEqual({ estado: 'pendiente', falta: 300 });
    expect(estadoMensualidad({ cuota: 300, pagado: 0, periodo: '2026-12' }, '2026-12-05', 5)).toEqual({ estado: 'vencido', falta: 300 });
    expect(estadoMensualidad({ cuota: 300, pagado: 100, periodo: '2026-12' }, '2026-12-02', 10)).toEqual({ estado: 'parcial', falta: 200 });
    expect(estadoMensualidad({ cuota: 300, pagado: 300, periodo: '2026-11' }, '2026-12-24', 1)).toEqual({ estado: 'pagado', falta: 0 });
    expect(estadoMensualidad({ cuota: 300, pagado: 0, periodo: '2026-11' }, '2026-12-01', 10).estado).toBe('vencido');
  });

  it('resume lo esperado, cobrado y pendiente del mes', () => {
    const r = resumenCobros([
      { cuota: 300, pagado: 300, estado: 'pagado' },
      { cuota: 250, pagado: 100, estado: 'parcial' },
      { cuota: 200, pagado: 0, estado: 'vencido' },
    ]);
    expect(r).toEqual({ esperado: 750, cobrado: 400, pendiente: 350, alDia: 1, deben: 2 });
  });

  it('valida el pago y lo que falta del paquete', () => {
    expect(validarPago({ monto: '', periodo: '2026-12', fecha: '2026-12-24' }).monto).toBeTruthy();
    expect(validarPago({ monto: '500', periodo: '2026-12', fecha: '2026-12-24', maximo: 200 }).monto).toBeTruthy();
    expect(validarPago({ monto: '150', periodo: '2026-12', fecha: '2026-12-24', maximo: 200 })).toEqual({});
    expect(faltaPaquete({ precio: 400, pagado: 450 })).toBe(0);
  });
});
