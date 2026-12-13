# Pantallas — ClaseAgenda

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/alumnos-y-horarios.tsx  (HU-01, propuesta)
├── app/paquetes-saldo.tsx  (HU-02, propuesta)
├── app/asistencia-y-reposiciones.tsx  (HU-03, propuesta)
├── app/notas-avance.tsx  (HU-04, propuesta)
├── app/reporte-padres.tsx  (HU-05, propuesta)
└── app/aviso-renovacion.tsx  (HU-06, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Alumnos y horarios — `app/alumnos-y-horarios.tsx`

**Qué muestra:** Agenda semanal.

**Objetivo:** organizar la semana.

```
┌──────────────────────────────┐
│ ← Alumnos y horarios         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** asigno un horario fijo a un alumno → aparece en la agenda semanal.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Se avisa si dos clases se cruzan.» |

### HU-02 Paquetes con saldo — `app/paquetes-saldo.tsx`

**Qué muestra:** Saldo en la ficha.

**Objetivo:** saber cuántas clases quedan.

```
┌──────────────────────────────┐
│ ← Paquetes con saldo         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** vendo un paquete y dicto clases → cada clase descuenta una.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «El saldo no queda negativo.» |

### HU-03 Asistencia y reposiciones — `app/asistencia-y-reposiciones.tsx`

**Qué muestra:** Marcado rápido y pendientes.

**Objetivo:** cumplir lo pagado.

```
┌──────────────────────────────┐
│ ← Asistencia y reposiciones  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** marco presente, falta o aviso → la falta avisada genera reposición.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Una falta sin aviso descuenta la clase.» |

### HU-04 Notas de avance — `app/notas-avance.tsx`

**Qué muestra:** Historial de avance.

**Objetivo:** recordar qué se trabajó.

```
┌──────────────────────────────┐
│ ← Notas de avance            │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** escribo una nota al terminar → queda fechada en el historial.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Una nota se puede corregir sin cambiar su fecha.» |

### HU-05 Reporte para padres — `app/reporte-padres.tsx`

**Qué muestra:** Vista previa y compartir.

**Objetivo:** mostrar resultados.

```
┌──────────────────────────────┐
│ ← Reporte para padres        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** genero el reporte del mes → reúne asistencia, saldo y notas en PDF.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Sin clases en el período se explica.» |

### HU-06 Aviso de renovación — `app/aviso-renovacion.tsx`

**Qué muestra:** Lista Por renovar.

**Objetivo:** no cortar la continuidad.

```
┌──────────────────────────────┐
│ ← Aviso de renovación        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** quedan dos clases o menos → recibo un aviso para ofrecer otro paquete.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se avisa dos veces por el mismo paquete.» |

