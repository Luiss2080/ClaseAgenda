# Roadmap de ClaseAgenda

> Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.
- **Usuario:** Profesores particulares e institutos.
- **Duración estimada:** 31 días (45 tareas, ~187 horas).
- **Servidor:** no se necesita.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 9 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 6 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando asigno un horario fijo a un alumno, aparece en la agenda semanal; cuando vendo un paquete y dicto clases, cada clase descuenta una; cuando marco presente, falta o aviso, la falta avisada genera reposición.

### Hito 3 — Diferenciador
**Demo:** Cuando escribo una nota al terminar, queda fechada en el historial; cuando genero el reporte del mes, reúne asistencia, saldo y notas en PDF; cuando quedan dos clases o menos, recibo un aviso para ofrecer otro paquete.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Alumnos y horarios; HU-02 Paquetes con saldo; HU-03 Asistencia y reposiciones.
- **Depende de:** fase 1.
- **Duración:** 9 días, 55.5 horas.
- **Entregables:**
  - Alumnos y horarios: Agenda semanal
  - Paquetes con saldo: Saldo en la ficha
  - Asistencia y reposiciones: Marcado rápido y pendientes
- **Criterio de salida:**
  - HU-01: aparece en la agenda semanal.
  - HU-02: cada clase descuenta una.
  - HU-03: la falta avisada genera reposición.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Notas de avance; HU-05 Reporte para padres; HU-06 Aviso de renovación.
- **Depende de:** fase 2.
- **Duración:** 6 días, 35.5 horas.
- **Entregables:**
  - Notas de avance: Historial de avance
  - Reporte para padres: Vista previa y compartir
  - Aviso de renovación: Lista Por renovar
- **Criterio de salida:**
  - HU-04: queda fechada en el historial.
  - HU-05: reúne asistencia, saldo y notas en PDF.
  - HU-06: recibo un aviso para ofrecer otro paquete.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
