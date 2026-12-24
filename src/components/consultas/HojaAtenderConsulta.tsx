import { View } from 'react-native';

import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp } from '../ui';
import type { Consulta } from '../../db/extras';
import { textoTema, type EstadoConsulta } from '../../lib/ayuda';
import { abrirWhatsapp } from '../../lib/compartir';
import { fechaMedia } from '../../lib/fechas';
import { Seguimiento } from './Seguimiento';

export type Atencion = { consulta: Consulta; respuesta: string; error?: string };

type Props = {
  atender: Atencion | null;
  setAtender: (a: Atencion | null) => void;
  onAvanzar: (c: Consulta, estado: EstadoConsulta, respuesta?: string) => Promise<void>;
};

/** Hoja del profesor para atender una consulta: marcarla en revisión, responderla o escribir por WhatsApp. */
export function HojaAtenderConsulta({ atender, setAtender, onAvanzar }: Props) {
  const c = atender?.consulta;
  return (
    <HojaApp visible={!!atender} titulo={c ? textoTema(c.tema) : ''} subtitulo={c ? `${c.tutor} · ${c.alumno} · ${fechaMedia(c.creado_en.slice(0, 10))}` : ''} onCerrar={() => setAtender(null)}>
      {atender && c ? (
        <View className="gap-[16px] pt-[12px]">
          <Text className="text-[14.5px] text-tinta dark:text-noche-tinta leading-[20px]">«{c.detalle}»</Text>
          <Seguimiento estado={c.estado} />
          {c.estado !== 'resuelto' ? (
            <>
              {c.estado === 'abierto' ? <BotonDegradado texto="Marcar en revisión" icono="eye" variante="contorno" onPress={() => void onAvanzar(c, 'en_revision')} /> : null}
              <Campo
                etiqueta="Respuesta para el tutor"
                icono="chatbubble-ellipses"
                placeholder="Por ejemplo: sí, la reponemos el sábado a las 10:00"
                value={atender.respuesta}
                onChangeText={(t) => setAtender({ ...atender, respuesta: t, error: undefined })}
                error={atender.error}
                multiline
                maxLength={300}
              />
              <BotonDegradado texto="Responder" icono="checkmark-circle" onPress={() => void onAvanzar(c, 'resuelto', atender.respuesta)} />
            </>
          ) : null}
          {c.telefono ? (
            <BotonDegradado
              texto="Escribirle por WhatsApp"
              icono="logo-whatsapp"
              variante="contorno"
              onPress={() => void abrirWhatsapp(c.telefono, `Hola ${c.tutor.split(' ')[0]}, sobre tu consulta de ${c.alumno.split(' ')[0]} («${textoTema(c.tema)}»): `)}
            />
          ) : null}
        </View>
      ) : null}
    </HojaApp>
  );
}
