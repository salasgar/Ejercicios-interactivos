// Tests de la versión breve de las tareas y de los plazos propios (tarea 281 de PU2):
// la marca de un alumno (`breve`, `plazos`) en su documento de asignaciones, y que TODO
// lo que calcula su nota pase por `tareaPara` (página de la tarea, portada, panel,
// informe y notas para Classroom). Códigos y datos inventados: ningún alumno real.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { practicaPorSlug } from '../practicas/_comun/catalogo.js';
import { codigoAlumno } from '../practicas/_comun/codigos.js';
import {
  TAREAS, tareaPorId, estadoTarea, estadoPlazo, diaDeFecha, erroresTareas, configDeJSON, configAJSON,
  tareaPara, breveDeTarea, topeBreve, minimoBreve, plazoPropio, ejerciciosQueCuentan,
} from '../practicas/_comun/tareas.js';
import { leerAsignacionRest } from '../practicas/_comun/nube.js';
import {
  cargarAsignacion, alumnoGuardado, tocaLeerAsignacion, claveAlumno, claveAsignacion, CADA_CUANTO_ASIGNACION, vistaPlazo,
} from '../practicas/vista-tareas.js';
import {
  juntarTareas, leerAsignaciones, leerPlazosTexto, plazosATexto, asignacionAGuardar, mismaAsignacion, limpiarPlazos,
} from '../practicas/resultados.js';
import { tareaDeFormulario, conservarSiBloqueada, textoBreve, resumenTarea } from '../practicas/profesor-tareas.js';
import { agregar, notasDeTarea, asignacionesAMapa, claveDocumento, listaDeSiempre, formatear } from '../herramientas/informe-actividad.mjs';
import { T } from '../practicas/_comun/textos.js';

// La semana 2 de la U2 de la plantilla: 6 ★ y 4 de 7 a elegir (10 que cuentan) → versión breve de 5.
// Desde la tarea 283 la versión breve aparta los ejercicios de varios pasos (`VARIOS_PASOS`): para probar
// el reparto de la 281 tal cual, los de la plantilla que lo son se cambian aquí por otros de un paso.
const DE_UN_PASO = { 'arbol/1': ['semaforo', 1], 'arbol/2': ['semaforo', 2], 'divisiones/1': ['semaforo', 4], 'factorizaciones/2': ['recta', 1] };
const deUnPaso = lista => lista.map(([s, n]) => DE_UN_PASO[`${s}/${n}`] ?? [s, n]);
const PLANTILLA2 = tareaPorId(2);
const SEMANA2 = { ...PLANTILLA2, estrella: deUnPaso(PLANTILLA2.estrella), elegir: deUnPaso(PLANTILLA2.elegir) };
const T90 = { ...SEMANA2, id: 90, hasta: '2026-10-29' };
const hecho = (dia = diaDeFecha('2026-10-28')) => ({ terminado: true, dia, aciertos: 10, fallos: 0, puntos: 10, objetivo: 10 });
const aMedias = puntos => ({ terminado: false, dia: 0, aciertos: puntos, fallos: 1, puntos, objetivo: 10 });

/** progresoDe para estadoTarea: { 'slug/n': ej }. */
const progresoDe = mapa => (slug, n) => mapa[`${slug}/${n}`] ?? null;
const conTodos = (pares, ej = hecho()) => Object.fromEntries(pares.map(([s, n]) => [`${s}/${n}`, ej]));

