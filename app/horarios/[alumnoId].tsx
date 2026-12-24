import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../../src/auth';
import { CamposBloque } from '../../src/components/agenda/CamposBloque';
import { AvatarAlumno } from '../../src/components/clases/AvatarAlumno';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, HojaApp, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../../src/components/ui';
import { useCarga, volver } from '../../src/components/useCarga';
import { usePaleta } from '../../src/components/vista';
import { borrarHorario, guardarHorario, horariosDelProfesor, type HorarioConAlumno } from '../../src/db/agenda';
import { listarAlumnos } from '../../src/db/alumnos';
import { DIAS_SEMANA, textoCruce, textoDia, textoRango, type Dia, type ErroresHorario } from '../../src/lib/agenda';
import { plural } from '../../src/lib/format';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Form = { id?: number; alumnoId: number | null; dia: Dia | null; hora: string; duracion: number };

/** Horario fijo (F2-T1): bloques semanales de un alumno, o de todos con «todos». Avisa los cruces (RP-01). */
export default function Horarios() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const pal = usePaleta();
  const { confirmar, toast, opciones } = useDialogos();
  const { alumnoId } = useLocalSearchParams<{ alumnoId: string }>();
  const todos = alumnoId === 'todos';
  const uid = usuario?.id ?? 0;
  const { datos, error, recargar } = useCarga(async () => {
    const [horarios, alumnos] = await Promise.all([horariosDelProfesor(db, uid), listarAlumnos(db, uid)]);
    return { horarios: todos ? horarios : horarios.filter((h) => h.alumno_id === Number(alumnoId)), alumnos: alumnos.filter((a) => a.activo) };
  });
  const [form, setForm] = useState<Form | null>(null);
  const [errores, setErrores] = useState<ErroresHorario>({});
  const [guardando, setGuardando] = useState(false);
  const alumno = datos?.alumnos.find((a) => a.id === Number(alumnoId));

  function nuevo() {
    setErrores({});
    setForm({ alumnoId: todos ? null : Number(alumnoId), dia: null, hora: '', duracion: 60 });
  }

  async function guardar(forzar = false) {
    if (!form) return;
    setGuardando(true);
    try {
      const r = await guardarHorario(db, uid, form, forzar);
      if (!r.ok && 'cruces' in r) {
        if (await confirmar({ titulo: 'Se cruza con otra clase', mensaje: `${textoCruce(r.cruces)} ¿La guardas igual?`, icono: 'warning-outline', textoAceptar: 'Guardar igual' })) return guardar(true);
        return;
      }
      if (!r.ok) return setErrores({ [r.campo ?? 'hora']: r.error });
      setForm(null);
      toast({ texto: form.id ? 'Horario actualizado' : 'Horario agregado: ya está en la agenda', icono: 'calendar' });
      void recargar();
    } finally {
      setGuardando(false);
    }
  }

  function menu(h: HorarioConAlumno) {
    opciones(`${textoDia(h.dia)} ${textoRango(h.hora, h.duracion)}`, [
      { icono: 'create', texto: 'Cambiar día u hora', detalle: 'Desde hoy en adelante', onPress: () => { setErrores({}); setForm({ id: h.id, alumnoId: h.alumno_id, dia: h.dia as Dia, hora: h.hora, duracion: h.duracion }); } },
      {
        icono: 'trash',
        texto: 'Quitar del horario',
        detalle: 'Las clases ya marcadas quedan en el historial',
        peligro: true,
        onPress: async () => {
          if (await confirmar({ titulo: '¿Quitar este bloque?', mensaje: 'Se borran sus clases futuras sin marcar.', icono: 'trash-outline', textoAceptar: 'Quitar', peligro: true })) {
            await borrarHorario(db, uid, h.id);
            toast({ texto: 'Bloque quitado', icono: 'trash' });
            void recargar();
          }
        },
      },
    ]);
  }

  const porDia = DIAS_SEMANA.map((d) => ({ ...d, bloques: (datos?.horarios ?? []).filter((h) => h.dia === d.valor) })).filter((d) => d.bloques.length);

  return (
    <Pantalla encabezado={<EncabezadoApp titulo={todos ? 'Horario de la semana' : 'Horario fijo'} subtitulo={todos ? 'Todos tus bloques fijos' : (alumno?.nombre ?? 'Cargando…')} onAtras={volver(router)} acciones={<BotonRedondo icono="add" etiqueta="Agregar bloque" onPress={nuevo} />} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !porDia.length ? (
        <Aviso titulo="Sin horario fijo" mensaje="Agrega los días y horas de cada semana: la agenda se llena sola con las próximas 5 semanas." imagen={imagenes.ilustraciones.agenda} accion="Agregar bloque" iconoAccion="add-circle-outline" onAccion={nuevo} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} curva className="gap-[6px]">
              <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">{plural(datos.horarios.length, 'bloque por semana', 'bloques por semana')}</Text>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris leading-[19px]">Cada bloque genera sus clases en la agenda. Para un cambio de un solo día, cancela esa clase y agenda una reposición.</Text>
            </Hoja>
          </Aparece>
          {porDia.map((d, i) => (
            <Aparece key={d.valor} indice={i + 1} className="gap-[10px]">
              <TituloSeccion titulo={d.texto} />
              <Hoja relleno={espacios.m}>
                {d.bloques.map((h, j) => (
                  <View key={h.id}>
                    {j ? <Separador /> : null}
                    <Pulsa onPress={() => menu(h)} accessibilityLabel={`${h.alumno}, ${textoRango(h.hora, h.duracion)}`} className="flex-row items-center gap-[12px] p-[8px] min-h-[60px]">
                      <AvatarAlumno nombre={h.alumno} materia={h.materia} tamano={40} />
                      <View className="flex-1">
                        <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">{textoRango(h.hora, h.duracion)}</Text>
                        <Text className="text-[13px] text-gris dark:text-noche-gris">{h.alumno}</Text>
                      </View>
                      <Ionicons name="ellipsis-vertical" size={18} color={pal.gris} />
                    </Pulsa>
                  </View>
                ))}
              </Hoja>
            </Aparece>
          ))}
        </>
      )}

      <HojaApp visible={!!form} titulo={form?.id ? 'Cambiar bloque' : 'Nuevo bloque fijo'} subtitulo="Se repite cada semana" onCerrar={() => setForm(null)}>
        {form ? (
          <View className="gap-[16px] pt-[12px]">
            {todos && !form.id ? (
              <View className="gap-[8px]">
                <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Alumno</Text>
                <Chips etiqueta="Alumno" valor={form.alumnoId} onCambiar={(v) => setForm({ ...form, alumnoId: v })} opciones={(datos?.alumnos ?? []).map((a) => ({ valor: a.id, texto: a.nombre.split(' ')[0] }))} />
                {errores.alumno ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errores.alumno}</Text> : null}
              </View>
            ) : null}
            <View className="gap-[8px]">
              <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Día</Text>
              <Chips<Dia> etiqueta="Día de la semana" valor={form.dia} onCambiar={(v) => setForm({ ...form, dia: v })} opciones={DIAS_SEMANA.map((d) => ({ valor: d.valor, texto: d.corto }))} />
              {errores.dia ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errores.dia}</Text> : null}
            </View>
            <CamposBloque hora={form.hora} duracion={form.duracion} onHora={(h) => setForm({ ...form, hora: h })} onDuracion={(d) => setForm({ ...form, duracion: d })} errorHora={errores.hora} errorDuracion={errores.duracion} />
            <BotonDegradado texto="Guardar bloque" icono="checkmark-circle" onPress={() => void guardar()} cargando={guardando} />
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}
