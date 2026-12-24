import type { SQLiteDatabase } from 'expo-sqlite';

import { asegurarAgenda, borrarClase, clasesEntre, guardarClase, guardarHorario } from '../agenda';
import { crearAlumno, darAccesoTutor, hijosDeTutor, listarAlumnos, obtenerAlumno } from '../alumnos';
import { marcarClase, reposiciones } from '../asistencia';
import { crearUsuario } from '../cuentas';
import { guardarNota, notaDeClase } from '../notas';
import { editarPaquete, mensualidades, paquetesDeAlumno, porRenovar, registrarPago, venderPaquete } from '../paquetes';
import { baseEnMemoria } from '../pruebas/baseMemoria';
import type { FormAlumno } from '../../lib/alumnos';

const FORM: FormAlumno = { nombre: 'Ana Rojas', telefono: '', materia: 'piano', nivel: '', modalidad: 'paquete', mensualidad: '', clasesPaquete: '4', precioPaquete: '200', tutorNombre: 'Rosa', tutorTelefono: '70000000', nota: '' };
const HOY = '2026-12-24';

async function preparar() {
  const db: SQLiteDatabase = baseEnMemoria();
  const prof = await crearUsuario(db, { usuario: 'profe', nombre: 'Profe', rol: 'profesor', clave: 'clave123' });
  const otro = await crearUsuario(db, { usuario: 'otro', nombre: 'Otro', rol: 'profesor', clave: 'clave123' });
  const ana = await crearAlumno(db, prof, FORM);
  return { db, prof, otro, ana };
}

async function claseEn(db: SQLiteDatabase, prof: number, alumnoId: number, fecha: string, hora = '15:00') {
  const r = await guardarClase(db, prof, { alumnoId, fecha, hora, duracion: 60, tema: '' }, true);
  if (!r.ok) throw new Error('no se creó');
  return r.id;
}

