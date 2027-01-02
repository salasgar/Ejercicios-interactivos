// «No lo sé» en `2e-notacion-cientifica` (ficha 52 del reparto P2E): la explicación de cada ejercicio lleva la solución
// del ítem, calculada con la lógica de la práctica. Por fuerza bruta: 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto } from '../practicas/_comun/decimales.js';
import * as L from '../practicas/2e-notacion-cientifica/logica.js';
import * as X from '../practicas/2e-notacion-cientifica/textos.js';

const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ');
const generar = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = html => !/undefined|NaN|\[object|×|null/.test(html);
const final = (html, idioma) => plano(html).split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop().replace(/[\s  ]/g, '');
const MENOS = '−';
const signo = e => (e < 0 ? MENOS : '') + Math.abs(e);

for (const [nombre, gen, semilla, fn] of [['1', L.generarEj1, 701, X.explica1], ['2', L.generarEj2, 702, X.explica2]]) {
  test(`2e-notacion-cientifica · ejercicio ${nombre}: la explicación acaba en la solución`, () => {
    for (const idioma of IDIOMAS) {
      for (const it of generar(gen, semilla)) {
        const html = fn(it, ctx(idioma));
        const esperado = it.tipo === 'cient'
          ? `${aTexto(L.mantisaDe(it.n), idioma)}·10${signo(it.n.e)}.`
          : `${aTexto(L.valorDe(it.n), idioma)}.`;
        const quita = t => t.replace(/[\s\u00a0\u202f]/g, '').replace(it.tipo === 'decimal' && idioma === 'en' ? /,/g : /$^/g, '');
        assert.equal(quita(final(html, idioma)), quita(esperado));
        assert.ok(limpio(html));
        assert.ok((html.match(/<li/g) ?? []).length >= 2);
      }
    }
  });
}

test('2e-notacion-cientifica · ejercicio 3: la explicación acaba en el orden bueno', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj3, 703)) {
      const html = X.explica3(it, ctx(idioma));
      const orden = L.ordenBueno(it).map(i => X.cartaTexto(it.cartas[i], idioma));
      const obtenido = plano(html).replace(/&lt;/g, '<').replace(/&gt;/g, '>').split(idioma === 'es' ? 'La respuesta es' : 'The answer is').pop();
      const partes = obtenido.replace(/\.\s*$/, '').split(it.creciente ? '<' : '>').map(s => s.replace(/[\s  ]/g, ''));
      assert.equal(partes.length, 4);
      const buenas = L.ordenBueno(it).map(i => aTexto(L.mantisaDe(it.cartas[i]), idioma).replace(/[\s  ]/g, '') + '·10' + signo(it.cartas[i].e));
      assert.deepEqual(partes, buenas, orden.join());
      assert.ok(limpio(html));
    }
  }
});

test('2e-notacion-cientifica · ejercicio 4: la explicación acaba en el resultado', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj4, 704)) {
      const html = X.explica4(it, ctx(idioma));
      const r = L.resultadoEj4(it);
      assert.equal(final(html, idioma), `${aTexto(L.mantisaDe(r), idioma)}·10${signo(r.e)}.`.replace(/[\s  ]/g, ''));
      assert.ok(limpio(html));
      assert.ok((html.match(/<li/g) ?? []).length >= 2);
    }
  }
});

test('2e-notacion-cientifica · ejercicio 5: la explicación acaba en la notación buena', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj5, 705)) {
      const html = X.explica5(it, ctx(idioma));
      assert.equal(final(html, idioma), `${aTexto(L.mantisaDe(it.n), idioma)}·10${signo(it.n.e)}.`.replace(/[\s  ]/g, ''));
      assert.ok(limpio(html));
    }
  }
});

// Tarea 75 (revisión de ENT): el paso del cero de delante decía siempre «05 es 5», también con exponentes de dos cifras
// (E+15, que no llevan cero) y con otro número (E-07).
test('2e-notacion-cientifica · ejercicio 5: el cero de delante solo con exponentes de una cifra y con sus números', () => {
  for (const idioma of IDIOMAS) {
    for (const it of generar(L.generarEj5, 706)) {
      const texto = plano(X.explica5(it, ctx(idioma)));
      const a = Math.abs(it.n.e);
      const s = it.n.e < 0 ? MENOS : '';
      if (a >= 10) assert.ok(!/cero de delante|zero in front/.test(texto), texto);
      else assert.ok(texto.includes(idioma === 'es' ? `${s}0${a} es ${s}${a}` : `${s}0${a} is ${s}${a}`), texto);
    }
  }
});

test('2e-notacion-cientifica · el feedback de un fallo repite lo escrito y la explicación', () => {
  const rng = crearRng(9);
  for (const idioma of IDIOMAS) {
    for (const [ej, gen] of [[1, L.generarEj1], [2, L.generarEj2], [3, L.generarEj3], [4, L.generarEj4], [5, L.generarEj5]]) {
      const it = gen(rng);
      const html = X.feedback(ej, it, 'XYZ', ctx(idioma));
      assert.ok(html.includes('XYZ') && limpio(html));
    }
  }
});

// Tarea 75 (revisión de ENT): el feedback de un fallo decía «Tú has escrito …» y la explicación, sin decir qué había
// pasado (regla 4). Cada error con nombre de los cinco ejercicios tiene su frase en los dos idiomas y sale en el feedback.
test('2e-notacion-cientifica · cada error con nombre tiene su frase y sale en el feedback', () => {
  const casos = [];
  for (const it of generar(L.generarEj1, 731, 400)) for (const c of (it.tipo === 'cient' ? L.candidatosCientEj1(it.n) : L.candidatosDecimalEj1(it.n))) casos.push([1, it, c.id]);
  for (const it of generar(L.generarEj2, 732, 400)) for (const c of (it.tipo === 'cient' ? L.candidatosCientEj2(it.n) : L.candidatosDecimalEj2(it.n))) casos.push([2, it, c.id]);
  for (const it of generar(L.generarEj3, 733, 400)) for (const c of L.erroresEj3(it)) casos.push([3, it, c.id]);
  for (const it of generar(L.generarEj4, 734, 400)) for (const c of L.candidatosEj4(it)) casos.push([4, it, c.id]);
  for (const it of generar(L.generarEj5, 735, 400)) for (const c of L.candidatosEj5(it.n)) casos.push([5, it, c.id]);
  const ids = new Set();
  for (const [ej, it, id] of casos) {
    ids.add(`${ej}|${id}`);
    const f = X.pistaError(ej, it, id);
    assert.ok(f && f.es && f.en, `ej. ${ej}, ${id}: sin frase`);
    if (id !== 'orden-al-reves') assert.ok(/\d/.test(f.es) && /\d/.test(f.en), `ej. ${ej}, ${id}: sin números`);
    for (const idioma of IDIOMAS) {
      const html = X.feedback(ej, it, 'XYZ', ctx(idioma), '', id);
      assert.ok(plano(html).includes(plano(f[idioma])) && limpio(html), `ej. ${ej}, ${id} (${idioma})`);
      if (idioma === 'en') assert.doesNotMatch(plano(f.en), /\d,\d/, f.en);
      else assert.doesNotMatch(plano(f.es).replace(/\d\.\d+E[+-]\d\d/g, ''), /\d\.\d/, f.es);
    }
  }
  assert.ok(ids.size >= 25, `solo ${ids.size} errores distintos probados`);
});