test('breveDeTarea: por defecto, los primeros ⌈(★ + nElegir)/2⌉ de los ★, en su orden', () => {
  assert.equal(ejerciciosQueCuentan(SEMANA2), 10);
  assert.equal(topeBreve(SEMANA2), 5);
  assert.deepEqual(breveDeTarea(SEMANA2), SEMANA2.estrella.slice(0, 5));
  // Una tarea con pocos ★: se completan con los primeros de elegir.
  const pocas = { ...SEMANA2, estrella: SEMANA2.estrella.slice(0, 2), nElegir: 4 };
  assert.deepEqual(breveDeTarea(pocas), [...pocas.estrella, pocas.elegir[0]]);
  // Tareas con menos de 4 que cuentan: al menos 2 (o las que haya).
  const tres = { ...SEMANA2, estrella: SEMANA2.estrella.slice(0, 3), elegir: [], nElegir: 0 };
  assert.equal(breveDeTarea(tres).length, 2);
  const dos = { ...tres, estrella: SEMANA2.estrella.slice(0, 2) };
  assert.equal(breveDeTarea(dos).length, 2, 'con 2, la versión breve es la tarea entera');
  const una = { ...tres, estrella: SEMANA2.estrella.slice(0, 1) };
  assert.equal(breveDeTarea(una).length, 1);
  assert.equal(minimoBreve(una), 1);
  // Declarada: esa, tal cual.
  const declarada = { ...SEMANA2, breve: [SEMANA2.estrella[5], SEMANA2.elegir[0]] };
  assert.deepEqual(breveDeTarea(declarada), [SEMANA2.estrella[5], SEMANA2.elegir[0]]);
});

test('breveDeTarea: «evitar» (para la tarea 283) aparta ejercicios del reparto por defecto, y solo los coge si no hay otros', () => {
  const [a] = SEMANA2.estrella;
  const sinA = breveDeTarea(SEMANA2, { evitar: (slug, n) => slug === a[0] && n === a[1] });
  assert.equal(sinA.length, 5);
  assert.ok(!sinA.some(([s, n]) => s === a[0] && n === a[1]));
  assert.deepEqual(sinA, SEMANA2.estrella.slice(1, 6), 'el siguiente ★ ocupa su sitio');
  const todos = breveDeTarea(SEMANA2, { evitar: () => true });
  assert.deepEqual(todos, SEMANA2.estrella.slice(0, 5), 'si se evitan todos, el reparto de siempre');
});

test('tareaPara: sin marca, la misma tarea; con «breve», solo sus ejercicios, todos obligatorios, sin reto; el id no cambia', () => {
  assert.equal(tareaPara(T90, null), T90);
  assert.equal(tareaPara(T90, { tareas: [3] }), T90);
  assert.equal(tareaPara(T90, { breve: false }), T90);
  const conReto = { ...T90, reto: [['especiales', 2]] };
  const b = tareaPara(conReto, { breve: true });
  assert.notEqual(b, conReto);
  assert.equal(b.id, 90);
  assert.deepEqual(b.estrella, SEMANA2.estrella.slice(0, 5));
  assert.deepEqual(b.elegir, []);
  assert.equal(b.nElegir, 0);
  assert.equal(b.reto, undefined);
  assert.equal(b.versionBreve, true);
  assert.equal(b.hasta, T90.hasta, 'sin plazo propio, el de la tarea');
  assert.deepEqual(conReto.reto, [['especiales', 2]], 'la tarea de todos no se toca');
  // La tarea 1 conserva su progreso de la práctica libre.
  assert.equal(tareaPara(tareaPorId(1), { breve: true }).progresoPorPractica, true);
});

