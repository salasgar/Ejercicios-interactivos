// Las vistas del panel (reparto P2E, tarea 06; docs/diseno-curso-2eso.md, §9 y §10, bloque B):
// sin vistas no se filtra nada; con ellas, filas y columnas por vista; un pendiente sale en la de 2.º
// y en la suya, nunca en la de 1.º; el curso al generar y su cambio en `src/firebase.js`; y el
// `--vista` del informe diario. Códigos y nombres inventados.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  hayVistas, esPrevia, vistaElegida, filtroDeAlumnos, nombresDeVista, datosDeVista, alumnosDeVista, tareasDeVista, practicasEnVista,
  columnasCurso, notaPendiente, marcaNueva, mismaMarca, cambioEnBloque, errorDeCurso, ofrecidaEnPanel,
} from '../practicas/profesor-vista.js';
import { VISTAS, vistaPorId } from '../practicas/_comun/cursos.js';
import { CURSOS, CATALOGO } from '../practicas/_comun/catalogo.js';
import { juntarTareas } from '../practicas/resultados.js';
import { crearAccesoPanel } from '../src/firebase.js';
import { informesDeTareas, vistaDeArgumento, tareasDeLaVista, leerCsvCodigos } from '../herramientas/informe-actividad.mjs';

const [V1, V2, P1] = ['1', '2', 'p1'].map(vistaPorId);
const encendido = CURSOS.map(c => ({ ...c, activo: true }));

// n.º 1 de 1.º sin marca; n.º 2 de 2.º; n.º 3 de 2.º con 1.º pendiente; n.º 4 sin código; n.º 5 con curso: 2 y un 7 de pendientes (no vale).
const CODIGOS = [
  { id: 'AAAA2222', n: 1, profesor: 'p', alta: 1 },
  { id: 'BBBB3333', n: 2, profesor: 'p', alta: 1, curso: 2 },
  { id: 'CCCC4444', n: 3, profesor: 'p', alta: 1, curso: 2, pendientes: [1] },
  { id: 'DDDD5555', n: 5, profesor: 'p', alta: 1, curso: 2, pendientes: [7] },
];
const NOMBRES = ['Uno Inventado', 'Dos Inventado', 'Tres Inventado', 'Cuatro Inventado', 'Cinco Inventado'];
const tarea = (id, unidad, extra = {}) => ({ id, unidad, titulo: { es: `T${id}`, en: `T${id}` }, estrella: [['semaforo', 1]], elegir: [], nElegir: 0, ...extra });

test('sin 2.º encendido y sin ?previa=2 no hay vistas: la vista es null y nada se filtra', () => {
  assert.equal(CURSOS.find(c => c.n === 2).activo, false, 'este test vale mientras 2.º esté apagado');
  assert.equal(hayVistas({ search: '' }), false);
  assert.equal(hayVistas({ search: '?previa=1' }), false);
  assert.equal(vistaElegida('2', false), null, 'aunque el navegador recuerde la de 2.º');
  const enVista = filtroDeAlumnos(CODIGOS, null);
  assert.ok([0, 1, 2, 3, 4, null, 99].every(enVista));
  assert.deepEqual(nombresDeVista(NOMBRES, enVista), NOMBRES);
  const tareas = [tarea(1, 2), tarea(2, 21), tarea(3, 20)];
  assert.equal(tareasDeVista(tareas, null), tareas, 'las mismas, sin copiar');
  assert.equal(practicasEnVista(CATALOGO, null), CATALOGO);
});

test('un código con curso: 2 escrito antes de tiempo no desaparece del panel mientras 2.º esté apagado', () => {
  const vista = vistaElegida(V2.id, hayVistas({ search: '' }));
  const enVista = filtroDeAlumnos(CODIGOS, vista);
  assert.ok(enVista(1) && enVista(2), 'los n.º 2 y 3 siguen');
  const filas = juntarTareas(nombresDeVista(NOMBRES, enVista), [], [], [], [tarea(1, 2)], { hoyDia: 200 });
  assert.deepEqual(filas.map(f => f.indice + 1), [1, 2, 3, 4, 5]);
});

test('con ?previa=2 o con 2.º encendido hay vistas; la elegida que no vale es la de 1.º', () => {
  assert.equal(esPrevia('?previa=2'), true);
  assert.equal(hayVistas({ search: '?previa=2' }), true);
  assert.equal(hayVistas({ search: '', cursos: encendido }), true);
  assert.equal(vistaElegida('p1', true), P1);
  assert.equal(vistaElegida('zzz', true), V1);
  assert.deepEqual(VISTAS.map(v => v.id), ['1', '2', 'p1']);
});

