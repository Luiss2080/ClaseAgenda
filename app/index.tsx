import { router } from 'expo-router';

import { useSesion } from '../src/auth';
import { AvatarUsuario } from '../src/components/AvatarUsuario';
import { InicioProfesor } from '../src/components/inicio/InicioProfesor';
import { InicioTutor } from '../src/components/inicio/InicioTutor';
import { BotonRedondo, EncabezadoApp, Pulsa, useDialogos } from '../src/components/ui';
import { useAvisos, useRecordatorios } from '../src/components/useAvisos';
import { saludo } from '../src/lib/fechas';

/** Inicio: cabecera con saludo, avatar y campana de avisos; el contenido cambia según el rol. */
export default function Inicio() {
  const { usuario, salir, nombreRol } = useSesion();
  const { confirmar } = useDialogos();
  const { sinLeer, recargar } = useAvisos();
  useRecordatorios();
  if (!usuario) return null;

  async function confirmarSalida() {
    if (await confirmar({ titulo: 'Cerrar sesión', mensaje: '¿Quieres salir de ClaseAgenda? Tus datos quedan guardados en el teléfono.', icono: 'log-out-outline', textoAceptar: 'Salir' })) void salir();
  }

  const encabezado = () => (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${nombreRol}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pulsa onPress={() => router.push('/ajustes')} accessibilityLabel="Mi perfil">
          <AvatarUsuario nombre={usuario.nombre} avatar={usuario.avatar} />
        </Pulsa>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta={sinLeer ? `Avisos, ${sinLeer} sin leer` : 'Avisos'} contador={sinLeer || undefined} onPress={() => router.push('/notificaciones')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  return usuario.rol === 'profesor' ? <InicioProfesor encabezado={encabezado} alCambiar={recargar} /> : <InicioTutor encabezado={encabezado} />;
}
