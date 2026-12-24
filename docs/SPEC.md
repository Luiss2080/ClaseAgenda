# Especificación — ClaseAgenda

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.

**Cliente objetivo:** Profesores particulares e institutos. **Usuario principal:** profesor.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Organizar la semana.
- Saber cuántas clases quedan.
- Cumplir lo pagado.
- Recordar qué se trabajó.
- Mostrar resultados.
- No cortar la continuidad.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Alumnos y horarios.
- Paquetes con saldo.
- Asistencia y reposiciones.
- Notas de avance.
- Reporte para padres.
- Aviso de renovación.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Se avisa si dos clases se cruzan.
- **RP-02** El saldo no queda negativo.
- **RP-03** Una falta sin aviso descuenta la clase.
- **RP-04** Una nota se puede corregir sin cambiar su fecha.
- **RP-05** Sin clases en el período se explica.
- **RP-06** No se avisa dos veces por el mismo paquete.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Alumnos y horarios

**Como** profesor **quiero** alumnos y horarios **para** organizar la semana.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando asigno un horario fijo a un alumno, entonces aparece en la agenda semanal.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Se avisa si dos clases se cruzan».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Paquetes con saldo

**Como** profesor **quiero** paquetes con saldo **para** saber cuántas clases quedan.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando vendo un paquete y dicto clases, entonces cada clase descuenta una.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «El saldo no queda negativo».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Asistencia y reposiciones

**Como** profesor **quiero** asistencia y reposiciones **para** cumplir lo pagado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando marco presente, falta o aviso, entonces la falta avisada genera reposición.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Una falta sin aviso descuenta la clase».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Notas de avance

**Como** profesor **quiero** notas de avance **para** recordar qué se trabajó.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando escribo una nota al terminar, entonces queda fechada en el historial.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Una nota se puede corregir sin cambiar su fecha».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Reporte para padres

**Como** profesor **quiero** reporte para padres **para** mostrar resultados.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando genero el reporte del mes, entonces reúne asistencia, saldo y notas en PDF.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Sin clases en el período se explica».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-06 — Aviso de renovación

**Como** profesor **quiero** aviso de renovación **para** no cortar la continuidad.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando quedan dos clases o menos, entonces recibo un aviso para ofrecer otro paquete.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-06, entonces la app lo impide o lo avisa: «No se avisa dos veces por el mismo paquete».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Agenda semanal.
- HU-02: Saldo en la ficha.
- HU-03: Marcado rápido y pendientes.
- HU-04: Historial de avance.
- HU-05: Vista previa y compartir.
- HU-06: Lista Por renovar.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `alumnos`, `clases`, `pagos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Se avisa si dos clases se cruzan.
- El saldo no queda negativo.
- Una falta sin aviso descuenta la clase.
- Una nota se puede corregir sin cambiar su fecha.
- Sin clases en el período se explica.
- No se avisa dos veces por el mismo paquete.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-notifications | Avisos locales |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **alumnos**: tabla con nombre, telefono, materia, mensualidad.
- **clases**: tabla con alumno id, fecha, hora, duracion min, estado, tema.
- **pagos**: tabla con alumno id, periodo, monto, fecha.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intenta de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Se avisa si dos clases se cruzan. |
| RP-02 | El saldo no queda negativo. |
| RP-03 | Una falta sin aviso descuenta la clase. |
| RP-04 | Una nota se puede corregir sin cambiar su fecha. |
| RP-05 | Sin clases en el período se explica. |
| RP-06 | No se avisa dos veces por el mismo paquete. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Agenda semanal | horarios(alumno_id, dia, hora, duracion) |
| HU-02 | RP-02 | Saldo en la ficha | paquetes(alumno_id, clases, precio, vence) |
| HU-03 | RP-03 | Marcado rápido y pendientes | asistencias(clase_id, estado), reposiciones(clase_id, fecha) |
| HU-04 | RP-04 | Historial de avance | notas(clase_id, texto) |
| HU-05 | RP-05 | Vista previa y compartir | consulta del período |
| HU-06 | RP-06 | Lista Por renovar | paquetes(avisado_en) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