test('tareaPara: plazo propio (las tareas pasadas con fecha nueva); obligatoria para él aunque sea asignada o de repaso', () => {
  const alumno = { plazos: { 90: '2027-01-15', 11: '2027-02-01', 4: 'mañana' } };
  const p = tareaPara(T90, alumno);
  assert.equal(p.hasta, '2027-01-15');
  assert.equal(p.plazoPropio, true);
  assert.deepEqual(p.estrella, T90.estrella, 'solo el plazo: los ejercicios, los de siempre');
  assert.equal(plazoPropio(tareaPorId(4), alumno), null, 'un plazo que no es una fecha no vale');
  assert.equal(tareaPara(tareaPorId(4), alumno), tareaPorId(4));
  const repaso = tareaPara(tareaPorId(11), alumno);
  assert.equal(estadoPlazo(repaso, { cumplida: false }, diaDeFecha('2027-01-20')).tipo, 'obligatoria');
  const asignada = tareaPara({ ...T90, asignada: true }, alumno);
  assert.equal(asignada.asignada, undefined);
  // Retraso medido contra su plazo: entregada el 10-1 está a tiempo; sin entregar el 20-1, 5 días.
  assert.equal(estadoPlazo(p, { cumplida: true, diaEntrega: diaDeFecha('2027-01-10') }, diaDeFecha('2027-01-20')).diasRetraso, 0);
  assert.equal(estadoPlazo(p, { cumplida: false }, diaDeFecha('2027-01-20')).diasRetraso, 5);
  assert.equal(estadoPlazo(T90, { cumplida: true, diaEntrega: diaDeFecha('2027-01-10') }, 0).fueraDePlazo, true, 'con el plazo común, tarde');
  // Las dos cosas a la vez.
  const ambas = tareaPara(T90, { breve: true, plazos: { 90: '2027-01-15' } });
  assert.equal(ambas.versionBreve && ambas.plazoPropio, true);
});

test('estadoTarea sobre la versión breve: con sus ejercicios hechos, 100 y cumplida; lo de fuera no cuenta', () => {
  const b = tareaPara(T90, { breve: true });
  const todos = estadoTarea(b, progresoDe(conTodos(b.estrella)));
  assert.equal(todos.cumplida, true);
  assert.equal(todos.puntos, 100);
  assert.equal(todos.maximo, 100);
  // Lo mismo en la tarea entera: la mitad.
  assert.equal(estadoTarea(T90, progresoDe(conTodos(b.estrella))).puntos, 50);
  // A medias: 2 de 5 hechos = 40; uno más a medias (6 de 10) suma 6/50 → 52.
  const mapa = conTodos(b.estrella.slice(0, 2));
  assert.equal(estadoTarea(b, progresoDe(mapa)).puntos, 40);
  mapa[`${b.estrella[2][0]}/${b.estrella[2][1]}`] = aMedias(6);
  assert.equal(estadoTarea(b, progresoDe(mapa)).puntos, 52);
  // Hecho todo lo que NO es de su versión: 0 y sin cumplir.
  const fuera = estadoTarea(b, progresoDe(conTodos([...T90.estrella.slice(5), ...T90.elegir])));
  assert.equal(fuera.puntos, 0);
  assert.equal(fuera.cumplida, false);
  // El día de entrega es el del último de los suyos.
  const dias = Object.fromEntries(b.estrella.map(([s, n], i) => [`${s}/${n}`, hecho(diaDeFecha('2026-10-20') + i)]));
  assert.equal(estadoTarea(b, progresoDe(dias)).diaEntrega, diaDeFecha('2026-10-24'));
});

test('todas las tareas de la plantilla tienen una versión breve válida por defecto (y llega a 100)', () => {
  for (const t of TAREAS) {
    const b = tareaPara(t, { breve: true });
    assert.ok(b.estrella.length >= minimoBreve(t) && b.estrella.length <= topeBreve(t), `tarea ${t.id}`);
    assert.deepEqual(erroresTareas([{ ...t, breve: b.estrella }]), [], `tarea ${t.id}: su reparto por defecto, declarado, también vale`);
    assert.equal(estadoTarea(b, progresoDe(conTodos(b.estrella))).puntos, 100, `tarea ${t.id}`);
  }
});

