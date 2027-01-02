// «No lo sé» en `2e-recta-y-orden` (ficha 19 del reparto P2E): la explicación de cada ejercicio lleva la solución del ítem,
// calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto as frTexto } from '../practicas/_comun/fracciones.js';
import { aTexto as decTexto } from '../practicas/_comun/decimales.js';
import * as L from '../practicas/2e-recta-y-orden/logica.js';
import { explica1, explica2, explica3, explica4, textoCarta } from '../practicas/2e-recta-y-orden/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const despues = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/\s/g, '');

test('2e-recta-y-orden · ejercicio 1: la explicación acaba en a, el signo correcto y b', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj1, 801)) {
      const html = explica1(it, ctx(idioma));
      const signo = it.a.n * it.b.d < it.b.n * it.a.d ? '<' : it.a.n * it.b.d > it.b.n * it.a.d ? '>' : '=';
      assert.equal(despues(html, idioma), `${frTexto(L.F(it.a))}${signo}${frTexto(L.F(it.b))}.`);
      assert.ok(limpio(html), html);
    }
  }
});

test('2e-recta-y-orden · ejercicio 2: la explicación acaba en el valor del punto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj2, 802)) {
      const html = explica2(it, ctx(idioma));
      const valor = L.textoEj2(it, it.k, idioma).replace(/\s/g, '');
      const previo = it.modo === 'situar' ? (idioma === 'es' ? 'lamarcade' : 'themarkat') : '';
      assert.equal(despues(html, idioma), `${previo}${valor}.`);
      assert.ok(limpio(html), html);
    }
  }
});

test('2e-recta-y-orden · ejercicio 3: la explicación acaba en un decimal que la lógica da por bueno', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 803)) {
      const html = explica3(it, ctx(idioma));
      const ejemplo = L.ejemploEj3(it);
      assert.ok(L.esAciertoEj3(it, ejemplo));
      assert.ok(despues(html, idioma).endsWith(`${decTexto(ejemplo, idioma)}.`), html);
      assert.ok(limpio(html), html);
    }
  }
});

test('2e-recta-y-orden · ejercicio 4: la explicación acaba con las cuatro cantidades en el orden correcto', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 804)) {
      const html = explica4(it, ctx(idioma));
      const orden = L.respuestaEj4(it).map(i => textoCarta(it.cartas[i], idioma)).join(it.creciente ? '<' : '>').replace(/\s/g, '');
      assert.equal(despues(html, idioma), `${orden}.`);
      assert.ok(limpio(html), html);
    }
  }
});

// Revisión del tema (tarea 76 del reparto P2E): en inglés decía «m.c.m.(2, 6) = 6».
test('ej. 1: en inglés el mínimo común múltiplo es LCM, no m.c.m.', () => {
  const rng = crearRng(766);
  for (let i = 0; i < 1500; i++) {
    const it = L.generarEj1(rng);
    const en = explica1(it, { idioma: 'en', tt: o => o.en, esc: x => x });
    const es = explica1(it, { idioma: 'es', tt: o => o.es, esc: x => x });
    assert.ok(!/m\.c\.m|L\.C\.M/.test(en), en);
    if (/LCM/.test(en)) assert.match(es, /m\.c\.m\.\(/);
  }
});
