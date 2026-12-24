# Cuentas de prueba

Se crean solas la primera vez que abres la app en modo desarrollo (`__DEV__`), junto con los datos de
demostración. En la pantalla de ingreso, la fila **«Acceso rápido de prueba»** rellena el usuario y la
contraseña de cada una (no entra sola: tú tocas «Ingresar»). En un APK de producción no aparece.

| Usuario | Contraseña | Rol | Qué muestra |
|---|---|---|---|
| `lucia` | `clase2026` | Profesora | 8 alumnos (uno archivado), horarios fijos, 5 semanas de clases marcadas, paquetes por renovar, mensualidades con una pendiente, una reposición programada, notas de avance y consultas de un tutor. |
| `roberto` | `clase2026` | Tutor | Ve solo a sus hijos: saldo del paquete, agenda, notas, reporte del mes y sus consultas (una respondida y una abierta). |
| `andres` | `clase2026` | Profesor | Cuenta vacía: sirve para ver los estados vacíos ilustrados y el primer uso. |

- Límite de intentos: 5 fallos seguidos bloquean el ingreso de ese usuario 5 minutos.
- Las contraseñas se guardan con sal y hash (`src/lib/hash.ts`); estas son solo de demostración.
- Web de desarrollo: `npx expo start --web --port 8092` y abrir `http://localhost:8092`.
