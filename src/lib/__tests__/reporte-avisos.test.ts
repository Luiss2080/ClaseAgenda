import { avisosProfesor, avisosTutor, recordatorios, sinLeer } from '../avisos';
import { armarReporte, htmlReporte, textoReporte, type DatosReporte } from '../reporte';

const base: DatosReporte = { alumno: 'Ana Rojas', materia: 'Piano', nivel: null, tutor: 'Rosa', profesor: 'Lucía', periodo: '2026-12', clases: [], notas: [], saldo: { quedan: 3, de: 8, vence: null }, pagado: 400 };

describe('reporte del mes', () => {
  it('cuenta la asistencia y el promedio del logro', () => {
    const r = armarReporte({
      ...base,
      clases: [
        { fecha: '2026-12-01', hora: '15:00', estado: 'presente', tema: null },
        { fecha: '2026-12-08', hora: '15:00', estado: 'presente', tema: null },
        { fecha: '2026-12-15', hora: '15:00', estado: 'falta_avisada', tema: null },
        { fecha: '2026-12-22', hora: '15:00', estado: 'falta', tema: null },
        { fecha: '2026-12-25', hora: '15:00', estado: 'libre', tema: null },
      ],
      notas: [
        { fecha: '2026-12-01', texto: 'Escalas', valoracion: 4, editado: false },
        { fecha: '2026-12-08', texto: 'Arpegios <b>', valoracion: 5, editado: true },
      ],
    });
    expect(r.dictadas).toBe(2);
    expect(r.asistencia).toBe(50);
    expect(r.promedio).toBe(4.5);
    expect(r.vacio).toBeNull();
    expect(htmlReporte(r)).toContain('Arpegios &lt;b&gt;');
    expect(textoReporte(r)).toContain('Ana');
  });

  it('RP-05: un período sin clases se explica', () => {
    const r = armarReporte({ ...base, clases: [{ fecha: '2026-12-25', hora: '10:00', estado: 'libre', tema: null }] });
    expect(r.vacio).toContain('Sin clases en el período');
    expect(r.asistencia).toBeNull();
  });
});

describe('avisos', () => {
  const datos = { porRenovar: [{ paqueteId: 7, alumnoId: 1, alumno: 'Ana', saldo: 1 }], cobros: [{ alumnoId: 2, alumno: 'Luis', periodo: '2026-12', falta: 300 }], sinMarcar: 2, reposiciones: [], clasesHoy: 3, consultas: [{ id: 4, tutor: 'Rosa', alumno: 'Ana', estado: 'abierto' as const }] };

  it('RP-06: el aviso de renovación usa la clave del paquete', () => {
    const lista = avisosProfesor(datos, '2026-12-24');
    expect(lista.map((a) => a.clave)).toEqual(expect.arrayContaining(['renovar:p7', 'cobro:a2:2026-12', 'sin_marcar:2026-12-24', 'hoy:2026-12-24', 'consulta:4']));
    expect(avisosProfesor(datos, '2026-12-25').filter((a) => a.clave === 'renovar:p7')).toHaveLength(1);
  });

  it('el tutor recibe el saldo bajo y las consultas respondidas', () => {
    const lista = avisosTutor({ hijos: [{ alumnoId: 1, nombre: 'Ana', paqueteId: 7, saldo: 2 }], proximas: [], notas: [], consultas: [{ id: 1, alumno: 'Ana', estado: 'resuelto' }] }, '2026-12-24');
    expect(lista.map((a) => a.clave)).toEqual(expect.arrayContaining(['saldo:p7', 'consulta:1:resuelto']));
    expect(sinLeer([{ leido_en: null }, { leido_en: 'x' }] as never)).toBe(1);
  });

  it('programa recordatorios: resumen diario o media hora antes', () => {
    const clases = [{ id: 1, alumno: 'Ana', fecha: '2026-12-24', hora: '15:00' }, { id: 2, alumno: 'Luis', fecha: '2026-12-24', hora: '00:10' }, { id: 3, alumno: 'Eva', fecha: '2027-01-30', hora: '10:00' }];
    expect(recordatorios(clases, 'profesor', '2026-12-24')).toEqual([expect.objectContaining({ fecha: '2026-12-24', hora: '07:30', titulo: 'Hoy tienes 2 clases' })]);
    expect(recordatorios(clases, 'tutor', '2026-12-24').map((r) => r.hora)).toEqual(['14:30', '00:00']);
  });
});
