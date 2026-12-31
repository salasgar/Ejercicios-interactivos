// Hoja de muestra de practicas/_comun/estadistica.js (tarea 12 de P2E): escribe /tmp/est-muestra/muestra.html con
// las figuras de las infografías, los engaños, la hoja de cálculo y figuras al azar de cada contexto, cada una a
// 375 px (una tarjeta de móvil) y la página entera para mirarla a 1200 px. Uso:
//   node reparto-app-2eso/salidas/12-pieza-estadistica/muestra.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import * as E from '../../../practicas/_comun/estadistica.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

const figs = [];
const poner = (titulo, f) => figs.push({ titulo, f });
const libros = E.tablaFrecuencias([2, 1, 0, 3, 2, 1, 1, 4, 0, 2, 2, 1, 3, 1, 0, 2, 1, 2, 3, 1]);
poner('Barras (libros)', E.diagramaBarras(libros, { variable: { es: 'libros', en: 'books' } }));
poner('Barras en % con valores (en)', E.diagramaBarras(libros, { eje: 'pct', valores: true, idioma: 'en', titulo: { es: 'Libros', en: 'Books read' } }));
poner('Polígono', E.poligonoFrecuencias(libros, { variable: { es: 'libros', en: 'books' } }));
poner('Polígono cerrado (intervalos)', E.poligonoFrecuencias(E.tablaDeIntervalos([[140, 150, 3], [150, 160, 8], [160, 170, 7], [170, 180, 2]]), { cerrar: true, variable: E.nombreVariable('estatura') }));
poner('Polígono acumulado', E.poligonoFrecuencias(libros, { acumulado: true }));
const est = E.tablaDeIntervalos([[140, 150, 3], [150, 160, 8], [160, 170, 7], [170, 180, 2]]);
poner('Histograma (estaturas)', E.histograma(est, { variable: { es: 'estatura (cm)', en: 'height (cm)' } }));
poner('Histograma con polígono y resalte', E.histograma(est, { poligono: true, resaltar: [150, 160] }));
const dep = E.tablaDeFrecuencias([['futbol', 8], ['baloncesto', 5], ['natacion', 4], ['tenis', 3]]);
poner('Sectores con ángulos', E.diagramaSectores(dep, { nombres: E.nombresDe('deporte'), rotulo: 'angulo' }));
poner('Sectores con % (en)', E.diagramaSectores(dep, { nombres: E.nombresDe('deporte'), idioma: 'en', resaltar: 'natacion' }));
const pocos = E.tablaDeFrecuencias([['futbol', 17], ['baloncesto', 1], ['natacion', 1], ['tenis', 1]]);
poner('Sectores pequeños (fuera)', E.diagramaSectores(pocos, { nombres: E.nombresDe('deporte'), rotulo: 'f' }));
const votos = E.tablaDeFrecuencias([['A', 52], ['B', 48]]);
poner('ENGAÑO eje que no empieza en 0', E.diagramaBarras(votos, { desde: 46, paso: 2, engano: 'eje-no-empieza-en-0' }));
poner('ENGAÑO escala irregular', E.diagramaBarras(votos, { marcasEje: [0, 10, 48, 50, 52], engano: 'escala-irregular' }));
poner('ENGAÑO barras de distinto ancho', E.diagramaBarras(E.tablaDeFrecuencias([['A', 15], ['B', 12]]), { anchos: [3, 1], engano: 'barras-de-distinto-ancho' }));
poner('ENGAÑO sectores que no suman 100', E.diagramaSectores(dep, { porcentajes: [50, 30, 25, 15], engano: 'sectores-no-suman-100', nombres: E.nombresDe('deporte') }));
const h = E.hojaDeDatos([5, 8, 8, 9, 50], { encabezado: { es: 'Minutos', en: 'Minutes' } });
poner('Hoja con fórmula y resultado', E.hojaCalculo({ celdas: h.celdas, formula: E.formula('promedio', h.rango), celda: 'C2', resultado: true }));
const h2 = E.hojaDeDatos([2, 1, 0, 3, 2, 1, 1, 4, 0, 2, 2, 1, 3, 1, 0, 2, 1, 2, 3, 1], { encabezado: { es: 'Libros', en: 'Books' } });
poner('Hoja de 20 datos (en), sin fórmula', E.hojaCalculo({ celdas: h2.celdas, celda: 'D2', idioma: 'en' }));
poner('Hoja CONTAR.SI', E.hojaCalculo({ celdas: h2.celdas, formula: E.formula('contarSi', h2.rango, 'es', 2), celda: 'D2', resultado: true }));
const rng = crearRng(31);
for (const ctx of E.CONTEXTOS) {
  const t = E.generarTabla(ctx, rng, { ns: ctx.n[1] >= 40 ? [40] : undefined });
  const o = { variable: E.nombreVariable(ctx), nombres: E.nombresDe(ctx), idioma: figs.length % 2 ? 'en' : 'es' };
  poner(`${ctx.id} (N = ${t.N})`, t.tipo === 'intervalos' ? E.histograma(t, o) : E.diagramaBarras(t, o));
  if (t.tipo === 'cualitativa') poner(`${ctx.id} sectores`, E.diagramaSectores(t, { ...o, rotulo: 'f' }));
}
const caja = ({ titulo, f }) => `<figure><figcaption>${titulo}</figcaption><div class="movil">${f.svg}</div><p class="alt">${f.alt}</p></figure>`;
const html = `<!doctype html><meta charset="utf-8"><title>Muestra estadistica.js</title><style>
body{font-family:system-ui,sans-serif;margin:16px;background:#f3f4f6}main{display:flex;flex-wrap:wrap;gap:16px}
figure{margin:0;background:#fff;padding:8px;border:1px solid #d1d5db;width:375px;box-sizing:border-box}
.movil{width:343px;margin:0 auto}figcaption{font-weight:bold;font-size:13px;margin-bottom:4px}.alt{font-size:11px;color:#4b5563}
</style><main>${figs.map(caja).join('')}</main>`;
mkdirSync('/tmp/est-muestra', { recursive: true });
writeFileSync('/tmp/est-muestra/muestra.html', html);
console.log(`${figs.length} figuras → /tmp/est-muestra/muestra.html`);