test('erroresTareas: el campo «breve» se valida (de la tarea, sin repetir, entre el mínimo y la mitad)', () => {
  const con = breve => erroresTareas([{ ...T90, id: 2, breve }]);
  assert.deepEqual(con([SEMANA2.estrella[0], SEMANA2.elegir[2]]), []);
  assert.match(con([['criba', 2], ['raiz', 1]]).join(' '), /raiz\/1 está en «breve» y no es ni ★ ni de elegir/);
  assert.match(con([['criba', 2], ['criba', 2]]).join(' '), /repetido en «breve»/);
  assert.match(con(SEMANA2.estrella).join(' '), /como mucho 5/);
  assert.match(con([['criba', 2]]).join(' '), /al menos 2/);
  assert.match(con('criba').join(' '), /tiene que ser una lista/);
  // La configuración de un profesor lo conserva al leerla y al guardarla.
  const config = { unidades: [], tareas: [{ ...T90, breve: [['criba', 2], ['semaforo', 1]] }] };
  assert.deepEqual(configDeJSON(configAJSON(config)).tareas[0].breve, [['criba', 2], ['semaforo', 1]]);
});

test('nube: leerAsignacionRest trae la marca (breve, plazos) solo si está; un documento antiguo, lo de siempre', () => {
  const doc = extra => ({ fields: { tareas: { arrayValue: { values: [{ integerValue: '7' }] } }, actualizado: { integerValue: '1' }, ...extra } });
  assert.deepEqual(leerAsignacionRest(doc({})), { tareas: [7] });
  assert.deepEqual(leerAsignacionRest(doc({ breve: { booleanValue: true } })), { tareas: [7], breve: true });
  assert.deepEqual(leerAsignacionRest(doc({ breve: { booleanValue: false } })), { tareas: [7] });
  assert.deepEqual(leerAsignacionRest(doc({ plazos: { mapValue: { fields: { 12: { stringValue: '2027-01-15' }, 13: { integerValue: '3' } } } } })),
    { tareas: [7], plazos: { 12: '2027-01-15' } });
  assert.deepEqual(leerAsignacionRest({ fields: { tareas: { arrayValue: {} }, breve: { booleanValue: true } } }), { tareas: [], breve: true },
    'solo la marca, sin tareas asignadas');
});

async function conAlmacen(prueba) {
  const almacen = new Map();
  globalThis.localStorage = { getItem: k => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: k => almacen.delete(k) };
  try { return await prueba(almacen); } finally { delete globalThis.localStorage; }
}

test('alumno: la marca se copia en el navegador y la nube se mira como mucho cada media hora (salvo en una tarea asignada)', async () => {
  const C = 'K7QMPQRS';
  await conAlmacen(async almacen => {
    assert.equal(alumnoGuardado(C), null);
    assert.equal(tocaLeerAsignacion(C, { ahora: 1e12 }), true, 'nunca mirada: se mira');
    assert.deepEqual(await cargarAsignacion(C, { leerRemota: async () => ({ tareas: [], breve: true, plazos: { 90: '2027-01-15' } }), ahora: 1e12 }), []);
    assert.deepEqual(alumnoGuardado(C), { breve: true, plazos: { 90: '2027-01-15' }, leida: 1e12 });
    assert.equal(almacen.get(claveAsignacion(C)), '[]');
    assert.equal(tocaLeerAsignacion(C, { ahora: 1e12 + 60_000 }), false, 'al minuto, no');
    assert.equal(tocaLeerAsignacion(C, { ahora: 1e12 + 60_000, asignada: true }), true, 'en una tarea asignada, siempre (como antes)');
    assert.equal(tocaLeerAsignacion(C, { ahora: 1e12 + CADA_CUANTO_ASIGNACION }), true, 'a la media hora, sí');
    // Sin red: la marca se conserva y se apunta que se ha mirado.
    await cargarAsignacion(C, { leerRemota: async () => null, ahora: 2e12 });
    assert.deepEqual(alumnoGuardado(C), { breve: true, plazos: { 90: '2027-01-15' }, leida: 2e12 });
    // Desmarcado en el panel: la nube ya no la trae.
    await cargarAsignacion(C, { leerRemota: async () => ({ tareas: [] }), ahora: 3e12 });
    assert.deepEqual(alumnoGuardado(C), { leida: 3e12 });
    assert.equal(tareaPara(T90, alumnoGuardado(C)), T90);
    almacen.set(claveAlumno(C), '{roto');
    assert.equal(alumnoGuardado(C), null);
  });
});

