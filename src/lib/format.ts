/** Formatea un monto en bolivianos: 1234.5 -> "Bs 1.234,50". */
export function formatearMonto(valor: number): string {
  const negativo = valor < 0;
  const [entero, decimales] = Math.abs(valor).toFixed(2).split('.');
  const miles = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${negativo ? '-' : ''}Bs ${miles},${decimales}`;
}

/** Monto sin decimales cuando es entero: "Bs 350" o "Bs 87,50". */
export function montoCorto(valor: number): string {
  const t = formatearMonto(valor);
  return t.endsWith(',00') ? t.slice(0, -3) : t;
}

/** Fecha local en formato AAAA-MM-DD (sin desfase de zona horaria). */
export function hoyISO(fecha: Date = new Date()): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/** Día local (AAAA-MM-DD) de una marca de tiempo guardada en UTC; una fecha sola se deja igual. */
export function diaLocal(marca: string): string {
  return marca.length <= 10 ? marca : hoyISO(new Date(marca));
}

/** Hora local HH:MM. */
export function horaActual(fecha: Date = new Date()): string {
  return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
}

/** «1 clase» / «3 clases». */
export const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
