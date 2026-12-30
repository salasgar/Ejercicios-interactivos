// Cobertura del inventario de 2.º por las prácticas (reparto P2E, ficha 07; plan en docs/practicas-2eso.md §4 y §5).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CATALOGO, cursoDePractica } from '../practicas/_comun/catalogo.js';
import { DESTREZAS } from '../practicas/_comun/registro.js';
import { REPASO_1O, EJERCICIOS_2O } from '../practicas/_comun/destrezas-2eso.js';

const RAIZ = path.resolve(import.meta.dirname, '..');
const tsv = fs.readFileSync(path.join(RAIZ, 'docs', 'inventario-2eso.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t'));
const IDS = tsv.map(c => c[0]);
const DE_2 = CATALOGO.filter(p => cursoDePractica(p) === 2);
const plan = fs.readFileSync(path.join(RAIZ, 'docs', 'practicas-2eso.md'), 'utf8');

test('2.º: todo id del inventario sale en una práctica de 2.º o en el repaso de 1.º, y ninguno de fuera', () => {
  const dados = new Set([...DE_2.flatMap(p => DESTREZAS[p.slug] ?? []), ...Object.keys(REPASO_1O)]);
  assert.deepEqual(IDS.filter(i => !dados.has(i)), [], 'ids del inventario sin práctica');
  assert.deepEqual([...dados].filter(i => !IDS.includes(i)), [], 'ids que no están en el inventario');
  assert.equal(Object.keys(REPASO_1O).length, 13);
});

test('2.º: los slugs de REPASO_1O existen en el catálogo y son de 1.º', () => {
  for (const [id, slugs] of Object.entries(REPASO_1O)) {
    assert.ok(slugs.length > 0, id);
    for (const s of slugs) {
      const p = CATALOGO.find(x => x.slug === s);
      assert.ok(p, `${id}: ${s} no está en el catálogo`);
      assert.notEqual(cursoDePractica(p), 2, `${id}: ${s} no es de 1.º`);
    }
  }
});

test('2.º: cada práctica tiene carpeta, ficha del esqueleto, un ejercicio con destreza por cada uno y su fila en DESTREZAS', () => {
  assert.equal(DE_2.length, 71);
  assert.deepEqual(Object.keys(EJERCICIOS_2O).sort(), DE_2.map(p => p.slug).sort());
  for (const p of DE_2) {
    assert.ok(fs.existsSync(path.join(RAIZ, 'practicas', p.slug, 'practica.js')), `${p.slug}: falta su carpeta`);
    assert.ok(fs.existsSync(path.join(RAIZ, 'practicas', p.slug, 'index.html')), `${p.slug}: falta index.html`);
    assert.equal(EJERCICIOS_2O[p.slug].length, p.nEjercicios, `${p.slug}: ejercicios`);
    assert.deepEqual([...new Set(EJERCICIOS_2O[p.slug])].sort(), [...DESTREZAS[p.slug]].sort(), `${p.slug}: DESTREZAS`);
    assert.equal(p.disponible, false, `${p.slug}: oculta hasta la ficha 84`);
  }
});

test('2.º: la tabla de cobertura de docs/practicas-2eso.md casa con DESTREZAS y REPASO_1O', () => {
  const bloque = plan.split('<!-- PLAN:COBERTURA -->')[1].split('<!-- /PLAN:COBERTURA -->')[0];
  const filas = bloque.split('\n').map(l => l.split('|').map(s => s.trim())).filter(c => /^2E-/.test(c[1] ?? ''));
  assert.equal(filas.length, IDS.length);
  for (const c of filas) {
    const slugs = (c[3].match(/`([a-z0-9-]+)`/g) ?? []).map(x => x.slice(1, -1));
    if (c[3].startsWith('1.º:')) assert.deepEqual(REPASO_1O[c[1]], slugs, c[1]);
    else {
      assert.ok(!REPASO_1O[c[1]], c[1]);
      assert.deepEqual(slugs.length, 1, c[1]);
      assert.ok(DESTREZAS[slugs[0]]?.includes(c[1]), `${c[1]} no está en DESTREZAS de ${slugs[0]}`);
    }
  }
});
