// Problema de ingenio de la semana: qué problema toca un día y de cuál se enseña la solución.
// Lógica pura, sin DOM; los problemas y sus fechas están en `problemas.js`.

import { PROBLEMAS, FIN } from './problemas.js';

/**
 * Lo que se ve el día `hoy` ('AAAA-MM-DD'): el último problema cuyo `desde` ha llegado y,
 * del anterior, la solución. Desde `fin` ya no hay problema nuevo, solo la última solución
 * (durante una semana). Antes del primero y después de esa semana, `null`: la sección no sale.
 */
export function problemaDe(hoy, { problemas = PROBLEMAS, fin = FIN } = {}) {
  if (hoy >= fin.oculta) return null;
  const llegados = problemas.filter(p => p.desde <= hoy);
  if (!llegados.length) return null;
  const ultimo = llegados[llegados.length - 1];
  if (hoy >= fin.desde) return { actual: null, anterior: ultimo };
  return { actual: ultimo, anterior: llegados[llegados.length - 2] ?? null };
}
