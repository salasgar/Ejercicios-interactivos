// Tarea 77 (P2E): muestra para leer a mano. Por ejercicio y por idioma, `N` ítems con su enunciado, sus opciones (si las hay)
// y, en los `E` primeros, su «No lo sé» entero, en texto plano.
//
//   node reparto-app-2eso/salidas/77-revision-pro/muestra.mjs <slug> [N=15] [E=5]

import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const [slug, nTxt = '15', eTxt = '5'] = process.argv.slice(2);
const N = Number(nTxt), E = Number(eTxt);
const ctx = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x) });
const plano = html => String(html).replace(/<span class="frac"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '$1/$2').replace(/<sup>/g, '^').replace(/<\/li>/g, ' | ').replace(/<span class="periodo">(\d+)<\/span>/g, '($1)')
  .replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const opciones = (it, idioma) => {
  if (Array.isArray(it.opciones) && it.opciones.length && typeof it.opciones[0] === 'object') {
    return it.opciones.map(o => `${o.correcta || o.error === null ? '✔' : '✘'}${o.texto ?? (o.valor?.num !== undefined ? `${o.valor.num}/${o.valor.den}` : o.valor?.m !== undefined ? `${o.valor.m}e-${o.valor.k}` : JSON.stringify(o.valor))}${o.error ? ` [${o.error}]` : ''}`).join(' · ');
  }
  if (Array.isArray(it.opciones)) return `opciones ${JSON.stringify(it.opciones)}`;
  return '';
};
const ficha = CATALOGO.find(f => f.slug === slug);
const decl = await declaracionDe(ficha);
for (const [i, def] of decl.ejercicios.entries()) {
  for (const idioma of ['es', 'en']) {
    console.log(`\n=== ${slug} ej. ${i + 1} (${idioma}) · ${def.nombre[idioma]}`);
    const rng = crearRng(7777 + 31 * (i + 1) + (idioma === 'en' ? 1 : 0));
    for (let n = 0; n < N; n++) {
      const it = def.generar(rng, { aciertos: n, fallos: 0, puntos: n, vidas: 5, anterior: null, idioma });
      console.log(`- ${plano(def.enunciado(it, ctx(idioma)))}  ${opciones(it, idioma)}`);
      if (n < E) console.log(`    ⇒ ${plano(def.explicacion(it, ctx(idioma)))}`);
    }
  }
}
