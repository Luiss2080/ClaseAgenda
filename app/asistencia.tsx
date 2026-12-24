import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarAlumno } from '../src/components/clases/AvatarAlumno';
import { TarjetaClase } from '../src/components/clases/TarjetaClase';
import { useMarcar } from '../src/components/clases/useMarcar';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Rejilla, TituloSeccion, useDialogos } from '../src/components/ui';
import { useCarga } from '../src/components/useCarga';
import { asegurarAgenda, clasesEntre } from '../src/db/agenda';
import { marcarVarias, reposiciones, sinMarcar } from '../src/db/asistencia';
import { textoRango } from '../src/lib/agenda';
import { ESTADOS_CLASE } from '../src/lib/clases';
import { cuando, fechaMedia } from '../src/lib/fechas';
import { hoyISO, plural } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

type Vista = 'marcar' | 'reposiciones';

/** Marcar asistencia (HU-03): hoy y lo atrasado, con marcado en lote, y las reposiciones pendientes. */
export default function Asistencia() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { confirmar, toast } = useDialogos();
  const hoy = hoyISO();
  const uid = usuario?.id ?? 0;
  const [vista, setVista] = useState<Vista>('marcar');
  const [elegidas, setElegidas] = useState<number[]>([]);
  const { datos, error, recargar, refrescar, refrescando } = useCarga(async () => {
    await asegurarAgenda(db, uid, hoy, hoy);
    const [deHoy, atrasadas, repos] = await Promise.all([clasesEntre(db, { id: uid, rol: 'profesor' }, hoy, hoy), sinMarcar(db, uid), reposiciones(db, uid)]);
    return { deHoy, atrasadas, repos };
  });
  const abrirMarcar = useMarcar(() => void recargar());
  const pendientesHoy = datos?.deHoy.filter((c) => c.estado === 'pendiente') ?? [];
  const todas = [...(datos?.atrasadas ?? []), ...pendientesHoy];

  const alternar = (id: number) => setElegidas((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  async function marcarLote() {
    const ids = elegidas.length ? elegidas : todas.map((c) => c.id);
    if (!ids.length) return;
    if (!(await confirmar({ titulo: `Marcar ${plural(ids.length, 'clase', 'clases')} como presente`, mensaje: 'Cada una descuenta del paquete de su alumno. Puedes cambiar cualquiera después.', icono: 'checkmark-done', textoAceptar: 'Marcar presentes' }))) return;
    const r = await marcarVarias(db, uid, ids, 'presente');
    setElegidas([]);
    void recargar();
    const sinSaldo = r.filter((x) => x.sinSaldo).length;
    toast({ texto: `${plural(ids.length, 'clase marcada', 'clases marcadas')}${sinSaldo ? ` · ${sinSaldo} por cobrar` : ''}`, icono: 'checkmark-done' });
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Marcar asistencia" subtitulo={datos ? `${plural(todas.length, 'clase sin marcar', 'clases sin marcar')}` : 'Cargando…'} />} barra="asistencia" refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      <Aparece>
        <Hoja relleno={espacios.l} curva className="gap-[12px]">
          <Chips<Vista> etiqueta="Sección" valor={vista} onCambiar={setVista} opciones={[{ valor: 'marcar', texto: 'Por marcar', icono: 'checkbox', contador: todas.length }, { valor: 'reposiciones', texto: 'Reposiciones', icono: 'refresh', contador: datos?.repos.filter((r) => !r.nueva_clase_id).length }]} />
          <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">
            {vista === 'marcar' ? 'Presente y falta sin aviso descuentan. Falta con aviso y cancelada generan reposición.' : 'Clases que se reponen en otro día sin descontar otra del paquete.'}
          </Text>
        </Hoja>
      </Aparece>

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : vista === 'marcar' ? (
        <>
          {todas.length ? (
            <Aparece indice={1}>
              <BotonDegradado texto={elegidas.length ? `Marcar ${elegidas.length} como presente` : 'Marcar todas como presente'} icono="checkmark-done" onPress={marcarLote} />
            </Aparece>
          ) : null}
          {[
            { titulo: 'Hoy', lista: datos.deHoy, vacio: 'No hay clases hoy.' },
            { titulo: 'Atrasadas', lista: datos.atrasadas, vacio: '' },
          ].map((g, i) =>
            g.lista.length || g.vacio ? (
              <Aparece key={g.titulo} indice={i + 2} className="gap-[12px]">
                <TituloSeccion titulo={g.titulo} subtitulo={g.titulo === 'Atrasadas' ? 'Clases pasadas sin marcar' : undefined} />
                {g.lista.length ? (
                  <Rejilla>
                    {g.lista.map((c) => (
                      <TarjetaClase key={c.id} clase={c} conFecha={g.titulo === 'Atrasadas' ? cuando(c.fecha, hoy) : undefined} onPress={() => abrirMarcar(c)} onMarcar={() => abrirMarcar(c)} elegida={elegidas.includes(c.id)} onElegir={c.estado === 'pendiente' ? () => alternar(c.id) : undefined} />
                    ))}
                  </Rejilla>
                ) : (
                  <Text className="text-[14px] text-gris dark:text-noche-gris px-[4px]">{g.vacio}</Text>
                )}
              </Aparece>
            ) : null,
          )}
          {!todas.length ? <Aviso titulo="Todo al día" mensaje="No hay clases pendientes de marcar." imagen={imagenes.ilustraciones.asistencia} /> : null}
        </>
      ) : datos.repos.length ? (
        <Rejilla>
          {datos.repos.map((r, i) => (
            <Aparece key={r.id} indice={i + 1}>
              <Hoja relleno={espacios.l} className="gap-[10px]">
                <View className="flex-row items-center gap-[12px]">
                  <AvatarAlumno nombre={r.alumno} materia={r.materia} tamano={44} />
                  <View className="flex-1">
                    <Text className="text-[15.5px] font-extra text-tinta dark:text-noche-tinta">{r.alumno}</Text>
                    <Text className="text-[13px] text-gris dark:text-noche-gris">
                      {ESTADOS_CLASE[r.estado as keyof typeof ESTADOS_CLASE]?.texto ?? r.estado} · {fechaMedia(r.fecha)} {textoRango(r.hora, r.duracion_min)}
                    </Text>
                  </View>
                </View>
                {r.nueva_clase_id ? (
                  <BotonDegradado texto={`Programada ${r.programada ? cuando(r.programada, hoy) : ''}`} icono="calendar" variante="contorno" onPress={() => router.push(`/clase/${r.nueva_clase_id}`)} />
                ) : (
                  <BotonDegradado texto="Programar reposición" icono="calendar" onPress={() => router.push(`/clase-form?alumnoId=${r.alumno_id}&reposicionId=${r.id}`)} />
                )}
              </Hoja>
            </Aparece>
          ))}
        </Rejilla>
      ) : (
        <Aviso titulo="Sin reposiciones" mensaje="Cuando una clase se avise o la canceles, aparecerá aquí para reponerla." imagen={imagenes.vacios.clases} />
      )}
    </Pantalla>
  );
}
