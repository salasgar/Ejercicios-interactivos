// Tarea 79 (P2E): 15 ítems por ejercicio y por idioma, en texto plano, para la revisión a mano.
//   node reparto-app-2eso/salidas/79-revision-sis/muestra.mjs <slug> [explicaciones por idioma = 8]
import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const slug = process.argv[2];
const conExplicacion = Number(process.argv[3] ?? 8);
const plano = html => String(html).replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|var)\b[^>]*>/g, '').replace(/<(li|p|tr)\b[^>]*>/g, '\n  ').replace(/<[^>]+>/g, ' ').replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();
const decl = await declaracionDe(CATALOGO.find(f => f.slug === slug));
const { TX } = await import(`../../../practicas/${slug}/textos.js`);
const L = await import(`../../../practicas/${slug}/logica.js`);
const PS = await import('../../../practicas/2e-problemas-sistemas/logica.js');
const textoOpcion = (it, o, idioma) => {
  if (o.texto) return o.texto;
  if (o.eqs) return PS.textosSistema(o.eqs).join(' ; ');
  if (o.k) return o.k === 'par' ? `x = ${o.x}, y = ${o.y}` : o.k;
  if ('A' in o) return L.textoReduccion(o);
  if ('forma' in o) return L.textoDespeje(o, idioma);
  if ('x' in o) return `x = ${o.x}, y = ${o.y}`;
  return JSON.stringify(o);
};
for (const [i, def] of decl.ejercicios.entries()) {
  for (const idioma of ['es', 'en']) {
    const rng = crearRng(79000 + 10 * i + (idioma === 'en' ? 1 : 0));
    console.log(`\n=========== ${slug} ej. ${i + 1} (${idioma}) — ${plano(def.nombre?.[idioma] ?? '')}`);
    for (let n = 0; n < 15; n++) {
      const it = def.generar(rng, { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior: null, idioma });
      const ctx = { idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) };
      console.log(`\n#${n + 1} ${plano(def.enunciado(it, { idioma }))}`);
      if (Array.isArray(it.opciones)) console.log('  OPCIONES: ' + it.opciones.map((o, k) => `${k === it.correcta || o.correcta ? '✔' : '✗'}[${o.error ?? 'buena'}] ${textoOpcion(it, o, idioma)}`).join(' | '));
      if (n < conExplicacion) console.log('  NO LO SÉ: ' + plano(def.explicacion(it, ctx)));
    }
  }
}
