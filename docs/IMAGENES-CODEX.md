# Imágenes para generar con Codex — ClaseAgenda

> Objetivo: que ClaseAgenda tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login
> con escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva,
> curva decorativa de las hojas, ilustraciones propias de las clases, estados vacíos uniformes y un catálogo de
> materias.

## Cómo usar este archivo

1. Cada prompt se pega tal cual en Codex, precedido del estilo común que corresponda y seguido de las restricciones.
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/<nombre>.png` (subcarpetas `marca/`, `cabeceras/`,
   `decor/`, `ilustraciones/`, `vacios/`, `materias/`). Nunca fuera del proyecto. Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes del commit (un commit por imagen: «Imagen: <nombre>»).

## La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en ClaseAgenda |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: agenda violeta abierta con un lápiz ámbar y un reloj, arco ámbar |
| `cabecera_login.png` (escena a la derecha, marca a la izquierda, curva blanca) | 841×535 | `cabeceras/cabecera-login.png`: mesa de estudio junto a una ventana |
| `pie_login.png` (ola oscura con skyline tenue) | 841×255 | `cabeceras/pie-login.png`: ola violeta noche con techos y un colegio tenues |
| `cabecera_estudiante.png` (escena a la derecha, izquierda libre, curva inferior) | 841×375 | `cabeceras/cabecera-inicio.png`: pizarra, libros y un piano pequeño |
| Curva verde de las tarjetas | — | `decor/card-curve.png`: ola lavanda con líneas violeta y ámbar |
| Ilustraciones de vacío | — | `vacios/vacio-*.png` |
| — | — | Ilustraciones propias: agenda, paquete, asistencia, notas, reporte, renovación, cobro, respaldo, bienvenida |
| — | — | Catálogo de materias: matemáticas, lenguaje, inglés, piano, guitarra, ciencias, dibujo, programación |

**Diferencia con CrucePass:** las imágenes no llevan texto. `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el código.

## Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#8B5CF6` | Violeta de marca: tapas de cuadernos, brillos, inicio de degradados |
| `secundario` | `#6D28D9` | Violeta profundo: sombras, olas, fin de degradados |
| `profundo` | `#4C1D95` | Violeta noche: ola del pie (equivale al petróleo de CrucePass) |
| `claro` | `#DDD6FE` | Lavanda: cielo y brillos suaves |
| `crema` | `#F5F3FF` | Lila muy claro al que se funden las curvas |
| `dorado` | `#F59E0B` | Ámbar de lápiz: lápices, reloj, estrellas de logro (acento, poco) |
| `celeste` | `#38BDF8` | Pizarra y detalles de «presente» (poco) |
| `oscuro` | `#1E1B4B` | Siluetas y líneas finas |

**Concepto visual:** las clases particulares en casa o en un pequeño instituto boliviano: una mesa de estudio de
madera clara junto a una ventana con cerros y techos de teja, cuadernos violetas, una agenda semanal abierta con
casillas de colores (sin números), lápices ámbar, una pizarra pequeña, un teclado de piano, un globo terráqueo, una
regla y un reloj de mesa. Luz de tarde cálida y limpia.

**Restricciones (van al final de cada prompt):**

```
Restricciones: sin texto, sin letras, sin números (tampoco en relojes, calendarios, pizarras ni cuadernos: solo
líneas y formas), sin logos ni marcas reales (instrumentos, libros y lápices genéricos), sin rostros realistas
identificables (personas de espaldas, de lejos o solo manos), sin marcas de agua. El verde no debe ser el color
dominante. Alta definición, bordes limpios.
```

---

## Inventario

