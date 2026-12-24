/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { EstadoMarca } from './clases';
import type { Modalidad } from './cobros';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  telefono: string | null;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'clase2026';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Fernández', rol: 'profesor', telefono: '71234501', etiqueta: 'Lucía', detalle: 'Profesora', icono: 'school' },
  { usuario: 'roberto', clave: CLAVE_DEMO, nombre: 'Roberto Suárez', rol: 'tutor', telefono: '72345602', etiqueta: 'Roberto', detalle: 'Tutor', icono: 'people' },
  { usuario: 'andres', clave: CLAVE_DEMO, nombre: 'Andrés Rojas', rol: 'profesor', telefono: null, etiqueta: 'Andrés', detalle: 'Sin datos', icono: 'sparkles' },
];

export type AlumnoDemo = {
  nombre: string;
  telefono: string | null;
  materia: string;
  nivel: string;
  modalidad: Modalidad;
  /** Mensualidad o precio del paquete. */
  monto: number;
  clasesPaquete: number;
  tutor: { nombre: string; telefono: string; cuenta?: string } | null;
  horarios: { dia: number; hora: string; duracion: number }[];
  /** Paquetes vendidos: clases y días atrás de la venta (con su pago completo o parcial). */
  paquetes: { clases: number; hace: number; pago: number }[];
  /** Estado de las clases pasadas, de la más vieja a la más nueva; lo que falte queda presente. */
  marcas: EstadoMarca[];
  archivado?: boolean;
  favorito?: boolean;
  nota?: string;
};

export const ALUMNOS_DEMO: AlumnoDemo[] = [
  {
    nombre: 'Valentina Suárez', telefono: null, materia: 'piano', nivel: 'Inicial 2', modalidad: 'paquete', monto: 400, clasesPaquete: 8,
    tutor: { nombre: 'Roberto Suárez', telefono: '72345602', cuenta: 'roberto' },
    horarios: [{ dia: 1, hora: '16:00', duracion: 60 }, { dia: 4, hora: '16:00', duracion: 60 }],
    paquetes: [{ clases: 8, hace: 36, pago: 400 }, { clases: 8, hace: 6, pago: 200 }],
    marcas: ['presente', 'presente', 'falta_avisada', 'presente', 'presente', 'presente', 'presente', 'presente', 'presente', 'presente'],
    favorito: true,
    nota: 'Practica 20 minutos diarios en casa.',
  },
  {
    nombre: 'Mateo Suárez', telefono: null, materia: 'matematicas', nivel: '6.º de primaria', modalidad: 'paquete', monto: 360, clasesPaquete: 6,
    tutor: { nombre: 'Roberto Suárez', telefono: '72345602', cuenta: 'roberto' },
    horarios: [{ dia: 2, hora: '15:00', duracion: 60 }],
    paquetes: [{ clases: 6, hace: 36, pago: 360 }],
    marcas: ['presente', 'presente', 'falta', 'presente', 'presente'],
  },
  {
    nombre: 'Camila Ortiz', telefono: '76543210', materia: 'ingles', nivel: 'Intermedio B1', modalidad: 'mensual', monto: 300, clasesPaquete: 8,
    tutor: { nombre: 'Patricia Ortiz', telefono: '70011223' },
    horarios: [{ dia: 3, hora: '16:30', duracion: 90 }, { dia: 5, hora: '17:00', duracion: 90 }],
    paquetes: [],
    marcas: ['presente', 'presente', 'presente', 'cancelada', 'presente', 'presente', 'falta_avisada', 'presente', 'presente', 'presente'],
    favorito: true,
  },
  {
    nombre: 'Diego Mendoza', telefono: '78899001', materia: 'guitarra', nivel: 'Principiante', modalidad: 'paquete', monto: 300, clasesPaquete: 6,
    tutor: null,
    horarios: [{ dia: 6, hora: '10:00', duracion: 60 }],
    paquetes: [{ clases: 6, hace: 37, pago: 300 }],
    marcas: ['presente', 'presente', 'presente', 'presente', 'presente'],
  },
  {
    nombre: 'Sofía Quiroga', telefono: '77123456', materia: 'ciencias', nivel: '4.º de secundaria', modalidad: 'paquete', monto: 600, clasesPaquete: 12,
    tutor: { nombre: 'Ana Quiroga', telefono: '71122334' },
    horarios: [{ dia: 1, hora: '18:00', duracion: 60 }, { dia: 3, hora: '18:00', duracion: 60 }],
    paquetes: [{ clases: 12, hace: 36, pago: 600 }],
    marcas: ['presente', 'presente', 'presente', 'libre', 'presente', 'falta_avisada', 'presente', 'presente', 'presente', 'presente'],
  },
  {
    nombre: 'Joaquín Pérez', telefono: '75566778', materia: 'programacion', nivel: 'Secundaria', modalidad: 'mensual', monto: 350, clasesPaquete: 8,
    tutor: { nombre: 'Marcelo Pérez', telefono: '79988776' },
    horarios: [{ dia: 4, hora: '18:30', duracion: 90 }],
    paquetes: [],
    marcas: ['presente', 'presente', 'presente', 'presente', 'presente'],
  },
  {
    nombre: 'Lucas Romero', telefono: '73344556', materia: 'dibujo', nivel: 'Infantil', modalidad: 'paquete', monto: 200, clasesPaquete: 4,
    tutor: { nombre: 'Carla Romero', telefono: '74455667' },
    horarios: [{ dia: 5, hora: '15:00', duracion: 60 }],
    paquetes: [{ clases: 4, hace: 37, pago: 200 }],
    marcas: ['presente', 'presente', 'presente', 'presente', 'presente'],
  },
  {
    nombre: 'Martina Vaca', telefono: null, materia: 'lenguaje', nivel: '3.º de primaria', modalidad: 'paquete', monto: 320, clasesPaquete: 8,
    tutor: { nombre: 'Gabriela Vaca', telefono: '76677889' },
    horarios: [],
    paquetes: [{ clases: 8, hace: 60, pago: 320 }],
    marcas: [],
    archivado: true,
  },
];

