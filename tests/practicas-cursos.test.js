// 1.º y 2.º en la misma app (reparto P2E, tarea 03; diseño en docs/diseno-curso-2eso.md, §10).
//
// Lo primero que se vigila es que lo de 1.º no cambia: `UNIDADES`, el catálogo de hoy, la
// portada de un alumno sin curso y las tareas. Después, las tablas de unidades de 2.º, el
// interruptor (2.º apagado hasta la tarea de activación, con la firma de Juan Luis), la portada
// de un alumno de 2.º y de un pendiente de 1.º, la validación de tareas, los slugs de las
// prácticas de 2.º y las reglas de Firestore (escritas, sin publicar).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CATALOGO, CURSOS, ID_PLANTILLA, SECCIONES, TODAS_LAS_UNIDADES, UNIDADES, UNIDADES_2, UNIDAD_PENDIENTES_1,
  cursoActivo, cursoDePractica, cursoDeUnidad, unidadPorN, unidadesCon, unidadesDe,
} from '../practicas/_comun/catalogo.js';
import { DESTREZAS } from '../practicas/_comun/registro.js';
import { TAREAS, erroresConfig, erroresTareas } from '../practicas/_comun/tareas.js';
import {
  VISTAS, alumnoEnVista, bloquePrimero, marcaDelAlumno, marcaDelCodigo, practicasDeVista, seccionesDelCurso, tareaEnVista, unidadesDeVista,
} from '../practicas/_comun/cursos.js';
import { esDeOtroCurso, esRepasoDeOtraUnidad, identificar, seccionesPorUnidad, seccionesPropias } from '../practicas/vista-tareas.js';

const RAIZ = path.resolve(import.meta.dirname, '..');
const ENCENDIDO = [{ n: 1, activo: true }, { n: 2, activo: true }];

// --- 1.º no cambia ---------------------------------------------------------------------------

test('1.º intacto: UNIDADES es la de siempre y unidadesDe(1) es el mismo array', () => {
  assert.equal(unidadesDe(1), UNIDADES);
  assert.deepEqual(UNIDADES, [
    { n: 1, desde: '2026-09-14', titulo: { es: 'Números naturales, potencias y raíces', en: 'Natural numbers, powers and roots' } },
    { n: 2, desde: '2026-10-13', titulo: { es: 'Divisibilidad', en: 'Divisibility' } },
    { n: 3, desde: '2026-11-16', titulo: { es: 'Números enteros', en: 'Integers' } },
    { n: 4, desde: '2026-12-14', titulo: { es: 'Fracciones', en: 'Fractions' } },
    { n: 5, desde: '2027-01-18', titulo: { es: 'Números decimales', en: 'Decimals' } },
    { n: 6, desde: '2027-02-01', titulo: { es: 'Álgebra', en: 'Algebra' } },
    { n: 7, desde: '2027-03-01', titulo: { es: 'Proporcionalidad y porcentajes', en: 'Proportionality and percentages' } },
    { n: 8, desde: '2027-04-26', titulo: { es: 'Geometría', en: 'Geometry' } },
  ]);
  assert.deepEqual(unidadesCon(), UNIDADES, 'sin curso, las fechas de 1.º');
});

test('1.º intacto: toda práctica de hoy (ids hasta el 116) es de 1.º; la plantilla, de ninguno', () => {
  for (const p of CATALOGO.filter(x => x.id <= 116)) {
    assert.equal(cursoDePractica(p), p.id === ID_PLANTILLA ? null : 1, p.slug);
  }
});

test('1.º intacto: las tareas de la plantilla siguen validando y ninguna es de otra unidad que las de 1.º', () => {
  assert.deepEqual(erroresTareas(), []);
  assert.ok(TAREAS.every(t => UNIDADES.some(u => u.n === t.unidad)));
});

test('1.º intacto: un alumno sin curso, o sin código, es de 1.º sin pendientes', () => {
  assert.deepEqual(marcaDelAlumno(null), { curso: 1, pendientes: [] });
  assert.deepEqual(marcaDelAlumno({ profesor: 'x', n: 3 }), { curso: 1, pendientes: [] });
  assert.deepEqual(marcaDelAlumno({ profesor: 'x', n: 3 }, { cursos: ENCENDIDO }), { curso: 1, pendientes: [] });
});