| Archivo | Dónde se usa |
|---|---|
| `marca/icon.png` | `app.json` (ícono), logo del login, del inicio y del reporte PDF |
| `marca/adaptive-icon.png` | `app.json` → `android.adaptiveIcon` (fondo `#6D28D9`) |
| `marca/splash.png` | `app.json` → plugin `expo-splash-screen` |
| `marca/favicon.png` | `app.json` → `web.favicon` (derivado del ícono, 48×48) |
| `cabeceras/cabecera-login.png` | `app/login.tsx`, `app/registro.tsx` |
| `cabeceras/pie-login.png` | `app/login.tsx` (pie) |
| `cabeceras/cabecera-inicio.png` | `EncabezadoApp` (todas las pantallas internas) |
| `decor/card-curve.png` | Hoja destacada del inicio y saldo de la ficha |
| `ilustraciones/agenda.png` | Agenda semanal sin clases en la semana |
| `ilustraciones/paquete.png` | Vender paquete |
| `ilustraciones/asistencia.png` | Marcado rápido (todo marcado) |
| `ilustraciones/notas.png` | Nota de avance |
| `ilustraciones/reporte.png` | Reporte para padres |
| `ilustraciones/renovacion.png` | Por renovar |
| `ilustraciones/cobro.png` | Mensualidades |
| `ilustraciones/respaldo.png` | Respaldo |
| `ilustraciones/bienvenida.png` | Inicio de una cuenta sin alumnos |
| `ilustraciones/onboarding-1.png` … `onboarding-3.png` | Bienvenida guiada de 3 pasos |
| `vacios/vacio-alumnos.png` | Lista de alumnos vacía |
| `vacios/vacio-clases.png` | Día sin clases, ficha sin clases |
| `vacios/vacio-paquetes.png` | Sin paquetes |
| `vacios/vacio-pagos.png` | Sin pagos / todo cobrado |
| `vacios/vacio-notas.png` | Sin notas de avance |
| `vacios/vacio-busqueda.png` | Búsqueda sin resultados |
| `vacios/vacio-notificaciones.png` | Avisos sin novedades |
| `vacios/vacio-favoritos.png` | Sin alumnos favoritos |
| `vacios/vacio-ayuda.png` | Sin consultas |
| `vacios/vacio-periodo.png` | Reporte sin clases en el período (RP-05) |
| `materias/<materia>.png` | Catálogo de materias (formulario, tarjetas y ficha) |

---

## 1. Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco

```
Ícono de aplicación móvil para "ClaseAgenda", una app para profesores particulares que organiza alumnos, horarios,
paquetes de clases y avance. Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de
iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrada,
una agenda de tapa violeta #8B5CF6 abierta en perspectiva, con una cuadrícula semanal de casillas lavanda y algunas
casillas marcadas con puntos de color ámbar y celeste (sin números), un lápiz ámbar #F59E0B apoyado en diagonal y un
pequeño reloj de mesa redondo detrás a la derecha (agujas sin números).

Fondo del cuadrado: degradado diagonal de violeta profundo #6D28D9 (abajo a la izquierda) a violeta #8B5CF6 (arriba a
la derecha), con brillo lavanda #DDD6FE arriba. Un arco grueso ámbar #F59E0B con filo brillante recorre el borde
inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se entiende a 48 px: la agenda con el lápiz es lo principal.
```

## 2. Primer plano del ícono adaptable — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente

```
El mismo símbolo del ícono de ClaseAgenda: una agenda violeta #8B5CF6 abierta con casillas lavanda y un lápiz ámbar
#F59E0B, estilo 3D brillante. Fondo completamente transparente (PNG con alfa): sin cuadrado ni degradado. El símbolo
centrado ocupa como máximo el 60 % central del lienzo (zona segura de Android).
```

## 3. Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 · **Fondo:** opaco (`#6D28D9`)

```
Pantalla de carga vertical para la app "ClaseAgenda". Fondo en degradado vertical de violeta profundo #6D28D9 (abajo)
a violeta #8B5CF6 (arriba), con curvas muy sutiles y un brillo lavanda en el centro. En el centro exacto, el ícono:
un cuadrado redondeado con una agenda violeta abierta y un lápiz ámbar, estilo 3D, con un halo de luz #DDD6FE
detrás. En el tercio inferior, la silueta muy tenue de techos de teja y un pequeño colegio, en violeta más oscuro, y
una línea curva fina ámbar que cruza de lado a lado. Minimalista y elegante.
```

## 4. Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 · **Fondo:** opaco

