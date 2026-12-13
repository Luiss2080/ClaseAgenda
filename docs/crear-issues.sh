#!/usr/bin/env bash
# Crea los issues del plan de ClaseAgenda. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Alumnos y horarios" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo las clases de la semana por alumno. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Paquetes con saldo" --body "Fase 2: Núcleo de la propuesta. Criterio: Cada clase dictada descuenta una del paquete. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Asistencia y reposiciones" --body "Fase 2: Núcleo de la propuesta. Criterio: Una falta avisada genera una reposición pendiente. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Notas de avance" --body "Fase 3: Diferenciador. Criterio: Cada clase admite una nota fechada. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Reporte para padres" --body "Fase 3: Diferenciador. Criterio: El reporte reúne asistencia, saldo y notas. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Aviso de renovación" --body "Fase 3: Diferenciador. Criterio: Se avisa cuando quedan dos clases o menos. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