test('alumnos por vista: un pendiente sale en la de 2.º y en la suya, nunca en la de 1.º; sin código, 1.º', () => {
  const quien = vista => [0, 1, 2, 3, 4].filter(filtroDeAlumnos(CODIGOS, vista)).map(i => i + 1);
  assert.deepEqual(quien(V1), [1, 4], 'el 4 no tiene código: es de 1.º');
  assert.deepEqual(quien(V2), [2, 3, 5]);
  assert.deepEqual(quien(P1), [3], 'el 5 tiene un pendiente que no vale');
  // Un dato de un código que no es de este profesor (`indice` null): como sin código.
  assert.equal(filtroDeAlumnos(CODIGOS, V1)(null), true);
  assert.equal(filtroDeAlumnos(CODIGOS, V2)(null), false);
  // Las filas de «Hoy» (`{ n, nombre, codigo }`).
  const filas = NOMBRES.map((nombre, i) => ({ n: i + 1, nombre, codigo: CODIGOS.find(c => c.n === i + 1)?.id ?? null }));
  assert.deepEqual(alumnosDeVista(filas, filtroDeAlumnos(CODIGOS, P1)).map(f => f.n), [3]);
});

test('tareas por vista: la 20 solo en pendientes; 21-29 en 2.º; las de 1.º en 1.º', () => {
  const tareas = [tarea(1, 2), tarea(2, 21), tarea(3, 20), tarea(4, 29), tarea(5, 8)];
  assert.deepEqual(tareasDeVista(tareas, V1).map(t => t.id), [1, 5]);
  assert.deepEqual(tareasDeVista(tareas, V2).map(t => t.id), [2, 4]);
  assert.deepEqual(tareasDeVista(tareas, P1).map(t => t.id), [3]);
});

test('filas y columnas por vista en «Tareas de la semana» (juntarTareas con lo filtrado)', () => {
  const tareas = [tarea(1, 2), tarea(2, 21), tarea(3, 20)];
  const nube = [
    { tarea: 1, practica: 1, indice: 0, ej: [] },
    { tarea: 2, practica: 1, indice: 1, ej: [] },
    { tarea: 3, practica: 1, indice: 2, ej: [] },
  ];
  const tabla = vista => {
    const enVista = filtroDeAlumnos(CODIGOS, vista);
    const deVista = tareasDeVista(tareas, vista);
    const filas = juntarTareas(nombresDeVista(NOMBRES, enVista), [], [], [], deVista, { deNubeTareas: datosDeVista(nube, enVista), hoyDia: 200 });
    return { filas: filas.map(f => f.indice + 1), columnas: deVista.map(t => t.id) };
  };
  assert.deepEqual(tabla(V1), { filas: [1, 4], columnas: [1] });
  assert.deepEqual(tabla(V2), { filas: [2, 3, 5], columnas: [2] });
  assert.deepEqual(tabla(P1), { filas: [3], columnas: [3] });
  assert.deepEqual(tabla(null), { filas: [1, 2, 3, 4, 5], columnas: [1, 2, 3] }, 'sin vista, todo');
});

test('prácticas por vista: las de su curso y, en 2.º, las de 1.º que salgan en sus tareas', () => {
  const practicas = [{ id: 1, slug: 'semaforo', unidad: 2 }, { id: 200, slug: '2e-prueba', unidad: 21 }, { id: 201, slug: 'recta', unidad: 2 }];
  const tareas = [tarea(1, 21, { estrella: [['semaforo', 1], ['2e-prueba', 1]] })];
  assert.deepEqual(practicasEnVista(practicas, V1, tareas).map(p => p.id), [1, 201]);
  assert.deepEqual(practicasEnVista(practicas, V2, tareas).map(p => p.id), [1, 200], 'la de 1.º de su tarea, sí; la otra, no');
  assert.deepEqual(practicasEnVista(practicas, P1, tareas).map(p => p.id), [1, 201]);
});

test('columnas Curso y Pendiente de 1.º, y la nota «(pendiente de 1.º)» en la vista de 2.º', () => {
  assert.deepEqual(columnasCurso(null), { curso: 1, pendiente: false });
  assert.deepEqual(columnasCurso(CODIGOS[2]), { curso: 2, pendiente: true });
  assert.deepEqual(columnasCurso(CODIGOS[3]), { curso: 2, pendiente: false });
  assert.equal(notaPendiente(CODIGOS[2], V2), ' (pendiente de 1.º)');
  assert.equal(notaPendiente(CODIGOS[2], P1), '');
  assert.equal(notaPendiente(CODIGOS[2], null), '');
  assert.equal(notaPendiente(CODIGOS[1], V2), '');
});

