// Tarea 75 (P2E): muestra de ítems por ejercicio e idioma (enunciado y «No lo sé» en texto plano), para leerlos a mano.
//   node reparto-app-2eso/salidas/75-revision-ent/muestra.mjs [N = 15] [slug] [ej]
import { PRACTICAS, declaracion, plano, ctx, crearRng } from './comun.mjs';
const N = Number(process.argv[2] ?? 15);
const solo = process.argv[3] ?? null;
const soloEj = process.argv[4] ? Number(process.argv[4]) : null;
for (const slug of PRACTICAS) {
  if (solo && slug !== solo) continue;
  const decl = await declaracion(slug);
  for (const [i, def] of decl.ejercicios.entries()) {
    if (soloEj && soloEj !== i + 1) continue;
    const rng = crearRng(7500 + 31 * i + slug.length);
    for (const idioma of ['es', 'en']) {
      console.log(`\n=== ${slug} ej. ${i + 1} (${idioma}) — ${def.nombre[idioma]}`);
      let anterior = null;
      for (let n = 0; n < N; n++) {
        const it = def.generar(rng, { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior, idioma });
        anterior = it;
        console.log(`\n[${n + 1}] ${JSON.stringify(it).slice(0, 260)}`);
        console.log(`  E: ${plano(def.enunciado(it, { idioma, ...ctx(idioma) }))}`);
        console.log(`  S: ${plano(def.explicacion(it, ctx(idioma)))}`);
      }
    }
  }
}
