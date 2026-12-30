// Hoja de muestra de practicas/_comun/graficas.js (tarea 09 del reparto P2E). Escribe dos páginas en /tmp/graf-muestra/:
//   index.html       las figuras (SVG dentro: se abre sin servidor), para mirarlas a 1200 px (index-375.html, a 375 px);
//   interactivo.html activarPlano de verdad, con eventos simulados en el navegador (necesita servidor en la raíz).
// Uso, desde la raíz del repositorio:  node reparto-app-2eso/salidas/09-pieza-graficas/muestra.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import * as G from '../../../practicas/_comun/graficas.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const DIR = '/tmp/graf-muestra';
mkdirSync(DIR, { recursive: true });
const rng = crearRng(2027);
const figuras = [];
const anade = (titulo, r) => figuras.push({ titulo, r });

anade('FUN-01 · Cuatro cuadrantes, puntos con letra', G.plano({ x: { min: -6, max: 6 }, y: { min: -5, max: 5 }, elementos: [
  { tipo: 'punto', x: 3, y: 2, letra: 'A' }, { tipo: 'punto', x: -4, y: 1, letra: 'B' }, { tipo: 'punto', x: -2, y: -3, letra: 'C' }, { tipo: 'punto', x: 5, y: -4, letra: 'D', rotulo: true }] }));
anade('SIS-10 · Dos rectas que se cortan (la segunda, a trazos)', G.plano({ x: { min: -2, max: 8 }, y: { min: -2, max: 8 }, elementos: [
  { tipo: 'recta', funcion: G.rectaDeEcuacion(1, 1, 6), rotulo: 'r' }, { tipo: 'recta', funcion: G.rectaDeEcuacion(1, -1, 2), estilo: 'segunda', rotulo: 's' }] }));
anade('SIS-11 · Paralelas, con su ecuación', G.plano({ x: { min: -5, max: 5 }, y: { min: -5, max: 5 }, elementos: [
  { tipo: 'recta', m: 2, n: 1, rotulo: true }, { tipo: 'recta', m: 2, n: -3, estilo: 'segunda', rotulo: true }] }));
for (const [t, rel] of [['circunferencia', { tipo: 'circunferencia', centro: [0, 0], radio: 3 }], ['recta vertical', { tipo: 'vertical', x: 2 }],
  ['curva que vuelve', { tipo: 'curva', puntos: [[-4, -3], [2, -1], [-1, 2], [3, 4]] }], ['parábola', { tipo: 'parabola', a: 1, b: 0, c: -4 }]]) {
  anade(`FUN-02 · ¿Es función? (${t})`, G.plano({ x: { min: -5, max: 5 }, y: { min: -5, max: 5 }, elementos: [rel] }));
}
anade('FUN-15 · Recta afín con su ecuación y dos puntos', G.plano({ x: { min: -4, max: 6 }, y: { min: -3, max: 7 }, elementos: [
  { tipo: 'recta', m: G.exacto('1/2'), n: 2, rotulo: true }, { tipo: 'punto', x: 0, y: 2, letra: 'P' }, { tipo: 'punto', x: 4, y: 4, letra: 'Q' }] }));
anade('FUN-20 · Parábola con su vértice', G.plano({ x: { min: -2, max: 6 }, y: { min: -2, max: 8 }, elementos: [
  { tipo: 'parabola', a: 1, b: -4, c: 3, rotulo: true }, { tipo: 'punto', x: 2, y: -1, letra: 'V' }] }));
anade('FUN-21 · Proporcionalidad inversa', G.plano({ x: { min: -6, max: 6 }, y: { min: -6, max: 6 }, elementos: [{ tipo: 'inversa', k: 6, rotulo: true }] }));
anade('FUN-07 · Gráfica a trozos y un intervalo resaltado en el eje', G.plano({ x: { min: -1, max: 8 }, y: { min: -2, max: 5 }, elementos: [
  { tipo: 'trozos', tramos: [{ de: [0, 1], a: [2, 4] }, { de: [2, 4], a: [4, 1] }, { de: [4, 1], a: [5, 1], abiertoA: true }, { de: [5, 3], a: [7, -1] }] },
  { tipo: 'intervalo', eje: 'x', de: 0, a: 2, cerradoDe: false, cerradoA: false }] }));
const L = [[1, 1], [3, 1], [1, 2]];
anade('GEO-26 · Giro de 90° con centro en el origen', G.plano({ x: { min: -5, max: 5 }, y: { min: -5, max: 5 }, elementos: [
  { tipo: 'poligono', vertices: L, letras: ['A', 'B', 'C'] }, { tipo: 'poligono', vertices: G.girarEnOrigen(L, 90, 'antihorario'), letras: ['A′', 'B′', 'C′'], estilo: 'imagen' }] }));
anade('GEO-24 · Traslación con su vector', G.plano({ x: { min: -5, max: 5 }, y: { min: -5, max: 5 }, elementos: [
  { tipo: 'poligono', vertices: L, letras: ['A', 'B', 'C'] }, { tipo: 'poligono', vertices: G.trasladarPunto(L, [-4, -5]), estilo: 'imagen' }, { tipo: 'vector', de: [1, 1], a: [-3, -4] }] }));
