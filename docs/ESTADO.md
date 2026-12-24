# Estado del código

## Ya funciona (web y Expo Go, sin conexión)
- **Ingreso:** cuentas locales con contraseña con sal, límite de 5 intentos, registro de profesor, cambio de contraseña, borrar cuenta y bienvenida en 3 pasos (`app/login.tsx`, `app/registro.tsx`, `app/bienvenida.tsx`).
- **Roles:** profesor (gestiona todo) y tutor (solo lectura de sus hijos), con rutas protegidas (`app/_layout.tsx`).
- **Inicio:** clases de hoy, por renovar, por cobrar y accesos rápidos; para el tutor, saldo y próxima clase de cada hijo (`app/index.tsx`).
- **HU-01 Agenda:** semana y mes, horarios fijos con aviso de cruce (RP-01), clases sueltas y reposiciones (`app/agenda.tsx`, `app/horarios/[alumnoId].tsx`, `app/clase-form.tsx`).
- **HU-02 Paquetes:** venta con pago parcial, saldo que nunca queda negativo (RP-02) y clases por cobrar que cubre el siguiente paquete (`app/paquetes.tsx`, `app/paquete-form.tsx`).
- **HU-03 Asistencia:** marcado rápido o en lote; la falta sin aviso descuenta y la avisada o cancelada genera reposición (RP-03) (`app/asistencia.tsx`).
- **HU-04 Notas:** nota y logro por clase; al corregir conserva su fecha (RP-04) (`app/notas.tsx`, `app/clase/[id].tsx`).
- **HU-05 Reporte:** reporte del mes en PDF o WhatsApp; un mes sin clases se explica (RP-05) (`app/reporte/[alumnoId].tsx`).
- **HU-06 Renovación:** lista «Por renovar» y aviso una sola vez por paquete (RP-06) (`app/renovar.tsx`).
- **Cobros:** mensualidades con día de cobro configurable, avisos por WhatsApp, recibos y CSV (`app/cobros.tsx`).
- **Extras:** alumnos con filtros y favoritos, ficha con acceso del tutor, consultas con seguimiento, notificaciones, historial, estadísticas con gráficos, ayuda, preferencias (tema claro/oscuro/sistema, tamaño de letra, animaciones), términos y respaldo.

## Falta (necesita teléfono, servidor o decisión)
- Probar en un teléfono físico y en modo avión real; las notificaciones del teléfono solo se ven ahí.
- Generar el APK y hacer el piloto con clientes.

## Cómo empezar
```bash
npm install
npx expo start --web --port 8092
```
Cuentas de prueba en [CREDENCIALES.md](CREDENCIALES.md).
