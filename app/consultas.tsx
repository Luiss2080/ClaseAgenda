import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { HojaAtenderConsulta, type Atencion } from '../src/components/consultas/HojaAtenderConsulta';
import { HojaNuevaConsulta, type FormConsulta } from '../src/components/consultas/HojaNuevaConsulta';
import { PASOS, Seguimiento } from '../src/components/consultas/Seguimiento';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, Insignia, Pantalla, Pulsa, Rejilla, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { usePaleta } from '../src/components/vista';
import { hijosDeTutor } from '../src/db/alumnos';
import { borrarConsulta, cambiarEstadoConsulta, consultasDe, crearConsulta, type Consulta } from '../src/db/extras';
import { ESTADOS_CONSULTA, textoTema, validarConsulta, type EstadoConsulta } from '../src/lib/ayuda';
import { cuando } from '../src/lib/fechas';
import { diaLocal, hoyISO } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';

type Filtro = 'todos' | EstadoConsulta;

/** Consultas: el tutor le escribe al profesor y sigue el estado; el profesor las revisa y responde. */
export default function Consultas() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast, confirmar, opciones } = useDialogos();
  const pal = usePaleta();
  const profesor = usuario?.rol === 'profesor';
  const uid = usuario?.id ?? 0;
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => ({
    consultas: await consultasDe(db, uid, profesor ? 'profesor' : 'tutor'),
    hijos: profesor ? [] : (await hijosDeTutor(db, uid)).map((h) => ({ id: h.id, nombre: h.nombre.split(' ')[0] })),
  }));
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [form, setForm] = useState<FormConsulta | null>(null);
  const [errores, setErrores] = useState<ReturnType<typeof validarConsulta>>({});
  const [enviando, setEnviando] = useState(false);
  const [atender, setAtender] = useState<Atencion | null>(null);
  const hoy = hoyISO();

  const todas = datos?.consultas ?? [];
  const lista = todas.filter((c) => filtro === 'todos' || c.estado === filtro);
  const contar = (e: EstadoConsulta) => todas.filter((c) => c.estado === e).length;

  function nueva() {
    setErrores({});
    setForm({ alumnoId: datos?.hijos.length === 1 ? datos.hijos[0].id : null, tema: '', detalle: '' });
  }

  async function enviar() {
    if (!form) return;
    const e = validarConsulta(form);
    setErrores(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    try {
      await crearConsulta(db, uid, form);
      setForm(null);
      toast({ texto: 'Consulta enviada al profesor', icono: 'paper-plane' });
      void recargar();
    } catch (err) {
      setErrores({ detalle: err instanceof Error ? err.message : 'No se pudo enviar' });
    } finally {
      setEnviando(false);
    }
  }

  async function avanzar(c: Consulta, nuevo: EstadoConsulta, respuesta = '') {
    try {
      await cambiarEstadoConsulta(db, uid, c.id, nuevo, respuesta);
      setAtender(null);
      toast({ texto: nuevo === 'resuelto' ? 'Consulta respondida' : 'Marcada en revisión', icono: 'checkmark-circle' });
      void recargar();
    } catch (err) {
      setAtender((a) => (a ? { ...a, error: err instanceof Error ? err.message : 'No se pudo guardar' } : a));
    }
  }

  function menu(c: Consulta) {
    if (profesor) {
      setAtender({ consulta: c, respuesta: c.respuesta ?? '' });
      return;
    }
    if (c.estado !== 'abierto') {
      opciones(textoTema(c.tema), [{ icono: 'information-circle', texto: ESTADOS_CONSULTA[c.estado].texto, detalle: 'Ya no se puede retirar' }]);
      return;
    }
    opciones(textoTema(c.tema), [
      {
        icono: 'trash',
        texto: 'Retirar la consulta',
        detalle: 'Todavía no se revisó',
        peligro: true,
        onPress: async () => {
          if (await confirmar({ titulo: '¿Retirar la consulta?', mensaje: 'El profesor ya no la va a ver.', icono: 'trash-outline', textoAceptar: 'Retirar', peligro: true })) {
            await borrarConsulta(db, uid, c.id);
            toast({ texto: 'Consulta retirada', icono: 'trash' });
            void recargar();
          }
        },
      },
    ]);
  }

  return (
    <Pantalla
      encabezado={
        <EncabezadoApp
          titulo={profesor ? 'Consultas' : 'Mis consultas'}
          subtitulo={datos ? (profesor ? `${contar('abierto')} sin revisar` : 'Sigue el estado de cada una') : 'Cargando…'}
          onAtras={profesor ? volver(router) : undefined}
          acciones={!profesor ? <BotonRedondo icono="add" etiqueta="Nueva consulta" onPress={nueva} /> : undefined}
        />
      }
      barra={profesor ? undefined : 'consultas'}
      refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}
    >
      {todas.length ? (
        <Aparece>
          <Hoja>
            <Chips<Filtro>
              etiqueta="Filtrar por estado"
              valor={filtro}
              onCambiar={setFiltro}
              opciones={[{ valor: 'todos', texto: 'Todas', contador: todas.length }, ...PASOS.map((e) => ({ valor: e, texto: ESTADOS_CONSULTA[e].texto, contador: contar(e) }))]}
            />
          </Hoja>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !lista.length ? (
        <Aviso
          titulo={todas.length ? 'Nada con ese estado' : profesor ? 'Sin consultas' : 'No enviaste consultas'}
          mensaje={profesor ? 'Cuando un tutor te consulte por un horario, una reposición o un pago, lo verás aquí.' : '¿Quieres cambiar un horario o reponer una clase? Escríbele al profesor.'}
          imagen={imagenes.vacios.ayuda}
          accion={!profesor && datos.hijos.length ? 'Nueva consulta' : undefined}
          iconoAccion="add-circle-outline"
          onAccion={nueva}
        />
      ) : (
        <Rejilla>
          {lista.map((c, i) => {
            const e = ESTADOS_CONSULTA[c.estado];
            return (
              <Aparece key={c.id} indice={i + 1}>
                <Pulsa onPress={() => menu(c)} accessibilityLabel={`${textoTema(c.tema)}, ${c.alumno}, ${e.texto}`} className="bg-white dark:bg-noche-superficie rounded-tarjeta p-[16px] gap-[12px] shadow-hoja">
                  <View className="flex-row items-start gap-[12px]">
                    <View className="flex-1 gap-[2px]">
                      <Text className="text-[16px] font-extra text-tinta dark:text-noche-tinta">{textoTema(c.tema)}</Text>
                      <Text className="text-[13px] text-gris dark:text-noche-gris">
                        {profesor ? `${c.tutor} · ` : ''}
                        {c.alumno} · {cuando(diaLocal(c.creado_en), hoy)}
                      </Text>
                    </View>
                    <Insignia texto={e.texto} tono={e.tono} icono={e.icono as keyof typeof Ionicons.glyphMap} />
                  </View>
                  <Text className="text-[14.5px] text-tinta dark:text-noche-tinta leading-[20px]">{c.detalle}</Text>
                  <Seguimiento estado={c.estado} />
                  {c.respuesta ? (
                    <View className="flex-row gap-[8px] bg-crema dark:bg-noche-suave rounded-campo p-[12px]">
                      <Ionicons name="chatbubble-ellipses" size={16} color={pal.marca} />
                      <Text className="flex-1 text-[14px] text-tinta dark:text-noche-tinta leading-[19px]">
                        <Text className="font-extra">Respuesta: </Text>
                        {c.respuesta}
                      </Text>
                    </View>
                  ) : null}
                  {profesor && c.estado !== 'resuelto' ? <Text className="text-[13.5px] font-extra text-marca dark:text-noche-marca">Toca para responder</Text> : null}
                </Pulsa>
              </Aparece>
            );
          })}
        </Rejilla>
      )}

      <HojaNuevaConsulta form={form} setForm={setForm} errores={errores} enviando={enviando} onEnviar={enviar} hijos={datos?.hijos ?? []} />
      <HojaAtenderConsulta atender={atender} setAtender={setAtender} onAvanzar={avanzar} />
    </Pantalla>
  );
}
