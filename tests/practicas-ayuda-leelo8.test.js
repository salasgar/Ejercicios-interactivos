// «No lo sé» en `leelo8`: la explicación de cada ejercicio lleva la opción que el ejercicio da por buena y lo que
// dice el ítem. 1000+ ítems por ejercicio, en los dos idiomas y en las fechas de cada paquete.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L from '../practicas/leelo8/logica.js';
import { explicaLeelo, TX } from '../practicas/leelo8/textos.js';

const IDIOMAS = ['es', 'en'];
const FECHAS = ['2027-03-01', '2027-04-26', '2027-05-04', '2027-05-10', '2027-05-17', '2027-05-24', '2027-05-31'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '');
const GENERADORES = [L.generarPalabra, L.generarLeelo, L.generarConsigna, L.generarCompleta];

GENERADORES.forEach((generar, i) => {
  test(`leelo8 · ejercicio ${i + 1}: la explicación lleva la opción buena y la frase del ítem`, () => {
    const rng = crearRng(800 + i);
    for (let k = 0; k < 1400; k++) {
      const idioma = IDIOMAS[k % 2];
      const fecha = FECHAS[k % FECHAS.length];
      const item = generar(rng, { idioma, fecha });
      const buenas = item.opciones.filter(o => o.correcta);
      assert.equal(buenas.length, 1, 'una sola buena');
      for (const lang of IDIOMAS) {
        const html = explicaLeelo(i, fecha)(item, ctx(lang));
        if (/^fig:/.test(buenas[0].texto)) assert.ok(html.includes(lang === 'es' ? 'la figura marcada' : 'the marked shape'));
        else assert.ok(html.includes(buenas[0].html ?? buenas[0].texto), `la opción buena (${buenas[0].texto})`);
        assert.ok(plano(html).includes(plano(item.solucion[lang].replace(/([»”])\.$/, '$1'))), 'lo que dice el ítem');
        assert.ok(html.includes(TX.instrucciones[item.instruccion][lang]), `lo que se pide: ${item.instruccion}`);
        assert.ok(html.includes(lang === 'es' ? 'La respuesta es' : 'The answer is'));
        assert.doesNotMatch(plano(html), /trapezoid|∠|counter-clockwise/);
      }
    }
  });
});

test('leelo8 · la explicación del paquete 1 no nombra vocabulario de un paquete posterior', () => {
  const rng = crearRng(877);
  for (const fecha of ['2027-03-01', '2027-04-26', '2027-05-03']) {
    GENERADORES.forEach((generar, i) => {
      for (let k = 0; k < 300; k++) {
        const item = generar(rng, { idioma: IDIOMAS[k % 2], fecha });
        for (const lang of IDIOMAS) {
          const t = plano(explicaLeelo(i, fecha)(item, ctx(lang)));
          assert.doesNotMatch(t, /hypotenuse|hipotenusa|Pythagoras|Pitágoras|polygon|polígono|hexagon|\barea\b|\báreas?\b|clockwise|symmetry|simetría|\bchord\b/i, `${fecha}: ${t}`);
        }
      }
    });
  }
});
