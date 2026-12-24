import { buscarCruces, diaSemana, fechasDeHorario, finDePeriodo, lunesDe, mesCalendario, moverPeriodo, normalizarHora, seCruzan, textoCruce, textoRango, textoSemana, validarBloque } from '../agenda';

describe('agenda', () => {
  it('calcula el día de la semana con lunes = 1', () => {
    expect(diaSemana('2026-12-21')).toBe(1);
    expect(diaSemana('2026-12-27')).toBe(7);
    expect(lunesDe('2026-12-24')).toBe('2026-12-21');
  });

  it('normaliza horas escritas de varias formas', () => {
    expect(normalizarHora('9')).toBe('09:00');
    expect(normalizarHora('15.30')).toBe('15:30');
    expect(normalizarHora('25:00')).toBeNull();
    expect(textoRango('15:00', 90)).toBe('15:00 – 16:30');
  });

  it('RP-01: detecta clases que se cruzan e ignora el mismo bloque al editar', () => {
    expect(seCruzan({ hora: '15:00', duracion: 60 }, { hora: '15:30', duracion: 60 })).toBe(true);
    expect(seCruzan({ hora: '15:00', duracion: 60 }, { hora: '16:00', duracion: 60 })).toBe(false);
    const existentes = [
      { id: 1, alumno: 'Ana', hora: '15:00', duracion: 60 },
      { id: 2, alumno: 'Luis', hora: '17:00', duracion: 60 },
    ];
    expect(buscarCruces({ hora: '15:30', duracion: 45 }, existentes).map((c) => c.id)).toEqual([1]);
    expect(buscarCruces({ id: 1, hora: '15:30', duracion: 45 }, existentes)).toEqual([]);
    expect(textoCruce([existentes[0]])).toBe('Esta clase se cruza con Ana (15:00 – 16:00).');
  });

  it('valida el bloque y la duración', () => {
    expect(validarBloque({ alumnoId: null, dia: null, hora: '', duracion: 10 })).toEqual({ alumno: 'Elige el alumno', dia: 'Elige el día', hora: 'Completa este campo', duracion: 'Entre 15 y 300 minutos' });
    expect(validarBloque({ alumnoId: 1, fecha: '2026-12-24', hora: '16:00', duracion: 60 })).toEqual({});
  });

  it('genera las fechas de un horario fijo desde su inicio', () => {
    expect(fechasDeHorario({ dia: 4, desde: '2026-12-01' }, '2026-12-21', '2027-01-10')).toEqual(['2026-12-24', '2026-12-31', '2027-01-07']);
    expect(fechasDeHorario({ dia: 4, desde: '2026-12-30' }, '2026-12-21', '2027-01-10')).toEqual(['2026-12-31', '2027-01-07']);
  });

  it('arma el calendario del mes y mueve períodos', () => {
    const semanas = mesCalendario('2026-12');
    expect(semanas[0][0]).toBeNull();
    expect(semanas[0][1]).toBe('2026-12-01');
    expect(semanas.flat().filter(Boolean)).toHaveLength(31);
    expect(moverPeriodo('2026-12', 1)).toBe('2027-01');
    expect(moverPeriodo('2026-01', -1)).toBe('2025-12');
    expect(finDePeriodo('2028-02')).toBe('2028-02-29');
    expect(textoSemana('2026-12-28')).toBe('28 dic – 3 ene');
  });
});
