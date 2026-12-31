// Hoja de muestra de practicas/_comun/geometria2.js (tarea 10 de P2E): escribe /tmp/geo2-muestra/index.html con una
// figura de cada clase (y algunas en inglés) para mirarlas en Chrome a 375 y a 1200 px. Sin servidor:
//   node reparto-app-2eso/salidas/10-pieza-geometria2/muestra.mjs && open /tmp/geo2-muestra/index.html   (y 375.html: la pantalla de 375 px)
import { mkdirSync, writeFileSync } from 'node:fs';
import * as G from '../../../practicas/_comun/geometria2.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const rng = crearRng(2027);
const figuras = [];
const pon = (titulo, r) => figuras.push({ titulo, r });

pon('Pitágoras: hipotenusa (x)', G.trianguloPitagoras({ a: 6, b: 4, incognita: 'c' }));
pon('Pitágoras: cateto (en inglés)', G.trianguloPitagoras({ c: 10, b: 6, incognita: 'a', idioma: 'en' }));
for (const [tipo, d] of [['diagonal-rectangulo', { base: 8, altura: 5 }], ['altura-rectangulo', { diagonal: 13, base: 12 }], ['diagonal-cuadrado', { lado: 5 }],
  ['altura-isosceles', { base: 10, lado: 13 }], ['lado-isosceles', { base: 16, altura: 6 }], ['altura-equilatero', { lado: 6 }], ['lado-rombo', { D: 16, d: 12 }],
  ['diagonal-rombo', { lado: 5, D: 8 }], ['apotema-hexagono', { lado: 4 }], ['apotema-regular', { radio: '5,1', lado: 6, n: 5 }], ['altura-trapecio', { B: 14, b: 8, lado: 5 }]]) pon(`Pitágoras en la figura: ${tipo}`, G.figuraPitagoras({ tipo, ...d }));
pon('Sector de 60°', G.circular({ tipo: 'sector', radio: 6, grados: 60 }));
pon('Sector de 250°', G.circular({ tipo: 'sector', radio: 3, grados: 250 }));
pon('Arco de 120°', G.circular({ tipo: 'arco', radio: 5, grados: 120 }));
pon('Corona', G.circular({ tipo: 'corona', R: 5, r: 3 }));
pon('Semicírculo', G.circular({ tipo: 'semicirculo', radio: 4 }));
for (const ctx of G.contextosDe('compuesta')) {
  const c = G.generarCaso(ctx, rng);
  pon(`Compuesta: ${ctx.id}`, G.figuraCompuesta({ plantilla: ctx.plantilla, ...c.params, unidad: ctx.unidad }));
  const modo = c.figura.cortes.sumar ? 'sumar' : 'restar';
  pon(`Compuesta: ${ctx.id}, descompuesta (${modo})`, G.figuraCompuesta({ plantilla: ctx.plantilla, ...c.params, unidad: ctx.unidad, descomposicion: modo, idioma: 'en' }));
}
pon('Semejantes: triángulos, copia girada', G.semejantes({ forma: 'triangulo', lados: [5, 6, 7], k: '1,5', giro: 90, rotulos: { original: [true, true, null], copia: [true, null, 'x'] } }));
pon('Semejantes: rectángulos, k = 1/2', G.semejantes({ forma: 'rectangulo', base: 8, altura: 5, k: '1/2', rotulos: { original: [true, true], copia: ['x', true] } }));
pon('Semejantes: dada la vuelta', G.semejantes({ forma: 'triangulo', lados: [4, 5, 6], k: 2, reflejo: true, rotulos: { original: [true, true, true], copia: [null, 'x', null] } }));
pon('Tales: rectas', G.talesRectas({ a1: 2, a2: 3, b1: 4, b2: null }));
pon('Tales: triángulos con el tramo', G.talesTriangulos({ ladoGrande: 6, otroGrande: 9, baseGrande: 8, k: '2/3', rotulos: { ladoPeq: true, tramo: true, basePeq: 'x', baseGrande: true } }));
pon('Sombras', G.sombras({ h1: 2, s1: 3, h2: null, s2: 18 }));
pon('Sombras (en inglés)', G.sombras({ h1: '1,7', s1: '4,25', h2: null, s2: 80, objetos: [{ es: 'una persona', en: 'a person' }, { es: 'un edificio', en: 'a building' }], idioma: 'en' }));
pon('Datos del triángulo: LAL', G.trianguloDatos({ a: 7, b: 5, c: 6, marcar: ['b', 'c', 'A'] }));
pon('Datos del triángulo: AAA', G.trianguloDatos({ a: 7, b: 5, c: 6, marcar: ['A', 'B', 'C'] }));
pon('Mapa con camino', G.mapa({ columnas: 6, filas: 5, lugares: [{ letra: 'B', nombre: { es: 'la biblioteca', en: 'the library' }, col: 1, fila: 4 }, { letra: 'P', nombre: { es: 'el parque', en: 'the park' }, col: 4, fila: 2 }, { letra: 'C', nombre: { es: 'el colegio', en: 'the school' }, col: 5, fila: 5 }], camino: [{ col: 1, fila: 4 }, { col: 4, fila: 4 }, { col: 4, fila: 2 }] }));

const tarjeta = ({ titulo, r }) => `<figure><figcaption>${titulo} · letra ${G.letraPx(r).toFixed(1)} px a 375</figcaption>${r.svg}<p class="alt">${r.alt}</p></figure>`;
const html = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>geometria2.js · muestra</title>
<style>body{font-family:system-ui,sans-serif;margin:8px;background:#f9fafb}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,343px),1fr));gap:16px}
figure{margin:0;background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:6px;min-width:0}figcaption{font-size:13px;color:#374151;margin-bottom:6px}.alt{font-size:12px;color:#6b7280}</style>
<h1>geometria2.js: ${figuras.length} figuras</h1><main>${figuras.map(tarjeta).join('')}</main></html>`;
mkdirSync('/tmp/geo2-muestra', { recursive: true });
writeFileSync('/tmp/geo2-muestra/index.html', html);
// Chrome en macOS no abre ventanas de menos de unos 500 px: para ver la pantalla de 375, el cuerpo fijo a 375 px.
writeFileSync('/tmp/geo2-muestra/375.html', html.replace('<style>', '<style>html{width:375px;overflow:hidden}body{width:359px}h1{font-size:20px}'));
console.log(`/tmp/geo2-muestra/index.html: ${figuras.length} figuras; letra mínima ${Math.min(...figuras.map(f => G.letraPx(f.r))).toFixed(1)} px a 375 px`);
