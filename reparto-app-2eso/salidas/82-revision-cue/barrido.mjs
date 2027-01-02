// Tarea 82 (P2E): barrido de las siete prácticas del tema CUE con su declaración real (`declaracionDe`), semillas fijas.
// Parte común (textos en los dos idiomas, «No lo sé», variedad) para los 29 ejercicios; las comprobaciones propias de cada
// práctica, por un segundo camino (fórmulas y reglas escritas aparte), están en `propias.mjs`.
//
//   node reparto-app-2eso/salidas/82-revision-cue/barrido.mjs [N = 20000] [slug…]   (desde la raíz del repositorio)
import { PRACTICAS, declaracion, recorrer, informe } from './comun.mjs';
import { PROPIAS, OBSERVA } from './propias.mjs';

const N = Number(process.argv[2] ?? 20000);
const elegidas = process.argv.slice(3).length ? process.argv.slice(3) : PRACTICAS;
let total = 0;
for (const slug of elegidas) {
  const decl = await declaracion(slug);
  const propias = await (PROPIAS[slug]?.() ?? {});
  for (let i = 0; i < decl.ejercicios.length; i++) {
    const v = recorrer(slug, decl, i, N, propias[i + 1] ?? (() => {}), { mezcla: slug === '2e-leelo-cue' });
    total += N;
    console.log(`${slug} ej. ${i + 1}: ${v.distintos} distintos, el más repetido ${(100 * v.max3000).toFixed(1)} % de los 3000 primeros, ${v.seguidos} seguidos${propias[i + 1] ? '' : ' (sin comprobaciones propias)'}`);
  }
}
console.log(`\n${total} ítems`);
for (const [k, n] of OBSERVA) console.log(`observación: ${k}: ${n}`);
process.exitCode = informe() ? 1 : 0;
