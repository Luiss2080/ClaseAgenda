<div align="center">

<img src="docs/assets/logo.svg" alt="ClaseAgenda" width="96" height="96"/>

# ClaseAgenda

**Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[Propuesta](#propuesta) · [Funciones](#funciones) · [Cuentas de prueba](#cuentas-de-prueba) · [Stack](#stack) · [Estructura](#estructura) · [Configuración](#configuración) · [Pruebas](#pruebas)

</div>

---

## Propuesta

Paquetes de clases con saldo, reposiciones y reporte de avance para los padres. Funciona sin conexión: todo se guarda en el teléfono.

**Para:** profesores particulares e institutos · **Estado:** completa en web y Expo Go; falta el piloto en teléfono y el APK.

<p align="center">
<img src="docs/capturas/app/profesor_01_inicio.png" alt="Inicio del profesor" width="220"/>
<img src="docs/capturas/app/profesor_02_agenda.png" alt="Agenda semanal" width="220"/>
<img src="docs/capturas/app/tutor_01_inicio.png" alt="Inicio del tutor" width="220"/>
</p>

## Funciones

- **Agenda:** semana y mes, horarios fijos por alumno, clases sueltas, aviso de cruce de horarios y reposiciones.
- **Paquetes con saldo:** venta con pago parcial; el saldo nunca queda negativo y las clases sin saldo quedan por cobrar.
- **Asistencia:** marcado rápido o en lote; la falta sin aviso descuenta y la avisada genera reposición.
- **Notas de avance:** nota y logro por clase, corregibles sin perder su fecha.
- **Reporte para padres:** reporte del mes en PDF o por WhatsApp, con gráfico de asistencia.
- **Renovación y cobros:** lista por renovar con aviso una sola vez por paquete, mensualidades con día de cobro, recibos y CSV.
- **Tutor:** acceso de solo lectura al saldo, la agenda y las notas de sus hijos, con consultas al profesor.
- **Además:** notificaciones, historial con filtros, estadísticas con gráficos, favoritos, ayuda, respaldo, tema claro u oscuro y tamaño de letra.

## Cuentas de prueba

En la pantalla de ingreso (solo en desarrollo) está la fila «Acceso rápido de prueba». Detalle en [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

| Rol | Usuario |
|---|---|
| Profesor con datos | lucia |
| Tutor | roberto |
| Profesor sin datos | andres |

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Estilos | NativeWind (Tailwind) |
| Gráficos y archivos | react-native-svg, expo-print, expo-sharing |
| Pruebas | Jest (reglas y flujos con SQLite en memoria) |

## Roadmap

1. Completar la base: hecho
2. Núcleo de la propuesta: hecho
3. Diferenciador: hecho
4. Piloto y lanzamiento: pendiente (teléfono y clientes)

[Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## Estructura

```
ClaseAgenda/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/ClaseAgenda.git
cd ClaseAgenda
npm install
npx expo start --web --port 8092
```

## Pruebas

```bash
npm test
npx tsc --noEmit
npx expo lint
```

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
