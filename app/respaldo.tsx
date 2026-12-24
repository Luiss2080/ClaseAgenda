import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { fechaCorta } from '../src/lib/fechas';
import { crearRespaldo, leerRespaldo, nombreArchivo, restaurarRespaldo, resumenRespaldo } from '../src/lib/respaldo';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Respaldo: guardar los datos del profesor en un archivo y restaurarlos en otro teléfono (F4-T2). */
export default function Respaldo() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const [trabajando, setTrabajando] = useState<'exportar' | 'importar' | null>(null);

  async function exportar() {
    if (!usuario) return;
    setTrabajando('exportar');
    try {
      const r = await crearRespaldo(db, usuario.id, usuario.nombre);
      await compartirTexto(nombreArchivo(), JSON.stringify(r), 'application/json');
      const n = resumenRespaldo(r);
      void avisar({ titulo: 'Respaldo listo', mensaje: `${n.alumnos} alumnos, ${n.clases} clases, ${n.paquetes} paquetes, ${n.pagos} pagos y ${n.notas} notas. Guárdalo en tu correo o en la nube.`, tipo: 'exito' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el respaldo', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  async function importar() {
    if (!usuario) return;
    setTrabajando('importar');
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const r = leerRespaldo(archivo.texto);
      const n = resumenRespaldo(r);
      const ok = await confirmar({
        titulo: 'Restaurar el respaldo',
        mensaje: `Del ${fechaCorta(r.creado.slice(0, 10))}: ${n.alumnos} alumnos, ${n.clases} clases, ${n.paquetes} paquetes, ${n.pagos} pagos y ${n.notas} notas. Reemplaza tus datos actuales y no se puede deshacer. Los accesos de los tutores se vuelven a crear después.`,
        icono: 'cloud-upload-outline',
        textoAceptar: 'Restaurar',
        peligro: true,
      });
      if (!ok) return;
      await restaurarRespaldo(db, usuario.id, r);
      await avisar({ titulo: 'Datos restaurados', tipo: 'exito' });
      router.replace('/');
    } catch (e) {
      void avisar({ titulo: 'No se pudo restaurar', mensaje: e instanceof Error ? e.message : 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo de datos" subtitulo="Guarda o restaura un archivo" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-[12px] items-stretch">
          <Image source={imagenes.ilustraciones.respaldo} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="text-gris dark:text-noche-gris text-[14px] leading-[20px] text-center">Los datos viven solo en este teléfono. Guarda un respaldo cada semana o antes de cambiar de teléfono.</Text>
          <BotonDegradado texto="Guardar respaldo" icono="cloud-download-outline" onPress={exportar} cargando={trabajando === 'exportar'} />
          <BotonDegradado texto="Restaurar desde archivo" icono="cloud-upload-outline" variante="contorno" onPress={importar} cargando={trabajando === 'importar'} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Qué incluye" />
          <FilaDato etiqueta="Alumnos y horarios" valor="Sí" />
          <FilaDato etiqueta="Paquetes y pagos" valor="Sí" />
          <FilaDato etiqueta="Clases y asistencia" valor="Sí" />
          <FilaDato etiqueta="Notas de avance y reposiciones" valor="Sí" />
          <FilaDato etiqueta="Avisos de cobro enviados" valor="Sí" />
          <FilaDato etiqueta="Accesos y consultas de los tutores" valor="No (se recrean)" separador={false} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