describe('flujos con la base real en memoria', () => {
  it('RP-01: el horario fijo avisa cruces y llena la agenda', async () => {
    const { db, prof, ana } = await preparar();
    const luis = await crearAlumno(db, prof, { ...FORM, nombre: 'Luis' });
    expect((await guardarHorario(db, prof, { alumnoId: ana, dia: 4, hora: '15:00', duracion: 60 }, false, HOY)).ok).toBe(true);
    const cruce = await guardarHorario(db, prof, { alumnoId: luis, dia: 4, hora: '15:30', duracion: 60 }, false, HOY);
    expect('cruces' in cruce && cruce.cruces[0].alumno).toBe('Ana Rojas');
    expect((await guardarHorario(db, prof, { alumnoId: luis, dia: 4, hora: '15:30', duracion: 60 }, true, HOY)).ok).toBe(true);
    await asegurarAgenda(db, prof, HOY, '2027-01-07', HOY);
    await asegurarAgenda(db, prof, HOY, '2027-01-07', HOY);
    const clases = await clasesEntre(db, { id: prof, rol: 'profesor' }, HOY, '2027-01-07');
    expect(clases).toHaveLength(6);
    await expect(borrarClase(db, prof, clases[0].id)).rejects.toThrow('horario fijo');
  });

  it('RP-02 y RP-06: descuenta, avisa renovar una vez y deja por cobrar sin saldo', async () => {
    const { db, prof, ana } = await preparar();
    await venderPaquete(db, prof, { alumnoId: ana, clases: '3', precio: '150', vence: '', pago: '150', metodo: 'efectivo' }, HOY);
    const ids = [];
    for (let i = 0; i < 4; i++) ids.push(await claseEn(db, prof, ana, `2026-12-0${i + 1}`));
    const r1 = await marcarClase(db, prof, ids[0], 'presente');
    expect(r1).toMatchObject({ saldo: 2, avisarRenovacion: { saldo: 2 } });
    const r2 = await marcarClase(db, prof, ids[1], 'presente');
    expect(r2.avisarRenovacion).toBeNull();
    await marcarClase(db, prof, ids[2], 'falta');
    const r4 = await marcarClase(db, prof, ids[3], 'presente');
    expect(r4.sinSaldo).toBe(true);
    expect((await obtenerAlumno(db, { id: prof, rol: 'profesor' }, ana, HOY))?.por_cobrar).toBe(1);
    const venta = await venderPaquete(db, prof, { alumnoId: ana, clases: '4', precio: '200', vence: '', pago: '', metodo: 'efectivo' }, HOY);
    expect(venta.asignadas).toBe(1);
    const paquetes = await paquetesDeAlumno(db, ana);
    expect(paquetes.find((p) => p.id === venta.id)?.usadas).toBe(1);
    await expect(editarPaquete(db, prof, paquetes.find((p) => p.id !== venta.id)!.id, { clases: '2', precio: '150', vence: '' })).rejects.toThrow('negativo');
    expect((await porRenovar(db, prof, HOY)).length).toBe(0);
  });

  it('RP-03: la falta avisada no descuenta y genera reposición', async () => {
    const { db, prof, ana } = await preparar();
    await venderPaquete(db, prof, { alumnoId: ana, clases: '4', precio: '200', vence: '', pago: '', metodo: 'efectivo' }, HOY);
    const c = await claseEn(db, prof, ana, '2026-12-20');
    const r = await marcarClase(db, prof, c, 'falta_avisada');
    expect(r).toMatchObject({ saldo: null, reposicion: true });
    const [repo] = await reposiciones(db, prof);
    expect(repo.clase_id).toBe(c);
    const nueva = await guardarClase(db, prof, { alumnoId: ana, fecha: '2026-12-27', hora: '10:00', duracion: 60, tema: '', reposicionId: repo.id });
    expect(nueva.ok).toBe(true);
    expect((await reposiciones(db, prof))[0].nueva_clase_id).toBe(nueva.ok ? nueva.id : -1);
    await expect(marcarClase(db, prof, c, 'presente')).rejects.toThrow('reposición programada');
    await borrarClase(db, prof, nueva.ok ? nueva.id : -1);
    expect((await reposiciones(db, prof))[0].nueva_clase_id).toBeNull();
    await marcarClase(db, prof, c, 'presente');
    expect(await reposiciones(db, prof)).toHaveLength(0);
  });

  it('RP-04: corregir la nota conserva la fecha de la clase', async () => {
    const { db, prof, ana } = await preparar();
    const c = await claseEn(db, prof, ana, '2026-12-10');
    expect(await guardarNota(db, prof, c, 'Escalas mayores', 3)).toBe('creada');
    expect(await guardarNota(db, prof, c, 'Escalas mayores y menores', 4)).toBe('corregida');
    const n = await notaDeClase(db, c);
    expect(n).toMatchObject({ fecha: '2026-12-10', texto: 'Escalas mayores y menores', valoracion: 4 });
    expect(n?.editado_en).toBeTruthy();
  });

  it('la mensualidad se cobra y el tutor solo ve a sus hijos', async () => {
    const { db, prof, otro, ana } = await preparar();
    const cami = await crearAlumno(db, prof, { ...FORM, nombre: 'Camila', modalidad: 'mensual', mensualidad: '300' });
    await registrarPago(db, prof, { alumnoId: cami, monto: '100', periodo: '2026-12', fecha: HOY, metodo: 'qr', paqueteId: null, nota: '' });
    const [m] = await mensualidades(db, prof, '2026-12', 5, HOY);
    expect(m).toMatchObject({ alumno: 'Camila', pagado: 100, falta: 200, estado: 'vencido' });
    const acceso = await darAccesoTutor(db, prof, ana, { usuario: 'rosa', clave: 'clave123', nombre: 'Rosa', telefono: null });
    expect(acceso.ok).toBe(true);
    const tutor = (await db.getFirstAsync<{ id: number }>("SELECT id FROM usuarios WHERE usuario = 'rosa'"))!.id;
    expect((await hijosDeTutor(db, tutor)).map((h) => h.nombre)).toEqual(['Ana Rojas']);
    expect(await obtenerAlumno(db, { id: tutor, rol: 'tutor' }, cami)).toBeNull();
    expect(await listarAlumnos(db, otro)).toEqual([]);
    await expect(registrarPago(db, otro, { alumnoId: cami, monto: '10', periodo: '2026-12', fecha: HOY, metodo: 'qr', paqueteId: null, nota: '' })).rejects.toThrow();
  });
});