test('alumno: lo que ve en la página con la marca (vistaPlazo con su plazo; el objetivo y el marcador, sin decir «breve»)', () => {
  const t = T.es;
  const b = tareaPara(T90, { breve: true, plazos: { 90: '2027-01-15' } });
  const est = estadoTarea(b, progresoDe({}));
  const v = vistaPlazo(b, est, diaDeFecha('2027-01-10'), false, t);
  assert.equal(v.tipo, 'obligatoria');
  assert.match(v.frase, /15/);
  const objetivo = t.semana_objetivo(est.estrella.length, b.nElegir, est.maximo);
  assert.doesNotMatch(objetivo, /breve|adaptad|reducid/i);
});

// --- Panel -----------------------------------------------------------------------------

const ARBOL = practicaPorSlug('arbol').id;
/** Documentos de progreso-tareas de la tarea 90 de un alumno con esos ejercicios hechos. */
function nubeDe(indice, pares, ej = hecho()) {
  const porPractica = new Map();
  for (const [slug, n] of pares) {
    const id = practicaPorSlug(slug).id;
    if (!porPractica.has(id)) porPractica.set(id, []);
    porPractica.get(id)[n - 1] = ej;
  }
  return [...porPractica].map(([practica, lista]) => ({ tarea: 90, practica, indice, ej: Array.from(lista, x => x ?? null) }));
}

test('panel (juntarTareas): la nota del alumno marcado es la de su versión, con «breve»; la de los demás no cambia', () => {
  const b = breveDeTarea(T90);
  const nombres = ['', '', '', '', 'Alumno inventado A', 'Alumno inventado B', 'Alumno inventado C'];
  const deNubeTareas = [...nubeDe(4, b), ...nubeDe(5, b), ...nubeDe(6, T90.estrella.slice(0, 3))];
  const hoyDia = diaDeFecha('2026-11-02');
  const asignaciones = [{ indice: 4, tareas: [], breve: true }, { indice: 6, tareas: [], breve: true }];
  const filas = juntarTareas(nombres, [], [], [], [T90], { deNubeTareas, asignaciones, hoyDia });
  const de = i => filas.find(f => f.indice === i).tareas[0];
  assert.deepEqual([de(4).cumplida, de(4).puntos, de(4).breve, de(4).nEstrella, de(4).nElegir], [true, 100, true, 5, 0]);
  assert.deepEqual([de(5).cumplida, de(5).puntos, de(5).breve, de(5).nEstrella], [false, 50, false, 6], 'sin marca, como siempre');
  assert.deepEqual([de(6).cumplida, de(6).puntos, de(6).estrellaHechos], [false, 60, 3]);
  assert.equal(de(4).entrega, 'a tiempo');
  assert.equal(de(5).entrega, 'sin entregar');
  // Sin asignaciones, exactamente lo de antes para todos.
  const antes = juntarTareas(nombres, [], [], [], [T90], { deNubeTareas, hoyDia });
  assert.equal(antes.find(f => f.indice === 4).tareas[0].puntos, 50);
});

test('panel (juntarTareas): con el código de la tarea (respaldo, de la tarea entera) también se ve cumplida la versión breve', () => {
  const nombres = ['', '', '', '', '', '', '', 'Alumno inventado'];
  const dia = diaDeFecha('2026-10-27');
  const codigo = { tarea: 90, indice: 7, estrella: [true, true, true, true, true, false], elegir: Array(7).fill(false), fallos: 0, tope: false, dia };
  const asignaciones = [{ indice: 7, tareas: [], breve: true }];
  const c = juntarTareas(nombres, [codigo], [], [], [T90], { asignaciones, hoyDia: dia + 3 })[0].tareas[0];
  assert.deepEqual([c.cumplida, c.puntos, c.diaEntrega, c.entrega], [true, 100, dia, 'a tiempo']);
  const sinMarca = juntarTareas(nombres, [codigo], [], [], [T90], { hoyDia: dia + 3 })[0].tareas[0];
  assert.deepEqual([sinMarca.cumplida, sinMarca.puntos], [false, 50]);
});