for (const ctx of G.CONTEXTOS) {
  const caso = G.generarGrafica(ctx, rng);
  anade(`Contexto «${ctx.id}» · ${G.enunciadoGrafica(ctx, caso, 'es', { rng })}`, G.plano({ ...G.ejesDe(ctx, caso), elementos: G.elementosDe(caso) }));
}
const carrera = G.generarCarrera('bici', rng);
anade('FUN-11 · Carrera: dos ciclistas', G.plano({ ...G.ejesDe('bici', carrera), elementos: G.elementosDe(carrera) }));
const t = G.generarGrafica('temperatura', rng);
anade('En inglés: temperature', G.plano({ ...G.ejesDe('temperatura', t, 'en'), elementos: G.elementosDe(t), idioma: 'en' }));

const pagina = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Muestra de graficas.js</title>
<style>body{font-family:system-ui,sans-serif;margin:0;padding:16px;background:#f3f4f6}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}
.tarjeta{background:#fff;border-radius:12px;padding:16px;box-shadow:0 1px 3px #0002}h2{font-size:13px;margin:0 0 8px;color:#374151}p.alt{font-size:11px;color:#6b7280;margin:8px 0 0}</style>
<main>${figuras.map(f => `<section class="tarjeta"><h2>${f.titulo}</h2>${f.r.svg}<p class="alt">alt: ${f.r.alt} · letra a 375 px: ${G.letraPx(f.r).toFixed(1)} px</p></section>`).join('\n')}</main></html>`;
writeFileSync(`${DIR}/index.html`, pagina);
// Chrome no abre ventanas de menos de 500 px: para la captura del móvil, la misma página con el cuerpo de 375 px.
writeFileSync(`${DIR}/index-375.html`, pagina.replace('<style>body{', '<style>body{width:343px;').replace('minmax(320px,1fr)', '1fr'));

// La página interactiva: el plano, activarPlano y unos eventos de verdad del navegador; escribe lo que pasa.
const interactivo = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>graficas.js interactivo</title><style>body{font-family:system-ui;margin:16px;max-width:343px}pre{font-size:12px;white-space:pre-wrap}</style>
<div id="a"></div><div id="b"></div><pre id="log"></pre>
<script type="module">
import * as G from '/practicas/_comun/graficas.js';
const log = t => { document.getElementById('log').textContent += t + '\\n'; };
const r = G.plano({ x: { min: -6, max: 6 }, y: { min: -4, max: 4 } });
document.getElementById('a').innerHTML = r.svg;
const svg = document.querySelector('#a svg');
const c = G.activarPlano(svg, r.marco, { alCambiar: p => log('cambia ' + G.parATexto(p)), alElegir: p => log('ELIGE ' + G.parATexto(p)) });
const enPantalla = p => { const b = svg.getBoundingClientRect(); const [vx, vy, vw] = r.viewBox; const k = b.width / vw; const [x, y] = G.aSvg(r.marco, p); return { clientX: b.left + (x - vx) * k, clientY: b.top + (y - vy) * k, pointerId: 1, bubbles: true }; };
svg.focus();
for (const key of ['ArrowRight', 'ArrowRight', 'ArrowDown', 'Enter']) svg.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
svg.dispatchEvent(new PointerEvent('pointerdown', enPantalla([-3, 2])));
svg.dispatchEvent(new PointerEvent('pointermove', enPantalla([-4, 3])));
svg.dispatchEvent(new PointerEvent('pointerup', enPantalla([-4, 3])));
log('cursor final ' + G.parATexto(c.obtener()) + ' · cuadro de ' + G.celdaPx(r.marco, svg.getBoundingClientRect().width).toFixed(1) + ' px');
c.marcar([2, -1], 'bien');
const r2 = G.plano({ x: { min: -1, max: 8 }, y: { min: -2, max: 5 }, elementos: [{ tipo: 'trozos', tramos: [{ de: [0, 1], a: [2, 4] }, { de: [2, 4], a: [4, 1] }, { de: [4, 1], a: [7, 3] }] }] });
document.getElementById('b').innerHTML = r2.svg;
const svg2 = document.querySelector('#b svg');
const tramos = G.tramosDelEje(r2.marco, [0, 2, 4, 7]);
const c2 = G.activarPlano(svg2, r2.marco, { modo: 'tramos', tramos, alCambiar: s => log('tramos ' + s.map(t => '(' + t.de + ', ' + t.a + ')').join(' ')) });
const z = tramos[0].zona, b2 = svg2.getBoundingClientRect(), k2 = b2.width / r2.viewBox[2];
svg2.dispatchEvent(new PointerEvent('pointerdown', { clientX: b2.left + (z.x + z.w / 2 - r2.viewBox[0]) * k2, clientY: b2.top + (z.y + z.h / 2 - r2.viewBox[1]) * k2, pointerId: 2, bubbles: true }));
svg2.focus();
for (const key of ['ArrowRight', 'ArrowRight', ' ']) svg2.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
log('franja de toque: ' + (z.h * k2).toFixed(1) + ' px de alto');
log('FIN');
</script></html>`;
writeFileSync(`${DIR}/interactivo.html`, interactivo);
console.log(`${figuras.length} figuras → ${DIR}/index.html; ${DIR}/interactivo.html`);
