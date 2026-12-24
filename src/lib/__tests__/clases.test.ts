import { corregirNota, debeAvisarRenovacion, elegirPaquete, estadoPaquete, numero, precioPorClase, reglaMarca, saldoDe, validarNota, validarPaquete } from '../clases';

const paquete = (id: number, clases: number, usadas: number, creado: string, vence: string | null = null) => ({ id, clases, usadas, vence, creado_en: creado });

describe('reglas de las clases', () => {
  it('RP-03: qué descuenta y qué genera reposición', () => {
    expect(reglaMarca('presente')).toEqual({ descuenta: true, reposicion: false });
    expect(reglaMarca('falta')).toEqual({ descuenta: true, reposicion: false });
    expect(reglaMarca('falta_avisada')).toEqual({ descuenta: false, reposicion: true });
    expect(reglaMarca('cancelada')).toEqual({ descuenta: false, reposicion: true });
    expect(reglaMarca('libre')).toEqual({ descuenta: false, reposicion: false });
  });

  it('RP-02: el saldo nunca es negativo y se usa el paquete más antiguo con saldo', () => {
    expect(saldoDe({ clases: 8, usadas: 10 })).toBe(0);
    const lista = [paquete(2, 4, 0, '2026-12-10'), paquete(1, 8, 8, '2026-11-01'), paquete(3, 8, 1, '2026-12-01', '2026-12-05')];
    expect(elegirPaquete(lista, '2026-12-20')?.id).toBe(2);
    expect(elegirPaquete([paquete(1, 8, 8, '2026-11-01')], '2026-12-20')).toBeNull();
  });

  it('estado del paquete según saldo y vencimiento', () => {
    expect(estadoPaquete({ clases: 8, usadas: 3, vence: null }, '2026-12-24')).toBe('activo');
    expect(estadoPaquete({ clases: 8, usadas: 6, vence: null }, '2026-12-24')).toBe('por_renovar');
    expect(estadoPaquete({ clases: 8, usadas: 8, vence: null }, '2026-12-24')).toBe('agotado');
    expect(estadoPaquete({ clases: 8, usadas: 2, vence: '2026-12-01' }, '2026-12-24')).toBe('vencido');
  });

  it('RP-06: avisa la renovación una sola vez', () => {
    expect(debeAvisarRenovacion({ clases: 8, usadas: 6, avisado_en: null })).toBe(true);
    expect(debeAvisarRenovacion({ clases: 8, usadas: 7, avisado_en: '2026-12-20T10:00:00Z' })).toBe(false);
    expect(debeAvisarRenovacion({ clases: 8, usadas: 2, avisado_en: null })).toBe(false);
  });

  it('valida el paquete y lee montos con coma', () => {
    expect(numero('350,50')).toBe(350.5);
    expect(numero('abc')).toBeNull();
    expect(validarPaquete({ alumnoId: null, clases: '0', precio: '', vence: '2026-01-01', pago: '900' }, '2026-12-24')).toMatchObject({ alumno: 'Elige el alumno', clases: 'Entre 1 y 100 clases', precio: 'Completa este campo', vence: 'El vencimiento no puede ser anterior a hoy' });
    expect(validarPaquete({ alumnoId: 1, clases: '8', precio: '400', vence: '', pago: '500' }, '2026-12-24')).toEqual({ pago: 'El pago no puede ser mayor que el precio' });
    expect(precioPorClase({ clases: 8, precio: 400 })).toBe(50);
  });

  it('RP-04: corregir una nota conserva su fecha', () => {
    expect(validarNota('ok', null)).toBe('Escribe al menos 3 caracteres');
    expect(validarNota('Repasamos fracciones', 6)).toBe('La valoración va de 1 a 5');
    const n = corregirNota({ texto: 'viejo', fecha: '2026-12-10', editado_en: null, valoracion: 3 }, ' nuevo texto ', 4, '2026-12-24T12:00:00Z');
    expect(n).toEqual({ texto: 'nuevo texto', fecha: '2026-12-10', editado_en: '2026-12-24T12:00:00Z', valoracion: 4 });
  });
});
