import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { SelectorMateria } from '../src/components/clases/SelectorMateria';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, FilaCampos, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { volver } from '../src/components/useCarga';
import { actualizarAlumno, crearAlumno, obtenerAlumno } from '../src/db/alumnos';
import { validarAlumno, type ErroresAlumno, type FormAlumno } from '../src/lib/alumnos';
import { MODALIDADES, type Modalidad } from '../src/lib/cobros';
import { espacios } from '../src/ui/tokens';

const VACIO: FormAlumno = { nombre: '', telefono: '', materia: '', nivel: '', modalidad: 'paquete', mensualidad: '', clasesPaquete: '8', precioPaquete: '', tutorNombre: '', tutorTelefono: '', nota: '' };

/** Alta y edición de un alumno (F1-T2): datos, materia, modalidad de cobro y tutor. */
export default function AlumnoForm() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, avisar } = useDialogos();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editando = id ? Number(id) : null;
  const [form, setForm] = useState<FormAlumno>(VACIO);
  const [errores, setErrores] = useState<ErroresAlumno>({});
  const [guardando, setGuardando] = useState(false);
  const cambiar = (c: Partial<FormAlumno>) => setForm((f) => ({ ...f, ...c }));

  useEffect(() => {
    if (!editando || !usuario) return;
    void obtenerAlumno(db, usuario, editando).then((a) => {
      if (!a) return;
      setForm({
        nombre: a.nombre,
        telefono: a.telefono ?? '',
        materia: a.materia ?? '',
        nivel: a.nivel ?? '',
        modalidad: a.modalidad,
        mensualidad: a.mensualidad ? String(a.mensualidad) : '',
        clasesPaquete: String(a.clases_paquete || 8),
        precioPaquete: a.precio_paquete ? String(a.precio_paquete) : '',
        tutorNombre: a.tutor_nombre ?? '',
        tutorTelefono: a.tutor_telefono ?? '',
        nota: a.nota ?? '',
      });
    });
  }, [db, editando, usuario]);

  async function guardar() {
    if (!usuario) return;
    const e = validarAlumno(form);
    setErrores(e);
    if (Object.keys(e).length) {
      void avisar({ titulo: 'Revisa el formulario', mensaje: 'Hay campos marcados en rojo.', tipo: 'aviso' });
      return;
    }
    setGuardando(true);
    try {
      if (editando) {
        await actualizarAlumno(db, usuario.id, editando, form);
        toast({ texto: 'Cambios guardados', icono: 'checkmark-circle' });
        volver(router)();
      } else {
        const nuevo = await crearAlumno(db, usuario.id, form);
        toast({ texto: `${form.nombre.trim().split(' ')[0]} agregado. Ponle su horario`, icono: 'person-add' });
        router.replace(`/horarios/${nuevo}`);
      }
    } catch (err) {
      void avisar({ titulo: 'No se pudo guardar', mensaje: err instanceof Error ? err.message : undefined, tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo={editando ? 'Editar alumno' : 'Nuevo alumno'} subtitulo="Datos, materia y forma de cobro" onAtras={volver(router)} />}>
        <Aparece>
          <Hoja relleno={espacios.l} curva className="gap-[16px]">
            <Campo etiqueta="Nombre del alumno" icono="person" placeholder="Por ejemplo: Ana Rojas" value={form.nombre} onChangeText={(t) => cambiar({ nombre: t })} error={errores.nombre} maxLength={60} autoCapitalize="words" />
            <FilaCampos>
              <Campo etiqueta="Nivel o curso (opcional)" icono="school" placeholder="Por ejemplo: 3.º de secundaria" value={form.nivel} onChangeText={(t) => cambiar({ nivel: t })} error={errores.nivel} maxLength={40} />
              <Campo etiqueta="Celular del alumno (opcional)" icono="call" placeholder="70000000" value={form.telefono} onChangeText={(t) => cambiar({ telefono: t })} error={errores.telefono} keyboardType="phone-pad" maxLength={15} />
            </FilaCampos>
            <SelectorMateria valor={form.materia} onCambiar={(v) => cambiar({ materia: v })} error={errores.materia} />
          </Hoja>
        </Aparece>

        <Aparece indice={1} className="gap-[12px]">
          <TituloSeccion titulo="Cómo paga" subtitulo="Puedes cambiarlo cuando quieras" />
          <Hoja relleno={espacios.l} className="gap-[16px]">
            <Chips<Modalidad> etiqueta="Modalidad" valor={form.modalidad} onCambiar={(v) => cambiar({ modalidad: v })} opciones={MODALIDADES.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono as 'ticket' }))} />
            <Text className="text-[13px] text-gris dark:text-noche-gris">{MODALIDADES.find((m) => m.valor === form.modalidad)?.detalle}</Text>
            {form.modalidad === 'mensual' ? (
              <Campo etiqueta="Cuota mensual" icono="cash" placeholder="350" sufijo="Bs" value={form.mensualidad} onChangeText={(t) => cambiar({ mensualidad: t })} error={errores.mensualidad} keyboardType="decimal-pad" maxLength={8} />
            ) : (
              <FilaCampos>
                <Campo etiqueta="Clases por paquete" icono="ticket" placeholder="8" value={form.clasesPaquete} onChangeText={(t) => cambiar({ clasesPaquete: t })} error={errores.clasesPaquete} keyboardType="number-pad" maxLength={3} />
                <Campo etiqueta="Precio del paquete" icono="cash" placeholder="400" sufijo="Bs" value={form.precioPaquete} onChangeText={(t) => cambiar({ precioPaquete: t })} error={errores.precioPaquete} keyboardType="decimal-pad" maxLength={8} />
              </FilaCampos>
            )}
          </Hoja>
        </Aparece>

        <Aparece indice={2} className="gap-[12px]">
          <TituloSeccion titulo="Tutor" subtitulo="Madre, padre o encargado (opcional)" />
          <Hoja relleno={espacios.l} className="gap-[16px]">
            <FilaCampos>
              <Campo etiqueta="Nombre del tutor" icono="people" placeholder="Por ejemplo: Rosa Pérez" value={form.tutorNombre} onChangeText={(t) => cambiar({ tutorNombre: t })} error={errores.tutorNombre} maxLength={60} autoCapitalize="words" />
              <Campo etiqueta="Celular del tutor" icono="logo-whatsapp" placeholder="70000000" value={form.tutorTelefono} onChangeText={(t) => cambiar({ tutorTelefono: t })} error={errores.tutorTelefono} keyboardType="phone-pad" maxLength={15} />
            </FilaCampos>
            <Campo etiqueta="Nota privada (opcional)" icono="document-text" placeholder="Por ejemplo: prefiere ejercicios prácticos" value={form.nota} onChangeText={(t) => cambiar({ nota: t })} error={errores.nota} multiline maxLength={300} />
          </Hoja>
        </Aparece>

        <View className="gap-[8px]">
          <BotonDegradado texto={editando ? 'Guardar cambios' : 'Agregar alumno'} icono="checkmark-circle" onPress={guardar} cargando={guardando} />
          {!editando ? <Text className="text-center text-[12.5px] text-gris dark:text-noche-gris">Después le pones su horario fijo de la semana.</Text> : null}
        </View>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
