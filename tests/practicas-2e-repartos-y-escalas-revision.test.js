// Tarea 77 del reparto P2E (revisión del tema PRO): lo que arregló la revisión en «Repartos, escalas y velocidad».

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/2e-repartos-y-escalas/logica.js';
import * as X from '../practicas/2e-repartos-y-escalas/textos.js';

const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/[  ]/g, ' ').replace(/\s+/g, ' ').trim();
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const muchos = (f, semilla, n = 5000) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => f(rng)); };
const MUJERES = new Set(['Nora', 'Vera', 'Alma', 'Irene', 'Olga', 'Elsa', 'Rita', 'Maya']);

test('2e-repartos-y-escalas ej. 1: «cada una» cuando todas son mujeres, «cada uno» si hay algún hombre', () => {
  let todas = 0, mixtos = 0;
  for (const it of muchos(L.generarEj1, 7771)) {
    const es = plano(X.enunciado1(it, ctx('es')));
    if (it.nombres.every(n => MUJERES.has(n))) { todas++; assert.match(es, /cada una\?$/, es); } else { mixtos++; assert.match(es, /cada uno\?$/, es); }
  }
  assert.ok(todas > 200 && mixtos > 200);
});

test('2e-repartos-y-escalas, «No lo sé» en inglés: el euro delante del número', () => {
  for (const [gen, exp] of [[L.generarEj1, X.explica1], [L.generarEj2, X.explica2]]) {
    for (const it of muchos(gen, 7772, 3000)) {
      const en = plano(exp(it, ctx('en')));
      assert.doesNotMatch(en, /\d ?€/, en);
    }
  }
});

test('2e-repartos-y-escalas ej. 3, realismo: el salón del plano mide de 3 a 9 m; en inglés, «the plan of a flat»', () => {
  let vistos = 0;
  for (const it of muchos(L.generarEj3, 7773)) {
    if (it.ctx !== 'piso') continue;
    vistos++;
    const real = L.realEj3(it).m / 10 ** L.realEj3(it).k;
    assert.ok(real >= 3 && real <= 9, `salón de ${real} m`);
    assert.doesNotMatch(plano(X.enunciado3(it, ctx('en'))), /flat plan/);
  }
  assert.ok(vistos > 200);
});

test('2e-repartos-y-escalas ej. 4: en inglés, «she»/«he» para la excursionista y el ciclista, y las horas simplificadas', () => {
  for (const it of muchos(L.generarEj4, 7774)) {
    const en = plano(X.enunciado4(it, ctx('en')));
    if (it.veh === 'pie' || it.veh === 'bici') assert.doesNotMatch(en, /\b(does it|its speed)\b/, en);
    if (it.tipo === 'tiempo') {
      const ex = plano(X.explica4(it, ctx('en')));
      const m = /= (\d+)\/(\d+) h/.exec(ex);
      if (m) { const g = (a, b) => (b ? g(b, a % b) : a); assert.equal(g(Number(m[1]), Number(m[2])), 1, ex); }
    }
  }
});
