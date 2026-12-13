# Especificación de la propuesta — ClaseAgenda

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.

**Cliente objetivo:** Profesores particulares e institutos. **Usuario principal:** profesor.

**Problema (por validar):** hoy no pueden organizar la semana; ni saber cuántas clases quedan; ni cumplir lo pagado, o lo hacen a mano.

## 2. Alcance
### Incluido
- Alumnos y horarios
- Paquetes con saldo
- Asistencia y reposiciones
- Notas de avance
- Reporte para padres
- Aviso de renovación

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Se avisa si dos clases se cruzan.
- **RP-02** El saldo no queda negativo.
- **RP-03** Una falta sin aviso descuenta la clase.
- **RP-04** Una nota se puede corregir sin cambiar su fecha.
- **RP-05** Sin clases en el período se explica.
- **RP-06** No se avisa dos veces por el mismo paquete.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Alumnos y horarios
**Como** profesor **quiero** alumnos y horarios **para** organizar la semana.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando asigno un horario fijo a un alumno, entonces aparece en la agenda semanal.
- [ ] Caso borde: Se avisa si dos clases se cruzan.

### HU-02 — Paquetes con saldo
**Como** profesor **quiero** paquetes con saldo **para** saber cuántas clases quedan.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando vendo un paquete y dicto clases, entonces cada clase descuenta una.
- [ ] Caso borde: El saldo no queda negativo.

### HU-03 — Asistencia y reposiciones
**Como** profesor **quiero** asistencia y reposiciones **para** cumplir lo pagado.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando marco presente, falta o aviso, entonces la falta avisada genera reposición.
- [ ] Caso borde: Una falta sin aviso descuenta la clase.

### HU-04 — Notas de avance
**Como** profesor **quiero** notas de avance **para** recordar qué se trabajó.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando escribo una nota al terminar, entonces queda fechada en el historial.
- [ ] Caso borde: Una nota se puede corregir sin cambiar su fecha.

### HU-05 — Reporte para padres
**Como** profesor **quiero** reporte para padres **para** mostrar resultados.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando genero el reporte del mes, entonces reúne asistencia, saldo y notas en PDF.
- [ ] Caso borde: Sin clases en el período se explica.

### HU-06 — Aviso de renovación
**Como** profesor **quiero** aviso de renovación **para** no cortar la continuidad.

**Fase:** 3 — Diferenciador. **Estimación:** 1 días.

- [ ] Dado que uso la app, cuando quedan dos clases o menos, entonces recibo un aviso para ofrecer otro paquete.
- [ ] Caso borde: No se avisa dos veces por el mismo paquete.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Agenda semanal |
| HU-02 | Saldo en la ficha |
| HU-03 | Marcado rápido y pendientes |
| HU-04 | Historial de avance |
| HU-05 | Vista previa y compartir |
| HU-06 | Lista Por renovar |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `horarios(alumno_id, dia, hora, duracion)` |
| HU-02 | `paquetes(alumno_id, clases, precio, vence)` |
| HU-03 | `asistencias(clase_id, estado), reposiciones(clase_id, fecha)` |
| HU-04 | `notas(clase_id, texto)` |
| HU-05 | `consulta del período` |
| HU-06 | `paquetes(avisado_en)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
