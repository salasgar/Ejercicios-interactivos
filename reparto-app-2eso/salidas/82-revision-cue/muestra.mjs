// Tarea 82 (P2E): 15 ítems por ejercicio y por idioma, en texto plano, para la revisión a mano (semillas fijas).
//   node reparto-app-2eso/salidas/82-revision-cue/muestra.mjs <slug> [ejercicio = todos] [explicaciones por idioma = 5] [ítems = 15]
import { declaracion, crearRng, ctx, plano } from './comun.mjs';

const [slug, soloEj, conExp = '5', cuantos = '15'] = process.argv.slice(2);
const decl = await declaracion(slug);
const L = await import(`../../../practicas/${slug}/logica.js`);
const textoOpcion = (o, it, idioma) => (typeof o !== 'object' || o === null ? String(o) : o.texto ?? (L.textoOpcion ? plano(L.textoOpcion(it, o, idioma)) : JSON.stringify(o)));
for (const [i, def] of decl.ejercicios.entries()) {
  if (soloEj && Number(soloEj) !== i + 1) continue;
  for (const idioma of ['es', 'en']) {
    const rng = crearRng(82100 + 10 * i + (idioma === 'en' ? 1 : 0));
    console.log(`\n=========== ${slug} ej. ${i + 1} (${idioma}) — ${plano(def.nombre?.[idioma] ?? '')}`);
    let anterior = null;
    for (let n = 0; n < Number(cuantos); n++) {
      const it = def.generar(rng, { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior, idioma });
      anterior = it;
      console.log(`#${n + 1} ${plano(def.enunciado(it, { idioma }))}`);
      if (Array.isArray(it.opciones)) console.log('   OPC: ' + it.opciones.map((o, k) => `${o.correcta || k === (L[`correcta${i + 1}`]?.(it) ?? it.correcta) || (it.correcta === undefined && o.error === null) ? '✔' : '✗'}${o.error ? `[${o.error}]` : ''} ${textoOpcion(o, it, idioma)}`).join(' | '));
      if (n < Number(conExp)) console.log('   NLS: ' + plano(def.explicacion(it, ctx(idioma))));
    }
  }
}
