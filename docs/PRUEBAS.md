# Plan de pruebas — ClaseAgenda

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Alumnos y horarios

**Pruebas unitarias sugeridas**
- Caso correcto: aparece en la agenda semanal.
- Caso borde: Se avisa si dos clases se cruzan.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, asigno un horario fijo a un alumno | Aparece en la agenda semanal |
| CP-01b | Forzar el caso borde | Se avisa si dos clases se cruzan |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Paquetes con saldo

**Pruebas unitarias sugeridas**
- Caso correcto: cada clase descuenta una.
- Caso borde: El saldo no queda negativo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, vendo un paquete y dicto clases | Cada clase descuenta una |
| CP-02b | Forzar el caso borde | El saldo no queda negativo |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Asistencia y reposiciones

**Pruebas unitarias sugeridas**
- Caso correcto: la falta avisada genera reposición.
- Caso borde: Una falta sin aviso descuenta la clase.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, marco presente, falta o aviso | La falta avisada genera reposición |
| CP-03b | Forzar el caso borde | Una falta sin aviso descuenta la clase |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Notas de avance

**Pruebas unitarias sugeridas**
- Caso correcto: queda fechada en el historial.
- Caso borde: Una nota se puede corregir sin cambiar su fecha.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, escribo una nota al terminar | Queda fechada en el historial |
| CP-04b | Forzar el caso borde | Una nota se puede corregir sin cambiar su fecha |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Reporte para padres

**Pruebas unitarias sugeridas**
- Caso correcto: reúne asistencia, saldo y notas en PDF.
- Caso borde: Sin clases en el período se explica.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, genero el reporte del mes | Reúne asistencia, saldo y notas en PDF |
| CP-05b | Forzar el caso borde | Sin clases en el período se explica |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

### HU-06 Aviso de renovación

**Pruebas unitarias sugeridas**
- Caso correcto: recibo un aviso para ofrecer otro paquete.
- Caso borde: No se avisa dos veces por el mismo paquete.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-06a | Con datos cargados, quedan dos clases o menos | Recibo un aviso para ofrecer otro paquete |
| CP-06b | Forzar el caso borde | No se avisa dos veces por el mismo paquete |
| CP-06c | Cerrar y abrir la app después de CP-06a | El resultado se conserva |
| CP-06d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