/** Notas de avance de ejemplo por materia (se reparten entre las clases dictadas). */
export const NOTAS_DEMO: Record<string, string[]> = {
  piano: ['Escalas de do y sol mayor con las dos manos. Mejoró la postura.', 'Leímos la primera página de un minueto; le cuesta el compás de tres.', 'Trabajamos dinámicas fuerte y suave. Muy buena concentración.', 'Repasamos acordes básicos y la mano izquierda ya acompaña sola.'],
  matematicas: ['Fracciones equivalentes y simplificación. Resolvió 8 de 10 ejercicios.', 'Problemas de porcentajes con descuentos. Necesita repasar la regla de tres.', 'Repaso para el examen de geometría: áreas de triángulos y cuadriláteros.'],
  ingles: ['Present perfect vs. past simple con ejemplos de su rutina.', 'Conversación sobre viajes; amplió vocabulario de transporte.', 'Comprensión lectora de un artículo corto. Pronunciación muy clara.'],
  guitarra: ['Acordes de la menor y mi menor; cambio limpio entre ellos.', 'Ritmo de rasgueo básico en cuatro tiempos.', 'Primera canción completa con tres acordes.'],
  ciencias: ['Tabla periódica: grupos y propiedades. Hizo un mapa conceptual.', 'Balanceo de ecuaciones químicas simples.', 'Ley de Ohm con ejercicios de circuitos en serie.'],
  programacion: ['Bucles y condicionales con un juego de adivinar números.', 'Funciones con parámetros; refactorizó su programa anterior.', 'Listas y recorridos; armó un pequeño inventario.'],
  dibujo: ['Perspectiva con un punto de fuga: una calle con casas.', 'Sombreado con lápiz y degradados suaves.', 'Acuarela: mezcla de colores primarios.'],
};
