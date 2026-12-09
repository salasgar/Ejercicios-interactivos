// «No lo sé» en `elementos-circunferencia` (PU2 tarea 266): cada explicación lleva la solución del ítem en los dos
// idiomas, sin restos, sin «×» y acabada en «La respuesta es…» / «The answer is…».

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/elementos-circunferencia/logica.js';
import * as X from '../practicas/elementos-circunferencia/textos.js';

const IDIOMAS = ['es', 'en'];
const N = 600;
const textosDe = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => x });
const blanco = x => x.replace(/[\s  ]+/g, ' ').trim();
const plano = html => blanco(html.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' '));
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'elementos-circunferencia'));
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

test('elementos-circunferencia · ej. 1: la explicación da el nombre y lleva la figura', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej1, 21)) {
    const html = ej1.explicacion(it, textosDe(idioma));
    sana(html, `ej1 ${idioma}`);
    assert.equal(plano(html).match(fin(idioma))[1], L.nombreDe(it.elemento, idioma));
    assert.ok(html.includes('<svg'));
    for (const m of it.opciones) if (m !== it.elemento) {
      const f = X.feedbackQue(it, m, idioma);
      sana(f, `fb1 ${idioma}`);
      assert.ok(plano(f).includes(L.nombreDe(m, idioma)));
    }
  }
});

test('elementos-circunferencia · ej. 2: la explicación da circunferencia o círculo', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej2, 22)) {
    const html = ej2.explicacion(it, textosDe(idioma));
    sana(html, `ej2 ${idioma}`);
    assert.equal(plano(html).match(fin(idioma))[1], L.NOMBRES_PARTE[idioma][it.parte]);
    for (const p of L.PARTES) if (p !== it.parte) sana(X.feedbackCual(it, p, idioma), `fb2 ${idioma}`);
  }
});

test('elementos-circunferencia · ej. 3: la explicación da la etiqueta buena y la figura', () => {
  for (const idioma of IDIOMAS) for (const it of items(ej3, 23)) {
    const html = ej3.explicacion(it, textosDe(idioma));
    sana(html, `ej3 ${idioma}`);
    const etq = L.etiquetas(it, idioma);
    assert.equal(plano(html).match(fin(idioma))[1], etq[it.buena]);
    assert.ok(html.includes('<svg'));
    for (let i = 0; i < 4; i++) if (i !== it.buena) sana(X.feedbackElige(it, i, idioma), `fb3 ${idioma}`);
  }
});
