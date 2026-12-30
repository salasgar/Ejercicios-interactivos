// Inventario de destrezas de 2.º ESO (tarea 01 del reparto P2E): docs/inventario-2eso.tsv y su .md.
//
// Comprueba que el TSV está bien formado, que los requisitos apuntan a destrezas que existen y no
// forman ningún ciclo, que todo saber de los bloques A-E del Decreto 235/2022 tiene fila o está en
// la tabla de «no se practican» del .md, que las filas esenciales son las de la tabla de contenidos
// esenciales del .md, y que lo que cita de 1.º existe en el catálogo y en el registro de destrezas.
// Si la copia local del decreto está (carpeta de 2.º en iCloud), comprueba además que la lista de
// saberes de aquí es la suya; sin ella, esa prueba se salta.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { DESTREZAS } from '../practicas/_comun/registro.js';

const RAIZ = path.resolve(import.meta.dirname, '..');
const TSV = path.join(RAIZ, 'docs', 'inventario-2eso.tsv');
const MD = path.join(RAIZ, 'docs', 'inventario-2eso.md');
const DECRETO = path.join(os.homedir(), 'Library', 'Mobile Documents', 'com~apple~CloudDocs', 'ex Dropbox', 'mat',
  '2º ESO', 'apuntes-2eso-bilingue', 'comun', 'saberes-2eso-decreto.md');

const COLUMNAS = ['id', 'tema', 'descripcion_es', 'description_en', 'saberes', 'esencial', 'requiere', 'repasa_1o',
  'dificultad', 'practica_1o', 'notas'];

const TEMAS = {
  ENT: 'Integers, powers and roots', FRD: 'Fractions and decimals', PRO: 'Proportionality and percentages',
  ALG: 'Algebra and equations', SIS: 'Systems of equations', FUN: 'Functions', GEO: 'Plane geometry',
  CUE: 'Solid shapes', EST: 'Statistics',
};

/** Saberes de los bloques A-E de 2.º (Decreto 235/2022): cuántos hay en cada apartado. */
const APARTADOS = {
  'A.1': 5, 'A.2': 7, 'A.3': 2, 'A.4': 3, 'A.5': 2, 'B.1': 2, 'B.2': 3, 'B.3': 2,
  'C.1': 3, 'C.2': 1, 'C.3': 1, 'C.4': 2, 'D.1': 2, 'D.2': 1, 'D.3': 6, 'D.4': 3, 'D.5': 3, 'E.1': 4,
};
const SABERES = Object.entries(APARTADOS).flatMap(([a, n]) => Array.from({ length: n }, (_, i) => `${a}.${i + 1}`));

const lista = s => s.split(/\s+/).filter(Boolean);
const CODIGO = /\b[A-F]\.\d\.\d\b/g;

function leerTsv() {
  const [cabecera, ...lineas] = fs.readFileSync(TSV, 'utf8').replace(/\n$/, '').split('\n');
  const filas = lineas.map((l, i) => {
    const celdas = l.split('\t');
    assert.equal(celdas.length, COLUMNAS.length, `línea ${i + 2}: ${celdas.length} columnas en vez de ${COLUMNAS.length}`);
    return Object.fromEntries(COLUMNAS.map((c, j) => [c, celdas[j]]));
  });
  return { cabecera: cabecera.split('\t'), filas };
}

/** Las líneas de la sección `## titulo` del .md, hasta la siguiente `## `. */
function seccion(md, titulo) {
  const lineas = md.split('\n');
  const desde = lineas.findIndex(l => l.trim() === `## ${titulo}`);
  assert.ok(desde >= 0, `falta la sección «${titulo}» en inventario-2eso.md`);
  const hasta = lineas.findIndex((l, i) => i > desde && l.startsWith('## '));
  return lineas.slice(desde + 1, hasta < 0 ? undefined : hasta);
}

const { cabecera, filas } = leerTsv();
const md = fs.readFileSync(MD, 'utf8');
const porId = new Map(filas.map(f => [f.id, f]));

