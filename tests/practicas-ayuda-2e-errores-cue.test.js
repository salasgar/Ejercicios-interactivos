// «No lo sé» de «Caza el error» (cuerpos geométricos) (ficha 73): la explicación de cada ítem acaba con la opción que el
// ejercicio da por buena, calculada con los datos del ítem por otro camino (fórmulas de clase, π ≈ 3,14).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-errores-cue/logica.js';
import { explicaciones, textoOpcion, TX } from '../practicas/2e-errores-cue/textos.js';

const PI = 3.14;
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const cuentas = html => [...html.matchAll(/<span class="cuenta">([^<]*)<\/span>/g)].map(m => m[1]);
const ultima = html => cuentas(html).at(-1);
const sinRestos = html => !/undefined|NaN|\[object|null|×/.test(html);
const sinEspacios = t => t.replace(/[\s  ]/g, '');
const redondea = x => Math.round(x * 1e6) / 1e6;
const num = (x, idioma) => String(redondea(x)).replace('.', idioma === 'es' ? ',' : '.');

function area(it) {
  const s = it.spec, total = it.pedido === 'total';
  switch (s.tipo) {
    case 'cubo': return total ? 6 * s.arista ** 2 : 4 * s.arista ** 2;
    case 'ortoedro': return total ? 2 * (s.largo * s.ancho + s.largo * s.alto + s.ancho * s.alto) : 2 * (s.largo + s.ancho) * s.alto;
    case 'prisma': {
      const per = s.n * s.lado;
      const ab = s.n === 4 ? s.lado ** 2 : s.n === 3 ? s.lado * s.alturaBase / 2 : per * s.apotemaBase / 2;
      return per * s.altura + (total ? 2 * ab : 0);
    }
    case 'cilindro': return 2 * PI * s.radio * s.altura + (total ? 2 * PI * s.radio ** 2 : 0);
    case 'piramide': return 2 * s.lado * s.apotema + (total ? s.lado ** 2 : 0);
    case 'cono': return PI * s.radio * s.generatriz + (total ? PI * s.radio ** 2 : 0);
    case 'esfera': return 4 * PI * s.radio ** 2;
    default: throw new Error(s.tipo);
  }
}
function vol(s) {
  switch (s.tipo) {
    case 'cubo': return s.arista ** 3;
    case 'ortoedro': return s.largo * s.ancho * s.alto;
    case 'prisma': return (s.n === 4 ? s.lado ** 2 : s.n === 3 ? s.lado * s.alturaBase / 2 : s.n * s.lado * s.apotemaBase / 2) * s.altura;
    case 'cilindro': return PI * s.radio ** 2 * s.altura;
    case 'piramide': return s.lado ** 2 * s.altura / 3;
    case 'cono': return PI * s.radio ** 2 * s.altura / 3;
    case 'esfera': return 4 * PI * s.radio ** 3 / 3;
    case 'semiesfera': return 2 * PI * s.radio ** 3 / 3;
    case 'compuesto': return s.partes.reduce((a, p) => a + vol(p), 0);
    case 'hueco': return vol(s.exterior) - vol(s.interior);
    default: throw new Error(s.tipo);
  }
}
const CM3 = { 'm³': 1e6, 'dm³': 1e3, 'cm³': 1, L: 1e3, mL: 1 };
const esperada = { 1: it => [area(it), 'cm²'], 2: it => [vol(it.spec), 'cm³'], 3: it => [vol(it.spec), 'cm³'], 4: it => [redondea(it.valor * CM3[it.de] / CM3[it.a]), it.a] };

for (const idioma of ['es', 'en']) {
  for (const ej of [1, 2, 3, 4]) {
    test(`ej. ${ej}, ${idioma}: la explicación resuelve el ítem y acaba con la solución recalculada`, () => {
      for (const it of generarN(L.generadores[ej - 1], 100 + ej, 1000)) {
        const html = explicaciones[ej](it, ctx(idioma));
        const [x, unidad] = esperada[ej](it);
        const esp = sinEspacios(`${num(x, idioma)}${unidad}`);
        assert.equal(sinEspacios(ultima(html)), esp, html);
        assert.equal(sinEspacios(textoOpcion[ej](it, it.opciones[it.correcta], idioma)), esp);
        for (const o of it.opciones) if (o.error) assert.notEqual(sinEspacios(textoOpcion[ej](it, o, idioma)), esp);
        assert.ok(sinRestos(html), html);
      }
    });
  }
}

test('el botón «No lo sé» tiene texto en los dos idiomas', () => {
  assert.equal(TX.comunes.no_se_hacerlo.es, 'No sé hacerlo');
  assert.equal(TX.comunes.no_se_hacerlo.en, 'I don’t know how');
});