```
Ilustración de cabecera horizontal para el inicio de sesión de una app de clases particulares, estilo render
semirrealista muy pulido, como una ilustración publicitaria.

Mitad derecha: una mesa de estudio de madera clara junto a una ventana grande: cuadernos de tapa violeta #8B5CF6
apilados, una agenda abierta con casillas de colores (sin números), lápices ámbar #F59E0B en un vaso, un globo
terráqueo pequeño, un teclado de piano compacto y una lámpara de escritorio encendida. Por la ventana, cerros y techos
de teja bajo un cielo de tarde despejado. De lejos y de espaldas, un niño con mochila sentado a la mesa, sin rostro.

Mitad izquierda: casi vacía, cielo claro en degradado de lavanda #DDD6FE a blanco, reservada para el logo, el nombre y
el eslogan: sin objetos.

Parte inferior (25 % de la altura): una curva diagonal amplia de blanco #FFFFFF que sube de izquierda a derecha y tapa
la base de la escena; sobre su borde, una franja fina violeta #8B5CF6 y otra ámbar #F59E0B con brillo, como la cinta
de color de CrucePass.
```

## 5. Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 · **Fondo:** opaco

```
Franja horizontal para el pie de una pantalla de inicio de sesión. Arriba, el 30 % del lienzo es color liso #F1F4F7
(se funde con la pantalla). Debajo, una ola amplia en degradado de violeta #6D28D9 a violeta noche #4C1D95 que ocupa
el resto, con una línea curva fina ámbar #F59E0B en su borde superior. Dentro de la ola, muy tenue (10 % de
opacidad), la silueta de techos de teja, un pequeño colegio con campanario y cerros. Estilo vectorial limpio.
```

## 6. Cabecera del inicio — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 · **Fondo:** opaco

```
Cabecera horizontal para las pantallas internas de una app de clases particulares, estilo render semirrealista
pulido. Mitad derecha: una pizarra pequeña de color celeste pizarra #38BDF8 apagado con trazos de tiza abstractos
(curvas y flechas, sin números ni letras), una pila de libros de tapas violeta y lavanda, un metrónomo y un reloj de
pared redondo sin números, todo con luz de tarde. Mitad izquierda: degradado limpio de violeta profundo #4C1D95 a
violeta #6D28D9 con brillos suaves, libre para el título en blanco. Parte inferior: una curva amplia que se funde en
violeta #6D28D9. Contraste suficiente para texto blanco a la izquierda.
```

## 7. Favicon — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

## 8. Curva decorativa de las tarjetas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente

```
Elemento decorativo para la esquina inferior derecha de una tarjeta blanca de app móvil. Fondo totalmente
transparente. Desde el borde inferior izquierdo nace una ola amplia que sube hacia la esquina inferior derecha y ocupa
el tercio inferior: relleno en degradado de lila #F5F3FF a lavanda #DDD6FE, y sobre su borde dos líneas curvas
finas: una violeta #8B5CF6 y otra ámbar #F59E0B al 70 %. La parte superior queda transparente. Estilo vectorial.
```

## 9. Ilustraciones de las clases (familia)

- **Archivos:** `ilustraciones/<nombre>.png` · **Generación:** 1536×1024 · **Final:** 800×500 · **Fondo:** transparente
- **Estilo común (al principio de cada prompt):**

```
Ilustración plana con volumen suave, estilo vectorial moderno de app educativa amable, sobre fondo totalmente
transparente (PNG con alfa). Paleta: violeta #8B5CF6, violeta profundo #6D28D9, lavanda #DDD6FE, lila #F5F3FF, ámbar
#F59E0B para lápices y detalles, celeste #38BDF8 poco, siluetas en #1E1B4B. Una sombra elíptica lavanda suave debajo
del conjunto. Composición centrada con margen amplio.
```