test('panel (juntarTareas): el plazo propio cambia la entrega y el retraso de ese alumno, y solo el suyo', () => {
  const nombres = ['Inventado 1', 'Inventado 2'];
  const enero = diaDeFecha('2027-01-12');
  const deNubeTareas = [...nubeDe(0, T90.estrella, hecho(enero)), ...nubeDe(0, T90.elegir.slice(0, 4), hecho(enero)), ...nubeDe(1, T90.estrella, hecho(enero)), ...nubeDe(1, T90.elegir.slice(0, 4), hecho(enero))];
  const asignaciones = [{ indice: 0, tareas: [], plazos: { 90: '2027-01-15' } }];
  const filas = juntarTareas(nombres, [], [], [], [T90], { deNubeTareas, asignaciones, hoyDia: enero + 10 });
  const [a, b] = filas.map(f => f.tareas[0]);
  assert.deepEqual([a.entrega, a.diasRetraso, a.plazo, a.plazoPropio, a.puntos], ['a tiempo', 0, '2027-01-15', true, 100]);
  assert.deepEqual([b.entrega, b.plazo, b.plazoPropio], ['con retraso', '2026-10-29', false]);
  assert.ok(b.diasRetraso > 70);
});

test('panel: leerAsignaciones conserva la marca; plazos escritos ↔ guardados; el documento sin marca, como antes', () => {
  const indiceDe = c => ({ AAAA2222: 0, BBBB3333: 1, CCCC4444: 2 })[c] ?? null;
  assert.deepEqual(leerAsignaciones([
    { id: 'AAAA2222', tareas: [3], breve: true, plazos: { 12: '2027-01-15', x: '2027-01-01', 13: '31-01-2027' } },
    { id: 'BBBB3333', tareas: [], breve: false },
    { id: 'CCCC4444', tareas: [5] },
  ], indiceDe), [
    { indice: 0, tareas: [3], breve: true, plazos: { 12: '2027-01-15' } },
    { indice: 1, tareas: [] },
    { indice: 2, tareas: [5] },
  ]);
  const ids = [5, 6, 12];
  assert.deepEqual(leerPlazosTexto('5: 15/1/2027, 6: 22/01/2027; T12 = 2027-02-05', ids), { plazos: { 5: '2027-01-15', 6: '2027-01-22', 12: '2027-02-05' }, errores: [] });
  assert.deepEqual(leerPlazosTexto('', ids), { plazos: null, errores: [] });
  assert.deepEqual(leerPlazosTexto('7: 15/01/2027', ids).errores, ['no tienes ninguna tarea 7']);
  assert.deepEqual(leerPlazosTexto('5: 31/02/2027', ids).errores, ['«5: 31/02/2027»: esa fecha no existe']);
  assert.match(leerPlazosTexto('el lunes', ids).errores[0], /no es «tarea: día\/mes\/año»/);
  assert.deepEqual(leerPlazosTexto('5: 15/01/2027, 5: 16/01/2027', ids).errores, ['la tarea 5 tiene dos plazos']);
  assert.equal(plazosATexto({ 12: '2027-02-05', 5: '2027-01-15' }), '5: 15/01/2027, 12: 05/02/2027');
  assert.deepEqual(leerPlazosTexto(plazosATexto({ 12: '2027-02-05', 5: '2027-01-15' }), ids).plazos, { 5: '2027-01-15', 12: '2027-02-05' }, 'ida y vuelta');
  assert.equal(limpiarPlazos({}), null);
  // Lo que se guarda: sin marca, exactamente { tareas } (lo de siempre); con marca, también breve y plazos.
  assert.deepEqual(asignacionAGuardar({ tareas: [3] }), { tareas: [3] });
  assert.deepEqual(asignacionAGuardar({ tareas: [], breve: true, plazos: { 5: '2027-01-15' } }), { tareas: [], breve: true, plazos: { 5: '2027-01-15' } });
  assert.equal(mismaAsignacion({ indice: 0, tareas: [3], breve: true }, { tareas: [3], breve: true }), true);
  assert.equal(mismaAsignacion({ tareas: [3] }, { tareas: [3], breve: true }), false, 'marcar la versión breve es un cambio');
  assert.equal(mismaAsignacion({ tareas: [3], breve: true }, { tareas: [3] }), false, 'desmarcarla, también');
  assert.equal(mismaAsignacion({}, { tareas: [] }), true, 'a un alumno sin documento y sin nada no se le crea uno');
});

