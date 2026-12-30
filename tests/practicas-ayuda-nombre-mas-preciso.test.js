// «No lo sé» en `nombre-mas-preciso` (PU2 tarea 265): cada explicación lleva la solución del ítem, calculada con
// `logica.js`, en los dos idiomas, sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/nombre-mas-preciso/logica.js';
import * as X from '../practicas/nombre-mas-preciso/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 1000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'nombre-mas-preciso'));
const [ej1, ej2, ej3, ej4, ej5] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
function sana(html, donde) {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(plano(html), /undefined|NaN|\[object|null|×|∠|trapezoid/, `${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), / · [A-ZÁÉÍÓÚÑ]/, `«·» separando frases — ${donde}`);
}
const fin = idioma => (idioma === 'es' ? /La respuesta es: (.+)\.$/ : /The answer is: (.+)\.$/);

test('nombre-mas-preciso · ej. 1 y 2: la explicación acaba con el nombre de la clase y los fallos nombran lo elegido', () => {
  for (const [def, fb] of [[ej1, X.feedbackMarcas], [ej2, X.feedbackPropiedades]]) for (const idioma of IDIOMAS) for (const it of items(def, 21).slice(0, 300)) {
    const html = def.explicacion(it, textosDe(idioma));
    sana(html, `${def.nombre.es} ${idioma}`);
    assert.equal(plano(html).match(fin(idioma))[1], X.nombreDe(it.clase, idioma));
    if (def === ej1) assert.ok(html.includes('<svg'));
    for (const c of L.CLASES) if (c !== it.clase) {
      const f = fb(it, c, idioma);
      sana(f, `fb ${idioma}`);
      assert.ok(plano(f).includes(X.nombreDe(c, idioma)));
      assert.match(plano(f), fin(idioma));
    }
  }
});

test('nombre-mas-preciso · ej. 3: la explicación acaba en verdadero/falso como el banco', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 22)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    sana(html, `ej3 ${idioma}`);
    const v = L.verdaderaVF(it);
    assert.equal(plano(html).match(fin(idioma))[1], v ? (idioma === 'es' ? 'verdadero' : 'true') : (idioma === 'es' ? 'falso' : 'false'));
    sana(X.feedbackVF(it, !v, idioma), `fb3 ${idioma}`);
    sana(X.enunciadoVF(it, idioma), `en3 ${idioma}`);
  }
});

test('nombre-mas-preciso · ej. 4: la explicación lista los cuatro nombres y acaba con los que valen', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej4, 23)) {
    const html = ej4.explicacion(it, textosDe(idioma));
    sana(html, `ej4 ${idioma}`);
    const p = plano(html);
    assert.equal(p.match(fin(idioma))[1], L.valen(it.clase).map(c => X.nombreDe(c, idioma)).join(', '));
    assert.equal((html.match(/<li>/g) ?? []).length, 4);
    sana(X.feedbackSeleccion(it, ['paralelogramo'], idioma), `fb4 ${idioma}`);
    sana(X.feedbackSeleccion(it, [...L.CASILLAS], idioma), `fb4b ${idioma}`);
  }
});

test('nombre-mas-preciso · ej. 5: la explicación hace la suma de los dos cortos y acaba con la respuesta; los fallos nombran lo elegido', () => {
  const RESP = { es: { si: 'sí, sale un triángulo', plano: 'no, se queda plano', 'no-cierra': 'no, no se cierra' }, en: { si: 'yes, it makes a triangle', plano: 'no, it lies flat', 'no-cierra': 'no, the ends do not meet' } };
  for (const idioma of IDIOMAS) for (const it of items(ej5, 24).slice(0, 400)) {
    const html = ej5.explicacion(it, textosDe(idioma));
    sana(html, `ej5 ${idioma}`);
    const [a, b, c] = [...it.l].sort((x, y) => x - y);
    assert.ok(plano(html).includes(`${a} + ${b} = ${a + b}`), plano(html));
    assert.equal(plano(html).match(fin(idioma))[1], RESP[idioma][L.buenaTrio(it)]);
    if (L.buenaTrio(it) === 'si') assert.match(plano(html), idioma === 'es' ? /equilátero|isósceles|escaleno/ : /equilateral|isosceles|scalene/);
    for (const e of L.CASOS_TRIO) if (e !== L.buenaTrio(it)) {
      const f = X.feedbackTrio(it, e, L.errorTrio(it, e), idioma);
      sana(f, `fb5 ${idioma}`);
      assert.ok(plano(f).includes(X.TX.trio[e][idioma]), plano(f));
      assert.match(plano(f), fin(idioma));
    }
    assert.equal(c, Math.max(...it.l));
  }
});
