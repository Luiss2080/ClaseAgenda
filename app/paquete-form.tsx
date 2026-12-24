import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { ListaPagos } from '../src/components/alumno/Secciones';
import { CampoFecha } from '../src/components/clases/Datos';
import { HojaPago, type Cobro } from '../src/components/clases/HojaPago';
import { SaldoPaquete } from '../src/components/clases/SaldoPaquete';
import { Text } from '../src/components/Texto';
import {
  Aparece,
  BotonDegradado,
  BotonRedondo,
  Campo,
  Chips,
  EncabezadoApp,
  FilaCampos,
  Hoja,
  Pantalla,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { listarAlumnos } from '../src/db/alumnos';
import {
  borrarPaquete,
  editarPaquete,
  pagosDeAlumno,
  paquetesDelProfesor,
  venderPaquete,
} from '../src/db/paquetes';
import { numero, precioPorClase, validarPaquete, type ErroresPaquete } from '../src/lib/clases';
import { faltaPaquete } from '../src/lib/cobros';
import { formatearMonto, hoyISO, plural } from '../src/lib/format';
import { METODOS } from '../src/lib/mensajes';
import { espacios } from '../src/ui/tokens';

/** Valores sugeridos del paquete según lo que paga el alumno. */
const desdeAlumno = (a: { id: number; clases_paquete: number; precio_paquete: number }) => ({
  alumnoId: a.id,
  clases: String(a.clases_paquete || 8),
  precio: a.precio_paquete ? String(a.precio_paquete) : '',
  pago: a.precio_paquete ? String(a.precio_paquete) : '',
});

type Form = {
  alumnoId: number | null;
  clases: string;
  precio: string;
  vence: string;
  pago: string;
  metodo: string;
};

/** Vender un paquete (F2-T2) o corregirlo; al vender cubre las clases por cobrar (RP-02). */
export default function PaqueteForm() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, avisar, confirmar } = useDialogos();
  const p = useLocalSearchParams<{ id?: string; alumnoId?: string }>();
  const editando = p.id ? Number(p.id) : null;
  const uid = usuario?.id ?? 0;
  const hoy = hoyISO();
  const [form, setForm] = useState<Form>({
    alumnoId: p.alumnoId ? Number(p.alumnoId) : null,
    clases: '8',
    precio: '',
    vence: '',
    pago: '',
    metodo: 'efectivo',
  });
  const [errores, setErrores] = useState<ErroresPaquete>({});
  const [guardando, setGuardando] = useState(false);
  const [cobro, setCobro] = useState<Cobro | null>(null);
  // El formulario se llena una sola vez con lo cargado; volver a la pantalla no pisa lo que se escribió.
  const lleno = useRef(false);
  const { datos, recargar } = useCarga(async () => {
    const alumnos = (await listarAlumnos(db, uid)).filter(
      (a) => a.activo && a.modalidad === 'paquete',
    );
    const paquete = editando
      ? ((await paquetesDelProfesor(db, uid)).find((x) => x.id === editando) ?? null)
      : null;
    const pagos = paquete
      ? (await pagosDeAlumno(db, paquete.alumno_id)).filter((x) => x.paquete_id === paquete.id)
      : [];
    if (!lleno.current) {
      lleno.current = true;
      if (paquete)
        setForm((f) => ({
          ...f,
          alumnoId: paquete.alumno_id,
          clases: String(paquete.clases),
          precio: String(paquete.precio),
          vence: paquete.vence ?? '',
        }));
      else if (p.alumnoId) {
        const a = alumnos.find((x) => x.id === Number(p.alumnoId));
        if (a) setForm((f) => ({ ...f, ...desdeAlumno(a) }));
      }
    }
    return { alumnos, paquete, pagos };
  });
  const cambiar = (c: Partial<Form>) => setForm((f) => ({ ...f, ...c }));
  const alumno = datos?.alumnos.find((a) => a.id === form.alumnoId);
  const paquete = datos?.paquete;

  function elegirAlumno(id: number) {
    const a = datos?.alumnos.find((x) => x.id === id);
    if (a) cambiar(desdeAlumno(a));
  }

  async function guardar() {
    const e = validarPaquete(editando ? { ...form, pago: '' } : form, hoy);
    if (editando && paquete && (form.vence.trim() || null) === paquete.vence) delete e.vence;
    setErrores(e);
    if (Object.keys(e).length) return;
    setGuardando(true);
    try {
      if (editando) {
        await editarPaquete(db, uid, editando, form);
        toast({ texto: 'Paquete corregido', icono: 'checkmark-circle' });
      } else {
        const r = await venderPaquete(db, uid, form);
        toast({
          texto: r.asignadas
            ? `Paquete vendido · cubre ${plural(r.asignadas, 'clase por cobrar', 'clases por cobrar')}`
            : 'Paquete vendido',
          icono: 'ticket',
        });
      }
      volver(router)();
    } catch (err) {
      void avisar({
        titulo: 'No se pudo guardar',
        mensaje: err instanceof Error ? err.message : undefined,
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!editando) return;
    if (
      await confirmar({
        titulo: '¿Borrar el paquete?',
        mensaje: 'Se borran sus pagos y las clases que pagó quedan por cobrar.',
        icono: 'trash-outline',
        textoAceptar: 'Borrar',
        peligro: true,
      })
    ) {
      await borrarPaquete(db, uid, editando);
      toast({ texto: 'Paquete borrado', icono: 'trash' });
      volver(router)();
    }
  }

  const precio = numero(form.precio) ?? 0;
  const clases = Number(form.clases) || 0;
  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={editando ? 'Paquete' : 'Vender paquete'}
          subtitulo={paquete ? paquete.alumno : 'Clases pagadas por adelantado'}
          onAtras={volver(router)}
          acciones={
            editando ? (
              <BotonRedondo icono="trash-outline" etiqueta="Borrar paquete" onPress={borrar} />
            ) : undefined
          }
        />
      }
    >
      {paquete ? (
        <Aparece>
          <Hoja relleno={espacios.xl} curva className="gap-[12px]">
            <SaldoPaquete
              clases={paquete.clases}
              usadas={paquete.usadas}
              vence={paquete.vence}
              hoy={hoy}
              grande
            />
            {faltaPaquete(paquete) > 0 ? (
              <BotonDegradado
                texto={`Registrar pago (falta ${formatearMonto(faltaPaquete(paquete))})`}
                icono="cash"
                onPress={() =>
                  setCobro({
                    alumnoId: paquete.alumno_id,
                    alumno: paquete.alumno,
                    telefono: paquete.tutor_telefono ?? paquete.telefono,
                    concepto: 'paquete',
                    paqueteId: paquete.id,
                    sugerido: faltaPaquete(paquete),
                    maximo: faltaPaquete(paquete),
                  })
                }
              />
            ) : (
              <Text className="text-[14px] font-negrita text-exito dark:text-[#4ADE80]">
                Pagado por completo
              </Text>
            )}
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={1} className="gap-[12px]">
        {editando ? (
          <TituloSeccion titulo="Corregir" subtitulo="El saldo nunca queda negativo" />
        ) : null}
        <Hoja relleno={espacios.l} curva={!editando} className="gap-[16px]">
          {!editando ? (
            <View className="gap-[8px]">
              <Text className="text-[14px] font-extra text-tinta dark:text-noche-tinta">
                Alumno
              </Text>
              <Chips
                etiqueta="Alumno"
                valor={form.alumnoId}
                onCambiar={elegirAlumno}
                opciones={(datos?.alumnos ?? []).map((a) => ({ valor: a.id, texto: a.nombre }))}
              />
              {errores.alumno ? (
                <Text className="text-[13px] text-peligro dark:text-[#F87171]">
                  {errores.alumno}
                </Text>
              ) : null}
              {alumno?.por_cobrar ? (
                <Text className="text-[13px] font-negrita text-peligro dark:text-[#F87171]">
                  Tiene {plural(alumno.por_cobrar, 'clase por cobrar', 'clases por cobrar')}: este
                  paquete las cubre primero.
                </Text>
              ) : null}
            </View>
          ) : null}
          <FilaCampos>
            <Campo
              etiqueta="Clases"
              icono="ticket"
              placeholder="8"
              value={form.clases}
              onChangeText={(t) => cambiar({ clases: t })}
              error={errores.clases}
              keyboardType="number-pad"
              maxLength={3}
            />
            <Campo
              etiqueta="Precio"
              icono="cash"
              sufijo="Bs"
              placeholder="400"
              value={form.precio}
              onChangeText={(t) => cambiar({ precio: t })}
              error={errores.precio}
              keyboardType="decimal-pad"
              maxLength={8}
              ayuda={
                clases && precio
                  ? `${formatearMonto(precioPorClase({ clases, precio }))} por clase`
                  : undefined
              }
            />
          </FilaCampos>
          <CampoFecha
            etiqueta="Vence (opcional)"
            valor={form.vence}
            onCambiar={(v) => cambiar({ vence: v })}
            error={errores.vence}
            atajos="futuro"
            opcional
          />
          {!editando ? (
            <>
              <Campo
                etiqueta="Paga ahora"
                icono="wallet"
                sufijo="Bs"
                placeholder="0"
                value={form.pago}
                onChangeText={(t) => cambiar({ pago: t })}
                error={errores.pago}
                keyboardType="decimal-pad"
                maxLength={8}
                ayuda="Puede pagar una parte ahora y el resto después"
              />
              <Chips
                etiqueta="Método de pago"
                valor={form.metodo}
                onCambiar={(v) => cambiar({ metodo: v })}
                opciones={METODOS.map((m) => ({ valor: m.valor, texto: m.texto, icono: m.icono }))}
              />
            </>
          ) : null}
          <BotonDegradado
            texto={editando ? 'Guardar corrección' : 'Vender paquete'}
            icono="checkmark-circle"
            onPress={guardar}
            cargando={guardando}
          />
        </Hoja>
      </Aparece>

      {datos?.pagos.length ? (
        <Aparece indice={2} className="gap-[12px]">
          <TituloSeccion titulo="Pagos de este paquete" />
          <ListaPagos pagos={datos.pagos} />
        </Aparece>
      ) : null}
      <HojaPago cobro={cobro} onCerrar={() => setCobro(null)} alGuardar={recargar} />
    </Pantalla>
  );
}
