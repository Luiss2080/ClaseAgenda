# Modelo de datos — ClaseAgenda

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `alumnos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |
| materia | TEXT | Texto |
| mensualidad | TEXT | Texto |

### `clases`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| alumno_id | INTEGER | Referencia a la tabla relacionada |
| fecha | TEXT | Fecha en formato ISO 8601 |
| hora | TEXT | Texto |
| duracion_min | INTEGER | Número |
| estado | TEXT | Texto |
| tema | TEXT | Texto |

### `pagos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| alumno_id | INTEGER | Referencia a la tabla relacionada |
| periodo | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| fecha | TEXT | Fecha en formato ISO 8601 |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Alumnos y horarios

Tabla nueva `horarios`:

```sql
CREATE TABLE horarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  alumno_id INTEGER,
  dia TEXT,
  hora TEXT,
  duracion INTEGER
);
```

- `alumno_id`: referencia a la tabla relacionada.
- `dia`: texto.
- `hora`: texto.
- `duracion`: número.

Regla a respetar: Se avisa si dos clases se cruzan.

### HU-02 Paquetes con saldo

Tabla nueva `paquetes`:

```sql
CREATE TABLE paquetes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  alumno_id INTEGER,
  clases INTEGER,
  precio REAL,
  vence TEXT
);
```

- `alumno_id`: referencia a la tabla relacionada.
- `clases`: número.
- `precio`: importe en bs, mayor o igual a 0.
- `vence`: fecha en formato iso 8601.

Regla a respetar: El saldo no queda negativo.

### HU-03 Asistencia y reposiciones

Tabla nueva `asistencias`:

```sql
CREATE TABLE asistencias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clase_id INTEGER,
  estado TEXT
);
```

- `clase_id`: referencia a la tabla relacionada.
- `estado`: texto.

Tabla nueva `reposiciones`:

```sql
CREATE TABLE reposiciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clase_id INTEGER,
  fecha TEXT
);
```

- `clase_id`: referencia a la tabla relacionada.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: Una falta sin aviso descuenta la clase.

### HU-04 Notas de avance

Tabla nueva `notas`:

```sql
CREATE TABLE notas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clase_id INTEGER,
  texto TEXT
);
```

- `clase_id`: referencia a la tabla relacionada.
- `texto`: texto.

Regla a respetar: Una nota se puede corregir sin cambiar su fecha.

### HU-05 Reporte para padres

No agrega tablas: se resuelve con una consulta del período.

### HU-06 Aviso de renovación

Tabla nueva `paquetes`:

```sql
CREATE TABLE paquetes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  avisado_en TEXT
);
```

- `avisado_en`: fecha en formato iso 8601.

Regla a respetar: No se avisa dos veces por el mismo paquete.

## 3. Integridad y validaciones
- RP-01: Se avisa si dos clases se cruzan. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: El saldo no queda negativo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Una falta sin aviso descuenta la clase. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Una nota se puede corregir sin cambiar su fecha. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Sin clases en el período se explica. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-06: No se avisa dos veces por el mismo paquete. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
