// Tarea 77 del reparto P2E (revisión del tema PRO): el separador de miles en lo que teclea el alumno. Muchas respuestas del
// tema son enteros de 1000 o más (páginas, visitas, habitantes, sueldos); «1.200» o «1 200» no pueden contar como fallo.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { crearRng } from '../practicas/_comun/rng.js';
import { aTexto } from '../practicas/_comun/decimales.js';
import * as PR from '../practicas/2e-proporcionalidad/logica.js';
import * as PC from '../practicas/2e-porcentajes/logica.js';
import * as VA from '../practicas/2e-variaciones/logica.js';

const conMiles = (n, sep) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
const CASOS = [
  ['2e-proporcionalidad', PR, [[PR.generarDirecta, PR.errorDirecta, PR.respuestaDirecta], [PR.generarCompuesta, PR.errorCompuesta, PR.respuestaCompuesta]]],
  ['2e-porcentajes', PC, [[PC.generar3, PC.error3, it => PC.respuesta3(it)], [PC.generar4, PC.error4, it => PC.respuesta4(it)]]],
  ['2e-variaciones', VA, [[VA.generar1, VA.error1, it => VA.respuesta1(it)], [VA.generar2, VA.error2, it => VA.respuesta2(it)]]],
];
const valor = r => (typeof r === 'number' ? r : r.n / r.d);

for (const [slug, L, ejercicios] of CASOS) {
  test(`${slug}: «1.200», «1,200» y «1 200» se leen 1200 cuando la respuesta es 1200; un decimal sigue siendo un decimal`, () => {
    let vistos = 0;
    for (const [gen, errorDe, resp] of ejercicios) {
      const rng = crearRng(7790 + vistos);
      for (let i = 0; i < 4000; i++) {
        const it = gen(rng);
        const v = valor(resp(it));
        if (Number.isInteger(v) && v >= 1000) {
          vistos++;
          for (const sep of ['.', ',', ' ', ' ']) {
            const leido = L.leerRespuesta(conMiles(v, sep), it, errorDe);
            assert.ok(leido && errorDe(it, leido) === null, `${slug}: «${conMiles(v, sep)}» no se da por buena (${v})`);
          }
          // Con miles, pero otro número: sigue siendo un fallo.
          assert.notEqual(errorDe(it, L.leerRespuesta(conMiles(v + 1, '.'), it, errorDe)), null);
        } else if (!Number.isInteger(v)) {
          // «46,2» y «46.2» siguen siendo 46,2.
          const t = aTexto(L.leerRespuesta(String(v), it, errorDe), 'en');
          assert.equal(Number(t), v);
        }
      }
    }
    assert.ok(vistos > 100, `${slug}: solo ${vistos} respuestas de 1000 o más`);
  });
  test(`${slug}: el campo lee con leerRespuesta`, () => {
    const fuente = fs.readFileSync(new URL(`../practicas/${slug}/practica.js`, import.meta.url), 'utf8');
    assert.match(fuente, /const leer = \(\) => leerRespuesta\(campo\.value, it, errorDe\);/);
  });
}
