// «No lo sé» en `pitagoras-figura` (tarea 263): la explicación lleva la cuenta del ítem (planteamiento, cuadrados,
// suma o resta, raíz) y acaba con la solución y su unidad, en los dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { exacto, medidaTexto } from '../practicas/_comun/geometria.js';
import { generarHipotenusa, generarCateto, generarDiagonal, generarMezcla, conocidos, resultadoDe } from '../practicas/pitagoras-figura/logica.js';
import { explicacion } from '../practicas/pitagoras-figura/textos.js';

const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/[\u00a0\u202f]/g, ' ').replace(/\s+/g, ' ');
const sinNbsp = s => s.replace(/[\u00a0\u202f]/g, ' ');
const n = (v, idioma) => medidaTexto(exacto(v), null, idioma);
const FINAL = { hipotenusa: ['La hipotenusa mide', 'The hypotenuse is'], cateto: ['El cateto mide', 'The leg is'], diagonal: ['La diagonal mide', 'The diagonal is'], lado: ['El lado mide', 'The side is'] };

for (const [nombre, gen, semilla] of [['hipotenusa', rng => generarHipotenusa(rng), 61], ['cateto', rng => generarCateto(rng), 62], ['diagonal', rng => generarDiagonal(rng), 63], ['mezcla', generarMezcla, 64]]) {
  test(`${nombre}: la explicación lleva la cuenta y acaba en la respuesta con su unidad`, () => {
    const rng = crearRng(semilla);
    for (let i = 0; i < 1200; i++) {
      const it = gen(rng);
      const [p, q] = conocidos(it);
      for (const [k, idioma] of ['es', 'en'].entries()) {
        const html = explicacion(it, { idioma });
        const t = plano(html);
        assert.doesNotMatch(t, /NaN|undefined|null|\[object|×|%/);
        assert.equal((html.match(/<ol/g) || []).length, 1);
        assert.equal((html.match(/<li>/g) || []).length, 3);
        const op = it.pide === 'c' ? '+' : '−';
        assert.ok(t.includes(`x² = ${n(p, idioma)}² ${op} ${n(q, idioma)}²`), t);
        const r = resultadoDe(it);
        assert.ok(t.includes(`${n(r, idioma)} · ${n(r, idioma)}`), t);
        const un = sinNbsp(medidaTexto(exacto(r), it.unidad, idioma));
        assert.ok(t.endsWith(`${FINAL[it.tipo][k]} ${un} .`), t);
        assert.ok(t.length < 700, `${t.length} caracteres`);
      }
    }
  });
}

test('la cuenta del ejemplo: 6² + 8² = 36 + 64 = 100 y √ como «qué número al cuadrado»', () => {
  const t = plano(explicacion({ tipo: 'hipotenusa', a: 6, b: 8, c: 10, pide: 'c', unidad: 'cm' }, { idioma: 'es' }));
  assert.ok(t.includes('x² = 6² + 8² = 36 + 64 = 100'));
  assert.ok(t.includes('¿Qué número al cuadrado da 100? El 10, porque 10 · 10 = 100'));
  const d = plano(explicacion({ tipo: 'cateto', a: 5, b: 12, c: 13, pide: 'b', unidad: 'cm' }, { idioma: 'en' }));
  assert.ok(d.includes('x² = 13² − 5² = 169 − 25 = 144'));
  const m = plano(explicacion({ tipo: 'hipotenusa', a: 1.5, b: 2, c: 2.5, pide: 'c', unidad: 'cm' }, { idioma: 'es' }));
  assert.ok(m.includes('x² = 1,5² + 2² = 2,25 + 4 = 6,25'));
  assert.ok(m.endsWith('La hipotenusa mide 2,5 cm .'));
});
