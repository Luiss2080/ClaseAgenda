import { useState } from 'react';
import { View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { useSesion } from '../../auth';
import { darAccesoTutor } from '../../db/alumnos';
import type { AlumnoResumen } from '../../lib/alumnos';
import { abrirWhatsapp } from '../../lib/compartir';
import { Text } from '../Texto';
import { BotonDegradado, Campo, HojaApp, useDialogos } from '../ui';

const sugerirUsuario = (nombre: string) =>
  nombre
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '')
    .slice(0, 12) || 'tutor';

/** Hoja para darle al tutor una cuenta de solo lectura (o sumarle este hijo si ya tiene una). */
export function HojaAccesoTutor({
  alumno,
  visible,
  onCerrar,
  alGuardar,
}: {
  alumno: AlumnoResumen;
  visible: boolean;
  onCerrar: () => void;
  alGuardar: () => void;
}) {
  return (
    <HojaApp
      visible={visible}
      titulo="Acceso del tutor"
      subtitulo={`Solo podrá ver a ${alumno.nombre.split(' ')[0]} (y a sus otros hijos)`}
      onCerrar={onCerrar}
    >
      {visible ? (
        <FormularioAcceso alumno={alumno} onCerrar={onCerrar} alGuardar={alGuardar} />
      ) : null}
    </HojaApp>
  );
}

function FormularioAcceso({
  alumno,
  onCerrar,
  alGuardar,
}: {
  alumno: AlumnoResumen;
  onCerrar: () => void;
  alGuardar: () => void;
}) {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const [nombre, setNombre] = useState(alumno.tutor_nombre ?? '');
  const [cuenta, setCuenta] = useState(() =>
    sugerirUsuario((alumno.tutor_nombre ?? alumno.nombre).split(' ')[0]),
  );
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState<{ usuario?: string; clave?: string }>({});
  const [guardando, setGuardando] = useState(false);

  async function guardar() {
    if (!usuario) return;
    setGuardando(true);
    try {
      const r = await darAccesoTutor(db, usuario.id, alumno.id, {
        usuario: cuenta,
        clave,
        nombre,
        telefono: alumno.tutor_telefono,
      });
      if (!r.ok) {
        setErrores({ [r.campo ?? 'usuario']: r.error });
        return;
      }
      onCerrar();
      alGuardar();
      const tel = alumno.tutor_telefono;
      if (
        tel &&
        clave &&
        (await confirmar({
          titulo: 'Acceso listo',
          mensaje: `¿Le mandas el usuario «${r.usuario}» por WhatsApp? La contraseña díselo en persona.`,
          icono: 'logo-whatsapp',
          textoAceptar: 'Enviar usuario',
          textoCancelar: 'Listo',
        }))
      ) {
        void abrirWhatsapp(
          tel,
          `Hola ${(nombre || 'tutor').split(' ')[0]}, ya puedes ver las clases y el avance de ${alumno.nombre.split(' ')[0]} en ClaseAgenda. Tu usuario es: ${r.usuario}`,
        );
      } else if (!tel)
        void avisar({
          titulo: 'Acceso listo',
          mensaje: `Usuario: ${r.usuario}. Compártelo con el tutor junto con la contraseña.`,
          tipo: 'exito',
        });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <View className="gap-[16px] pt-[12px]">
      <Campo
        etiqueta="Nombre del tutor"
        icono="people"
        value={nombre}
        onChangeText={setNombre}
        maxLength={60}
        autoCapitalize="words"
      />
      <Campo
        etiqueta="Usuario"
        icono="at"
        value={cuenta}
        onChangeText={(t) => {
          setCuenta(t);
          setErrores({});
        }}
        error={errores.usuario}
        autoCapitalize="none"
        maxLength={30}
        ayuda="Si el tutor ya tiene cuenta, escribe su usuario y se le suma este hijo"
      />
      <Campo
        etiqueta="Contraseña"
        icono="lock-closed"
        value={clave}
        onChangeText={(t) => {
          setClave(t);
          setErrores({});
        }}
        error={errores.clave}
        secreto
        maxLength={40}
        ayuda="Al menos 6 caracteres. Solo para una cuenta nueva"
      />
      <Text className="text-[13px] text-gris dark:text-noche-gris leading-[18px]">
        El tutor ve agenda, saldo, asistencia, notas y reportes. No puede cambiar nada.
      </Text>
      <BotonDegradado texto="Dar acceso" icono="key" onPress={guardar} cargando={guardando} />
    </View>
  );
}
