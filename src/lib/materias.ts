/** Catálogo de materias (sin imágenes, para la lógica y las pruebas). Las imágenes están en src/ui/imagenes.ts. */
export const MATERIAS_BASE = [
  { valor: 'matematicas', texto: 'Matemáticas', detalle: 'Álgebra, cálculo, geometría' },
  { valor: 'lenguaje', texto: 'Lenguaje', detalle: 'Lectura y redacción' },
  { valor: 'ingles', texto: 'Inglés', detalle: 'Idiomas' },
  { valor: 'piano', texto: 'Piano', detalle: 'Teclado y lectura musical' },
  { valor: 'guitarra', texto: 'Guitarra', detalle: 'Cuerdas' },
  { valor: 'ciencias', texto: 'Ciencias', detalle: 'Física, química, biología' },
  { valor: 'dibujo', texto: 'Dibujo y arte', detalle: 'Dibujo, pintura' },
  { valor: 'programacion', texto: 'Programación', detalle: 'Computación' },
] as const;

export type Materia = (typeof MATERIAS_BASE)[number]['valor'];

/** Nombre de la materia; un valor libre (de la versión base) se muestra tal cual. */
export const textoMateria = (valor: string | null | undefined) => MATERIAS_BASE.find((m) => m.valor === valor)?.texto ?? (valor?.trim() || 'Sin materia');
