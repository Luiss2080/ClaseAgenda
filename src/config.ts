import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "alumno",
  resumen: {"etiqueta":"Total pagado","dinero":true,"sql":"SELECT COALESCE(SUM(monto),0) AS v FROM pagos WHERE alumno_id = ?"},
  campos: [{"etiqueta":"Nombre del alumno","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Materia","tipo":"texto?"},{"etiqueta":"Mensualidad (Bs)","tipo":"numero"}],
  insertar: [{"sql":"INSERT INTO alumnos (nombre, telefono, materia, mensualidad) VALUES (?, ?, ?, ?)","args":[0,1,2,3]}],
  listar: "SELECT id, nombre AS titulo, COALESCE(materia,'') || ' · Bs ' || mensualidad AS detalle FROM alumnos ORDER BY nombre",
  secciones: [{"titulo":"Clases","campos":[{"etiqueta":"Fecha (AAAA-MM-DD)","tipo":"fecha"},{"etiqueta":"Hora (ej. 15:00)","tipo":"texto"},{"etiqueta":"Tema","tipo":"texto?"}],"insertar":{"sql":"INSERT INTO clases (alumno_id, fecha, hora, tema) VALUES (?, ?, ?, ?)","args":["id",0,1,2]},"listar":"SELECT id, fecha || ' ' || hora AS titulo, estado || COALESCE(' · ' || tema,'') AS detalle FROM clases WHERE alumno_id = ? ORDER BY fecha DESC, hora DESC"},{"titulo":"Pagos","campos":[{"etiqueta":"Periodo (ej. 2026-12)","tipo":"texto"},{"etiqueta":"Monto (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO pagos (alumno_id, periodo, monto, fecha) VALUES (?, ?, ?, ?)","args":["id",0,1,"hoy"]},"listar":"SELECT id, periodo AS titulo, fecha || ' · Bs ' || monto AS detalle FROM pagos WHERE alumno_id = ? ORDER BY id DESC"}],
};