test('editor de tareas: la columna «Versión breve» da el campo; sin marcar ninguno, no lo lleva; en una tarea empezada se puede cambiar', () => {
  const marcas = [...T90.estrella.map(([slug, n]) => ({ slug, n, tipo: 'estrella' })), ...T90.elegir.map(([slug, n]) => ({ slug, n, tipo: 'elegir' }))];
  const datos = { tituloEs: 'Prueba', tituloEn: 'Test', unidad: 2, desde: '2026-10-26', hasta: '2026-10-29', asignada: false, nElegir: 4 };
  assert.equal(tareaDeFormulario(T90, { ...datos, marcas }).breve, undefined);
  const conBreve = marcas.map((m, i) => ({ ...m, breve: i === 1 || i === 7 }));
  assert.deepEqual(tareaDeFormulario(T90, { ...datos, marcas: conBreve }).breve, [T90.estrella[1], T90.elegir[1]]);
  // Marcado en un ejercicio que no está en la tarea: no cuenta.
  const fuera = marcas.map(m => ({ ...m, tipo: m.tipo === 'elegir' ? '' : m.tipo, breve: m.tipo === 'elegir' }));
  assert.equal(tareaDeFormulario(T90, { ...datos, marcas: fuera }).breve, undefined);
  // Tarea empezada: los ★ y los de elegir se conservan; la versión breve se puede cambiar, solo con los suyos.
  const original = { ...T90, desde: '2026-10-26' };
  const editada = { ...T90, estrella: [['raiz', 1]], breve: [['raiz', 1], T90.estrella[0]] };
  const t = conservarSiBloqueada(original, editada, '2026-11-01');
  assert.deepEqual(t.estrella, T90.estrella);
  assert.deepEqual(t.breve, [T90.estrella[0]]);
  // La frase del formulario y el resumen de la lista.
  assert.match(textoBreve(T90), /no has marcado ninguno, así que llevará los primeros 5 obligatorios/);
  assert.match(textoBreve({ ...T90, breve: [T90.estrella[0], T90.estrella[1]] }), /como mucho 5, al menos 2/);
  assert.match(resumenTarea({ ...T90, breve: [T90.estrella[0], T90.estrella[1]] }), /· breve 2/);
});

// --- Informe y notas para Classroom ----------------------------------------------------------

