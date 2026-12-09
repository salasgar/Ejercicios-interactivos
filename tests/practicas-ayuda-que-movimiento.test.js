// «No lo sé» en `que-movimiento` (PU2 tarea 267): cada explicación lleva la solución del ítem, calculada con
// `logica.js`, en los dos idiomas, sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/que-movimiento/logica.js';
import * as X from '../practicas/que-movimiento/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 1000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'que-movimiento'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
function sana(html, donde) {
  assert.equal(typeof html, 'string', donde);
  const p = plano(html);
  assert.doesNotMatch(p, /undefined|NaN|\[object|null|×|∠|trapezoid|270/, `${donde}: ${p}`);
  assert.doesNotMatch(p, / · [A-ZÁÉÍÓÚÑ]/, `«·» separando frases — ${donde}`);
  assert.ok(html.includes('<ol class="pasos-ayuda">') || /pasos-ayuda/.test(html), `${donde}: sin lista de pasos`);
}
const fin = idioma => (idioma === 'es' ? /La respuesta es: (.+)\.$/ : /The answer is: (.+)\.$/);
const enteros = s => (s.match(/\d+/g) ?? []).map(Number);

test('que-movimiento · los tres ejercicios declaran su explicación y ninguno usa sinAyuda', () => {
  for (const e of [ej1, ej2, ej3]) {
    assert.equal(typeof e.explicacion, 'function');
    assert.ok(!e.sinAyuda);
  }
  assert.equal(ej1.noLoSe, undefined);
  assert.equal(ej2.noLoSe, undefined);
  assert.deepEqual(ej3.noLoSe, { es: 'No sé hacerlo', en: 'I don’t know how' });
});

test('que-movimiento · ej. 1: la explicación acaba en el movimiento y lleva sus números y la figura con ayuda', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej1, 41)) {
    const html = ej1.explicacion(it, textosDe(idioma));
    sana(html, `ej1 ${idioma}`);
    const p = plano(html);
    assert.equal(p.match(fin(idioma))[1], X.nombreMov(it.tipo, idioma), p);
    assert.ok(html.includes('<svg'), 'figura con la ayuda');
    const antes = p.replace(fin(idioma), '');
    if (it.tipo === 'traslacion') {
      for (const v of [Math.abs(it.dx), Math.abs(it.dy)].filter(Boolean)) assert.ok(enteros(antes).includes(v), `${v} en ${p}`);
    } else if (it.tipo === 'giro') {
      assert.ok(antes.includes(it.angulo === 180 ? '180°' : X.GIRO[`90-${it.sentido}`][idioma]), p);
    } else {
      assert.ok(enteros(antes).includes(Math.abs(it.original[X.verticeA(it)][it.eje[0] === 'vertical' ? 0 : 1] - it.eje[1])), p);
    }
    L.erroresQue(it).forEach((e, i) => { if (e) sana(X.feedbackQue(it, L.TIPOS[i], e, idioma), `fb1 ${idioma} ${e}`); });
  }
});

test('que-movimiento · ej. 2: la explicación da la letra buena y nombra el papel de cada figura', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej2, 42)) {
    const html = ej2.explicacion(it, textosDe(idioma));
    sana(html, `ej2 ${idioma}`);
    const p = plano(html);
    assert.equal(p.match(fin(idioma))[1], X.LETRAS[it.buena]);
    it.candidatos.forEach((c, i) => {
      if (i !== it.buena) assert.ok(p.includes(X.LETRAS[i]), p);
    });
    L.erroresElige(it).forEach((e, i) => { if (e) sana(X.feedbackElige(it, i, idioma), `fb2 ${idioma} ${e}`); });
  }
});

test('que-movimiento · ej. 3: la explicación da los cuadros de la traslación o el giro que se espera', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 43)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    sana(html, `ej3 ${idioma}`);
    const p = plano(html);
    const respuesta = p.match(fin(idioma))[1];
    assert.ok(html.includes('<svg'));
    if (it.sub === 'a') {
      assert.deepEqual(enteros(respuesta), [Math.abs(it.dx), Math.abs(it.dy)].filter(Boolean));
      assert.equal(/derecha|right/.test(respuesta), it.dx > 0);
      assert.equal(/izquierda|left/.test(respuesta), it.dx < 0);
      assert.equal(/arriba|\bup\b/.test(respuesta), it.dy > 0);
      assert.equal(/abajo|down/.test(respuesta), it.dy < 0);
      for (const e of L.erroresTraslacion(it)) sana(X.feedbackTraslacion(it, e.dxa, e.dya, e.id, idioma), `fb3a ${idioma} ${e.id}`);
    } else {
      assert.equal(respuesta, X.GIRO[L.buenaGiro(it)][idioma]);
      for (const op of L.OPCIONES_GIRO) { const e = L.errorGiro(it, op); if (e) sana(X.feedbackGiro(it, op, e, idioma), `fb3b ${idioma} ${e}`); }
    }
  }
});
