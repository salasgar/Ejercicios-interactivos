// «No lo sé» en `hipotenusa-o-cateto` (PU2 tarea 262): cada explicación lleva la solución del ítem, en los dos idiomas,
// sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/hipotenusa-o-cateto/logica.js';
import * as X from '../practicas/hipotenusa-o-cateto/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 800;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'hipotenusa-o-cateto'));
const [ej1, ej2, ej3, ej4] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
function sana(html, donde) {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×|∠/, `${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), / · [A-ZÁÉÍÓÚÑ]/, `«·» separando frases — ${donde}: ${plano(html)}`);
}
const fin = idioma => (idioma === 'es' ? /La respuesta es/ : /The answer is/);

test('hipotenusa-o-cateto · ej. 1: la explicación da la letra buena o dice que no hay hipotenusa', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej1, 31)) {
    const p = plano(ej1.explicacion(it, textosDe(idioma)));
    sana(p, `ej1 ${idioma}`);
    assert.match(p, fin(idioma));
    if (it.tipo === 'rect') assert.ok(p.endsWith(idioma === 'es' ? `la hipotenusa es ${it.letras[2]}.` : `the hypotenuse is ${it.letras[2]}.`), p);
    else assert.ok(/no tiene hipotenusa|has no hypotenuse/.test(p), p);
    for (const o of L.opcionesSenala(it)) {
      const e = L.errorSenala(it, o);
      if (e) sana(X.feedbackSenala(it, o, e, idioma), `fb1 ${e}`);
    }
  }
});

test('hipotenusa-o-cateto · ej. 2: la explicación escribe el planteamiento y dice suma o resta', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej2, 32)) {
    const p = plano(ej2.explicacion(it, textosDe(idioma)));
    sana(p, `ej2 ${idioma}`);
    assert.match(p, fin(idioma));
    assert.ok(p.includes(L.planteaSuma(it, idioma).correcto), p);
    const suma = L.buenaSuma(it) === 'suma';
    assert.ok(suma ? /se suman|add the squares/.test(p.split(/La respuesta es|The answer is/)[1]) : /se restan|subtract the squares/.test(p.split(/La respuesta es|The answer is/)[1]), p);
    sana(X.feedbackSuma(it, idioma), 'fb2');
  }
});

test('hipotenusa-o-cateto · ej. 3: la explicación hace toda la cuenta y acaba con la respuesta y su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 33)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    assert.match(html, /<svg/);
    const p = plano(html);
    sana(p, `ej3 ${idioma}`);
    assert.match(p, fin(idioma));
    const c = X.cuentaPlantea(it, idioma);
    for (const parte of [c.plantea, c.cuadrados, c.valor, c.raiz]) assert.ok(p.includes(blanco(parte)), `${parte} en ${p}`);
    assert.ok(p.endsWith(' m.'), p);
    for (const o of L.opcionesPlantea(it, idioma)) if (o.error) sana(X.feedbackPlantea(it, o.error, idioma), `fb3 ${o.error}`);
  }
});

test('hipotenusa-o-cateto · todos los ejercicios explican y ninguno declara «sinAyuda»', () => {
  for (const e of [ej1, ej2, ej3, ej4]) { assert.equal(typeof e.explicacion, 'function'); assert.equal(e.sinAyuda, undefined); }
});

test('hipotenusa-o-cateto · ej. 4: la explicación hace toda la cuenta, compara y acaba con la respuesta del botón', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej4, 34)) {
    const html = ej4.explicacion(it, textosDe(idioma));
    assert.match(html, /<svg/);
    const p = plano(html);
    sana(p, `ej4 ${idioma}`);
    const c = X.cuentaLlega(it, idioma);
    for (const parte of [c.plantea, c.cuadrados, c.valor, c.raiz]) assert.ok(p.includes(blanco(parte)), `${parte} en ${p}`);
    const r = L.buenaLlega(it);
    const boton = X.TX.llega[it.ctx][r][idioma];
    assert.ok(p.endsWith(`${idioma === 'es' ? 'La respuesta es' : 'The answer is'}: ${boton.charAt(0).toLowerCase()}${boton.slice(1)}.`), p);
    for (const e of L.RESULTADOS) if (e !== r) {
      const f = X.feedbackLlega(it, e, L.errorLlega(it, e), idioma);
      sana(f, `fb4 ${idioma}`);
      assert.ok(plano(f).includes(X.TX.llega[it.ctx][e][idioma]), plano(f));
    }
  }
});
