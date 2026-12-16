// «No lo sé» en `nombra-poligono` (PU2 tarea 264): cada explicación lleva la solución del ítem, calculada con
// `logica.js`, en los dos idiomas, sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/nombra-poligono/logica.js';
import * as X from '../practicas/nombra-poligono/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 1000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'nombra-poligono'));
const [ej1, ej2, ej3] = practica.ejercicios;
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

test('nombra-poligono · ej. 1: la explicación cuenta los lados, nombra el polígono y lleva la figura numerada', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej1, 21)) {
    const html = ej1.explicacion(it, textosDe(idioma));
    sana(html, `ej1 ${idioma}`);
    const p = plano(html);
    assert.match(p, fin(idioma));
    assert.ok(p.includes(`${it.n}`) && p.includes(L.nombreDe(it.n, idioma)), p);
    assert.ok(html.includes('<svg'), 'figura con los lados numerados');
    for (const m of it.opciones) if (m !== it.n) {
      const f = X.feedbackCual(it, m, idioma);
      sana(f, `fb1 ${idioma}`);
      assert.ok(plano(f).includes(L.nombreDe(m, idioma)));
    }
  }
});

test('nombra-poligono · ej. 2: la explicación acaba con el número que se espera', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej2, 22)) {
    const html = ej2.explicacion(it, textosDe(idioma));
    sana(html, `ej2 ${idioma}`);
    assert.equal(plano(html).match(fin(idioma))[1], String(it.n));
    assert.ok(plano(html).toLowerCase().includes(L.nombreDe(it.n, idioma)));
    for (const m of [it.n + 1, it.n - 1, it.n + 2]) sana(X.feedbackCuantos(it, m, idioma), `fb2 ${idioma} ${m}`);
    sana(X.feedbackCuantos(it, 0, idioma), `fb2 ${idioma} 0`);
    sana(X.feedbackCuantos(it, 25, idioma), `fb2 ${idioma} 25`);
  }
});

test('nombra-poligono · ej. 3: la explicación da la letra buena y el número de lados de cada figura', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 23)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    sana(html, `ej3 ${idioma}`);
    const p = plano(html);
    assert.equal(p.match(fin(idioma))[1], X.LETRAS[it.buena]);
    it.figuras.forEach((f, i) => assert.ok(p.includes(`${X.LETRAS[i]}: ${f.n}`), p));
    for (let i = 0; i < 4; i++) if (i !== it.buena) sana(X.feedbackElige(it, i, idioma), `fb3 ${idioma}`);
  }
});

test('nombra-poligono · el feedback lleva el artículo bien: «an octagon», nunca «a octagon», y sin mayúscula tras los dos puntos', () => {
  const todos = [];
  for (const idioma of IDIOMAS) {
    for (const it of items(ej1, 31)) for (const m of it.opciones) if (m !== it.n) todos.push([idioma, 1, X.feedbackCual(it, m, idioma)]);
    for (const it of items(ej2, 32)) for (const m of [it.n + 1, it.n - 1, it.n + 2, 0, 25, 3, 8]) if (m !== it.n) todos.push([idioma, 2, X.feedbackCuantos(it, m, idioma)]);
    for (const it of items(ej3, 33)) todos.push([idioma, 3, ej3.explicacion(it, textosDe(idioma))]);
  }
  for (const [idioma, ej, html] of todos) {
    const p = plano(html);
    if (idioma === 'en') {
      assert.doesNotMatch(p, /\ba [aeiou]/i, `ej${ej}: «a» delante de vocal — ${p}`);
      assert.doesNotMatch(p, /\ban [^aeiou\s]/i, `ej${ej}: «an» delante de consonante — ${p}`);
      assert.doesNotMatch(p, /: [A-Z][a-z]+ (has|does)\b/, `ej${ej}: mayúscula tras los dos puntos — ${p}`);
    } else {
      assert.doesNotMatch(p, /: [a-záéíóúñ]+ tiene\b/, `ej${ej}: falta el artículo — ${p}`);
    }
  }
});
