import { filtrarAlumnos, iniciales, saldoAlumno, validarAlumno, valoresAlumno, type AlumnoResumen, type FormAlumno } from '../alumnos';

const alumno = (id: number, nombre: string, extra: Partial<AlumnoResumen> = {}): AlumnoResumen => ({
  id, nombre, telefono: null, materia: 'piano', mensualidad: 0, profesor_id: 1, tutor_id: null, tutor_nombre: null, tutor_telefono: null, nivel: null, modalidad: 'paquete', clases_paquete: 8, precio_paquete: 400, nota: null, activo: 1, favorito: 0, creado_en: null,
  paquete_id: 1, paquete_clases: 8, paquete_usadas: 2, paquete_vence: null, por_cobrar: 0, proxima_fecha: null, proxima_hora: null, horarios: 1, tutor_usuario: null, ...extra,
});

const form: FormAlumno = { nombre: 'Ana Rojas', telefono: '', materia: 'piano', nivel: '', modalidad: 'paquete', mensualidad: '', clasesPaquete: '8', precioPaquete: '400', tutorNombre: '', tutorTelefono: '', nota: '' };

describe('alumnos', () => {
  it('valida según la modalidad', () => {
    expect(validarAlumno(form)).toEqual({});
    expect(validarAlumno({ ...form, nombre: ' ', materia: '' })).toMatchObject({ nombre: 'Completa este campo', materia: 'Elige la materia' });
    expect(validarAlumno({ ...form, modalidad: 'mensual', mensualidad: '0' }).mensualidad).toBe('Escribe un monto mayor a cero');
    expect(valoresAlumno({ ...form, modalidad: 'mensual', mensualidad: '350,5' })).toMatchObject({ mensualidad: 350.5, precio_paquete: 0 });
  });

  it('filtra, busca sin tildes y ordena', () => {
    const lista = [
      alumno(1, 'Martín López', { favorito: 1 }),
      alumno(2, 'Ana Pérez', { paquete_usadas: 7 }),
      alumno(3, 'Íñigo Suárez', { activo: 0 }),
      alumno(4, 'Camila Ríos', { modalidad: 'mensual', paquete_id: null, por_cobrar: 1 }),
    ];
    expect(filtrarAlumnos(lista, { busqueda: '', filtro: 'activos', orden: 'nombre' }).map((a) => a.id)).toEqual([1, 2, 4]);
    expect(filtrarAlumnos(lista, { busqueda: 'perez', filtro: 'activos', orden: 'nombre' }).map((a) => a.id)).toEqual([2]);
    expect(filtrarAlumnos(lista, { busqueda: '', filtro: 'por_renovar', orden: 'nombre' }).map((a) => a.id)).toEqual([2]);
    expect(filtrarAlumnos(lista, { busqueda: '', filtro: 'archivados', orden: 'nombre' }).map((a) => a.id)).toEqual([3]);
    expect(filtrarAlumnos(lista, { busqueda: '', filtro: 'por_cobrar', orden: 'nombre' }).map((a) => a.id)).toEqual([4]);
    expect(filtrarAlumnos(lista, { busqueda: '', filtro: 'activos', orden: 'saldo' })[0].id).toBe(2);
    expect(saldoAlumno(lista[1])).toBe(1);
    expect(iniciales('ana maría rojas')).toBe('AM');
  });

  it('una lista de 1.000 alumnos se filtra rápido', () => {
    const mil = Array.from({ length: 1000 }, (_, i) => alumno(i + 1, `Alumno ${i}`));
    const t = Date.now();
    expect(filtrarAlumnos(mil, { busqueda: 'alumno 99', filtro: 'activos', orden: 'nombre' }).length).toBe(11);
    expect(Date.now() - t).toBeLessThan(300);
  });
});
