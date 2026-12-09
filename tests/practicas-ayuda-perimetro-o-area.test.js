// «No lo sé» en `perimetro-o-area` (PU2 tarea 261): cada explicación lleva la solución del ítem, en los dos idiomas,
// sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { fraccion } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/perimetro-o-area/logica.js';
import * as X from '../practicas/perimetro-o-area/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 1000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'perimetro-o-area'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
function sana(html, donde) {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×/, `${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), / · [A-ZÁÉÍÓÚÑ]/, `«·» separando frases — ${donde}: ${plano(html)}`);
}
const fin = idioma => (idioma === 'es' ? /La respuesta es/ : /The answer is/);

test('perimetro-o-area · ej. 1: la explicación nombra lo que piden y su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej1, 31)) {
    const html = ej1.explicacion(it, textosDe(idioma));
    sana(html, `ej1 ${idioma}`);
    assert.match(plano(html), fin(idioma));
    const p = plano(html);
    if (L.buenaDe(it) === 'perimetro') assert.ok(/perímetro|perimeter/.test(p) && !/cuadrados|square/.test(p), p);
    else assert.ok(/área|area/.test(p) && /m²/.test(p), p);
    for (const k of L.PIDEN) sana(X.feedbackPiden(it, k, idioma), `fb1 ${idioma}`);
  }
});

test('perimetro-o-area · ej. 2: la explicación acaba con la respuesta con su unidad', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej2, 32)) {
    const html = ej2.explicacion(it, textosDe(idioma));
    sana(html, `ej2 ${idioma}`);
    assert.match(plano(html), fin(idioma));
    assert.ok(plano(html).endsWith(`${blanco(X.textoRespuesta(it, idioma))}.`), plano(html));
    for (const o of L.opcionesDe(it)) if (o.error !== null) sana(X.feedbackElige(it, o.valor, o.error, idioma), `fb2 ${o.error}`);
  }
});

test('perimetro-o-area · ej. 3: la explicación da las dos cuentas y las dos respuestas', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 33)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    sana(html, `ej3 ${idioma}`);
    const p = plano(html);
    assert.match(p, fin(idioma));
    const c = X.cuentas(it, idioma);
    assert.ok(p.includes(blanco(c.P)) && p.includes(blanco(c.A)), p);
  }
});

test('perimetro-o-area · ej. 3: cada fallo posible se explica sin restos', () => {
  const rng = crearRng(34);
  for (const idioma of IDIOMAS) for (const it of items(ej3, 35).slice(0, 300)) {
    const u = L.unidadesDe(it);
    const P = fraccion(2 * (it.b + it.h), 1), A = fraccion(it.b * it.h, 1);
    const casos = [
      { perimetro: { valor: A, unidad: u.perimetro }, area: { valor: P, unidad: u.area } },
      { perimetro: { valor: P, unidad: u.area }, area: { valor: A, unidad: u.perimetro } },
      { perimetro: { valor: fraccion(it.b + it.h, 1), unidad: u.perimetro }, area: { valor: fraccion(7, 1), unidad: u.area } },
      { perimetro: { valor: fraccion(4 * it.b, 1), unidad: u.perimetro }, area: { valor: A, unidad: u.area } },
    ];
    void rng;
    for (const e of casos) {
      const r = L.comprobarCalcula(it, e);
      const escrito = { perimetro: '1 m', area: '1 m²' };
      sana(X.feedbackCalcula(it, r, escrito, idioma), `fb3 ${JSON.stringify(r)}`);
    }
  }
});

test('perimetro-o-area · solo el ej. 3 declara «No lo sé»; todos explican', () => {
  assert.ok(ej3.noLoSe);
  assert.ok(!ej1.noLoSe && !ej2.noLoSe);
  assert.ok(ej1.explicacion && ej2.explicacion && ej3.explicacion);
});
