// «No lo sé» en `2e-problemas-fracciones` (ficha 20 del reparto P2E): la explicación de cada ejercicio acaba en la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto, decimal } from '../practicas/_comun/decimales.js';
import * as L from '../practicas/2e-problemas-fracciones/logica.js';
import * as X from '../practicas/2e-problemas-fracciones/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().trim();

const UNI = {
  litros: { es: 'litros', en: 'litres' }, paginas: { es: 'páginas', en: 'pages' }, km: { es: 'km', en: 'km' }, personas: { es: 'alumnos', en: 'students' },
};
const conUnidad = (it, n, idioma) => (it.ctx === 'dinero' ? (idioma === 'en' ? `€${n}` : `${n} €`) : `${n} ${UNI[it.ctx][idioma]}`);
const dinero = (c, idioma) => { const t = aTexto(decimal(c, 2), idioma); return idioma === 'en' ? `€${t}` : `${t} €`; };

const casos = [
  ['ejercicio 1', L.generarEj1, X.explica1, (it, i) => conUnidad(it, L.respuestaEj1(it), i), 801],
  ['ejercicio 2', L.generarEj2, X.explica2, (it, i) => conUnidad(it, L.respuestaEj2(it), i), 802],
  ['ejercicio 3', L.generarEj3, X.explica3, (it, i) => {
    const r = L.respuestaEj3(it);
    if (it.tipo === 'trozos') return `${r.m} ${i === 'es' ? 'trozos' : 'pieces'}`;
    return dinero(r.m, i);
  }, 803],
];

for (const [nombre, generador, explica, respuesta, semilla] of casos) {
  test(`2e-problemas-fracciones · ${nombre}: la explicación acaba en la solución que la lógica da por buena`, () => {
    for (const idioma of IDIOMAS) {
      for (const it of generar(generador, semilla)) {
        const html = explica(it, ctx(idioma));
        assert.equal(final(html, idioma), `${respuesta(it, idioma)}.`);
        assert.ok(limpio(html), html);
      }
    }
  });
}

// Revisión del tema (tarea 76 del reparto P2E): «se toman 1», «Se gasta 7/10» de unos alumnos que van de excursión,
// «1 parts … are left» y «31,50…» con los puntos suspensivos en un cociente exacto.
test('«No lo sé»: concordancia con 1, sin «se gasta» fuera del dinero y puntos suspensivos solo si el cociente no acaba', () => {
  const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
  const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const rng = crearRng(767);
  let unos = 0, exactos = 0;
  for (let i = 0; i < 3000; i++) {
    const it1 = L.generarEj1(rng), it2 = L.generarEj2(rng), it3 = L.generarEj3(rng);
    for (const idioma of ['es', 'en']) {
      const t1 = plano(X.explica1(it1, ctx(idioma))), t2 = plano(X.explica2(it2, ctx(idioma))), t3 = plano(X.explica3(it3, ctx(idioma)));
      assert.ok(!/se toman 1\b/.test(t1), t1);
      assert.ok(!/[Ss]e gasta|is spent/.test(t2), t2);
      assert.ok(!/= 1 partes|= 1 parts/.test(t2), t2);
      if (it3.tipo === 'trozos') {
        const exacto = (it3.L * 100) % it3.l === 0;
        assert.equal(/…/.test(t3), !exacto, t3);
        if (exacto) exactos++;
      }
    }
    if (it2.tipo === 'queda' && it2.b - it2.a === 1) unos++;
  }
  assert.ok(unos > 10 && exactos > 5, `${unos} / ${exactos}`);
});

test('realismo: ningún instituto tiene menos de 150 alumnos', () => {
  const rng = crearRng(768);
  for (let i = 0; i < 3000; i++) {
    const it1 = L.generarEj1(rng), it2 = L.generarEj2(rng);
    if (it1.ctx === 'personas') assert.ok(it1.T >= 150, L.clave1(it1));
    if (it2.ctx === 'personas') assert.ok(L.respuestaEj2(it2) >= 150, L.clave2(it2));
  }
});
