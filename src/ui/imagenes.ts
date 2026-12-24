/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí, así un cambio de
 * archivo se hace en un solo lugar. Organización en assets/images/: marca/ (ícono, splash), cabeceras/,
 * decor/, ilustraciones/, vacios/ y materias/ (catálogo de materias de las clases).
 */
import type { ImageSourcePropType } from 'react-native';

import { MATERIAS_BASE, textoMateria, type Materia } from '../lib/materias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    alumnos: require('../../assets/images/vacios/vacio-alumnos.png'),
    clases: require('../../assets/images/vacios/vacio-clases.png'),
    paquetes: require('../../assets/images/vacios/vacio-paquetes.png'),
    pagos: require('../../assets/images/vacios/vacio-pagos.png'),
    notas: require('../../assets/images/vacios/vacio-notas.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    notificaciones: require('../../assets/images/vacios/vacio-notificaciones.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
    periodo: require('../../assets/images/vacios/vacio-periodo.png'),
  },
  ilustraciones: {
    agenda: require('../../assets/images/ilustraciones/agenda.png'),
    paquete: require('../../assets/images/ilustraciones/paquete.png'),
    asistencia: require('../../assets/images/ilustraciones/asistencia.png'),
    notas: require('../../assets/images/ilustraciones/notas.png'),
    reporte: require('../../assets/images/ilustraciones/reporte.png'),
    renovacion: require('../../assets/images/ilustraciones/renovacion.png'),
    cobro: require('../../assets/images/ilustraciones/cobro.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    bienvenida: require('../../assets/images/ilustraciones/bienvenida.png'),
    onboarding: [
      require('../../assets/images/ilustraciones/onboarding-1.png'),
      require('../../assets/images/ilustraciones/onboarding-2.png'),
      require('../../assets/images/ilustraciones/onboarding-3.png'),
    ],
  },
} as const;

const IMAGENES_MATERIA: Record<Materia, ImageSourcePropType> = {
  matematicas: require('../../assets/images/materias/matematicas.png'),
  lenguaje: require('../../assets/images/materias/lenguaje.png'),
  ingles: require('../../assets/images/materias/ingles.png'),
  piano: require('../../assets/images/materias/piano.png'),
  guitarra: require('../../assets/images/materias/guitarra.png'),
  ciencias: require('../../assets/images/materias/ciencias.png'),
  dibujo: require('../../assets/images/materias/dibujo.png'),
  programacion: require('../../assets/images/materias/programacion.png'),
};

/** Catálogo de materias con su ilustración. */
export const MATERIAS = MATERIAS_BASE.map((m) => ({ ...m, imagen: IMAGENES_MATERIA[m.valor] }));

/** Materia del catálogo por su valor; un valor libre usa la imagen de Lenguaje y su propio texto. */
export function materia(valor: string | null | undefined): { valor: string; texto: string; detalle: string; imagen: ImageSourcePropType } {
  return MATERIAS.find((x) => x.valor === valor) ?? { ...MATERIAS[1], valor: valor ?? '', texto: textoMateria(valor), detalle: '' };
}

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466, ilustracion: 800 / 500 } as const;