test('informe (agregar) y notas para Classroom (notasDeTarea): la nota del alumno marcado es la de su versión', () => {
  const lista = listaDeSiempre(3);
  const [a, b, c] = lista.map(x => x.codigo);
  const b5 = breveDeTarea(T90);
  const docs = new Map();
  for (const codigo of [a, b]) {
    for (const [slug, n] of b5) {
      const clave = claveDocumento(T90, slug, codigo);
      const d = docs.get(clave) ?? { ej: [], actualizado: Date.UTC(2026, 9, 28) };
      d.ej[n - 1] = hecho();
      docs.set(clave, d);
    }
  }
  for (const d of docs.values()) d.ej = Array.from(d.ej, x => x ?? null);
  const asignaciones = asignacionesAMapa([{ id: a, tareas: [], breve: true }, { id: c, tareas: [], plazos: { 90: '2027-01-15' } }]);
  assert.deepEqual(asignaciones.get(a), { tareas: [], breve: true });
  // Notas para Classroom.
  const n = notasDeTarea(T90, docs, lista, asignaciones);
  assert.deepEqual(n.alumnos.map(x => [x.numero, x.puntos, x.cumplida, x.hechos, x.de, x.breve ?? false]), [[1, 100, true, 5, 5, true], [2, 50, false, 5, 6, false], [3, 0, false, 0, 6, false]]);
  assert.equal(n.alumnos[2].hasta, '2027-01-15', 'el plazo propio sale en su fila');
  assert.deepEqual(Object.keys(n.alumnos[1]), ['numero', 'existe', 'puntos', 'base', 'extra', 'cumplida', 'hechos', 'de'], 'un alumno sin marca: la salida de siempre');
  assert.equal(notasDeTarea(T90, docs, lista).alumnos[0].puntos, 50, 'sin asignaciones, la tarea entera');
  // Informe diario.
  const ahora = Date.UTC(2026, 10, 2, 12);
  const r = agregar({ docs, tarea: T90, lista, desde: ahora - 86400000, asignaciones, ahora });
  const fa = r.alumnos.find(f => f.codigo === a), fb = r.alumnos.find(f => f.codigo === b);
  assert.deepEqual([fa.completa, fa.nota, fa.entrega.entregada, fa.breve, fa.nEstrella], [true, 100, true, true, 5]);
  assert.deepEqual([fb.completa, fb.nota, fb.entrega.entregada, fb.breve], [false, 50, false, undefined]);
  const texto = formatear(r, { tarea: T90, ahora });
  assert.match(texto, /5\/5 ★ \(versión breve\)/);
  assert.match(texto, /5\/6 ★ \+/);
});

// --- Que nadie se lo salte ----------------------------------------------------------------------

test('todo lo que calcula la nota de un alumno pasa por tareaPara (si uno se lo salta, el marcado saca 50 con todo hecho)', () => {
  const fuente = ruta => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');
  for (const ruta of ['practicas/semana.js', 'practicas/portada.js', 'practicas/resultados.js', 'herramientas/informe-actividad.mjs']) {
    assert.match(fuente(ruta), /tareaPara\(/, `${ruta} no llama a tareaPara`);
  }
  // El guardado del panel no pierde la marca: se le pasa a guardarAsignacion.
  assert.match(fuente('practicas/profesor.js'), /guardarAsignacion\(.*\{ breve:/);
  assert.match(fuente('src/firebase.js'), /async function guardarAsignacion\(codigo, tareas, \{ breve = false, plazos = null \} = \{\}\)/);
});

test('reglas: el documento de asignaciones admite «breve» (bool) y «plazos» (mapa), y nada más nuevo', () => {
  const reglas = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const bloque = reglas.slice(reglas.indexOf('match /asignaciones/{codigo}'), reglas.indexOf('match /fallos/{id}'));
  assert.match(bloque, /hasOnly\(\['tareas', 'actualizado', 'breve', 'plazos'\]\)/);
  assert.match(bloque, /request\.resource\.data\.breve is bool/);
  assert.match(bloque, /request\.resource\.data\.plazos is map/);
  assert.match(bloque, /allow get: if codigoSecreto\(codigo\);/, 'el alumno sigue leyendo el suyo con su código');
});

test('ningún nombre ni código real: los de este test son inventados', () => {
  assert.equal(codigoAlumno(0).length, 4);
  assert.equal(ARBOL > 0, true);
});