test('marca nueva al cambiar una columna: volver a 1.º quita el pendiente; sin cambios no se escribe', () => {
  assert.deepEqual(marcaNueva(CODIGOS[0], { curso: 2 }), { curso: 2, pendientes: [] });
  assert.deepEqual(marcaNueva(CODIGOS[1], { pendiente: true }), { curso: 2, pendientes: [1] });
  assert.deepEqual(marcaNueva(CODIGOS[2], { curso: 1 }), { curso: 1, pendientes: [] });
  assert.deepEqual(marcaNueva(CODIGOS[0], { pendiente: true }), { curso: 1, pendientes: [] }, 'un alumno de 1.º no puede tener 1.º pendiente');
  assert.equal(mismaMarca(CODIGOS[2], { curso: 2, pendientes: [1] }), true);
  assert.equal(mismaMarca(CODIGOS[0], { curso: 1, pendientes: [] }), true);
  assert.equal(mismaMarca(CODIGOS[0], { curso: 2, pendientes: [] }), false);
});

test('cambio en bloque: solo el tramo y solo los que cambian; tramo mal escrito, error', () => {
  const { cambios } = cambioEnBloque(CODIGOS, { curso: 2, desde: 1, hasta: 3 });
  assert.deepEqual(cambios, [{ codigo: 'AAAA2222', n: 1, marca: { curso: 2, pendientes: [] } }]);
  const vuelta = cambioEnBloque(CODIGOS, { curso: 1, desde: 2, hasta: 5 }).cambios;
  assert.deepEqual(vuelta.map(c => [c.n, c.marca]), [[2, { curso: 1, pendientes: [] }], [3, { curso: 1, pendientes: [] }], [5, { curso: 1, pendientes: [] }]]);
  assert.ok(cambioEnBloque(CODIGOS, { curso: 2, desde: 4, hasta: 2 }).error);
  assert.ok(cambioEnBloque(CODIGOS, { curso: 2, desde: NaN, hasta: 2 }).error);
});

test('«permiso denegado» al guardar el curso: frase clara que habla de las reglas', () => {
  assert.match(errorDeCurso({ code: 'permission-denied' }), /reglas de Firestore/);
  assert.match(errorDeCurso(new Error('Missing or insufficient permissions.')), /publicar/);
  assert.equal(errorDeCurso(new Error('sin red')), null);
});

// --- src/firebase.js, con un Firestore de mentira -------------------------------------------

function falsoFirestore() {
  const docs = new Map();
  const BORRAR = Symbol('deleteField');
  const Fs = {
    doc: (_db, ...ruta) => ruta.join('/'),
    collection: (_db, ...ruta) => ruta.join('/'),
    deleteField: () => BORRAR,
    runTransaction: async (_db, fn) => fn({
      get: async ref => ({ exists: () => docs.has(ref) }),
      set: (ref, datos) => { docs.set(ref, { ...datos }); },
    }),
    updateDoc: async (ref, cambios) => {
      if (!docs.has(ref)) throw new Error('no existe');
      const d = { ...docs.get(ref) };
      for (const [k, v] of Object.entries(cambios)) { if (v === BORRAR) delete d[k]; else d[k] = v; }
      docs.set(ref, d);
    },
  };
  const panel = crearAccesoPanel({ Fs, db: null, auth: { currentUser: { uid: 'profe-de-prueba' } }, esAdmin: () => false });
  return { panel, docs };
}

test('crearCodigos: sin curso (o con 1) el documento de siempre; con { curso: 2 }, el campo', async () => {
  const { panel, docs } = falsoFirestore();
  await panel.crearCodigos([{ codigo: 'AAAA2222', n: 1 }]);
  await panel.crearCodigos([{ codigo: 'BBBB3333', n: 2 }], { curso: 1 });
  await panel.crearCodigos([{ codigo: 'CCCC4444', n: 3 }], { curso: 2 });
  assert.deepEqual(Object.keys(docs.get('practicas-alumnos/AAAA2222')).sort(), ['alta', 'n', 'profesor']);
  assert.deepEqual(Object.keys(docs.get('practicas-alumnos/BBBB3333')).sort(), ['alta', 'n', 'profesor']);
  assert.equal(docs.get('practicas-alumnos/CCCC4444').curso, 2);
  await assert.rejects(panel.crearCodigos([{ codigo: 'DDDD5555', n: 4 }], { curso: 9 }), /Curso no válido/);
});

