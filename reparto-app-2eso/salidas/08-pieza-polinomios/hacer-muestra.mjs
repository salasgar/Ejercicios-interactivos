// Hoja de muestra de las figuras y la escritura de polinomios.js (tarea 08 de P2E). No se comitea el HTML:
// node reparto-app-2eso/salidas/08-pieza-polinomios/hacer-muestra.mjs → /tmp/p2e08-muestra/index.html
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import * as P from '../../../practicas/_comun/polinomios.js';

const raiz = new URL('../../../', import.meta.url);
const css = readFileSync(new URL('practicas/_comun/estilos.css', raiz), 'utf8');
const figuras = [
  ['(x + 3)², a escala', P.modeloDeAreas({ filas: 'x + 3', columnas: 'x + 3' })],
  ['(x + 2)(x + 5), a escala', P.modeloDeAreas({ filas: 'x + 2', columnas: 'x + 5' })],
  ['(x + 1)(x + 9), a escala (celdas finas)', P.modeloDeAreas({ filas: 'x + 1', columnas: 'x + 9' })],
  ['2x(x + 4), a escala', P.modeloDeAreas({ filas: '2x', columnas: 'x + 4' })],
  ['(2x − 1)(x² + 3x − 4), tabla con un hueco', P.modeloDeAreas({ filas: '2x - 1', columnas: 'x^2 + 3x - 4', ocultar: [[0, 1]] })],
  ['(x + 5)(x − 5), tabla', P.modeloDeAreas({ filas: 'x + 5', columnas: 'x - 5' })],
  ['(3x + 2)², sin rótulos en las celdas', P.modeloDeAreas({ filas: '3x + 2', columnas: '3x + 2', rotularCeldas: false })],
  ['(−12x²y + 3)(x − 7y + 2), tabla, inglés', P.modeloDeAreas({ filas: '-12x^2y + 3', columnas: 'x - 7y + 2', idioma: 'en' })],
  ['patrón 2n + 1', P.patron({ a: 2, b: 1 })],
  ['patrón 3n, figuras 1, 3, 5, 7', P.patron({ a: 3, b: 0, figuras: [1, 3, 5, 7] })],
  ['patrón n + 4, inglés', P.patron({ a: 1, b: 4, idioma: 'en' })],
  ['patrón 4n + 2, figuras 2 a 5', P.patron({ a: 4, b: 2, figuras: [2, 3, 4, 5] })],
];
const ecuaciones = ['(x + 1)/3 − 2(x − 1) = 0,5', '3x² − 2x + 1 = 0', 'x²/4 − (x − 3)/6 = 2', '2x/3 + 5 = x'].map(t => P.leerEcuacion(t).valor);
const s = P.sistema('x/2 + y/3 = 2', '3(x − y) = −3');
const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>polinomios.js: muestra</title><style>${css}
body{font-family:system-ui,sans-serif;margin:8px;max-width:1200px} .fig{border:1px dashed #bbb;margin:10px 0;padding:6px}
.fig h3{font-size:14px;margin:0 0 4px} .alt{font-size:12px;color:#555;margin-top:4px} .ec{font-size:20px;margin:8px 0}</style>
<h2>Escritura en HTML</h2>${ecuaciones.map(q => `<div class="ec">${q.aHtml()}</div>`).join('')}
<div class="ec">${s.aHtml()}</div><div class="ec">${P.polinomio('3x^2 - x/2 + 2xy').aHtml()}</div>
<h2>Figuras</h2>${figuras.map(([t, f]) => `<div class="fig"><h3>${t}</h3>${f.svg}<div class="alt">alt: ${f.alt}</div></div>`).join('')}`;
mkdirSync('/tmp/p2e08-muestra', { recursive: true });
writeFileSync('/tmp/p2e08-muestra/index.html', html);
console.log('/tmp/p2e08-muestra/index.html');