test('inventario 2.º: cabecera y forma de cada fila', () => {
  assert.deepEqual(cabecera, COLUMNAS);
  const vistos = new Set();
  for (const f of filas) {
    const m = f.id.match(/^2E-([A-Z]{3})-(\d{2})$/);
    assert.ok(m, `id con mal formato: ${f.id}`);
    assert.ok(!vistos.has(f.id), `id repetido: ${f.id}`);
    vistos.add(f.id);
    assert.ok(m[1] in TEMAS, `${f.id}: tema desconocido ${m[1]}`);
    assert.equal(f.tema, TEMAS[m[1]], `${f.id}: el tema no casa con el id`);
    assert.ok(f.descripcion_es.trim() && f.description_en.trim(), `${f.id}: falta una descripción`);
    assert.ok(['sí', 'no'].includes(f.esencial), `${f.id}: esencial tiene que ser sí o no`);
    assert.ok(['1', '2', '3'].includes(f.dificultad), `${f.id}: dificultad tiene que ser 1, 2 o 3`);
  }
  for (const t of Object.keys(TEMAS)) {
    assert.ok(filas.some(f => f.id.startsWith(`2E-${t}-`)), `el tema ${t} no tiene ninguna fila`);
  }
});

test('inventario 2.º: cada fila trabaja saberes de A-E que existen', () => {
  const validos = new Set(SABERES);
  for (const f of filas) {
    const s = lista(f.saberes);
    assert.ok(s.length > 0, `${f.id}: sin saberes`);
    for (const c of s) assert.ok(validos.has(c), `${f.id}: saber desconocido ${c}`);
  }
});

test('inventario 2.º: requisitos que existen y sin ciclos', () => {
  for (const f of filas) {
    for (const r of lista(f.requiere)) {
      assert.ok(porId.has(r), `${f.id} requiere ${r}, que no existe`);
      assert.notEqual(r, f.id, `${f.id} se requiere a sí mismo`);
    }
  }
  const estado = new Map();   // 1 = en el camino, 2 = terminado
  const visitar = (id, camino) => {
    if (estado.get(id) === 2) return;
    assert.notEqual(estado.get(id), 1, `ciclo de requisitos: ${[...camino, id].join(' → ')}`);
    estado.set(id, 1);
    for (const r of lista(porId.get(id).requiere)) visitar(r, [...camino, id]);
    estado.set(id, 2);
  };
  for (const f of filas) visitar(f.id, []);
});

test('inventario 2.º: todo saber de A-E tiene fila o razón en el .md', () => {
  // Solo la primera columna de la tabla: la razón puede citar otros saberes.
  const primeras = seccion(md, 'Saberes que no se practican en la app').filter(l => l.startsWith('|')).map(l => l.split('|')[1]);
  const sinPractica = new Set(primeras.join(' ').match(CODIGO) ?? []);
  const conFila = new Set(filas.flatMap(f => lista(f.saberes)));
  for (const s of SABERES) {
    assert.ok(conFila.has(s) || sinPractica.has(s), `el saber ${s} no tiene fila ni está en «no se practican»`);
    assert.ok(!(conFila.has(s) && sinPractica.has(s)), `el saber ${s} tiene fila y a la vez dice que no se practica`);
  }
});

test('inventario 2.º: las filas esenciales son las de la tabla de contenidos esenciales', () => {
  const enTabla = new Set(seccion(md, 'Contenidos esenciales del departamento').join('\n').match(/2E-[A-Z]{3}-\d{2}/g) ?? []);
  const esenciales = new Set(filas.filter(f => f.esencial === 'sí').map(f => f.id));
  for (const id of enTabla) assert.ok(esenciales.has(id), `${id} está en la tabla de esenciales pero su fila dice esencial = no`);
  for (const id of esenciales) assert.ok(enTabla.has(id), `${id} dice esencial = sí pero no está en la tabla de esenciales`);
});

test('inventario 2.º: todo id que cita el .md existe', () => {
  for (const id of new Set(md.match(/2E-[A-Z]{3}-\d{2}/g) ?? [])) assert.ok(porId.has(id), `el .md cita ${id}, que no existe`);
});

test('inventario 2.º: lo de 1.º que cita existe en el catálogo y en el registro', () => {
  const slugs = new Set(CATALOGO.map(p => p.slug));
  const destrezas1 = new Set(Object.values(DESTREZAS).flat());
  for (const f of filas) {
    for (const s of lista(f.practica_1o)) assert.ok(slugs.has(s), `${f.id}: la práctica ${s} no está en catalogo.js`);
    for (const d of lista(f.repasa_1o)) assert.ok(destrezas1.has(d), `${f.id}: la destreza ${d} no está en registro.js`);
  }
});

test('inventario 2.º: la lista de saberes es la del decreto', { skip: !fs.existsSync(DECRETO) && 'sin la copia local del decreto' }, () => {
  const delDecreto = [...new Set(fs.readFileSync(DECRETO, 'utf8').match(/\*\*([A-E]\.\d\.\d)\*\*/g).map(s => s.slice(2, -2)))];
  assert.deepEqual(delDecreto, SABERES);
});
