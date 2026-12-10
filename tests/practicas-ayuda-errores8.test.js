// «No lo sé» en `errores8` (tarea 269): la explicación lleva la línea mala, el nombre del error, la regla y lo
// correcto; en «Corrígelo» acaba en el resultado que se acepta. 1000 ítems por ejercicio, dos idiomas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { ERRORES_TIPICOS } from '../practicas/_comun/geometria.js';
import { errorEnLinea, LO_CORRECTO } from '../practicas/_comun/procedimiento.js';
import * as L from '../practicas/errores8/logica.js';
import * as X from '../practicas/errores8/textos.js';

const IDIOMAS = ['es', 'en'];
const FECHAS = ['2027-04-26', '2027-05-10', '2027-06-01'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const items = (fn, semilla, n = 1000) => { const rng = crearRng(semilla); return Array.from({ length: n }, (_, k) => fn(rng, FECHAS[k % 3])); };
const MALO = /undefined|NaN|\[object|null|×|línea \d|line \d|Se llama|It is called|m2\b/;

test('errores8 · todos los errores tienen regla en los dos idiomas', () => {
  for (const id of L.ERRORES) {
    assert.ok(ERRORES_TIPICOS[id], id);
    for (const i of IDIOMAS) assert.ok(X.REGLAS[id]?.[i]?.length > 10, `${id} ${i}`);
  }
});

test('errores8 · ejercicio 1: cada columna dice si está bien o su línea mala, el error, la regla y lo correcto', () => {
  for (const item of items(L.generarDonde, 801)) {
    for (const idioma of IDIOMAS) {
      const html = X.explicaDonde(item, ctx(idioma));
      assert.doesNotMatch(html, MALO, html);
      item.columnas.forEach((c, j) => {
        if (!c.error) return assert.ok(html.includes(c.porque[idioma]));
        assert.ok(html.includes(`<span class="linea-mala">${X.cuenta(L.htmlLinea(c.lineas[c.falsa], idioma))}</span>`), `línea mala ${L.LETRAS[j]}`);
        assert.ok(html.includes(`${ERRORES_TIPICOS[c.error].nombre[idioma]}.<strong class="regla-rota">${X.REGLAS[c.error][idioma]}</strong>`));
        assert.ok(html.includes(`${LO_CORRECTO[idioma]} <span class="linea-mala">${X.cuenta(L.htmlLinea(c.corregida, idioma))}</span>`));
      });
    }
  }
});

test('errores8 · ejercicio 2: la explicación lleva el nombre del error que el ejercicio da por bueno', () => {
  for (const item of items(L.generarQue, 802)) {
    for (const idioma of IDIOMAS) {
      const html = X.explicaQue(item, ctx(idioma));
      assert.doesNotMatch(html, MALO, html);
      assert.ok(html.includes(ERRORES_TIPICOS[item.solucion].nombre[idioma]));
      assert.ok(html.includes(errorEnLinea(item.falsa, idioma)));
      assert.ok(html.includes(X.REGLAS[item.error][idioma]));
    }
  }
});

test('errores8 · ejercicio 3: la explicación acaba en el resultado que se acepta', () => {
  for (const item of items(L.generarCorrige, 803)) {
    const bueno = L.resultadoBueno(item);
    assert.equal(L.corregirCorrige(item, bueno).acierto, true);
    for (const idioma of IDIOMAS) {
      const html = X.explicaCorrige(item, ctx(idioma));
      assert.doesNotMatch(html, MALO, html);
      assert.ok(html.endsWith(`<span class="cuenta">${L.textoResultado(bueno, idioma, L.esAngulo(item))}</span>.`), html);
      assert.ok(html.includes(L.porque(item, idioma)));
      assert.ok(html.includes(L.htmlLinea(L.lineaBuena(item), idioma)));
    }
  }
});
