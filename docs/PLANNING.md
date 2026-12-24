# Plan de desarrollo — ClaseAgenda

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Prueba en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [ ] Estados vacíos, de carga y de error resueltos, con textos en español.
- [ ] Los datos persisten al reiniciar la app.
- [ ] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 9 | 13 | 15 |
| 3 | Diferenciador | 6 | 19 | 15 |
| 4 | Piloto y lanzamiento | 12 | 31 | 8 |

Total: **31 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 9 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Alumnos y horarios), HU-02 (Paquetes con saldo), HU-03 (Asistencia y reposiciones).

### HU-01 — Alumnos y horarios

**Como** profesor **quiero** alumnos y horarios **para** organizar la semana.

- **Datos sugeridos:** `horarios(alumno_id, dia, hora, duracion)`
- **Pantalla:** Agenda semanal
- **Caso borde:** Se avisa si dos clases se cruzan

**Tareas**
- [ ] **F2-T1** Datos (horarios(alumno_id, dia, hora, duracion)) con migración y consultas (3.5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Se avisa si dos clases se cruzan» (4.5 h)
- [ ] **F2-T3** Pantalla (Agenda semanal) (6.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando asigno un horario fijo a un alumno, entonces aparece en la agenda semanal.
- [ ] Caso borde: Se avisa si dos clases se cruzan.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Paquetes con saldo

**Como** profesor **quiero** paquetes con saldo **para** saber cuántas clases quedan.

- **Datos sugeridos:** `paquetes(alumno_id, clases, precio, vence)`
- **Pantalla:** Saldo en la ficha
- **Caso borde:** El saldo no queda negativo

**Tareas**
- [ ] **F2-T6** Datos (paquetes(alumno_id, clases, precio, vence)) con migración y consultas (3.5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «El saldo no queda negativo» (4.5 h)
- [ ] **F2-T8** Pantalla (Saldo en la ficha) (6.5 h)
- [ ] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando vendo un paquete y dicto clases, entonces cada clase descuenta una.
- [ ] Caso borde: El saldo no queda negativo.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Asistencia y reposiciones

**Como** profesor **quiero** asistencia y reposiciones **para** cumplir lo pagado.

- **Datos sugeridos:** `asistencias(clase_id, estado), reposiciones(clase_id, fecha)`
- **Pantalla:** Marcado rápido y pendientes
- **Caso borde:** Una falta sin aviso descuenta la clase

**Tareas**
- [ ] **F2-T11** Datos (asistencias(clase_id, estado), reposiciones(clase_id, fecha)) con migración y consultas (3.5 h)
- [ ] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Una falta sin aviso descuenta la clase» (4.5 h)
- [ ] **F2-T13** Pantalla (Marcado rápido y pendientes) (6.5 h)
- [ ] **F2-T14** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando marco presente, falta o aviso, entonces la falta avisada genera reposición.
- [ ] Caso borde: Una falta sin aviso descuenta la clase.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: aparece en la agenda semanal.
- [ ] HU-02: cada clase descuenta una.
- [ ] HU-03: la falta avisada genera reposición.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 6 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Notas de avance), HU-05 (Reporte para padres), HU-06 (Aviso de renovación).

### HU-04 — Notas de avance

**Como** profesor **quiero** notas de avance **para** recordar qué se trabajó.

- **Datos sugeridos:** `notas(clase_id, texto)`
- **Pantalla:** Historial de avance
- **Caso borde:** Una nota se puede corregir sin cambiar su fecha

**Tareas**
- [ ] **F3-T1** Datos (notas(clase_id, texto)) con migración y consultas (2.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Una nota se puede corregir sin cambiar su fecha» (3 h)
- [ ] **F3-T3** Pantalla (Historial de avance) (4 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando escribo una nota al terminar, entonces queda fechada en el historial.
- [ ] Caso borde: Una nota se puede corregir sin cambiar su fecha.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Reporte para padres

**Como** profesor **quiero** reporte para padres **para** mostrar resultados.

- **Datos sugeridos:** `consulta del período`
- **Pantalla:** Vista previa y compartir
- **Caso borde:** Sin clases en el período se explica

**Tareas**
- [ ] **F3-T6** Datos (consulta del período) con migración y consultas (3.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Sin clases en el período se explica» (4.5 h)
- [ ] **F3-T8** Pantalla (Vista previa y compartir) (6.5 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando genero el reporte del mes, entonces reúne asistencia, saldo y notas en PDF.
- [ ] Caso borde: Sin clases en el período se explica.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-06 — Aviso de renovación

**Como** profesor **quiero** aviso de renovación **para** no cortar la continuidad.

- **Datos sugeridos:** `paquetes(avisado_en)`
- **Pantalla:** Lista Por renovar
- **Caso borde:** No se avisa dos veces por el mismo paquete

**Tareas**
- [ ] **F3-T11** Datos (paquetes(avisado_en)) con migración y consultas (1 h)
- [ ] **F3-T12** Reglas en src/lib/ con pruebas, incluido el caso «No se avisa dos veces por el mismo paquete» (1.5 h)
- [ ] **F3-T13** Pantalla (Lista Por renovar) (2 h)
- [ ] **F3-T14** Estados vacíos, carga y errores con mensajes en español (0.5 h)
- [ ] **F3-T15** Verificación manual de HU-06 en un teléfono y CHANGELOG (0.5 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando quedan dos clases o menos, entonces recibo un aviso para ofrecer otro paquete.
- [ ] Caso borde: No se avisa dos veces por el mismo paquete.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: queda fechada en el historial.
- [ ] HU-05: reúne asistencia, saldo y notas en PDF.
- [ ] HU-06: recibo un aviso para ofrecer otro paquete.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Alumnos y horarios: datos (horarios(alumno_id, dia, hora, duracion)) con migración y consultas (3.5 h); `F2-T2` Alumnos y horarios: reglas en src/lib/ con pruebas, incluido el caso «Se avisa si dos clases se cruzan» (2.5 h).
- **Día 6:** `F2-T2` Alumnos y horarios: reglas en src/lib/ con pruebas, incluido el caso «Se avisa si dos clases se cruzan» (2 h); `F2-T3` Alumnos y horarios: pantalla (Agenda semanal) (4 h).
- **Día 7:** `F2-T3` Alumnos y horarios: pantalla (Agenda semanal) (2.5 h); `F2-T4` Alumnos y horarios: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Alumnos y horarios: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Alumnos y horarios: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Paquetes con saldo: datos (paquetes(alumno_id, clases, precio, vence)) con migración y consultas (3.5 h); `F2-T7` Paquetes con saldo: reglas en src/lib/ con pruebas, incluido el caso «El saldo no queda negativo» (2 h).
- **Día 9:** `F2-T7` Paquetes con saldo: reglas en src/lib/ con pruebas, incluido el caso «El saldo no queda negativo» (2.5 h); `F2-T8` Paquetes con saldo: pantalla (Saldo en la ficha) (3.5 h).
- **Día 10:** `F2-T8` Paquetes con saldo: pantalla (Saldo en la ficha) (3 h); `F2-T9` Paquetes con saldo: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Paquetes con saldo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T10` Paquetes con saldo: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Asistencia y reposiciones: datos (asistencias(clase_id, estado), reposiciones(clase_id, fecha)) con migración y consultas (3.5 h); `F2-T12` Asistencia y reposiciones: reglas en src/lib/ con pruebas, incluido el caso «Una falta sin aviso descuenta la clase» (1.5 h).
- **Día 12:** `F2-T12` Asistencia y reposiciones: reglas en src/lib/ con pruebas, incluido el caso «Una falta sin aviso descuenta la clase» (3 h); `F2-T13` Asistencia y reposiciones: pantalla (Marcado rápido y pendientes) (3 h).
- **Día 13:** `F2-T13` Asistencia y reposiciones: pantalla (Marcado rápido y pendientes) (3.5 h); `F2-T14` Asistencia y reposiciones: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T15` Asistencia y reposiciones: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 14:** `F2-T15` Asistencia y reposiciones: verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h); `F3-T1` Notas de avance: datos (notas(clase_id, texto)) con migración y consultas (2.5 h); `F3-T2` Notas de avance: reglas en src/lib/ con pruebas, incluido el caso «Una nota se puede corregir sin cambiar su fecha» (2 h).

### Fase 3 — Diferenciador
- **Día 15:** `F3-T2` Notas de avance: reglas en src/lib/ con pruebas, incluido el caso «Una nota se puede corregir sin cambiar su fecha» (1 h); `F3-T3` Notas de avance: pantalla (Historial de avance) (4 h); `F3-T4` Notas de avance: estados vacíos, carga y errores con mensajes en español (1 h).
- **Día 16:** `F3-T5` Notas de avance: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h); `F3-T6` Reporte para padres: datos (consulta del período) con migración y consultas (3.5 h); `F3-T7` Reporte para padres: reglas en src/lib/ con pruebas, incluido el caso «Sin clases en el período se explica» (1.5 h).
- **Día 17:** `F3-T7` Reporte para padres: reglas en src/lib/ con pruebas, incluido el caso «Sin clases en el período se explica» (3 h); `F3-T8` Reporte para padres: pantalla (Vista previa y compartir) (3 h).
- **Día 18:** `F3-T8` Reporte para padres: pantalla (Vista previa y compartir) (3.5 h); `F3-T9` Reporte para padres: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Reporte para padres: verificación manual de HU-05 en un teléfono y CHANGELOG (0.5 h).
- **Día 19:** `F3-T10` Reporte para padres: verificación manual de HU-05 en un teléfono y CHANGELOG (1.5 h); `F3-T11` Aviso de renovación: datos (paquetes(avisado_en)) con migración y consultas (1 h); `F3-T12` Aviso de renovación: reglas en src/lib/ con pruebas, incluido el caso «No se avisa dos veces por el mismo paquete» (1.5 h); `F3-T13` Aviso de renovación: pantalla (Lista Por renovar) (2 h).
- **Día 20:** `F3-T14` Aviso de renovación: estados vacíos, carga y errores con mensajes en español (0.5 h); `F3-T15` Aviso de renovación: verificación manual de HU-06 en un teléfono y CHANGELOG (0.5 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribe primero la prueba de la lógica, después el código.
3. Prueba en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabas
- Más de 2 horas sin avanzar: reduce al caso mínimo y anota lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
