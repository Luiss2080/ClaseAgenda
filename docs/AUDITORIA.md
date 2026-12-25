# Auditoría de ClaseAgenda

Revisión de la app completa contra la fórmula CrucePass (ver [PLAN-CRUCEPASS.md](PLAN-CRUCEPASS.md)) y
contra todos los documentos del proyecto. Severidad: **alta** (rompe una función o un dato), **media**
(se ve mal o confunde), **baja** (detalle).

## 1. Hallazgos y arreglos

| Área | Hallazgo | Severidad | Arreglo |
|---|---|---|---|
| Datos | `db/extras.ts` importaba `saldoAlumno` del módulo equivocado: no compilaba | alta | Se importa de `lib/alumnos` |
| Datos | El seed de demostración podía correr dos veces en web (StrictMode / doble montaje) | alta | Marca `demo_sembrado` al inicio y guardia `WeakMap` en `db/preparar.ts` |
| Navegación | `onInit` del `SQLiteProvider` inestable: al cambiar tema o letra la base se reabría y volvía al Inicio | alta | `prepararBase` es una función de módulo (estable) |
| Lógica | Con una reposición ya programada se podía volver a marcar la clase original y dejar dos clases sin descontar | alta | `marcarClase` lo impide con un mensaje claro; probado en `flujos.test.ts` |
| Lógica | RP-06: el aviso de renovación podía repetirse al recalcular | alta | `UPDATE … WHERE avisado_en IS NULL` atómico y clave `renovar:p<id>` |
| Lógica | Editar un paquete podía dejarlo con menos clases que las usadas | alta | `editarPaquete` lo rechaza («El saldo no queda negativo») |
| UI | `useCarga` no aceptaba claves: la agenda no recargaba al cambiar de semana | alta | Parámetro `claves` que vuelve a cargar al cambiar |
| UI | Dos gráficos en la misma pantalla compartían ids de degradado en web | media | `useId()` por gráfico |
| UI | La casilla de selección de Asistencia tapaba la insignia de estado | media | La casilla va dentro de la tarjeta, a la izquierda |
| UI | El toast «Deshacer» de archivar usaba otra forma de la API | media | `accion` + `onAccion` |
| Textos | El reporte usaba estrellas de texto (caracteres tipo emoji) | media | «Logro n de 5» en texto y estrellas SVG en pantalla |
| Textos | El aviso de cruce decía «Se avisa si dos clases se cruzan: esta clase…» | baja | «Esta clase se cruza con Ana (15:00 – 16:00).» |
| Textos | Restos de la plantilla de origen (pozo, comprobantes, organizador) | media | Reemplazados por textos de clases |
| Textos | Voseo en README y docs («Intentá», «querés», «Leé», «Probá») | media | Pasados a «tú» |
| Accesibilidad | Botones de flecha y estrellas pequeños | media | Mínimo 44 × 44 y `accessibilityLabel` en todos |
| Rendimiento | Listas de 1.000 alumnos o movimientos | media | Pintado por tramos (`useTramos`, `alFinal`) y prueba de 1.000 filas |

## 2. Cumplimiento de documentos

Estados: **hecho** (ya estaba), **hecho ahora** (programado en esta pasada), **imposible** (necesita un
teléfono físico, un servidor externo o una decisión del dueño).

### ROADMAP.md

