// Práctica «Repaso de todo»: lo que cumplen TODAS las plantillas del banco, por fuerza bruta, y el
// reparto a partes iguales entre unidades. Que la respuesta de cada plantilla es la buena y que las
// falsas son falsas lo recalcula aparte tests/practicas-repaso-uN.test.js.
//
//   UNIDAD=3 node --test tests/practicas-repaso.test.js     solo el banco de la unidad 3

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';

const SOLO = process.env.UNIDAD ? Number(process.env.UNIDAD) : null;
const UNIDADES = SOLO ? [SOLO] : [1, 2, 3, 4, 5, 6, 7, 8];
const N = 600;
const IDIOMAS = ['es', 'en'];
const banco = Object.fromEntries(await Promise.all(UNIDADES.map(async u => [u, (await import(`../practicas/repaso/banco/u${u}.js`)).PREGUNTAS])));

const textos = item => [item.enunciado, item.cuenta ?? '', item.solucion, ...(item.opciones ?? []).flatMap(o => [o.texto, o.porque ?? ''])];

for (const u of UNIDADES) {
  const PREGUNTAS = banco[u];

  test(`banco de la U${u}: ids, destrezas y pesos`, () => {
    assert.ok(PREGUNTAS.length >= 10 && PREGUNTAS.length <= 16, `${PREGUNTAS.length} plantillas (entre 10 y 16)`);
    assert.equal(new Set(PREGUNTAS.map(p => p.id)).size, PREGUNTAS.length, 'ids repetidos');
    for (const p of PREGUNTAS) {
      assert.match(p.id, new RegExp(`^u${u}-[a-z0-9-]+$`));
      assert.match(p.destreza, new RegExp(`^U${u}-\\w+-\\d+$`), p.id);
      assert.ok([1, 2, 3].includes(p.peso), `${p.id}: peso`);
    }
    assert.ok(PREGUNTAS.filter(p => p.peso === 3).length >= 3, 'al menos tres de las que más se fallan');
  });

  for (const p of PREGUNTAS) {
    test(`${p.id}: ${N} ítems bien formados, cortos y en los dos idiomas`, () => {
      const rng = crearRng(1000 + u);
      const distintos = new Set();
      for (let i = 0; i < N; i++) {
        const item = p.generar(rng);
        assert.deepEqual(JSON.parse(JSON.stringify(item)), item, 'un ítem son datos');
        const donde = `${p.id}: ${plano(enIdioma(item.enunciado, 'es'))} ${plano(enIdioma(item.cuenta ?? '', 'es'))}`;
        distintos.add(JSON.stringify([item.enunciado, item.cuenta ?? '', item.respuesta ?? item.opciones.find(o => o.correcta)?.texto]));
        for (const idioma of IDIOMAS) {
          for (const t of textos(item)) {
            const x = enIdioma(t, idioma);
            assert.equal(typeof x, 'string', donde);
            assert.doesNotMatch(x, /undefined|NaN|null|\[object|×/, `${donde} — ${x}`);
            assert.doesNotMatch(plano(x), /(^|[^\w])-\d/, `el menos es «−» (U+2212): ${donde} — ${plano(x)}`);
          }
          assert.ok(plano(enIdioma(item.enunciado, idioma)).length <= 190, `enunciado largo (${idioma}): ${donde}`);
          assert.ok(plano(enIdioma(item.cuenta ?? '', idioma)).length <= 45, `cuenta larga: ${donde}`);
          const sol = plano(enIdioma(item.solucion, idioma));
          assert.ok(sol.length >= 25 && sol.length <= 330, `solución de ${sol.length} caracteres (${idioma}): ${donde} — ${sol}`);
          assert.match(plano(enIdioma(item.enunciado, idioma)), /[?.:…]$/, `el enunciado acaba en signo: ${donde}`);
        }
        if (item.tipo === 'numero') {
          assert.ok(Number.isInteger(item.respuesta) && Math.abs(item.respuesta) <= 99999, donde);
          assert.equal(item.opciones, undefined);
          continue;
        }
        assert.equal(item.tipo, 'elegir', donde);
        assert.equal(item.opciones.filter(o => o.correcta).length, 1, `una sola buena: ${donde}`);
        const vf = plano(enIdioma(item.opciones[0].texto, 'es')) === 'Verdadero';
        assert.ok(vf ? item.opciones.length === 2 : [3, 4].includes(item.opciones.length), `número de opciones: ${donde}`);
        for (const idioma of IDIOMAS) {
          const t = item.opciones.map(o => plano(enIdioma(o.texto, idioma)).toLowerCase());
          assert.equal(new Set(t).size, t.length, `opciones repetidas (${idioma}): ${donde} — ${t.join(' / ')}`);
          assert.ok(t.every(x => x.length >= 1 && x.length <= 70), `opción larga: ${donde} — ${t.join(' / ')}`);
        }
        for (const o of item.opciones.filter(x => !x.correcta)) {
          assert.match(o.error, /^[a-z0-9-]{3,40}$/, donde);
          if (!vf) for (const idioma of IDIOMAS) assert.ok(plano(enIdioma(o.porque, idioma)).length >= 12, `«porque» de ${plano(enIdioma(o.texto, 'es'))}: ${donde}`);
        }
      }
      assert.ok(distintos.size >= 6, `poca variedad: ${distintos.size} ítems distintos`);
    });
  }
}

test('ejercicio n: cada ronda lleva una pregunta de cada unidad, sin repetir plantilla seguida', { skip: SOLO !== null }, async () => {
  const { generadorDe, BANCO, OBJETIVOS, PREGUNTAS_SIN_FALLOS, claveItem, acierta } = await import('../practicas/repaso/logica.js');
  assert.equal(BANCO.length, 8);
  for (let n = 1; n <= 8; n++) {
    assert.equal(PREGUNTAS_SIN_FALLOS[n - 1] % n, 0, `el ejercicio ${n} acaba en ronda entera`);
    assert.equal(OBJETIVOS[n - 1], PREGUNTAS_SIN_FALLOS[n - 1] + Math.floor(PREGUNTAS_SIN_FALLOS[n - 1] / 5));
    const rng = crearRng(n);
    const generar = generadorDe(n);
    let anterior = null;
    for (let r = 0; r < 60; r++) {
      const ronda = [];
      for (let k = 0; k < n; k++) {
        const item = generar(rng, { anterior });
        if (anterior && n > 1) assert.notEqual(item.unidad, anterior.unidad, 'dos seguidas de la misma unidad');
        assert.notEqual(item.plantilla, anterior?.plantilla);
        assert.ok(item.destreza.startsWith(`U${item.unidad}-`) && claveItem(item).length > 10);
        const buena = item.tipo === 'numero' ? item.respuesta : item.opciones.findIndex(o => o.correcta);
        assert.equal(acierta(item, buena), true);
        assert.equal(acierta(item, item.tipo === 'numero' ? buena + 1 : item.opciones.findIndex(o => !o.correcta)), false);
        ronda.push(item.unidad);
        anterior = item;
      }
      assert.deepEqual([...ronda].sort(), Array.from({ length: n }, (_, i) => i + 1), `ronda ${r} del ejercicio ${n}`);
    }
  }
});
