<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de ClaseAgenda" />
  <h1>ClaseAgenda</h1>
  <p><b>Paquetes de clases con saldo, reposiciones y reporte de avance para los padres.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/ClaseAgenda/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/ClaseAgenda?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**ClaseAgenda** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** profesores particulares e institutos · **Estado:** completa en web y Expo Go; falta el piloto en teléfono y el APK.

## 🎬 Vista rápida

Capturas reales de la app en el navegador, a tamaño de celular, con datos de ejemplo ficticios.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/capturas/app/profesor_01_inicio.png" width="240" alt="Inicio del profesor"><br><sub>Inicio del profesor</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/profesor_02_agenda.png" width="240" alt="Agenda semanal"><br><sub>Agenda semanal</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/profesor_05_cobros.png" width="240" alt="Cobros"><br><sub>Cobros</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/tutor_01_inicio.png" width="240" alt="Inicio del tutor"><br><sub>Inicio del tutor</sub></td>
 </tr>
</table>

```text
Alumno y horario → paquete de clases → asistencia → nota de avance
   → reporte para los padres → renovación y cobro
```

## ✨ Características

- **Agenda:** semana y mes, horarios fijos por alumno, clases sueltas, aviso de cruce de horarios y reposiciones.
- **Paquetes con saldo:** venta con pago parcial; el saldo nunca queda negativo y las clases sin saldo quedan por cobrar.
- **Asistencia:** marcado rápido o en lote; la falta sin aviso descuenta y la avisada genera reposición.
- **Notas de avance:** nota y logro por clase, corregibles sin perder su fecha.
- **Reporte para padres:** reporte del mes en PDF o por WhatsApp, con gráfico de asistencia.
- **Renovación y cobros:** lista por renovar con aviso una sola vez por paquete, mensualidades con día de cobro, recibos y CSV.
- **Tutor:** acceso de solo lectura al saldo, la agenda y las notas de sus hijos, con consultas al profesor.
- **Además:** notificaciones, historial con filtros, estadísticas con gráficos, favoritos, ayuda, respaldo, tema claro u oscuro y tamaño de letra.

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Estilos | NativeWind (Tailwind) |
| Gráficos y archivos | react-native-svg, expo-print, expo-sharing |
| Pruebas | Jest (reglas y flujos con SQLite en memoria) |

<details>
<summary>Estructura de carpetas</summary>

```text
ClaseAgenda/
├── app/        # Pantallas y rutas (Expo Router)
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes, capturas y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/ClaseAgenda.git
   cd ClaseAgenda
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npx expo start --web --port 8092
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

Las pruebas cubren las reglas y los flujos con SQLite en memoria.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y piloto con clientes: hasta ahora se verificó en el navegador.
- APK publicado.
- Sincronización entre teléfonos: el tutor entra en el mismo dispositivo, porque no hay servidor.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · ClaseAgenda</sub>
</div>