| Nombre | Sujeto |
|---|---|
| `agenda` | Una agenda semanal violeta abierta con casillas lavanda, tres casillas marcadas con puntos ámbar y celeste, un lápiz ámbar y un reloj pequeño. |
| `paquete` | Una caja de regalo violeta abierta de la que salen cinco tarjetas lavanda tipo boleto de clase con un check, y una moneda ámbar. |
| `asistencia` | Una tablilla con hoja de lista con tres filas de casillas: dos con check violeta y una con un reloj ámbar; un lápiz. |
| `notas` | Un cuaderno abierto con líneas sin texto, una estrella ámbar dibujada al margen y un lápiz violeta escribiendo. |
| `reporte` | Una hoja de reporte con un gráfico de barras violeta y ámbar, una cinta de logro y un sobre lavanda detrás. |
| `renovacion` | Un reloj de arena violeta con la arena ámbar casi terminada y una flecha circular de renovación alrededor. |
| `cobro` | Un calendario mensual lavanda (sin números) con un círculo marcado, monedas ámbar apiladas y un recibo dentado. |
| `respaldo` | Un teléfono violeta con una flecha que sube a una nube lavanda y vuelve, un candado ámbar y una carpeta. |
| `bienvenida` | Una mesa con un cuaderno abierto, una manzana roja suave, lápices ámbar y una lámpara; dos manos que se saludan por encima. |
| `onboarding-1` | Una agenda semanal flotando con casillas de colores y pequeños avatares circulares sin rostro (alumnos y horarios). |
| `onboarding-2` | Una tablilla de asistencia con checks y un contador de boletos de clase que baja (paquetes con saldo). |
| `onboarding-3` | Una hoja de reporte con estrellas y un teléfono con un globo de mensaje y una campana (reporte y avisos a los padres). |

## 10. Estados vacíos (familia)

- **Archivos:** `vacios/<nombre>.png` · **Generación:** 1024×1024 · **Final:** 600×600 · **Fondo:** transparente
- **Estilo común:** el de la sección 9, con un solo objeto principal grande y centrado, más simple.

| Nombre | Sujeto |
|---|---|
| `vacio-alumnos` | Un pupitre escolar violeta vacío con una mochila lavanda apoyada y una chispa ámbar. |
| `vacio-clases` | Una hoja de calendario lavanda en blanco con una pequeña luna ámbar en la esquina (día libre). |
| `vacio-paquetes` | Una caja violeta abierta y vacía con un lazo ámbar suelto. |
| `vacio-pagos` | Un sello circular violeta con un check blanco sobre monedas ámbar ordenadas, confeti suave (todo cobrado). |
| `vacio-notas` | Un cuaderno violeta cerrado con un lápiz ámbar encima y una estrella punteada. |
| `vacio-busqueda` | Una lupa violeta grande sobre una hoja de cuaderno en blanco. |
| `vacio-notificaciones` | Una campana violeta en reposo con una pequeña luna ámbar al lado. |
| `vacio-favoritos` | Una estrella violeta grande con contorno punteado ámbar, vacía por dentro. |
| `vacio-ayuda` | Un salvavidas violeta y blanco con un globo de diálogo lavanda vacío encima. |
| `vacio-periodo` | Un reloj de pared violeta sin números junto a una hoja de calendario vacía con un signo de pausa ámbar. |

## 11. Catálogo de materias

- **Archivos:** `materias/<nombre>.png` · **Generación:** 1024×1024 · **Final:** 400×400 · **Fondo:** transparente
- **Estilo común:** el de la sección 9, ícono-ilustración compacto que se lea a 44 px, dentro de un círculo lila #F5F3FF.

| Nombre | Sujeto |
|---|---|
| `matematicas` | Una regla, un compás y una calculadora violeta con un triángulo ámbar (sin números). |
| `lenguaje` | Un libro abierto violeta con un lápiz ámbar y una pluma. |
| `ingles` | Dos globos de diálogo superpuestos, violeta y celeste, con un pequeño globo terráqueo. |
| `piano` | Un teclado de piano compacto violeta y blanco con una corchea ámbar flotando. |
| `guitarra` | Una guitarra criolla de madera con detalles violeta y una corchea ámbar. |
| `ciencias` | Un matraz de laboratorio violeta con líquido celeste y un átomo ámbar. |
| `dibujo` | Una paleta de pintor con manchas violeta, ámbar y celeste y un pincel. |
| `programacion` | Una laptop violeta con símbolos de llaves abstractos en la pantalla (sin letras) y un engranaje ámbar. |

---

## Lista de control antes del commit

- [ ] Tamaño final exacto y peso menor a 500 KB.
- [ ] Sin texto, letras, números ni marcas (revisar relojes, calendarios, pizarras, libros e instrumentos).
- [ ] Sin rostros identificables.
- [ ] Transparencia real donde se pidió (sin cuadros de ajedrez pintados ni fondo blanco).
- [ ] Sin esquinas negras redondeadas en las imágenes opacas (si aparecen, rellenarlas con el color del borde).
- [ ] La paleta es violeta con acentos ámbar; el verde no domina.