test('cambiarMarcaCurso: pone curso y pendientes; volver a 1.º sin pendientes quita los dos campos', async () => {
  const { panel, docs } = falsoFirestore();
  await panel.crearCodigos([{ codigo: 'AAAA2222', n: 1 }]);
  const ref = 'practicas-alumnos/AAAA2222';
  assert.deepEqual(await panel.cambiarMarcaCurso('AAAA2222', { curso: 2, pendientes: [1] }), { curso: 2, pendientes: [1] });
  assert.equal(docs.get(ref).curso, 2);
  assert.deepEqual(docs.get(ref).pendientes, [1]);
  await panel.cambiarMarcaCurso('AAAA2222', { curso: 2, pendientes: [] });
  assert.ok(!('pendientes' in docs.get(ref)));
  await panel.cambiarMarcaCurso('AAAA2222', { curso: 1, pendientes: [1] });
  assert.deepEqual(Object.keys(docs.get(ref)).sort(), ['alta', 'n', 'profesor'], 'el documento de siempre');
  await assert.rejects(panel.cambiarMarcaCurso('AAAA2222', { curso: 0 }), /Curso no válido/);
});

// --- El informe diario: --vista ----------------------------------------------------------------

test('informe: --vista por defecto 1; 2 y p1; otra cosa, null', () => {
  assert.equal(vistaDeArgumento(), V1);
  assert.equal(vistaDeArgumento('2'), V2);
  assert.equal(vistaDeArgumento('p1'), P1);
  assert.equal(vistaDeArgumento('3'), null);
});

test('informe: la tarea vigente es la de las tareas de la vista (con dos cursos, dos vigentes)', () => {
  const ahora = Date.UTC(2027, 9, 6, 10);   // 6-10-2027
  const tareas = [
    tarea(1, 2, { desde: '2027-10-01', hasta: '2027-10-08' }),
    tarea(2, 21, { desde: '2027-10-01', hasta: '2027-10-07' }),
    tarea(3, 20, { desde: '2027-09-20', hasta: '2027-10-30' }),
  ];
  const vigente = vista => informesDeTareas({ tareas, docs: new Map(), asignaciones: new Map(), ahora, vista })[0].tarea.id;
  assert.equal(vigente(null), 2, 'sin vista, entre todas: la de plazo más próximo');
  assert.equal(vigente(V1), 1);
  assert.equal(vigente(V2), 2);
  assert.equal(vigente(P1), 3);
  assert.deepEqual(tareasDeLaVista(tareas, V1).map(t => t.id), [1]);
  // Una tarea pedida por su número no se filtra.
  assert.equal(informesDeTareas({ tareas, ids: [2], docs: new Map(), asignaciones: new Map(), ahora, vista: V1 })[0].tarea.id, 2);
  assert.throws(() => informesDeTareas({ tareas: [tarea(1, 2)], docs: new Map(), asignaciones: new Map(), ahora, vista: V2 }), /ninguna tarea de la vista/);
});

test('informe: el CSV de «Mis alumnos» con la columna Curso se filtra por vista; sin ella, todos', () => {
  const conCurso = [
    'N.º;Alumno;Código;Enlace;Curso;Pendiente de 1.º',
    '1;Uno;AAAA-2222;https://x/?c=AAAA2222;1.º;',
    '2;Dos;BBBB-3333;https://x/?c=BBBB3333;2.º;',
    '3;Tres;CCCC-4444;https://x/?c=CCCC4444;2.º;sí',
  ].join('\n');
  const ns = (texto, vista) => leerCsvCodigos(texto, { vista }).map(a => a.numero);
  assert.deepEqual(ns(conCurso, null), [1, 2, 3]);
  assert.deepEqual(ns(conCurso, V1), [1]);
  assert.deepEqual(ns(conCurso, V2), [2, 3]);
  assert.deepEqual(ns(conCurso, P1), [3]);
  const deSiempre = ['N.º;Alumno;Código;Enlace', '1;Uno;AAAA-2222;x', '2;Dos;BBBB-3333;x'].join('\n');
  assert.deepEqual(ns(deSiempre, V2), [1, 2], 'sin la columna no se sabe el curso: todos');
});

test('sin vistas el panel no ofrece las prácticas publicadas de un curso apagado', () => {
  const de1 = CATALOGO.find(p => p.slug === 'semaforo');
  const de2 = CATALOGO.find(p => p.slug === '2e-potencias');
  assert.equal(de2.disponible, true);
  assert.equal(ofrecidaEnPanel(de1, null), true);
  assert.equal(ofrecidaEnPanel(de2, null), false);
  assert.equal(ofrecidaEnPanel(de2, V2), true, 'en la vista previa o con 2.º encendido deciden las vistas');
  assert.equal(ofrecidaEnPanel(de2, null, encendido), true);
  assert.equal(ofrecidaEnPanel({ ...de1, disponible: false }, V1), false);
});

test('profesor.js importa ofrecidaEnPanel (sin la importación, el panel no pintaba los resultados)', async () => {
  const { readFileSync } = await import('node:fs');
  const fuente = readFileSync(new URL('../practicas/profesor.js', import.meta.url), 'utf8');
  assert.match(fuente, /import \{[^}]*\bofrecidaEnPanel\b[^}]*\} from '\.\/profesor-vista\.js';/);
});
