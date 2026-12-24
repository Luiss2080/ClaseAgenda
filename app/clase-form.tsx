import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { CamposBloque } from '../src/components/agenda/CamposBloque';
import { CampoFecha } from '../src/components/clases/Datos';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Chips, EncabezadoApp, Hoja, Pantalla, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { guardarClase, obtenerClase } from '../src/db/agenda';
import { listarAlumnos } from '../src/db/alumnos';
import { textoCruce, type ErroresHorario } from '../src/lib/agenda';
import { hoyISO } from '../src/lib/format';
import { espacios } from '../src/ui/tokens';

type Form = { alumnoId: number | null; fecha: string; hora: string; duracion: number; tema: string };

/** Clase suelta, reposición (RP-03) o cambio de una clase sin marcar; avisa los cruces (RP-01). */
export default function ClaseForm() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { confirmar, toast, avisar } = useDialogos();
  const p = useLocalSearchParams<{ id?: string; fecha?: string; alumnoId?: string; reposicionId?: string }>();
  const editando = p.id ? Number(p.id) : null;
  const reposicionId = p.reposicionId ? Number(p.reposicionId) : null;
  const uid = usuario?.id ?? 0;
  const [form, setForm] = useState<Form>({ alumnoId: p.alumnoId ? Number(p.alumnoId) : null, fecha: p.fecha && p.fecha >= hoyISO() ? p.fecha : hoyISO(), hora: '', duracion: 60, tema: '' });
  const [fija, setFija] = useState(false);
  const [errores, setErrores] = useState<ErroresHorario & { tema?: string }>({});
  const [guardando, setGuardando] = useState(false);
  const { datos } = useCarga(async () => (await listarAlumnos(db, uid)).filter((a) => a.activo));
  const cambiar = (c: Partial<Form>) => setForm((f) => ({ ...f, ...c }));

  useEffect(() => {
    if (!editando || !usuario) return;
    void obtenerClase(db, usuario, editando).then((c) => {
      if (!c) return;
      setFija(c.horario_id != null);
      setForm({ alumnoId: c.alumno_id, fecha: c.fecha, hora: c.hora, duracion: c.duracion_min, tema: c.tema ?? '' });
    });
  }, [db, editando, usuario]);

  async function guardar(forzar = false) {
    setGuardando(true);
    try {
      const r = await guardarClase(db, uid, { ...form, id: editando ?? undefined, reposicionId }, forzar);
      if (!r.ok && 'cruces' in r) {
        if (await confirmar({ titulo: 'Se cruza con otra clase', mensaje: `${textoCruce(r.cruces)} ¿La guardas igual?`, icono: 'warning-outline', textoAceptar: 'Guardar igual' })) return guardar(true);
        return;
      }
      if (!r.ok) {
        if (r.campo) setErrores({ [r.campo]: r.error });
        else void avisar({ titulo: 'No se pudo guardar', mensaje: r.error, tipo: 'error' });
        return;
      }
      toast({ texto: reposicionId ? 'Reposición programada' : editando ? 'Clase actualizada' : 'Clase agendada', icono: 'calendar' });
      if (editando) volver(router)();
      else router.replace(`/clase/${r.id}`);
    } finally {
      setGuardando(false);
    }
  }

  const titulo = reposicionId ? 'Programar reposición' : editando ? 'Cambiar clase' : 'Agendar clase';
  return (
    <Pantalla encabezado={<EncabezadoApp titulo={titulo} subtitulo={reposicionId ? 'No descuenta otra clase del paquete' : 'Una clase fuera del horario fijo'} onAtras={volver(router)} />}>
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-[16px]">
          {!editando && !reposicionId ? (
            <View className="gap-[8px]">
              <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">Alumno</Text>
              <Chips etiqueta="Alumno" valor={form.alumnoId} onCambiar={(v) => cambiar({ alumnoId: v })} opciones={(datos ?? []).map((a) => ({ valor: a.id, texto: a.nombre }))} />
              {errores.alumno ? <Text className="text-[13px] text-peligro dark:text-[#F87171]">{errores.alumno}</Text> : null}
            </View>
          ) : (
            <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">{(datos ?? []).find((a) => a.id === form.alumnoId)?.nombre ?? ''}</Text>
          )}
          {fija ? (
            <Text className="text-[13.5px] text-gris dark:text-noche-gris leading-[19px]">Es una clase de horario fijo: puedes cambiar la duración o el tema. Para otro día, cancélala y programa una reposición.</Text>
          ) : (
            <CampoFecha etiqueta="Fecha" valor={form.fecha} onCambiar={(v) => cambiar({ fecha: v })} error={errores.fecha} atajos="pronto" />
          )}
          <CamposBloque hora={form.hora} duracion={form.duracion} onHora={(h) => cambiar({ hora: h })} onDuracion={(d) => cambiar({ duracion: d })} errorHora={errores.hora} errorDuracion={errores.duracion} />
          <Campo etiqueta="Tema (opcional)" icono="bookmark" placeholder="Por ejemplo: repaso para el examen" value={form.tema} onChangeText={(t) => cambiar({ tema: t })} maxLength={80} />
          <BotonDegradado texto={titulo} icono="checkmark-circle" onPress={() => void guardar()} cargando={guardando} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}
