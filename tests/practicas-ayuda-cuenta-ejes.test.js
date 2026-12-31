// «No lo sé» en `cuenta-ejes` (PU2 tarea 268): cada explicación lleva la solución del ítem en los dos idiomas,
// sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/cuenta-ejes/logica.js';
import * as X from '../practicas/cuenta-ejes/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 1000;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'cuenta-ejes'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla, n = N) => {
  const rng = crearRng(semilla);
  return Array.from({ length: n }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
function sana(html, donde) {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(plano(html), /undefined|NaN|\[object|null|×|∠|trapezoid/, `${donde}: ${plano(html)}`);
  assert.doesNotMatch(plano(html), / · [A-ZÁÉÍÓÚÑ]/, `«·» separando frases — ${donde}`);
}
const fin = idioma => (idioma === 'es' ? /La respuesta es: (.+)\.$/ : /The answer is: (.+)\.$/);

test('cuenta-ejes · ej. 1: la explicación da el número y dibuja la figura con sus ejes', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej1, 21)) {
    const html = ej1.explicacion(it, textosDe(idioma));
    sana(html, `ej1 ${idioma}`);
    assert.equal(plano(html).match(fin(idioma))[1], X.numTxt(L.numeroEjes(it.fig), idioma));
    assert.ok(html.includes('<svg'));
    it.opciones.forEach((v, i) => {
      if (i === it.correcta) return;
      const f = X.feedbackUno(it, i, idioma);
      sana(f, `fb1 ${idioma}`);
      assert.ok(plano(f).includes(X.numTxt(v, idioma)));
      assert.match(plano(f), fin(idioma));
    });
  }
});

test('cuenta-ejes · ej. 2: la explicación da sí o no y dice por qué', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej2, 22)) {
    const html = ej2.explicacion(it, textosDe(idioma));
    sana(html, `ej2 ${idioma}`);
    const esperado = it.esEje ? (idioma === 'es' ? 'sí' : 'yes') : 'no';
    assert.equal(plano(html).match(fin(idioma))[1], esperado);
    assert.ok(html.includes('<svg') && html.includes('<ol'));
    const otro = it.esEje ? 'no' : 'si';
    sana(X.feedbackDos(it, otro, idioma), `fb2 ${idioma}`);
  }
});

test('cuenta-ejes · ej. 3: la explicación da las figuras buenas y dibuja las cuatro', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 23, 300)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    sana(html, `ej3 ${idioma}`);
    const buenas = L.buenasTres(it);
    const nombres = it.figuras.filter((_, i) => buenas[i]).map(f => (f.tipo === 'letra' ? `${idioma === 'es' ? 'la' : 'the letter'} ${f.le}` : `${idioma === 'es' ? 'el' : 'the'} ${L.nombreFig(f, idioma)}`));
    assert.equal(plano(html).match(fin(idioma))[1], nombres.join(', '));
    assert.equal((html.match(/<svg/g) ?? []).length, 4);
    sana(X.feedbackTres(it, [0, 1, 2, 3].filter(i => !buenas[i] || i === 0), idioma), `fb3 ${idioma}`);
  }
});
