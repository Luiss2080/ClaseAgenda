import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { AvatarAlumno } from '../src/components/clases/AvatarAlumno';
import { SaldoPaquete } from '../src/components/clases/SaldoPaquete';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, Hoja, Pantalla, Rejilla, useDialogos } from '../src/components/ui';
import { useCarga, volver } from '../src/components/useCarga';
import { marcarOfrecido, porRenovar, type PorRenovar } from '../src/db/paquetes';
import { abrirWhatsapp } from '../src/lib/compartir';
import { fechaMedia } from '../src/lib/fechas';
import { diaLocal, hoyISO, plural } from '../src/lib/format';
import { textoMateria } from '../src/lib/materias';
import { textoRenovacion } from '../src/lib/mensajes';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Por renovar (HU-06): alumnos con dos clases o menos, con el ofrecimiento listo para WhatsApp. */
export default function Renovar() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { toast } = useDialogos();
  const hoy = hoyISO();
  const uid = usuario?.id ?? 0;
  const { datos, error, recargar, refrescar, refrescando } = useCarga(() => porRenovar(db, uid));

  async function ofrecer(p: PorRenovar) {
    const tel = p.tutor_telefono ?? p.telefono;
    if (!tel) return;
    await abrirWhatsapp(tel, textoRenovacion({ alumno: p.alumno, tutor: p.tutor_nombre, saldo: p.saldo, clases: p.clases, precio: p.precio }));
    await marcarOfrecido(db, uid, p.id);
    toast({ texto: 'Ofrecimiento enviado', icono: 'logo-whatsapp' });
    void recargar();
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Por renovar" subtitulo={datos ? plural(datos.length, 'alumno por renovar', 'alumnos por renovar') : 'Cargando…'} onAtras={volver(router)} />} refreshControl={<RefreshControl refreshing={refrescando} onRefresh={refrescar} tintColor={colores.secundario} />}>
      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" onAccion={recargar} />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : !datos.length ? (
        <Aviso titulo="Nadie por renovar" mensaje="Cuando a un alumno le queden dos clases o menos, aparecerá aquí con el mensaje listo." imagen={imagenes.ilustraciones.renovacion} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} curva className="gap-[6px]">
              <Text className="text-[15px] font-extra text-tinta dark:text-noche-tinta">Ofrece el próximo paquete a tiempo</Text>
              <Text className="text-[13.5px] text-gris dark:text-noche-gris leading-[19px]">Te avisamos una sola vez por paquete. Si te quedas sin saldo, las clases quedan por cobrar y se descuentan del próximo paquete.</Text>
            </Hoja>
          </Aparece>
          <Rejilla>
            {datos.map((p, i) => (
              <Aparece key={p.id} indice={i + 1}>
                <Hoja relleno={espacios.l} className="gap-[12px]">
                  <View className="flex-row items-center gap-[12px]">
                    <AvatarAlumno nombre={p.alumno} materia={p.materia} tamano={48} />
                    <View className="flex-1">
                      <Text className="text-[16px] font-extra text-tinta dark:text-noche-tinta">{p.alumno}</Text>
                      <Text className="text-[13px] text-gris dark:text-noche-gris">
                        {textoMateria(p.materia)}
                        {p.ofrecido_en ? ` · ofrecido el ${fechaMedia(diaLocal(p.ofrecido_en))}` : ''}
                      </Text>
                    </View>
                  </View>
                  <SaldoPaquete clases={p.clases} usadas={p.usadas} vence={p.vence} hoy={hoy} />
                  <View className="gap-[8px]">
                    {p.tutor_telefono ?? p.telefono ? <BotonDegradado texto={p.ofrecido_en ? 'Ofrecer otra vez' : 'Ofrecer por WhatsApp'} icono="logo-whatsapp" variante={p.ofrecido_en ? 'contorno' : 'marca'} onPress={() => void ofrecer(p)} /> : null}
                    <BotonDegradado texto="Vender paquete" icono="ticket" variante="contorno" onPress={() => router.push(`/paquete-form?alumnoId=${p.alumno_id}`)} />
                  </View>
                </Hoja>
              </Aparece>
            ))}
          </Rejilla>
        </>
      )}
    </Pantalla>
  );
}