// --- Tablas de unidades ----------------------------------------------------------------------

test('tablas: n únicos, curso = ceil(n / 20), la 20 es la de pendientes', () => {
  const ns = TODAS_LAS_UNIDADES.map(u => u.n);
  assert.equal(new Set(ns).size, ns.length);
  for (const u of TODAS_LAS_UNIDADES) {
    assert.equal(cursoDeUnidad(u.n), Math.ceil(u.n / 20), `unidad ${u.n}`);
    if (u.curso !== undefined) assert.equal(u.curso, Math.ceil(u.n / 20), `unidad ${u.n}: su campo curso`);
  }
  assert.equal(UNIDAD_PENDIENTES_1.n, 20);
  assert.equal(cursoDeUnidad(20), 1);
  assert.equal(unidadPorN(20), UNIDAD_PENDIENTES_1);
  assert.equal(unidadPorN(99), null);
  assert.equal(cursoDeUnidad(undefined), 1, 'sin unidad conocida, 1.º');
});

test('tablas: los nueve temas de 2.º son los del inventario, con n del 21 al 29 y numero del 1 al 9', () => {
  const tsv = fs.readFileSync(path.join(RAIZ, 'docs', 'inventario-2eso.tsv'), 'utf8').trim().split('\n').slice(1);
  const temasTsv = [...new Set(tsv.map(l => l.split('\t')[0].split('-')[1]))];
  assert.deepEqual(UNIDADES_2.map(u => u.tema).sort(), temasTsv.sort());
  assert.deepEqual(UNIDADES_2.map(u => u.n), [21, 22, 23, 24, 25, 26, 27, 28, 29]);
  assert.deepEqual(UNIDADES_2.map(u => u.numero).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepEqual(unidadesDe(2).map(u => u.numero), [1, 2, 3, 4, 5, 6, 7, 8, 9], 'en el orden de numero');
  // Los títulos en inglés son los del inventario (y las carpetas del reparto SEG).
  const temaEn = Object.fromEntries(tsv.map(l => l.split('\t')).map(c => [c[0].split('-')[1], c[1]]));
  for (const u of UNIDADES_2) assert.equal(u.titulo.en, temaEn[u.tema], u.tema);
});

// --- Interruptor -----------------------------------------------------------------------------

test('interruptor: 2.º está APAGADO (encenderlo es la tarea de activación, con firma en autorizaciones.md)', () => {
  assert.equal(CURSOS.find(c => c.n === 1).activo, true);
  assert.equal(CURSOS.find(c => c.n === 2).activo, false);
  assert.equal(cursoActivo(2), false);
});

test('interruptor: apagado, un código de 2.º con 1.º pendiente se pinta como 1.º; encendido, como 2.º pendiente', () => {
  const doc = { profesor: 'x', n: 3, curso: 2, pendientes: [1] };
  assert.deepEqual(marcaDelAlumno(doc), { curso: 1, pendientes: [] });
  assert.deepEqual(marcaDelAlumno(doc, { cursos: ENCENDIDO }), { curso: 2, pendientes: [1] });
  assert.deepEqual(marcaDelCodigo(doc), { curso: 2, pendientes: [1] }, 'el panel ve lo que dice el código');
});

test('marca: los pendientes tienen que ser de un curso anterior; lo que no vale, fuera', () => {
  assert.deepEqual(marcaDelAlumno({ curso: 2, pendientes: [2, 1, 1, 3] }, { cursos: ENCENDIDO }), { curso: 2, pendientes: [1] });
  assert.deepEqual(marcaDelAlumno({ curso: 1, pendientes: [1] }, { cursos: ENCENDIDO }), { curso: 1, pendientes: [] });
  assert.deepEqual(marcaDelAlumno({ curso: 9 }, { cursos: ENCENDIDO }), { curso: 1, pendientes: [] });
  assert.deepEqual(marcaDelAlumno({ curso: 2, pendientes: 'x' }, { cursos: ENCENDIDO }), { curso: 2, pendientes: [] });
  assert.deepEqual(marcaDelAlumno({ curso: 3 }, { cursos: ENCENDIDO }), { curso: 1, pendientes: [] }, 'un curso que no existe, 1.º');
});

test('identificar: con 2.º apagado, un código de 2.º da contexto de 1.º (marca y unidades)', async () => {
  const config = { unidades: [{ n: 21, desde: '2027-09-15' }], tareas: [] };
  const c = await identificar('K7QMP3XA', { resolver: async () => ({ modo: 'nuevo', profesor: 'uidProfesorA0001', n: 3, curso: 2, pendientes: [1], config }) });
  assert.deepEqual(c.marca, { curso: 1, pendientes: [] });
  assert.deepEqual(c.unidades.map(u => u.n), UNIDADES.map(u => u.n));
});

// --- Portada ---------------------------------------------------------------------------------

// Un catálogo de ejemplo: dos prácticas de 1.º, una de ortografía, la de «Repaso de todo» y una de 2.º publicada.
const P1 = { id: 900, slug: 'p1-ejemplo', unidad: 1, nEjercicios: 2, disponible: true };
const P3 = { id: 901, slug: 'p3-ejemplo', unidad: 3, nEjercicios: 2, disponible: true };
const ORTO = { id: 902, slug: 'orto-ejemplo', unidad: 3, transversal: true, seccion: 'ortografia', nEjercicios: 2, disponible: true };
const REPASO = { id: 903, slug: 'repaso-ejemplo', unidad: 1, transversal: true, seccion: 'repaso', nEjercicios: 2, disponible: true };
const P21 = { id: 904, slug: '2e-ejemplo', unidad: 21, nEjercicios: 2, disponible: true };
const P22_OCULTA = { id: 905, slug: '2e-oculta', unidad: 22, nEjercicios: 2, disponible: false };
const CATALOGO_EJEMPLO = [P1, P3, ORTO, REPASO, P21, P22_OCULTA];
const tarea = (id, unidad, pares, extra = {}) => ({ id, unidad, titulo: { es: `T${id}`, en: `T${id}` }, desde: '2027-09-01', estrella: pares, elegir: [], nElegir: 0, ...extra });
const TAREAS_EJEMPLO = [tarea(1, 3, [['p3-ejemplo', 1]]), tarea(2, 21, [['2e-ejemplo', 1], ['p1-ejemplo', 2]]), tarea(3, 20, [['p1-ejemplo', 1]])];
const HOY = '2027-10-01';

test('portada de 1.º: ni una unidad de 2.º ni la de pendientes, aunque haya una práctica de 2.º publicada', () => {
  const s = seccionesPorUnidad(HOY, { catalogo: CATALOGO_EJEMPLO, tareas: TAREAS_EJEMPLO, unidades: unidadesDe(1) });
  assert.ok(s.length > 0);
  assert.ok(s.every(x => x.unidad.n < 20));
  assert.ok(s.every(x => x.tareas.every(t => t.unidad < 20)));
  assert.equal(bloquePrimero({ curso: 1, pendientes: [] }, { hoy: HOY, tareas: TAREAS_EJEMPLO, catalogo: CATALOGO_EJEMPLO }), null);
  assert.deepEqual(seccionesPropias({ catalogo: CATALOGO_EJEMPLO }).map(x => x.seccion.id), ['repaso', 'ortografia'], 'las de siempre');
});

test('portada de 2.º: sus unidades solo con fecha (salvo en la vista previa), en orden de numero', () => {
  const sinFechas = unidadesCon([], 2);
  assert.deepEqual(seccionesPorUnidad(HOY, { catalogo: CATALOGO_EJEMPLO, tareas: TAREAS_EJEMPLO, unidades: sinFechas }), []);
  const previa = seccionesPorUnidad(HOY, { catalogo: CATALOGO_EJEMPLO, tareas: TAREAS_EJEMPLO, unidades: sinFechas, previa: true });
  assert.deepEqual(previa.map(x => x.unidad.n), [21], 'solo las que tienen algo publicado');
  const conFecha = unidadesCon([{ n: 21, desde: '2027-09-15' }, { n: 22, desde: '2027-11-01' }], 2);
  const s = seccionesPorUnidad(HOY, { catalogo: CATALOGO_EJEMPLO, tareas: TAREAS_EJEMPLO, unidades: conFecha });
  assert.deepEqual(s.map(x => [x.unidad.n, x.actual]), [[21, true]]);
  assert.deepEqual(s[0].tareas.map(t => t.id), [2]);
  assert.deepEqual(s[0].practicas.map(p => p.slug), ['2e-ejemplo']);
});

test('portada de 2.º: «Ortografía» suelta; el bloque de 1.º con sus prácticas por unidad y «Repaso de todo» dentro', () => {
  assert.deepEqual(seccionesPropias({ catalogo: CATALOGO_EJEMPLO, curso: 2 }).map(x => x.seccion.id), ['ortografia']);
  assert.deepEqual(seccionesDelCurso(2).map(s => s.id), ['ortografia']);
  const b = bloquePrimero({ curso: 2, pendientes: [] }, { hoy: HOY, tareas: TAREAS_EJEMPLO, catalogo: CATALOGO_EJEMPLO });
  assert.equal(b.pendiente, false);
  assert.equal(b.titulo.es, 'Repaso de 1.º');
  assert.deepEqual(b.tareas, [], 'sin pendientes, ninguna tarea de la unidad 20');
  assert.deepEqual(b.unidades.map(u => [u.unidad.n, u.practicas.map(p => p.slug)]), [[1, ['p1-ejemplo']], [3, ['p3-ejemplo']]]);
  assert.deepEqual(b.repaso.map(p => p.slug), ['repaso-ejemplo']);
});

test('portada de un pendiente de 1.º: el bloque se titula como la unidad 20 y lleva sus tareas publicadas', () => {
  const b = bloquePrimero({ curso: 2, pendientes: [1] }, { hoy: HOY, tareas: [...TAREAS_EJEMPLO, tarea(4, 20, [['p3-ejemplo', 2]], { desde: '2027-12-01' })], catalogo: CATALOGO_EJEMPLO });
  assert.equal(b.pendiente, true);
  assert.equal(b.titulo, UNIDAD_PENDIENTES_1.titulo);
  assert.deepEqual(b.tareas.map(t => t.id), [3], 'la 4 aún no ha llegado');
});

test('página de la tarea: «de 1.º» en una tarea de 2.º con un ejercicio de 1.º; nunca en la ortografía', () => {
  assert.equal(esDeOtroCurso(P1, TAREAS_EJEMPLO[1]), true);
  assert.equal(esDeOtroCurso(P21, TAREAS_EJEMPLO[1]), false);
  assert.equal(esDeOtroCurso(ORTO, TAREAS_EJEMPLO[1]), false);
  assert.equal(esDeOtroCurso(P1, TAREAS_EJEMPLO[2]), false, 'la tarea de pendientes es de 1.º');
  assert.equal(esDeOtroCurso(P1, TAREAS_EJEMPLO[0]), false);
  assert.equal(esRepasoDeOtraUnidad(P1, TAREAS_EJEMPLO[0]), true, 'en 1.º, la etiqueta de siempre');
});

// --- Tareas ----------------------------------------------------------------------------------

const buscarPractica = slug => CATALOGO_EJEMPLO.find(p => p.slug === slug) ?? null;
const errores = tareas => erroresTareas(tareas, { tareaUnoAntigua: false, buscarPractica });

test('tareas: de 2.º con un ejercicio de 1.º, vale; de 1.º o de pendientes con uno de 2.º, no', () => {
  assert.deepEqual(errores([tarea(2, 21, [['2e-ejemplo', 1], ['p1-ejemplo', 2]])]), []);
  assert.deepEqual(errores([tarea(3, 20, [['p1-ejemplo', 1]])]), []);
  assert.equal(errores([tarea(5, 3, [['2e-ejemplo', 1]])]).length, 1);
  assert.equal(errores([tarea(6, 20, [['2e-ejemplo', 1]])]).length, 1);
  assert.equal(errores([tarea(7, 30, [['p1-ejemplo', 1]])]).length, 1, 'la 30 no existe');
});

test('configuración: fechas de unidades de 2.º, sí; de la 20 (pendientes), no', () => {
  assert.deepEqual(erroresConfig({ unidades: [{ n: 21, desde: '2027-09-15' }, { n: 3, desde: '2026-11-16' }], tareas: [] }), []);
  assert.equal(erroresConfig({ unidades: [{ n: 20, desde: '2027-09-15' }], tareas: [] }).length, 1);
});

// --- Vistas del panel (funciones puras; el panel las usará en el bloque B) ---------------------

test('vistas: un pendiente sale en la de 2.º y en la de pendientes, nunca en la de 1.º', () => {
  const [v1, v2, vp] = ['1', '2', 'p1'].map(id => VISTAS.find(v => v.id === id));
  const pendiente = { curso: 2, pendientes: [1] }, segundo = { curso: 2 }, primero = {};
  assert.deepEqual([v1, v2, vp].map(v => alumnoEnVista(pendiente, v)), [false, true, true]);
  assert.deepEqual([v1, v2, vp].map(v => alumnoEnVista(segundo, v)), [false, true, false]);
  assert.deepEqual([v1, v2, vp].map(v => alumnoEnVista(primero, v)), [true, false, false]);
  assert.deepEqual(unidadesDeVista(v1), UNIDADES);
  assert.deepEqual(unidadesDeVista(v2).map(u => u.n), [21, 22, 23, 24, 25, 26, 27, 28, 29]);
  assert.deepEqual(unidadesDeVista(vp), [UNIDAD_PENDIENTES_1]);
  assert.deepEqual([v1, v2, vp].map(v => TAREAS_EJEMPLO.filter(t => tareaEnVista(t, v)).map(t => t.id)), [[1], [2], [3]]);
  assert.deepEqual(practicasDeVista(CATALOGO_EJEMPLO, v2, TAREAS_EJEMPLO).map(p => p.slug), ['p1-ejemplo', '2e-ejemplo', '2e-oculta'], 'las de 2.º y las de 1.º de sus tareas');
  assert.ok(!practicasDeVista(CATALOGO_EJEMPLO, v1, TAREAS_EJEMPLO).some(p => p.unidad > 20));
});

// --- Prácticas de 2.º en el catálogo (hoy no hay ninguna: vigila las que lleguen) -------------

test('prácticas de 2.º: slug con «2e-», 30 caracteres como mucho, carpeta igual y destrezas del inventario', () => {
  const ids = new Set(fs.readFileSync(path.join(RAIZ, 'docs', 'inventario-2eso.tsv'), 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')[0]));
  for (const p of CATALOGO.filter(x => cursoDePractica(x) === 2)) {
    assert.match(p.slug, /^2e-[a-z0-9-]+$/, p.slug);
    assert.ok(p.slug.length <= 30, `${p.slug}: la regla de fallos admite 30 caracteres`);
    assert.equal(p.ruta, `${p.slug}/`);
    for (const d of DESTREZAS[p.slug] ?? []) assert.ok(ids.has(d), `${p.slug}: ${d} no está en docs/inventario-2eso.tsv`);
  }
  for (const p of CATALOGO.filter(x => x.slug.startsWith('2e-'))) assert.equal(cursoDePractica(p), 2, `${p.slug} es de 2.º`);
});

test('secciones: cada una dice sus cursos; «Ortografía» es de los dos y «Repaso de todo», de 1.º', () => {
  assert.deepEqual(SECCIONES.map(s => [s.id, s.cursos]), [['repaso', [1]], ['ortografia', [1, 2]]]);
});

// --- Reglas de Firestore (escritas aquí; las publica Juan Luis) ------------------------------

test('reglas: practicas-alumnos admite curso y pendientes en create y update, con marcaCursoValida', () => {
  const reglas = fs.readFileSync(path.join(RAIZ, 'firestore.rules'), 'utf8');
  const bloque = reglas.slice(reglas.indexOf('match /practicas-alumnos/{codigo}'), reglas.indexOf('match /practicas-espacios/{uid}'));
  assert.equal((bloque.match(/hasOnly\(\['profesor', 'n', 'alta', 'curso', 'pendientes'\]\)/g) ?? []).length, 2);
  assert.equal((bloque.match(/&& marcaCursoValida\(request\.resource\.data\)/g) ?? []).length, 2);
  assert.match(reglas, /function marcaCursoValida\(d\)/);
  assert.match(reglas, /d\.curso is int && d\.curso >= 1 && d\.curso <= 4/);
  assert.match(reglas, /d\.pendientes\.hasOnly\(\[1, 2, 3\]\)/);
});
