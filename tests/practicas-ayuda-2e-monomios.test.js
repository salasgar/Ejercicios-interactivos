// «No lo sé» de «Valor numérico y monomios» (ficha 57): la explicación de cada ítem acaba con la solución que el ejercicio da
// por buena, calculada con `logica.js`, no copiada de la explicación.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto as fTexto } from '../practicas/_comun/fracciones.js';
import * as L from '../practicas/2e-monomios/logica.js';
import { explica1, explica2, explica3, explica4, TX } from '../practicas/2e-monomios/textos.js';

const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const acaba = (html, texto) => html.includes(`<p>${/The answer is/.test(html) ? 'The answer is' : 'La respuesta es'} <span class="cuenta">${texto}</span>.</p>`);

for (const idioma of ['es', 'en']) {
  test(`ej. 1, ${idioma}: la explicación acaba con el valor`, () => {
    for (const it of generarN(L.generarEj1, 101, 1000)) {
      const html = explica1(it, ctx(idioma));
      assert.ok(acaba(html, fTexto(L.respuesta1(it))), html);
    }
  });
  test(`ej. 2, ${idioma}: la explicación acaba con la respuesta de cada tipo`, () => {
    for (const it of generarN(L.generarEj2, 102, 1000)) {
      const html = explica2(it, ctx(idioma));
      const r = L.respuesta2(it);
      const texto = it.kind === 'semejante' ? L.txt(it.opciones[it.buena].m) : (r.aTexto ? r.aTexto() : fTexto(r));
      assert.ok(acaba(html, texto), html);
    }
  });
  test(`ej. 3, ${idioma}: la explicación acaba con el resultado`, () => {
    for (const it of generarN(L.generarEj3, 103, 1000)) assert.ok(acaba(explica3(it, ctx(idioma)), L.respuesta3(it).aTexto()));
  });
  test(`ej. 4, ${idioma}: la explicación acaba con el resultado`, () => {
    for (const it of generarN(L.generarEj4, 104, 1000)) assert.ok(acaba(explica4(it, ctx(idioma)), L.respuesta4(it).aTexto()));
  });
}

test('el «No lo sé» está en los dos idiomas', () => {
  assert.ok(TX.comunes.no_se_hacerlo.es && TX.comunes.no_se_hacerlo.en);
});

// Tarea 78 (revisión del tema ALG): al sustituir, un término sin letra lleva un solo signo («− 7», era «− −7»).
test('ej. 1: sin dos signos seguidos en la sustitución', () => {
  const rng = crearRng(1078);
  for (let i = 0; i < 3000; i++) {
    const it = L.generarEj1(rng);
    for (const idioma of ['es', 'en']) {
      const t = explica1(it, { idioma, tt: o => o[idioma], esc: x => x }).replace(/<[^>]+>/g, ' ');
      assert.ok(!/[−+] [−+]/.test(t), t);
    }
  }
});

// Tarea 78 (revisión del tema ALG): «literal part», como la infografía del tema (decía «letters part»), y el ej. 4 hace la cuenta de
// los exponentes de cada letra de ese ítem («m: 3 + 3 = 6; n: 2 + 1 = 3»; antes solo decía la regla).
test('ej. 2 y 4: textos revisados en la tarea 78', () => {
  let rng = crearRng(4078);
  for (let i = 0; i < 2000; i++) {
    const it = L.generarEj4(rng);
    for (const idioma of ['es', 'en']) {
      const t = explica4(it, { idioma, tt: o => o[idioma], esc: x => x }).replace(/<[^>]+>/g, ' ');
      for (const l of new Set([...Object.keys(it.a.exps), ...Object.keys(it.b.exps)])) {
        const ea = it.a.exps[l] ?? 0, eb = it.b.exps[l] ?? 0;
        assert.ok(t.includes(!ea || !eb ? `${l}: ${ea || eb}` : it.op === 'mul' ? `${l}: ${ea} + ${eb} = ${ea + eb}` : `${l}: ${ea} − ${eb} = ${ea - eb}`), t);
      }
    }
  }
  rng = crearRng(2078);
  for (let i = 0; i < 2000; i++) {
    const it = L.generarEj2(rng);
    assert.ok(!/letters part/.test(explica2(it, { idioma: 'en', tt: o => o.en, esc: x => x })));
  }
});