| Ítem | Estado | Dónde |
|---|---|---|
| F1: instalar dependencias y abrir la app | hecho ahora | `package.json`, web en el puerto 8092 |
| F1: probar alta, lista y detalle en modo avión | hecho ahora | Todo es local (SQLite); verificado en web sin red |
| F1: base que se crea y migra sola | hecho ahora | `src/db/index.ts`, `src/db/preparar.ts`, `flujos.test.ts` |
| F1: editar con el mismo formulario y validación | hecho ahora | `app/alumno-form.tsx`, `app/paquete-form.tsx`, `app/clase-form.tsx` |
| F1: borrar con confirmación y datos relacionados | hecho ahora | `borrarAlumno`, `borrarPaquete`, `borrarClase`, `borrarCuenta` |
| F1: pruebas de edición y borrado | hecho ahora | `src/db/__tests__/flujos.test.ts` |
| F1: ESTADO.md y CHANGELOG | hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md` |
| F2: agenda semanal (HU-01) | hecho ahora | `app/agenda.tsx`, `app/horarios/[alumnoId].tsx` |
| F2: saldo en la ficha (HU-02) | hecho ahora | `app/alumno/[id].tsx`, `SaldoPaquete.tsx` |
| F2: marcado rápido y pendientes (HU-03) | hecho ahora | `app/asistencia.tsx`, `useMarcar.tsx` |
| F3: historial de avance (HU-04) | hecho ahora | `app/notas.tsx`, `EditorNota.tsx` |
| F3: vista previa y compartir (HU-05) | hecho ahora | `app/reporte/[alumnoId].tsx` (PDF y WhatsApp) |
| F3: lista Por renovar (HU-06) | hecho ahora | `app/renovar.tsx`, avisos en `lib/avisos.ts` |
| F4: datos de ejemplo y guía | hecho ahora | `src/db/demo.ts`, `docs/CREDENCIALES.md`, bienvenida en 3 pasos |
| F4: respaldo y restauración | hecho ahora | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| F4: generar el APK | imposible | Requiere compilar con Gradle/EAS, fuera de esta pasada |
| F4: instalar en clientes piloto, seguimiento y correcciones | imposible | Requiere clientes reales y teléfonos |
| F4: íconos, nombre, textos y capturas | hecho ahora | `assets/images/marca`, `app.json`, `docs/capturas` |
| F4: release v1.0.0 y precio | imposible | Decisión del dueño |

### PLANNING.md y BACKLOG.md (las 45 tareas)

| Tareas | Estado | Dónde |
|---|---|---|
| F1-T1 a F1-T7 | hecho ahora (F1-T2 en web) | ver ROADMAP F1 |
| F2-T1, F2-T6, F2-T11 (datos) | hecho ahora | `src/db/schema.ts` v2: `horarios`, `paquetes`, `asistencias`, `reposiciones` |
| F2-T2, F2-T7, F2-T12 (reglas con pruebas) | hecho ahora | `lib/agenda.ts`, `lib/clases.ts`; `agenda.test.ts`, `clases.test.ts` |
| F2-T3, F2-T8, F2-T13 (pantallas) | hecho ahora | `agenda`, `alumno/[id]`, `asistencia` |
| F2-T4, F2-T9, F2-T14 (vacío, carga, error) | hecho ahora | `Aviso` ilustrado, `Cargando` con brillo, «Reintentar» en cada pantalla |
| F2-T5, F2-T10, F2-T15 (verificación en teléfono) | imposible | Verificado en web (412 × 915 y 820 × 1180); falta un teléfono físico |
| F3-T1, F3-T6, F3-T11 (datos) | hecho ahora | `notas`, consulta del período en `db/informes.ts`, `paquetes.avisado_en` |
| F3-T2, F3-T7, F3-T12 (reglas con pruebas) | hecho ahora | `corregirNota`, `armarReporte`, `debeAvisarRenovacion`; pruebas en `clases`, `reporte-avisos`, `flujos` |
| F3-T3, F3-T8, F3-T13 (pantallas) | hecho ahora | `notas`, `reporte/[alumnoId]`, `renovar` |
| F3-T4, F3-T9, F3-T14 (estados) | hecho ahora | Vacíos con ilustración y explicación (RP-05 incluido) |
| F3-T5, F3-T10, F3-T15 (verificación en teléfono) | imposible | Verificado en web; falta un teléfono físico |
| F4-T1, F4-T2, F4-T7 | hecho ahora | ver ROADMAP F4 |
| F4-T3 a F4-T6, F4-T8 | imposible | APK, piloto y release |
| Definición de «terminado»: tsc y test | hecho ahora | `npx tsc --noEmit`, `npm test`, `npx expo lint` en 0 |
| Definición de «terminado»: modo avión, estados, persistencia, CHANGELOG | hecho ahora | SQLite local; estados en todas las pantallas |

### SPEC.md

| Ítem | Estado | Dónde |
|---|---|---|
| RB-01 campos obligatorios | hecho ahora | `validarAlumno`, `validarPaquete`, `validarBloque`, `validarNota`, `validarPago` |
| RB-02 montos ≥ 0 en Bs | hecho ahora | `numero()` y validaciones; `formatearMonto` |
| RB-03 fechas ISO, mostradas en local | hecho ahora | `lib/fechas.ts` |
| RB-04 confirmar al borrar o anular | hecho ahora | `confirmar()` propio en cada borrado (nunca `Alert`) |
| RB-05 saldos desde los movimientos | hecho ahora | `usadas` = COUNT de `asistencias` que descuentan; pagado = SUM de `pagos` |
| RP-01 a RP-06 | hecho ahora | `flujos.test.ts` prueba cada una |
| HU-01 a HU-06: flujo, caso borde, persistencia y validación | hecho ahora | Pantallas de arriba; persistencia en SQLite |
| Editar y borrar registros | hecho ahora | Formularios y menús de cada ficha |
| Respaldo y restauración | hecho ahora | `app/respaldo.tsx` |
| Casos borde: base vacía, textos largos, permiso de avisos denegado, cierre a mitad de guardado | hecho ahora | Cuenta vacía `andres`; `maxLength`; aviso «Sin permiso»; transacciones `withTransactionAsync` |
| Casos borde: cambio de fecha o zona horaria | hecho ahora | Fechas locales sin hora (`hoyISO`), la agenda se recalcula al entrar |
| No funcionales: sin conexión, español, 1.000 registros, 44 pt, datos borrables | hecho ahora | `useTramos`, prueba de 1.000 alumnos, `BorrarCuenta`, `borrarAlumno` |
| expo-print, expo-sharing, expo-notifications | hecho ahora | `lib/archivos.ts`, `servicios/recordatorios.ts` |
| Notificaciones del teléfono | imposible en web | En web se avisa que solo se programan en el teléfono |
| Criterio 1.0: APK en teléfono limpio | imposible | Requiere teléfono y compilación |

### PANTALLAS.md, DATOS.md, PRUEBAS.md, PROPUESTA.md, PLAN.md y ESTADO.md

| Documento | Ítem | Estado | Dónde |
|---|---|---|---|
| PANTALLAS | Encabezado con volver, botón principal, cargando / vacío / error, confirmar borrado | hecho ahora | `EncabezadoApp`, `BotonDegradado`, `Cargando`, `Aviso`, `confirmar` |
| PANTALLAS | Pantallas HU-01 a HU-06 con sus mensajes de éxito, error y regla | hecho ahora | Toasts y diálogos en cada pantalla |
| DATOS | Tablas `horarios`, `paquetes` (con `avisado_en`), `asistencias`, `reposiciones`, `notas` | hecho ahora | `src/db/schema.ts` v2 |
| PRUEBAS | Unitarias, tipos y datos | hecho ahora | 13 suites de Jest, `tsc`, migración en memoria |
| PRUEBAS | CB-01 a CB-05 y CP-xxa/b/c | hecho ahora | `flujos.test.ts` y verificación en web |
| PRUEBAS | CP-xxd en modo avión y piloto | imposible | Requiere teléfono y clientes |
| PROPUESTA | Las seis funciones de la propuesta | hecho ahora | ver HU-01 a HU-06 |
| PLAN | Fase 0 (entrevistas) y fase 4 (piloto, APK) | imposible | Decisión y trabajo del dueño |
| PLAN | Fases 1 a 3 | hecho ahora | ver arriba |
| ESTADO | Actualizado con lo que ya funciona | hecho ahora | `docs/ESTADO.md` |

## Revisión final BRIEF7 (24/12/2026)

Recorrido en Expo web (puerto 8092) en celular 412×915 y tablet 820×1180, claro y oscuro, con las tres cuentas
(Lucía profesora, Roberto tutor, Andrés sin datos), comparando con las capturas de CrucePass.

- **Login:** tarjeta superpuesta, campos con ícono, botón con degradado, «Acceso rápido de prueba» que solo rellena
  y «Síguenos en redes» con íconos reales. Nombre y eslogan propios.
- **Inicio y menú:** 21 rutas de la profesora y las del tutor recorridas sin errores de consola ni desbordes; barra
  inferior con el botón central (Marcar para el profesor, Mis hijos para el tutor); estados vacíos ilustrados con
  Andrés.
- **Acciones reales probadas:** agregar alumno con paquete (abre su horario fijo y aparece en Alumnos), marcar todas
  las clases del día como presentes (la agenda las muestra «Presente») y exportar los cobros del mes en CSV (se
  descarga `cobros-2026-12.csv`).
- **Corregido:**
  - Login: el nombre y el eslogan iban sobre la foto sin velo y «avances» quedaba encima del alumno; ahora hay un
    velo claro a la izquierda, como en las otras apps.
  - Preferencias: el título «Recordatorios» quedaba fuera de la tarjeta, encima de la cabecera morada, y no se leía;
    ahora va dentro de la tarjeta.
  - Avisos, consultas, nota corregida y paquete ofrecido tomaban el día de la marca en UTC; de noche (UTC−4) salía
    el día siguiente. Ahora usan la fecha local (`diaLocal`).
- **Verificación:** `tsc --noEmit` sin errores; `npm test` 13 suites y 54 pruebas en verde.
