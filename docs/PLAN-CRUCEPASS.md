# Plan CrucePass — ClaseAgenda

Meta: que ClaseAgenda quede completa, funcional y con el acabado de **CrucePass** (cabeceras con imagen y degradado,
hojas que se montan sobre la cabecera, radios 24/18/999, campos en píldora, botones con degradado, diálogos propios,
estados vacíos ilustrados, animaciones que respetan «reducir movimiento»), con todo lo que piden SPEC, PROPUESTA,
PLANNING, ROADMAP, BACKLOG, PANTALLAS, DATOS y PRUEBAS.

Stack: Expo SDK 58 + expo-router + expo-sqlite (offline) + NativeWind (Tailwind). Marca violeta
(`#8B5CF6` / `#6D28D9`) con acento ámbar de lápiz (`#F59E0B`) y celeste pizarra para «presente».

## Roles y cuentas
| Rol | Qué hace |
|---|---|
| Profesor | Administra alumnos, horarios fijos, agenda, paquetes, asistencia, reposiciones, notas, mensualidades, reportes, avisos y respaldo. |
| Tutor (padre o madre) | Ve a sus hijos en solo lectura: próxima clase, saldo del paquete, asistencia, notas de avance y reportes; envía consultas al profesor y sigue su estado. |

Cuentas de demostración en SQLite (contraseña con hash y sal), con fila «Acceso rápido de prueba» en el login. Una
cuenta de profesor vacía muestra los estados vacíos. Detalle en [CREDENCIALES.md](CREDENCIALES.md).

## Pantallas
| Ruta | Pantalla | Rol | Historia |
|---|---|---|---|
| `app/bienvenida.tsx` | Bienvenida guiada de 3 pasos (imágenes, puntos, Saltar) | todos | — |
| `app/login.tsx` | Login con cabecera, hoja, acceso rápido, redes reales y pie | todos | — |
| `app/registro.tsx` | Crear cuenta de profesor | — | — |
| `app/index.tsx` | Inicio: clases de hoy con marcado rápido, contadores animados, accesos, por renovar, cobros | ambos | HU-01..06 |
| `app/agenda.tsx` | Agenda semanal y calendario del mes, cruces de horario | profesor | HU-01 |
| `app/clase-form.tsx` | Programar clase suelta o reposición | profesor | HU-01, HU-03 |
| `app/clase/[id].tsx` | Detalle de clase: asistencia, nota de avance, reposición | profesor | HU-03, HU-04 |
| `app/alumnos.tsx` | Alumnos con buscador, chips, orden, favoritos y deslizar | profesor | HU-01 |
| `app/alumno-form.tsx` | Alta y edición de alumno (materia del catálogo ilustrado) | profesor | F1-T4 |
| `app/alumno/[id].tsx` | Ficha: saldo del paquete, horarios fijos, clases, notas, pagos, acceso del tutor | ambos | HU-01, HU-02 |
| `app/horarios/[alumnoId].tsx` | Horarios fijos del alumno con aviso de cruce | profesor | HU-01 |
| `app/paquetes.tsx` | Paquetes con saldo (activos, agotados, vencidos) | profesor | HU-02 |
| `app/paquete-form.tsx` | Vender paquete (clases, precio, vence, pago) | profesor | HU-02 |
| `app/asistencia.tsx` | Marcado rápido y pendientes (sin marcar, reposiciones) | profesor | HU-03 |
| `app/notas.tsx` | Historial de avance con buscador y agrupado por fecha | ambos | HU-04 |
| `app/reporte/[alumnoId].tsx` | Reporte para padres: vista previa del mes y PDF | ambos | HU-05 |
| `app/renovar.tsx` | Lista «Por renovar» con aviso por WhatsApp una sola vez | profesor | HU-06 |
| `app/cobros.tsx` | Mensualidades del mes: pendientes, pagadas, aviso de cobro | profesor | mensualidades |
| `app/historial.tsx` | Movimientos (pagos, paquetes, clases) con chips, buscador y fechas | ambos | — |
| `app/estadisticas.tsx` | Gráficos animados: asistencia, ingresos, materias | profesor | — |
| `app/notificaciones.tsx` | Avisos leídos/no leídos, marcar todos, archivar con deshacer | ambos | HU-06 |
| `app/ayuda.tsx` | Preguntas frecuentes en acordeón, contacto | ambos | — |
| `app/consultas.tsx` | Consultas del tutor al profesor con seguimiento de estado | ambos | — |
| `app/ajustes.tsx` | Cuenta: avatar, datos, seguridad, accesos | ambos | — |
| `app/preferencias.tsx` | Tema claro/oscuro/sistema, tamaño de letra, movimiento, avisos | ambos | — |
| `app/respaldo.tsx` | Exportar y restaurar la base | profesor | F4-T2 |
| `app/legal.tsx` | Términos, privacidad y acerca de (versión) | ambos | — |
| `app/mis-hijos.tsx` | Hijos del tutor (pestaña) | tutor | HU-05 |

## Funciones por historia
- **HU-01** horarios fijos por alumno (día, hora, duración); la agenda semanal genera las clases de la semana desde
  los horarios; cruce de clases avisado (RP-01) al guardar horario o clase suelta.
- **HU-02** paquetes de N clases con precio y vencimiento; cada clase dictada (o falta sin aviso) descuenta una; el
  saldo nunca queda negativo (RP-02): sin saldo, la clase se marca «sin paquete» y se avisa.
- **HU-03** marcado rápido: presente, falta avisada (genera reposición pendiente y no descuenta), falta sin aviso
  (descuenta, RP-03), cancelada por el profesor (no descuenta, genera reposición).
- **HU-04** nota de avance por clase, fechada; al corregirla conserva su fecha y guarda «editada» (RP-04).
- **HU-05** reporte del mes con asistencia, saldo y notas en PDF (expo-print + expo-sharing); sin clases se explica
  (RP-05).
- **HU-06** lista «Por renovar» con paquetes de 2 clases o menos; el aviso se marca con `paquetes.avisado_en` y no se
  repite para el mismo paquete (RP-06); notificación local del teléfono.
- **Mensualidades** para alumnos de cuota mensual: período, pagado o pendiente, aviso de cobro por WhatsApp.
- **F1** editar y borrar alumnos, clases, pagos y paquetes con confirmación y borrado en cascada.
- **F4-T2** respaldo y restauración en archivo JSON con fecha.

## Transversal
Tema oscuro real (NativeWind `dark:`), tamaño de letra, reducir movimiento, límite de intentos en el login,
responsive celular y tablet (grillas y formularios en 2 columnas), sin emojis (íconos vectoriales), textos en tú,
pruebas unitarias de toda la lógica en `src/lib/` y de las consultas con una base en memoria.
