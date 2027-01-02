// Tarea 81 (P2E, copiado de la 80): 15 ítems por ejercicio y por idioma, en texto plano, para la revisión a mano.
//   node reparto-app-2eso/salidas/81-revision-geo/muestra.mjs <slug> [explicaciones por idioma = 8] [n = 15]
import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const slug = process.argv[2];
const conExplicacion = Number(process.argv[3] ?? 8);
const N = Number(process.argv[4] ?? 15);
const soloEj = process.argv[5] ? Number(process.argv[5]) : null;
export const plano = html => String(html).replace(/<title>[^<]*<\/title>/g, '').replace(/<(svg)\b[\s\S]*?<\/svg>/g, m => { const a = /aria-label="([^"]*)"/.exec(m); return ` [SVG: ${a ? a[1] : 'sin aria-label'}] `; }).replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|var|sup|sub)\b[^>]*>/g, '').replace(/<(li|p|tr)\b[^>]*>/g, '\n    ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
const decl = await declaracionDe(CATALOGO.find(f => f.slug === slug));
const corto = o => JSON.stringify(o, (k, v) => (['elemento', 'svg', 'elementos', 'caso', 'grafica', 'graficas', 'tramos'].includes(k) ? undefined : v));
for (const [i, def] of decl.ejercicios.entries()) {
  if (soloEj && soloEj !== i + 1) continue;
  for (const idioma of ['es', 'en']) {
    const rng = crearRng(81000 + 10 * i + (idioma === 'en' ? 1 : 0));
    console.log(`\n=========== ${slug} ej. ${i + 1} (${idioma}) — ${plano(def.nombre?.[idioma] ?? '')}`);
    let anterior = null;
    for (let n = 0; n < N; n++) {
      const it = def.generar(rng, { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior, idioma });
      anterior = it;
      const ctx = { idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) };
      console.log(`\n#${n + 1} ${plano(def.enunciado(it, { idioma, ...ctx }))}`);
      console.log('  ITEM: ' + corto(it).slice(0, 600));
      if (n < conExplicacion) console.log('  NO LO SÉ: ' + plano(def.explicacion(it, ctx)));
    }
  }
}
