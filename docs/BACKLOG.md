# Backlog de issues — ClaseAgenda

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 9 | 15 | 55.5 |
| Fase 3 — Diferenciador | 6 | 15 | 35.5 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **45 tareas**, ~187 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Alumnos y horarios: datos (horarios(alumno_id, dia, hora, duracion)) con migración y consultas | HU-01 | datos | Alta | 3.5 |
| `F2-T2` | Alumnos y horarios: reglas en src/lib/ con pruebas, incluido el caso «Se avisa si dos clases se cruzan» | HU-01 | lógica | Alta | 4.5 |
| `F2-T3` | Alumnos y horarios: pantalla (Agenda semanal) | HU-01 | ui | Alta | 6.5 |
| `F2-T4` | Alumnos y horarios: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 2 |
| `F2-T5` | Alumnos y horarios: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 2 |
| `F2-T6` | Paquetes con saldo: datos (paquetes(alumno_id, clases, precio, vence)) con migración y consultas | HU-02 | datos | Alta | 3.5 |
| `F2-T7` | Paquetes con saldo: reglas en src/lib/ con pruebas, incluido el caso «El saldo no queda negativo» | HU-02 | lógica | Alta | 4.5 |
| `F2-T8` | Paquetes con saldo: pantalla (Saldo en la ficha) | HU-02 | ui | Alta | 6.5 |
| `F2-T9` | Paquetes con saldo: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 2 |
| `F2-T10` | Paquetes con saldo: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 2 |
| `F2-T11` | Asistencia y reposiciones: datos (asistencias(clase_id, estado), reposiciones(clase_id, fecha)) con migración y consultas | HU-03 | datos | Alta | 3.5 |
| `F2-T12` | Asistencia y reposiciones: reglas en src/lib/ con pruebas, incluido el caso «Una falta sin aviso descuenta la clase» | HU-03 | lógica | Alta | 4.5 |
| `F2-T13` | Asistencia y reposiciones: pantalla (Marcado rápido y pendientes) | HU-03 | ui | Alta | 6.5 |
| `F2-T14` | Asistencia y reposiciones: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 2 |
| `F2-T15` | Asistencia y reposiciones: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 2 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Notas de avance: datos (notas(clase_id, texto)) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Notas de avance: reglas en src/lib/ con pruebas, incluido el caso «Una nota se puede corregir sin cambiar su fecha» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Notas de avance: pantalla (Historial de avance) | HU-04 | ui | Alta | 4 |
| `F3-T4` | Notas de avance: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T5` | Notas de avance: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1 |
| `F3-T6` | Reporte para padres: datos (consulta del período) con migración y consultas | HU-05 | datos | Alta | 3.5 |
| `F3-T7` | Reporte para padres: reglas en src/lib/ con pruebas, incluido el caso «Sin clases en el período se explica» | HU-05 | lógica | Alta | 4.5 |
| `F3-T8` | Reporte para padres: pantalla (Vista previa y compartir) | HU-05 | ui | Alta | 6.5 |
| `F3-T9` | Reporte para padres: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 2 |
| `F3-T10` | Reporte para padres: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 2 |
| `F3-T11` | Aviso de renovación: datos (paquetes(avisado_en)) con migración y consultas | HU-06 | datos | Alta | 1 |
| `F3-T12` | Aviso de renovación: reglas en src/lib/ con pruebas, incluido el caso «No se avisa dos veces por el mismo paquete» | HU-06 | lógica | Alta | 1.5 |
| `F3-T13` | Aviso de renovación: pantalla (Lista Por renovar) | HU-06 | ui | Alta | 2 |
| `F3-T14` | Aviso de renovación: estados vacíos, carga y errores con mensajes en español | HU-06 | ui | Media | 0.5 |
| `F3-T15` | Aviso de renovación: verificación manual de HU-06 en un teléfono y CHANGELOG | HU-06 | pruebas | Media | 0.5 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Alumnos y horarios | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Paquetes con saldo | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Asistencia y reposiciones | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15 |
| HU-04 | Notas de avance | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Reporte para padres | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
| HU-06 | Aviso de renovación | F3-T11, F3-T12, F3-T13, F3-T14, F3-T15 |
