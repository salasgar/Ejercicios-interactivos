// «No lo sé» en `angulo-que-falta` (tarea 259): la explicación lleva la cuenta del ítem y acaba con la solución,
// en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { generarCruce, generarTriangulo, generarLlano, generarParalelas } from '../practicas/angulo-que-falta/logica.js';
import { explicacion } from '../practicas/angulo-que-falta/textos.js';

const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const final = idioma => (idioma === 'es' ? 'La respuesta es' : 'The answer is');

for (const [nombre, gen, semilla] of [['cruce', generarCruce, 51], ['triángulo', generarTriangulo, 52], ['llano', generarLlano, 53], ['paralelas', generarParalelas, 54]]) {
  test(`${nombre}: la explicación lleva la cuenta y acaba en la respuesta`, () => {
    const rng = crearRng(semilla);
    for (let i = 0; i < 1200; i++) {
      const it = gen(rng);
      for (const idioma of ['es', 'en']) {
        const html = explicacion(it, { idioma });
        const t = plano(html);
        assert.doesNotMatch(t, /NaN|undefined|null|\[object|×|%/);
        assert.equal((html.match(/<ol/g) || []).length, (html.match(/<\/ol>/g) || []).length);
        assert.ok(t.endsWith(`${final(idioma)} x = ${it.respuesta}° .`) || t.includes(`${final(idioma)} x = ${it.respuesta}°`), t);
        assert.ok(t.includes(`${it.respuesta}°`));
        if (it.tipo === 'triangulo' || it.tipo === 'llano') assert.ok(t.includes(`180° − ${it.dados.reduce((a, b) => a + b, 0)}° = ${it.respuesta}°`), t);
        else if (it.rel !== 'opuesto' && it.rel !== 'correspondiente' && it.rel !== 'alterno') assert.ok(t.includes(`180° − ${it.dado}° = ${it.respuesta}°`), t);
      }
    }
  });
}
