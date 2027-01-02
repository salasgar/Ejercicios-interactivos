// Tarea 83 (P2E): 15 ítems por ejercicio y por idioma, en texto plano, para la revisión a mano.
//   node reparto-app-2eso/salidas/83-revision-est/muestra.mjs <slug> [explicaciones por idioma = 8]
import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const slug = process.argv[2];
const conExplicacion = Number(process.argv[3] ?? 8);
const soloEj = process.argv[4] ? Number(process.argv[4]) : null;
const plano = html => String(html).replace(/<svg[\s\S]*?<\/svg>/g, m => `[SVG alt=«${(/aria-label="([^"]*)"/.exec(m) ?? [])[1] ?? ''}»]`).replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|var|sup|sub)\b[^>]*>/g, '').replace(/<(li|p|tr)\b[^>]*>/g, '\n  ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
const decl = await declaracionDe(CATALOGO.find(f => f.slug === slug));
const L = await import(`../../../practicas/${slug}/logica.js`);
const TXm = await import(`../../../practicas/${slug}/textos.js`);
const opcionesDe = (it, idioma) => {
  let ops = it.opciones;
  if (!ops && L.opcionesDe) { try { ops = L.opcionesDe(it); } catch { ops = null; } }
  if (!Array.isArray(ops)) return null;
  let buena = -1;
  try { buena = L.correcta ? L.correcta(it) : L.correctaDe ? L.correctaDe(it) : ops.findIndex(o => o?.correcta); } catch { return null; }
  return ops.map((o, k) => {
    let t;
    try { t = TXm.textoOpcion ? TXm.textoOpcion(it, o, idioma) : L.etiqueta ? L.etiqueta(it, k, idioma) : JSON.stringify(o); } catch (e) { t = JSON.stringify(o); }
    let err = '';
    try { err = k === buena ? 'buena' : (L.errorDe ? L.errorDe(it, k) : o.error) ?? ''; } catch { err = o?.error ?? '?'; }
    return `${k === buena ? '✔' : '✗'}[${err}] ${plano(typeof t === 'object' && t ? (t[idioma] ?? JSON.stringify(t)) : t)}`;
  }).join(' | ');
};
for (const [i, def] of decl.ejercicios.entries()) {
  if (soloEj && soloEj !== i + 1) continue;
  for (const idioma of ['es', 'en']) {
    const rng = crearRng(83000 + 10 * i + (idioma === 'en' ? 1 : 0));
    console.log(`\n=========== ${slug} ej. ${i + 1} (${idioma}) — ${plano(def.nombre?.[idioma] ?? '')}`);
    for (let n = 0; n < 15; n++) {
      const it = def.generar(rng, { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior: null, idioma });
      const ctx = { idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) };
      console.log(`\n#${n + 1} ${plano(def.enunciado(it, { idioma }))}`);
      const o = opcionesDe(it, idioma);
      if (o) console.log('  OPCIONES: ' + o);
      else if (L.solucion) { try { const s = L.solucion(it); console.log('  SOLUCIÓN: ' + (s.texto ? s.texto(idioma) : JSON.stringify(s.valor))); } catch (e) { console.log('  SOLUCIÓN: ?' + e.message); } }
      if (n < conExplicacion) console.log('  NO LO SÉ: ' + plano(def.explicacion(it, ctx)));
    }
  }
}
