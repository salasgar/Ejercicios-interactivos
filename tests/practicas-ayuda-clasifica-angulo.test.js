// «No lo sé» en `clasifica-angulo` (PU2 tarea 258): cada explicación lleva la solución del ítem, en los dos idiomas,
// calculada con `logica.js`, y acaba en «La respuesta es …» / «The answer is …».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { claseAngulo, NOMBRES_ANGULO } from '../practicas/_comun/geometria.js';

const IDIOMAS = ['es', 'en'];
const N = 1000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/[\s  ]+/g, ' ').replace(/ \./g, '.').trim();
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'clasifica-angulo'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
const fin = idioma => (idioma === 'es' ? /La respuesta es/ : /The answer is/);
function sana(html, donde) {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×|∠/, `${donde}: ${plano(html)}`);
  assert.match(html, /<ol class="pasos-ayuda">/, donde);
  assert.match(plano(html), /La respuesta es|The answer is/, donde);
}

test('clasifica-angulo · ej. 1 y 2: la explicación acaba con la clase de verdad', () => {
  for (const [def, semilla] of [[ej1, 301], [ej2, 302]]) for (const idioma of IDIOMAS) for (const item of items(def, semilla)) {
    const html = def.explicacion(item, textosDe(idioma));
    sana(html, `${idioma}`);
    assert.equal(claseAngulo(item.g), item.clase);
    const EN = { agudo: 'an acute angle', recto: 'a right angle', obtuso: 'an obtuse angle', llano: 'a straight angle', completo: 'a full turn' };
    assert.ok(plano(html).endsWith(`${idioma === 'es' ? NOMBRES_ANGULO[item.clase].es : EN[item.clase]}.`), plano(html));
    assert.match(plano(html), fin(idioma));
    if (def === ej1) assert.ok(plano(html).includes(`${item.g}°`), plano(html));
  }
});

test('clasifica-angulo · ej. 3: la explicación acaba con la letra del ángulo bueno', () => {
  for (const idioma of IDIOMAS) for (const item of items(ej3, 303)) {
    const html = ej3.explicacion(item, textosDe(idioma));
    sana(html, idioma);
    const letra = 'ABCD'[item.correcta];
    assert.ok(plano(html).endsWith(`${letra}.`), plano(html));
    assert.equal(claseAngulo(item.angulos[item.correcta].g), item.pedido);
    if (item.conValor) assert.ok(plano(html).includes(`${item.angulos[item.correcta].g}°`), plano(html));
  }
});
