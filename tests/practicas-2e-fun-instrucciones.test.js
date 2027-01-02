// Prácticas de 2.º del tema FUN (revisión de la ficha 80 del reparto P2E): la instrucción fija de tocar la gráfica («Toca la
// gráfica para poner cada punto…») va en `.instruccion`, en gris, y no en `.aviso-lectura`, que es rojo y es para los avisos de
// lectura. En Chrome se veía en rojo durante todo el ítem, también debajo del «¡Bien!». La única que la deja en `.aviso-lectura`
// es `2e-coordenadas`, que la borra al primer toque (como `2e-sistema-grafico`) y la busca por esa clase.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FIJAS = ['2e-lee-la-grafica', '2e-crecimiento', '2e-funcion-lineal', '2e-parabolas', '2e-rectas-y-modelos'];
const leer = slug => readFileSync(new URL(`../practicas/${slug}/practica.js`, import.meta.url), 'utf8');
// Un párrafo `.aviso-lectura` que nace ya con un texto de `TX.comunes.aviso_…` dentro.
const AVISO_CON_TEXTO = /class="aviso-lectura"[^>]*>\s*\$\{[^}]*aviso_(punto|puntos|tramos)/;

test('FUN: la instrucción fija de tocar la gráfica no va en rojo (.aviso-lectura), sino en .instruccion', () => {
  for (const slug of FIJAS) {
    const src = leer(slug);
    assert.doesNotMatch(src, AVISO_CON_TEXTO, `${slug}: instrucción fija dentro de .aviso-lectura`);
    for (const m of src.matchAll(/TX\.comunes\.aviso_(punto|puntos|tramos)\)/g)) {
      const antes = src.slice(Math.max(0, m.index - 80), m.index);
      assert.match(antes, /<p class="instruccion">\$\{(api\.)?tt\($/, `${slug}: TX.comunes.aviso_${m[1]} fuera de un <p class="instruccion">`);
    }
  }
});

test('FUN: 2e-coordenadas, que la deja en .aviso-lectura, la borra al primer toque', () => {
  const src = leer('2e-coordenadas');
  assert.match(src, AVISO_CON_TEXTO);
  assert.match(src, /alCambiar: \(\) => \{[^}]*avisoEl\.textContent = ''/);
});

// «Has marcado (1, 5) ; (2, 3) ; (3, 5)»: los puntos del alumno se separaban con « ; » y los de la solución, justo debajo, con «; ».
test('FUN: los puntos que marcó el alumno se separan con «; », como en la solución (sin espacio antes)', () => {
  for (const slug of ['2e-funcion-lineal', '2e-parabolas']) assert.doesNotMatch(leer(slug), / ; /, `${slug}: « ; » en el eco de la respuesta`);
});
