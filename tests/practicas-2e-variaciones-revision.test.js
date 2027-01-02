// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «Aumentos y disminuciones».

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-variaciones/logica.js';
import * as X from '../practicas/2e-variaciones/textos.js';

const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const muchos = (f, semilla, n = 5000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => f(rng)); };
const EJ = [
  [1, L.generar1, X.enunciado1, X.explica1],
  [2, L.generar2, X.enunciado2, X.explica2],
  [3, L.generar3, X.enunciado3, X.explica3],
  [4, L.generar4, X.enunciado4, X.explica4],
];

test('2e-variaciones, realismo: lo que cuesta cada cosa del enunciado', () => {
  for (const it of muchos(L.generar1, 7721)) {
    if (it.tpl !== 'final') continue;
    if (it.ctx === 'rebajas') assert.ok(it.A <= 300, `chaqueta de ${it.A} €`);
    if (it.ctx === 'consumo') assert.ok(it.A >= 80 && it.A <= 250, `${it.A} m³ al año`);
  }
  for (const it of muchos(L.generar2, 7722)) if (it.ctx === 'rebajas') assert.ok(it.I >= 30 && it.I <= 200, `zapatillas de ${it.I} €`);
  for (const it of muchos(L.generar3, 7723)) {
    if (it.ctx === 'precio') assert.ok(it.I <= 80, `juego de ${it.I} €`);
    if (it.ctx === 'rebajas') assert.ok(it.I <= 60, `camiseta de ${it.I} €`);
    if (it.ctx === 'consumo') assert.ok(it.I >= 80 && it.I <= 250, `${it.I} m³ al año`);
  }
  const ej1 = muchos(L.generar1, 7724).filter(it => it.ctx === 'entrada');
  assert.ok(ej1.length > 100);
  for (const it of ej1) for (const idioma of ['es', 'en']) assert.doesNotMatch(plano(X.enunciado1(it, idioma)), /cine|cinema/);
});

test('2e-variaciones: los euros llevan dos cifras decimales si tienen céntimos, en el enunciado y en el «No lo sé»', () => {
  let conCentimos = 0;
  for (const [n, gen, enunciado, explica] of EJ) {
    for (const it of muchos(gen, 7730 + n, 3000)) {
      for (const idioma of ['es', 'en']) {
        const t = `${plano(enunciado(it, idioma))} ${plano(explica(it, ctx(idioma)))}`;
        assert.doesNotMatch(t, /(?<![\d.,])\d+[.,]\d ?€|€\d+\.\d(?!\d)/, t);
        if (/\d[.,]\d\d ?€|€\d+\.\d\d/.test(t)) conCentimos++;
      }
    }
  }
  assert.ok(conCentimos > 500);
});

test('2e-variaciones, inglés: «100%» sin espacio, «an 8%» y el euro delante', () => {
  for (const [n, gen, enunciado, explica] of EJ) {
    for (const it of muchos(gen, 7740 + n, 3000)) {
      const t = `${plano(enunciado(it, 'en'))} ${plano(explica(it, ctx('en')))}`;
      assert.doesNotMatch(t, /\d %/, t);
      assert.doesNotMatch(t, /\ba (8|11|18|8\d)%/, t);
      assert.doesNotMatch(t, /\d ?€(?!\d)/, t);
    }
  }
});

test('2e-variaciones ej. 4: «Los suscriptores de un canal aumentan…», no «Un canal tiene unos suscriptores que…»', () => {
  const its = muchos(L.generar4, 7750).filter(it => it.ctx === 'suscriptores');
  assert.ok(its.length > 100);
  for (const it of its) assert.match(plano(X.enunciado4(it, 'es')), /^Los suscriptores de un canal (aumentan|disminuyen) un/);
});
