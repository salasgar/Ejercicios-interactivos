import * as L from '/Users/salasgar/Documents/git/Ejercicios-interactivos/practicas/2e-compras-y-facturas/logica.js';
import { crearRng } from '/Users/salasgar/Documents/git/Ejercicios-interactivos/practicas/_comun/rng.js';
const rng = crearRng(77);
let dup = 0, dupCorrecta = 0, N = 20000;
for (let i = 0; i < N; i++) {
  const it = L.generarEj4(rng, { aciertos: i % 7, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: 'es' });
  const o = it.ofertas; const c = L.correctaEj4(it);
  const pares = [];
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (o[a].tipo === o[b].tipo && o[a].n === o[b].n) pares.push([a, b]);
  if (pares.length) { dup++; if (pares.some(p => p.includes(c))) dupCorrecta++; }
}
console.log({ N, dup, pct: (100 * dup / N).toFixed(1), dupCorrecta });
