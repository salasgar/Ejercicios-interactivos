// Tareas de la semana (practicas/semana.html, practicas/_comun/tareas.js): los
// datos frente al catálogo y frente a lo que declara cada práctica, el estado
// («cumplida») en los casos límite, el código de resultado de la tarea (20
// caracteres) y el panel, que lee mezclados los tres tipos de código.
// También los arreglos de la base de la tarea 37 (campo numérico, progreso
// guardado) y que las 31 prácticas siguen declarándose bien.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as divisores from '../divisores/logica.js';
import { CATALOGO, ID_PLANTILLA, UNIDADES, unidadActual, practicaPorSlug } from '../practicas/_comun/catalogo.js';
import { crearRng } from '../practicas/_comun/rng.js';
import {
  codigoAlumno, leerCodigoResultado, codigoTarea, leerCodigoTarea, leerCualquierCodigo, extraerCodigosResultado,
} from '../practicas/_comun/codigos.js';
import {
  TAREAS, PUNTOS_POR_EJERCICIO, PUNTOS_TAREA, MAX_ESTRELLA, MAX_ELEGIR, MAX_RETO, RETO_SUMA_SIEMPRE, puntosExtra, tareaPorId, tareasPublicadas, estadoTarea, estadoPlazo, diaDeFecha, erroresTareas, enlaceEjercicio, fechaISO,
} from '../practicas/_comun/tareas.js';
import { declaracionDe, progresoGuardado, claveProgreso, urlSemana, ambitoDe } from '../practicas/_comun/base.js';
import { leerNumero } from '../practicas/_comun/piezas.js';
import { juntarTareas } from '../practicas/resultados.js';

// --- Los datos de tareas.js ------------------------------------------------------------

test('tareas: coherentes con el catálogo, sin repetidos y dentro de los topes', () => {
  assert.deepEqual(erroresTareas(), []);
  assert.ok(TAREAS.length >= 1);
  for (const t of TAREAS) {
    assert.ok(t.estrella.length <= MAX_ESTRELLA && t.elegir.length <= MAX_ELEGIR);
    assert.ok(t.nElegir <= t.elegir.length);
    assert.equal(tareaPorId(t.id), t);
  }
  assert.equal(tareaPorId(999), null);
});

test('tareas: las cuatro semanas de la nota de temporización, 6 ★ + 4 de 8 (la 2, de 7), 100 puntos', () => {
  const u2 = TAREAS.filter(t => t.unidad === 2);
  // La 2 tiene 7 para elegir desde que el árbol 2 pasó a ★ en lugar de la Fábrica 1 de antes (tarea 76).
  assert.deepEqual(u2.map(t => [t.id, t.estrella.length, t.elegir.length, t.nElegir]), [[1, 6, 8, 4], [2, 6, 7, 4], [3, 6, 8, 4], [4, 6, 8, 4]]);
  for (const t of TAREAS) assert.equal(estadoTarea(t, () => null).maximo, 100);
  // Muestras copiadas de la nota (slug/n), una por lista y semana.
  assert.deepEqual(tareaPorId(1).estrella[0], ['divisores', 4]);
  assert.deepEqual(tareaPorId(2).elegir.at(-1), ['especiales', 1]);
  assert.deepEqual(tareaPorId(3).estrella.slice(0, 4), [['venn', 1], ['venn', 2], ['venn', 3], ['venn', 4]]);
  assert.deepEqual(tareaPorId(4).elegir[5], ['criba', 3]);
});

test('tareas de la unidad 1 (propuesta de la tarea 46, ids 11-14): 6 ★ + 4 a elegir, sin desde ni hasta', () => {
  const u1 = TAREAS.filter(t => t.unidad === 1);
  assert.deepEqual(u1.map(t => [t.id, t.estrella.length, t.elegir.length, t.nElegir]), [[11, 6, 6, 4], [12, 6, 7, 4], [13, 6, 8, 4], [14, 6, 8, 4]]);
  for (const t of u1) {
    assert.equal(t.desde, undefined);
    assert.equal(t.hasta, undefined);
    assert.equal(t.asignada, undefined);
    assert.match(t.titulo.es, /^U1 · Semana \d · /);
    assert.equal(estadoTarea(t, () => null).maximo, 100);
  }
  assert.deepEqual(TAREAS.map(t => t.unidad), [2, 2, 2, 2, 1, 1, 1, 1]);
});

test('regla de publicación: la tarea 1 conserva el modelo de hoy (progresoPorPractica) y erroresTareas falla si se le quita', () => {
  const t1 = tareaPorId(1);
  assert.equal(t1.progresoPorPractica, true);
  assert.equal(t1.unidad, 2);
  assert.equal(t1.hasta, '2026-10-22');
  assert.equal(t1.desde, '2026-10-16', 'su día de publicación no cambia');
  assert.deepEqual(TAREAS.filter(t => t.progresoPorPractica).map(t => t.id), [1], 'solo la tarea 1');
  const sin = { ...t1 }; delete sin.progresoPorPractica;
  assert.match(erroresTareas([sin]).join(), /tarea 1.*progresoPorPractica/);
  assert.match(erroresTareas([{ ...tareaPorId(2), progresoPorPractica: true }]).join(), /progresoPorPractica/);
  assert.deepEqual(erroresTareas(), []);
  // Plazos del diseño (B.1): la 1 como Classroom, las demás el jueves de su semana.
  assert.deepEqual([2, 3, 4].map(id => tareaPorId(id).hasta), ['2026-10-29', '2026-11-05', '2026-11-12']);
});

test('tareas: erroresTareas avisa de lo que está mal', () => {
  const buena = { id: 9, unidad: 2, titulo: { es: 'a', en: 'b' }, estrella: [['recta', 1]], elegir: [['recta', 2], ['recta', 3]], nElegir: 1 };
  assert.deepEqual(erroresTareas([buena]), []);
  const mal = cambios => erroresTareas([{ ...buena, ...cambios }]).join(' | ');
  assert.match(mal({ estrella: [['recta', 4]] }), /recta no tiene ejercicio 4/);
  assert.match(mal({ estrella: [['inventada', 1]] }), /no está en el catálogo/);
  assert.match(mal({ elegir: [['recta', 1], ['recta', 2]] }), /recta\/1 está repetido/);
  assert.match(mal({ nElegir: 3 }), /nElegir/);
  assert.match(mal({ id: 0 }), /id/);
  assert.match(mal({ titulo: 'solo' }), /titulo/);
  assert.match(mal({ desde: '19/10/2026' }), /desde/);
  assert.match(mal({ unidad: 9 }), /unidad/);
  assert.match(mal({ unidad: undefined }), /unidad/);
  assert.match(mal({ hasta: '22/10/2026' }), /hasta/);
  assert.match(mal({ desde: '2026-10-20', hasta: '2026-10-19' }), /hasta.*anterior/);
  assert.deepEqual(erroresTareas([{ ...buena, desde: '2026-10-20', hasta: '2026-10-20' }]), [], 'el plazo puede ser el mismo día');
  assert.match(mal({ asignada: false }), /asignada/);
  assert.deepEqual(erroresTareas([{ ...buena, asignada: true }]), []);
  assert.match(mal({ progresoPorPractica: true }), /progresoPorPractica/);
  assert.match(mal({ estrella: Array.from({ length: 11 }, (_, i) => ['divisores', 1 + (i % 6)]) }), /más de 10/);
  assert.match(erroresTareas([buena, { ...buena }]).join(), /id repetido/);
});

test('tareas: la portada enseña las que han llegado a su día', () => {
  // Calendario retrasado una semana (2026-10-15), y la semana 1 adelantada al
  // viernes 16-10 (publicada en Classroom ese día); las demás, en sus lunes.
  // (De la unidad 2; las de la unidad 1 no llevan `desde`, así que salen siempre.)
  const u2 = hoy => tareasPublicadas(hoy, TAREAS, 2).map(t => t.id);
  assert.deepEqual(u2('2026-10-15'), []);
  assert.deepEqual(u2('2026-10-16'), [1]);
  assert.deepEqual(u2('2026-10-19'), [1]);
  assert.deepEqual(u2('2026-10-26'), [1, 2]);
  assert.deepEqual(u2('2026-11-08'), [1, 2, 3]);
  assert.deepEqual(u2('2026-11-09'), [1, 2, 3, 4]);
  assert.deepEqual(u2('2026-12-01'), [1, 2, 3, 4]);
  assert.deepEqual(tareasPublicadas('2026-10-15').map(t => t.id), [11, 12, 13, 14], 'sin filtrar: las de la unidad 1 y las que han llegado');
  assert.deepEqual(tareasPublicadas('2026-10-16', TAREAS, 1).map(t => t.id), [11, 12, 13, 14]);
  assert.deepEqual(tareasPublicadas('2020-01-01', [{ id: 7 }]).map(t => t.id), [7], 'sin «desde», siempre');
  assert.equal(fechaISO(new Date(2026, 9, 5)), '2026-10-05');
});

test('tareas: el enlace de cada ejercicio abre ese ejercicio y vuelve a la tarea', () => {
  assert.equal(enlaceEjercicio('recta', 2, 1, 'ABCD'), 'recta/?c=ABCD&ejercicio=2&semana=1');
  assert.equal(enlaceEjercicio('divisores', 4, 1), '../divisores/?ejercicio=4&semana=1');
  // Con el número que tiene en la lista de la tarea, para la cabecera del ejercicio.
  assert.equal(enlaceEjercicio('recta', 2, 1, 'ABCD', 3), 'recta/?c=ABCD&ejercicio=2&semana=1&num=3');
  assert.match(urlSemana(3, 'ABCD'), /\/practicas\/semana\.html\?t=3&c=ABCD$/);
});

// --- Estado de una tarea -----------------------------------------------------------------

const TAREA = { id: 50, titulo: { es: 'x', en: 'x' }, estrella: [['recta', 1], ['recta', 2]], elegir: [['semaforo', 1], ['semaforo', 2], ['semaforo', 3]], nElegir: 2 };
const hecho = (fallos = 0, dia = 40) => ({ puntos: 10, objetivo: 10, aciertos: 10, fallos, terminado: true, dia });
const medias = (puntos, objetivo = 10, fallos = 1) => ({ puntos, objetivo, aciertos: puntos, fallos, terminado: false, dia: 0 });
const con = mapa => (slug, n) => mapa[`${slug}/${n}`] ?? null;

test('estado: sin nada, a medias, cumplida justo y con elegidos de sobra', () => {
  const nada = estadoTarea(TAREA, con({}));
  assert.deepEqual([nada.cumplida, nada.empezada, nada.puntos, nada.maximo, nada.fallos, nada.dia], [false, false, 0, 100, 0, 0]);

  // Todos los de elegir terminados pero falta un ★: no está cumplida.
  const sinEstrella = estadoTarea(TAREA, con({ 'recta/1': hecho(), 'semaforo/1': hecho(), 'semaforo/2': hecho(), 'semaforo/3': hecho() }));
  assert.equal(sinEstrella.cumplida, false);
  assert.equal(sinEstrella.puntos, 75, 'los de elegir de sobra no suman más de nElegir: 3 de los 4 que cuentan = 75 de 100');

  // Los ★ terminados y uno de elegir menos de los que hacen falta.
  const casi = estadoTarea(TAREA, con({ 'recta/1': hecho(), 'recta/2': hecho(2), 'semaforo/3': hecho(1, 44) }));
  assert.deepEqual([casi.cumplida, casi.estrellaHechos, casi.elegirHechos, casi.fallos, casi.dia], [false, 2, 1, 3, 44]);

  // Justo: los ★ y exactamente nElegir.
  const justo = estadoTarea(TAREA, con({ 'recta/1': hecho(), 'recta/2': hecho(), 'semaforo/1': hecho(), 'semaforo/3': hecho() }));
  assert.deepEqual([justo.cumplida, justo.puntos], [true, 100]);

  // Con nElegir 0 basta con los ★; sin ★, basta con los de elegir.
  assert.equal(estadoTarea({ ...TAREA, nElegir: 0 }, con({ 'recta/1': hecho(), 'recta/2': hecho() })).cumplida, true);
  assert.equal(estadoTarea({ ...TAREA, estrella: [] }, con({ 'semaforo/1': hecho(), 'semaforo/2': hecho() })).cumplida, true);
});

test('estado: diaEntrega es el día en que se cumplió por primera vez, aunque se siguiera después', () => {
  // ★ el 40 y el 41; de elegir (nElegir 2) el 38, el 45 y el 50: se cumple el 45.
  const mapa = { 'recta/1': hecho(0, 40), 'recta/2': hecho(0, 41), 'semaforo/1': hecho(0, 45), 'semaforo/2': hecho(0, 38), 'semaforo/3': hecho(0, 50) };
  const e = estadoTarea(TAREA, con(mapa));
  assert.equal(e.cumplida, true);
  assert.equal(e.dia, 50, 'dia sigue siendo el del último ejercicio terminado');
  assert.equal(e.diaEntrega, 45, 'diaEntrega, el del momento de cumplirla');
  // Si el último ★ llega después que los de elegir, manda el ★.
  assert.equal(estadoTarea(TAREA, con({ ...mapa, 'recta/2': hecho(0, 47) })).diaEntrega, 47);
  // Sin cumplir: 0. Con nElegir 0, basta el último ★.
  assert.equal(estadoTarea(TAREA, con({ 'recta/1': hecho(0, 40) })).diaEntrega, 0);
  assert.equal(estadoTarea({ ...TAREA, nElegir: 0 }, con({ 'recta/1': hecho(0, 40), 'recta/2': hecho(0, 43), 'semaforo/1': hecho(0, 60) })).diaEntrega, 43);
  assert.equal(estadoTarea(TAREA, con({})).diaEntrega, 0);
});

test('estadoPlazo: repaso, obligatoria y obligatoria para ti, con los días de retraso', () => {
  const plazo = '2026-10-22';
  const dPlazo = diaDeFecha(plazo);
  assert.equal(dPlazo, 51, '1-9-2026 es el día 0');
  const hecha = (diaEntrega) => ({ cumplida: true, diaEntrega });
  const sinHacer = { cumplida: false, diaEntrega: 0 };
  const base = { ...TAREA, unidad: 2 };
  const repaso = { ...base };
  const obligatoria = { ...base, hasta: plazo };
  const asignada = { ...base, hasta: plazo, asignada: true };
  const asignadaSinPlazo = { ...base, asignada: true };

  // Los cuatro casos de la tabla (B.1).
  assert.deepEqual(estadoPlazo(repaso, sinHacer, dPlazo + 10, false), { tipo: 'repaso', entregada: false, fueraDePlazo: false, diasRetraso: 0 });
  assert.equal(estadoPlazo(obligatoria, sinHacer, dPlazo - 3, false).tipo, 'obligatoria');
  assert.equal(estadoPlazo(asignada, sinHacer, dPlazo - 3, true).tipo, 'obligatoria_para_ti');
  assert.equal(estadoPlazo(asignada, sinHacer, dPlazo - 3, false).tipo, 'repaso', 'un no asignado la ve como repaso');
  assert.equal(estadoPlazo(asignadaSinPlazo, sinHacer, dPlazo, true).tipo, 'obligatoria_para_ti');
  assert.equal(estadoPlazo(asignadaSinPlazo, sinHacer, dPlazo, false).tipo, 'repaso');
  // Un no asignado nunca va fuera de plazo, aunque haya pasado.
  assert.deepEqual(estadoPlazo(asignada, sinHacer, dPlazo + 9, false), { tipo: 'repaso', entregada: false, fueraDePlazo: false, diasRetraso: 0 });
  // Sin plazo no hay retraso.
  assert.deepEqual(estadoPlazo(asignadaSinPlazo, sinHacer, dPlazo + 9, true), { tipo: 'obligatoria_para_ti', entregada: false, fueraDePlazo: false, diasRetraso: 0 });

  // A tiempo: el mismo día del plazo cuenta (el plazo es hasta el final de ese día).
  assert.deepEqual(estadoPlazo(obligatoria, hecha(dPlazo), dPlazo + 5, false), { tipo: 'obligatoria', entregada: true, fueraDePlazo: false, diasRetraso: 0 });
  assert.deepEqual(estadoPlazo(obligatoria, sinHacer, dPlazo, false), { tipo: 'obligatoria', entregada: false, fueraDePlazo: false, diasRetraso: 0 }, 'el día del plazo aún no hay retraso');
  // Entregada tarde: 3 días de retraso, y no sube con los días que pasan.
  assert.deepEqual(estadoPlazo(obligatoria, hecha(dPlazo + 3), dPlazo + 9, false), { tipo: 'obligatoria', entregada: true, fueraDePlazo: true, diasRetraso: 3 });
  // Sin entregar 2 días después del plazo: 2 «y subiendo» (con hoy).
  assert.deepEqual(estadoPlazo(obligatoria, sinHacer, dPlazo + 2, false), { tipo: 'obligatoria', entregada: false, fueraDePlazo: true, diasRetraso: 2 });
  assert.equal(estadoPlazo(obligatoria, sinHacer, dPlazo + 7, false).diasRetraso, 7);
  // Obligatoria para ti, entregada tarde.
  assert.deepEqual(estadoPlazo(asignada, hecha(dPlazo + 1), dPlazo + 4, true), { tipo: 'obligatoria_para_ti', entregada: true, fueraDePlazo: true, diasRetraso: 1 });
  // Repaso entregada: entregada y nada más.
  assert.deepEqual(estadoPlazo(repaso, hecha(40), 60, false), { tipo: 'repaso', entregada: true, fueraDePlazo: false, diasRetraso: 0 });
});

test('unidades: la actual es la última cuyo desde ha llegado, y todas las filas del catálogo tienen la suya', () => {
  assert.deepEqual(UNIDADES.map(u => u.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(unidadActual('2026-10-15'), 2);
  assert.equal(unidadActual('2026-11-15'), 2);
  assert.equal(unidadActual('2026-11-16'), 3);
  assert.equal(unidadActual('2026-12-14'), 4);
  assert.equal(unidadActual('2027-01-17'), 4);
  assert.equal(unidadActual('2027-01-18'), 5);
  assert.equal(unidadActual('2027-01-31'), 5);
  assert.equal(unidadActual('2027-02-01'), 6);
  assert.equal(unidadActual('2027-02-28'), 6);
  assert.equal(unidadActual('2027-03-01'), 7);
  assert.equal(unidadActual('2027-04-25'), 7);
  assert.equal(unidadActual('2027-04-26'), 8);
  assert.equal(unidadActual('2026-09-01'), 1, 'antes del curso: la primera');
  for (const u of UNIDADES) assert.ok(u.titulo.es && u.titulo.en && /^\d{4}-\d{2}-\d{2}$/.test(u.desde));
  assert.deepEqual(CATALOGO.filter(p => p.id <= 15).map(p => p.unidad), Array(16).fill(2));
  assert.deepEqual(CATALOGO.filter(p => p.id >= 16 && p.id <= 30).map(p => p.unidad), Array(15).fill(1));
  assert.equal(practicaPorSlug('plantilla').unidad, null);
});

test('catálogo: los nombres no llevan la coletilla «repaso de la unidad 1», salvo la ampliación', () => {
  for (const p of CATALOGO) {
    assert.doesNotMatch(p.nombre.es, /repaso de la unidad 1|\(unidad 1\)/);
    assert.doesNotMatch(p.nombre.en, /unit 1 review|\(unit 1\)/);
  }
  assert.deepEqual(practicaPorSlug('errores1').nombre, { es: 'Caza el error', en: 'Spot the mistake' });
  assert.deepEqual(practicaPorSlug('errores').nombre, practicaPorSlug('errores1').nombre, 'los dos «Caza el error» se llaman igual');
  assert.deepEqual(practicaPorSlug('propiedades').nombre, { es: 'Propiedades de las potencias (ampliación)', en: 'Laws of indices (extension)' });
  assert.deepEqual(practicaPorSlug('parentesis').nombre, { es: 'Coloca los paréntesis', en: 'Place the brackets' });
});

test('estado: los puntos de un ejercicio a medias son proporcionales y nunca llegan a 10', () => {
  const p = mapa => estadoTarea(TAREA, con(mapa)).puntos;
  // TAREA cuenta 4 ejercicios (2 ★ + 2 a elegir): cada punto interno vale 2,5 sobre 100.
  assert.equal(p({ 'recta/1': medias(5) }), 13);
  assert.equal(p({ 'recta/1': medias(9) }), 23);
  assert.equal(p({ 'recta/1': medias(10) }), 23, 'diez puntos sin «terminado» (no debería pasar) no cuentan como terminado');
  assert.equal(p({ 'recta/1': medias(3, 6) }), 13, 'objetivo distinto de 10 (el árbol pide 6)');
  assert.equal(p({ 'recta/1': medias(0, 10, 4) }), 0);
  // De los de elegir cuentan los nElegir mejores, terminados o no.
  assert.equal(p({ 'semaforo/1': medias(2), 'semaforo/2': medias(7), 'semaforo/3': hecho() }), 43);
  const empezado = estadoTarea(TAREA, con({ 'semaforo/2': medias(0, 10, 1) }));
  assert.deepEqual([empezado.empezada, empezado.puntos, empezado.elegir[1].empezado], [true, 0, true], 'con un fallo y 0 puntos ya está empezado');
  assert.equal(PUNTOS_POR_EJERCICIO, 10);
});

test('puntos: toda tarea vale 100, con cualquier número de ejercicios', () => {
  assert.equal(PUNTOS_TAREA, 100);
  // Terminada entera da 100 exactos con 1 … MAX_ESTRELLA + MAX_ELEGIR ejercicios que cuentan.
  for (let n = 1; n <= MAX_ESTRELLA + MAX_ELEGIR; n++) {
    for (const nEstrella of [0, Math.floor(n / 2), n]) {
      if (nEstrella > MAX_ESTRELLA || n - nEstrella > MAX_ELEGIR) continue;
      const estrella = Array.from({ length: nEstrella }, (_, i) => ['recta', i + 1]);
      const elegir = Array.from({ length: n - nEstrella + 2 }, (_, i) => ['semaforo', i + 1]);
      const tarea = { id: 51, titulo: { es: 'x', en: 'x' }, estrella, elegir, nElegir: n - nEstrella };
      const todo = estadoTarea(tarea, () => hecho());
      assert.deepEqual([todo.puntos, todo.maximo, todo.cumplida], [100, 100, true], `${nEstrella} ★ + ${n - nEstrella} a elegir`);
      assert.equal(estadoTarea(tarea, () => null).puntos, 0);
      // A medias: nunca fuera de 0-100, ni 100 sin terminar, y sube con lo que se avanza.
      let anterior = -1;
      for (const pts of [0, 1, 5, 9]) {
        const medio = estadoTarea(tarea, () => medias(pts)).puntos;
        assert.ok(medio >= 0 && medio <= 100 && medio >= anterior);
        if (pts < 9) assert.ok(medio < 100);
        anterior = medio;
      }
    }
  }
});

test('puntos: en una tarea de 10 ejercicios son los mismos que antes (10 por ejercicio)', () => {
  const tarea = { id: 52, titulo: { es: 'x', en: 'x' },
    estrella: Array.from({ length: 6 }, (_, i) => ['recta', i + 1]), elegir: Array.from({ length: 6 }, (_, i) => ['semaforo', i + 1]), nElegir: 4 };
  const antes = mapa => { // la fórmula de antes de la tarea 166
    const v = e => (e?.terminado ? 10 : e?.puntos > 0 ? Math.min(9, Math.floor(10 * e.puntos / e.objetivo)) : 0);
    const est = tarea.estrella.reduce((s, [sl, n]) => s + v(mapa[`${sl}/${n}`]), 0);
    return est + tarea.elegir.map(([sl, n]) => v(mapa[`${sl}/${n}`])).sort((a, b) => b - a).slice(0, 4).reduce((s, x) => s + x, 0);
  };
  const casos = [{}, { 'recta/1': hecho() }, { 'recta/1': medias(5), 'recta/2': medias(9, 10), 'semaforo/1': medias(3, 6) },
    { 'semaforo/1': hecho(), 'semaforo/2': hecho(), 'semaforo/3': medias(7), 'semaforo/4': medias(2), 'semaforo/5': hecho(), 'semaforo/6': hecho(), 'recta/6': medias(4) }];
  for (const c of casos) assert.equal(estadoTarea(tarea, con(c)).puntos, antes(c));
  assert.equal(estadoTarea(tarea, con(casos[3])).maximo, 100);
});

// --- El código de resultado de la tarea ------------------------------------------------------

const azar = (rng, n) => Array.from({ length: n }, () => rng.azar() < 0.5);

test('código de tarea: ida y vuelta para todos los alumnos y todas las tareas', () => {
  const rng = crearRng(37);
  for (const t of TAREAS) {
    for (let indice = 0; indice < 1024; indice++) {
      const datos = { estrella: azar(rng, t.estrella.length), elegir: azar(rng, t.elegir.length), fallos: rng.entero(0, 1023), dia: rng.entero(0, 1023) };
      const codigo = codigoTarea(t.id, indice, datos);
      assert.match(codigo, /^([A-HJ-NP-Z2-9]{4}-){4}[A-HJ-NP-Z2-9]{4}$/);
      assert.deepEqual(leerCodigoTarea(codigo), { tarea: t.id, indice, ...datos, tope: datos.fallos === 1023 });
    }
  }
});

test('código de tarea: los extremos, los fallos con tope y cualquier forma de escribirlo', () => {
  const t = TAREAS[0];
  const todo = { estrella: t.estrella.map(() => true), elegir: t.elegir.map(() => true), fallos: 0, dia: 1023 };
  const nada = { estrella: t.estrella.map(() => false), elegir: t.elegir.map(() => false), fallos: 0, dia: 0 };
  for (const datos of [todo, nada]) assert.deepEqual(leerCodigoTarea(codigoTarea(t.id, 0, datos)), { tarea: t.id, indice: 0, ...datos, tope: false });
  const muchos = leerCodigoTarea(codigoTarea(t.id, 5, { ...nada, fallos: 5000 }));
  assert.deepEqual([muchos.fallos, muchos.tope], [1023, true]);
  const c = codigoTarea(t.id, 5, todo);
  assert.deepEqual(leerCodigoTarea(c.toLowerCase().replaceAll('-', ' ')), leerCodigoTarea(c));
  assert.deepEqual(leerCodigoTarea(c.replaceAll('-', '')), leerCodigoTarea(c));
  // Una tarea con 10 ★ y 15 de elegir (los topes) también cabe.
  assert.throws(() => codigoTarea(t.id, 0, { estrella: Array(11).fill(true) }), /más ejercicios/);
});

test('código de tarea: no vale con un carácter cambiado, de otro alumno, de otra tarea ni de una que no existe', () => {
  const t = TAREAS[1];
  const datos = { estrella: [true, false, true, true, false, true], elegir: [true, true, false, false, false, false, true], fallos: 12, dia: 45 };
  const codigo = codigoTarea(t.id, 33, datos);
  const limpio = codigo.replaceAll('-', '');
  let cazados = 0, total = 0;
  for (let i = 0; i < limpio.length; i++) {
    for (const otro of 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789') {
      if (otro === limpio[i]) continue;
      total++;
      if (leerCodigoTarea(limpio.slice(0, i) + otro + limpio.slice(i + 1)) === null) cazados++;
    }
  }
  assert.equal(cazados, total, 'un error de copia siempre se detecta (30 bits de control)');
  assert.equal(leerCodigoTarea(codigoTarea(t.id, 34, datos)).indice, 34);
  assert.notEqual(codigoTarea(t.id, 34, datos), codigo, 'dice de quién es');
  assert.notEqual(codigoTarea(TAREAS[2].id, 33, datos), codigo, 'y de qué tarea');
  assert.equal(leerCodigoTarea(codigoTarea(999, 33, datos)), null, 'de una tarea que no está en tareas.js');
  // Un ★ terminado que la tarea no tiene (el 7.º de seis): no vale.
  assert.equal(leerCodigoTarea(codigoTarea(t.id, 33, { ...datos, estrella: [...datos.estrella, true] })), null);
  assert.equal(leerCodigoTarea(codigoTarea(t.id, 33, { ...datos, elegir: [...datos.elegir, true] })), null);
  for (const malo of ['', 'ABCD-EFGH-JKLM-NPQR', 'ABCD-EFGH-JKLM-NPQR-STUV', `${codigo}-ABCD`, codigo.slice(0, -1) + '1']) assert.equal(leerCodigoTarea(malo), null);
});

// Un código de 16 caracteres, como los que daba cada práctica hasta el 2026-10-16: ya no vale.
const DE_16_ANTIGUO = 'ABCD-EFGH-JKLM-NPQR';

test('códigos: los dos tipos no se confunden y el de práctica de 16 ya no existe', () => {
  const t = TAREAS[0];
  const deTarea = codigoTarea(t.id, 7, { estrella: [true], elegir: [], fallos: 3, dia: 44 });
  const deDivisores = divisores.codigoResultado(7, divisores.EJERCICIOS.map(() => ({ terminado: true, fallos: 0 })), 44);
  assert.equal(leerCodigoResultado(deTarea), null, 'uno de tarea no es de práctica');
  assert.equal(leerCodigoTarea(deDivisores), null);
  assert.equal(leerCodigoResultado(DE_16_ANTIGUO), null);
  assert.equal(leerCualquierCodigo(DE_16_ANTIGUO), null);
  assert.equal(leerCualquierCodigo(deTarea).tipo, 'tarea');
  assert.equal(leerCualquierCodigo(deTarea).tarea, 1);
  assert.deepEqual([leerCualquierCodigo(deDivisores).tipo, leerCualquierCodigo(deDivisores).practica], ['practica', 0]);
  assert.equal(leerCualquierCodigo('ABCD-EFGH-JKLM-NPQR-STUV'), null);
  // Al azar, ninguna tira de 20 símbolos es un código de tarea (30 bits de control).
  const rng = crearRng(5);
  const alfabeto = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let i = 0; i < 20000; i++) assert.equal(leerCodigoTarea(Array.from({ length: 20 }, () => rng.elegir([...alfabeto])).join('')), null);
});

test('extraerCodigosResultado: encuentra los de 12 y 20 mezclados en un texto cualquiera', () => {
  const t = TAREAS[0];
  const de20 = codigoTarea(t.id, 2, { estrella: [true, true], elegir: [false, true], fallos: 7, dia: 44 });
  const otro20 = codigoTarea(TAREAS[3].id, 9, { estrella: [true], elegir: [], fallos: 0, dia: 50 });
  const de12 = divisores.codigoResultado(3, divisores.EJERCICIOS.map(() => ({ terminado: true, fallos: 0 })), 36);
  const texto = `Hola profe, mi tarea: ${de20.toLowerCase()}.
    Luis: ${otro20.replaceAll('-', ' ')} para la semana 4 (y otra vez ${de20})
    Divisores: ${de12} gracias`;
  assert.deepEqual(extraerCodigosResultado(texto), [de20, otro20, de12]);
  // Un código de 16 (el de práctica, que ya no existe) sale como no válido (con sus 12 primeros
  // caracteres) y no tapa a los demás.
  assert.deepEqual(extraerCodigosResultado(`Mi práctica: ${DE_16_ANTIGUO}`), ['ABCD-EFGH-JKLM']);
  assert.deepEqual(extraerCodigosResultado(`${DE_16_ANTIGUO} ${de20}`), ['ABCD-EFGH-JKLM', de20]);
  assert.deepEqual(extraerCodigosResultado(`${de20} ${DE_16_ANTIGUO}`), [de20, 'ABCD-EFGH-JKLM']);
  // Pegados con un espacio: uno de 12 y uno de 20.
  assert.deepEqual(extraerCodigosResultado(`${de12} ${de20}`), [de12, de20]);
  assert.deepEqual(extraerCodigosResultado(`casa ${de20} para`), [de20]);
  assert.deepEqual(extraerCodigosResultado(`${de20.replaceAll('-', '')}`), [de20]);
  // Uno de 20 mal copiado sale como inválido, entero.
  const malo = `${de20.slice(0, -1)}${de20.at(-1) === 'A' ? 'B' : 'A'}`;
  assert.deepEqual(extraerCodigosResultado(`Mi código: ${malo}`), [malo]);
  assert.equal(leerCualquierCodigo(malo), null);
});

// --- Panel --------------------------------------------------------------------------------

test('panel: tareas de la semana con códigos de tarea, de práctica y la nube', () => {
  const tarea = { ...TAREA, id: 1, progresoPorPractica: true };  // recta/1, recta/2 ★; semaforo/1-3, elegir 2
  const sin = { terminado: false, fallos: 0 };
  const filas = juntarTareas(
    ['Ana', 'Luis', 'Eva', 'Paco'],
    [
      // Ana mandó un código de la tarea a medias y otro después, cumplida.
      { tarea: 1, indice: 0, estrella: [true, false], elegir: [true, false, false], fallos: 2, tope: false, dia: 40 },
      { tarea: 1, indice: 0, estrella: [true, true], elegir: [true, false, true], fallos: 3, tope: false, dia: 42 },
      { tarea: 2, indice: 3, estrella: [true], elegir: [], fallos: 0, tope: false, dia: 41 },   // de otra tarea
    ],
    // Luis no mandó código de la tarea, pero sí el de la recta (los ★) y uno del semáforo.
    [
      { practica: practicaPorSlug('recta').id, indice: 1, ejercicios: [{ terminado: true, fallos: 1 }, { terminado: true, fallos: 0 }, sin], dia: 43 },
      { practica: practicaPorSlug('semaforo').id, indice: 1, ejercicios: [{ terminado: true, fallos: 4 }, sin, sin, sin], dia: 43 },
    ],
    // Eva solo tiene la nube, con un ejercicio empezado.
    [{ practica: practicaPorSlug('semaforo').id, indice: 2, ej: [{ puntos: 3, objetivo: 10, aciertos: 3, fallos: 1, terminado: false, dia: 0 }] }],
    [tarea],
  );
  const de = i => filas.find(f => f.indice === i).tareas[0];
  assert.deepEqual(filas.map(f => [f.indice, f.nombre]), [[0, 'Ana'], [1, 'Luis'], [2, 'Eva'], [3, 'Paco']]);
  assert.deepEqual([de(0).cumplida, de(0).estrellaHechos, de(0).elegirHechos, de(0).fallos, de(0).dia, de(0).fuente], [true, 2, 2, 3, 42, 'código de la tarea']);
  assert.deepEqual([de(1).cumplida, de(1).estrellaHechos, de(1).elegirHechos, de(1).fallos, de(1).fuente], [false, 2, 1, 5, 'prácticas']);
  assert.deepEqual([de(2).cumplida, de(2).empezada, de(2).estrellaHechos, de(2).fuente], [false, true, 0, 'prácticas']);
  assert.deepEqual([de(3).empezada, de(3).fuente], [false, ''], 'Paco solo mandó el código de otra tarea');
  // Mezcla: el código de la tarea y una práctica se suman.
  const mezcla = juntarTareas([], [{ tarea: 1, indice: 9, estrella: [true, false], elegir: [false, false, false], fallos: 0, tope: false, dia: 40 }],
    [{ practica: practicaPorSlug('recta').id, indice: 9, ejercicios: [sin, { terminado: true, fallos: 0 }, sin], dia: 41 }], [], [tarea]);
  assert.deepEqual([mezcla[0].tareas[0].estrellaHechos, mezcla[0].tareas[0].fuente], [2, 'código de la tarea + prácticas']);
  assert.deepEqual(juntarTareas([], [], [{ practica: practicaPorSlug('venn').id, indice: 4, ejercicios: [sin], dia: 0 }], [], [tarea]), [], 'una práctica que no está en ninguna tarea no añade filas');
});

// --- Lo que la tarea 37 añade a la base ----------------------------------------------------

test('leerNumero: acepta los millares con punto o espacio, y la coma solo en inglés', () => {
  const casos = [['4730', 4730], ['4.730', 4730], ['4 730', 4730], [' 12.345.678 ', 12345678], ['12 345 678', 12345678], ['0', 0], ['007', 7], ['4 730', 4730]];
  for (const [texto, n] of casos) assert.equal(leerNumero(texto), n, texto);
  for (const malo of ['', '   ', '4.73', '4,730', '47.30', '4..730', '12a', '-5', '4.7300', '.730', '1e3', '4,5']) assert.equal(leerNumero(malo), null, malo);
  assert.equal(leerNumero('4,730', 'en'), 4730);
  assert.equal(leerNumero('4,73', 'en'), null);
  assert.equal(leerNumero('99999999999999999999'), null, 'demasiado grande para ser exacto');
});

test('progresoGuardado: lee lo que guarda la base y junta las dos claves de divisores/', () => {
  const almacen = new Map();
  globalThis.localStorage = { getItem: k => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: k => almacen.delete(k) };
  try {
    assert.deepEqual(progresoGuardado('recta', 'ABCD'), []);
    almacen.set(claveProgreso('recta', 'ABCD'), JSON.stringify({ ej: [hecho(1), medias(4)] }));
    assert.deepEqual(progresoGuardado('recta', 'ABCD').map(e => e.puntos), [10, 4]);
    almacen.set(claveProgreso('criba', 'ABCD'), '{roto');
    assert.deepEqual(progresoGuardado('criba', 'ABCD'), []);
    // divisores: la clave nueva y la de antes de la tarea 17; gana el terminado.
    almacen.set(claveProgreso('divisores', 'ABCD'), JSON.stringify({ ej: [medias(3), medias(2), null, null, null, medias(1)] }));
    almacen.set('divisores.v1.ABCD', JSON.stringify({ ej: [hecho(), { pendientes: 4, aciertos: 2, fallos: 5, terminado: false }] }));
    const d = progresoGuardado('divisores', 'ABCD');
    assert.deepEqual(d.map(e => e?.terminado ?? null), [true, false, null, null, null, false]);
    assert.equal(d[1].fallos, 5, 'sin terminar en ninguna, la que tiene más fallos');
  } finally {
    delete globalThis.localStorage;
  }
});

test('estilos de la base: «Comprobar» se esconde con hidden y las cuentas no ensanchan la página', () => {
  const css = readFileSync(new URL('../practicas/_comun/estilos.css', import.meta.url), 'utf8');
  assert.match(css, /\.comprobar\[hidden\]\s*\{\s*display:\s*none;?\s*\}/);
  const cuenta = css.match(/\n\.cuenta\s*\{([^}]*)\}/)[1];
  assert.doesNotMatch(cuenta, /nowrap/);
  assert.match(cuenta, /max-width:\s*100%/);
});

test('base: generar recibe el idioma del ítem, elegido antes de generarlo', () => {
  const base = readFileSync(new URL('../practicas/_comun/base.js', import.meta.url), 'utf8');
  const siguiente = base.slice(base.indexOf('function siguiente()'), base.indexOf('function pintarEjercicio()'));
  assert.ok(siguiente.indexOf('actual.idioma =') < siguiente.indexOf('def.generar('), 'el idioma se elige antes de generar');
  assert.match(siguiente, /const sesion = \{[^}]*idioma: actual\.idioma[^}]*\}/);
});

// --- Las 31 prácticas siguen declarándose bien, y los nombres de la semana existen ----------

test('las 31 prácticas (y la plantilla) cargan y declaran lo que dice el catálogo', async () => {
  for (const ficha of CATALOGO) {
    const d = await declaracionDe(ficha);
    assert.ok(d, `${ficha.slug}: su practica.js no carga`);
    assert.equal(d.slug, ficha.slug);
    assert.equal(d.ejercicios.length, ficha.nEjercicios, `${ficha.slug}: ejercicios declarados`);
    for (const e of d.ejercicios) {
      assert.ok(typeof e.nombre?.es === 'string' && typeof e.nombre?.en === 'string', `${ficha.slug}: nombre { es, en }`);
      assert.equal(typeof e.generar, 'function');
    }
  }
  assert.ok(CATALOGO.some(p => p.id === ID_PLANTILLA));
});

test('tareas: cada ejercicio de una tarea tiene el nombre que dice la nota de temporización', async () => {
  // Los nombres de la nota (2026-10-09), para cazar un ejercicio que cambió de número.
  // (divisores/4, «Mezcla» en la nota, se llama «Multiplicaciones y divisiones»: es la mezcla de las dos anteriores.)
  const esperado = {
    'divisores/4': 'Multiplicaciones y divisiones', 'recta/1': 'múltiplos', 'recta/2': 'divisores', 'rectangulos/2': 'Sin dibujo', 'semaforo/1': 'básico',
    'clasificador/1': 'limpios', 'semaforo/2': '11', 'semaforo/4': 'cifra', 'recta/3': 'falso', 'rectangulos/1': 'rectángulos',
    'reloj/1': 'Predice', 'leelo/2': 'lee', 'jerarquia/1': 'Sin paréntesis', 'division/2': 'prueba',
    'criba/2': 'Primo o compuesto', 'semaforo/3': 'ompuestos', 'arbol/1': 'Construye', 'divisiones/1': 'scalera', 'divisiones/2': 'potencias',
    'criba/1': 'criba', 'arbol/2': 'terminad', 'arbol/3': 'Completa', 'divisiones/3': 'multiplicando',
    'fabrica/1': 'Cuántos', 'factorizaciones/2': 'múltiplo', 'exponente/2': 'repetida', 'especiales/1': 'erdadero',
    'venn/1': 'Reparte', 'venn/2': 'm.c.d.', 'venn/3': 'm.c.m.', 'venn/4': 'Mezcla', 'imposibles/1': 'Puede ser', 'factorizaciones/1': 'producto',
    'imposibles/2': 'producto', 'imposibles/3': 'Nómbralo', 'factorizaciones/3': 'cociente', 'fabrica/2': 'Sin dividir', 'leelo/3': 'Completa',
    'divisores/6': 'miente', 'parentesis/1': 'Tres', 'raiz/2': 'Sin dibujo',
    'clasificador/2': 'trampa', 'reloj/2': 'hora', 'baldosas/1': 'más grande', 'baldosas/2': 'Cuántas', 'errores/1': 'error',
    'errores/2': 'paso', 'clasificador/3': 'Justif', 'reloj/3': 'minutos', 'baldosas/3': 'Cuerdas', 'errores/3': 'Nombra', 'leelo/1': 'Escúchalo',
    'criba/3': 'probar', 'expresion/1': 'Dos operaciones', 'errores1/1': 'error',
  };
  const vistos = new Set();
  for (const t of TAREAS.filter(t => t.unidad === 2)) {
    for (const [slug, n] of [...t.estrella, ...t.elegir]) {
      const d = await declaracionDe(practicaPorSlug(slug));
      const nombre = d.ejercicios[n - 1].nombre.es;
      const clave = `${slug}/${n}`;
      assert.ok(clave in esperado, `${clave} no está en la lista de la nota`);
      assert.ok(nombre.toLowerCase().includes(esperado[clave].toLowerCase()), `${clave} se llama «${nombre}», no «…${esperado[clave]}…»`);
      vistos.add(clave);
    }
  }
  // La semana 2 tiene 13 desde que la Fábrica perdió su ejercicio 1 (tarea 76, 2026-10-18).
  assert.equal(vistos.size, 55, 'las cuatro semanas: 14 ejercicios cada una (la 2, 13), sin repetir ninguno entre semanas');
});

// --- Página de la tarea y portada por unidades (tarea 52) ----------------------------------

import {
  ambitoDeTarea, progresoDeTarea, asignacionGuardada, cargarAsignacion, asignadaAMi, vistaPlazo,
  ejercicioFueraDePlazo, esRepasoDeOtraUnidad, seccionesPorUnidad, unidadesAbiertas, recordarUnidad, claveAsignacion,
} from '../practicas/vista-tareas.js';
import { claveProgresoTarea } from '../practicas/_comun/nube.js';
import { T } from '../practicas/_comun/textos.js';

async function conAlmacen(prueba) {
  const almacen = new Map();
  globalThis.localStorage = { getItem: k => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, String(v)), removeItem: k => almacen.delete(k) };
  try { return await prueba(almacen); } finally { delete globalThis.localStorage; }
}

test('regla de publicación: con t=1 se lee el progreso de la práctica; con una tarea v2, el de la tarea', async () => {
  assert.equal(ambitoDeTarea(tareaPorId(1)), null);
  for (const t of TAREAS.filter(x => x.id !== 1)) assert.equal(ambitoDeTarea(t), t.id);
  await conAlmacen(almacen => {
    // El mismo ejercicio terminado en la práctica libre y NO en la tarea 2.
    almacen.set(claveProgreso('semaforo', 'ABCD'), JSON.stringify({ ej: [hecho(), hecho(), hecho(), hecho()] }));
    const t1 = estadoTarea(tareaPorId(1), progresoDeTarea(tareaPorId(1), 'ABCD'));
    assert.ok(t1.estrella.find(e => e.slug === 'semaforo').terminado, 'la tarea 1 cuenta lo de la práctica libre');
    const t2 = estadoTarea(tareaPorId(2), progresoDeTarea(tareaPorId(2), 'ABCD'));
    assert.equal(t2.estrella.find(e => e.slug === 'semaforo').terminado, false, 'una tarea v2 no cuenta lo de la práctica libre');
    // Y al revés: lo hecho dentro de la tarea 2 se lee de su clave.
    almacen.set(claveProgresoTarea('semaforo', 'ABCD', 2), JSON.stringify({ ej: [null, null, hecho(0, 60)] }));
    const t2b = estadoTarea(tareaPorId(2), progresoDeTarea(tareaPorId(2), 'ABCD'));
    assert.ok(t2b.estrella.find(e => e.slug === 'semaforo' && e.n === 3).terminado);
    assert.equal(t2b.estrella.find(e => e.slug === 'semaforo' && e.n === 3).ej.dia, 60);
  });
});

test('vistaPlazo: las frases en los cuatro estados, en los dos idiomas', () => {
  const tarea = { ...TAREA, unidad: 2, hasta: '2026-10-22' };
  const d = diaDeFecha('2026-10-22');
  const hecha = dia => ({ cumplida: true, diaEntrega: dia });
  const sin = { cumplida: false, diaEntrega: 0 };
  const es = T.es, en = T.en;
  const f = (est, hoy, asig = false, t = es) => vistaPlazo(tarea, est, hoy, asig, t);
  assert.equal(f(sin, d - 2).frase, 'Plazo: jueves 22-10');
  assert.equal(f(sin, d - 2, false, en).frase, 'Deadline: Thursday 22/10');
  assert.equal(f(sin, d).frase, 'Plazo: jueves 22-10', 'el día del plazo aún vale');
  assert.equal(f(sin, d + 3).frase, 'Fuera de plazo · 3 días de retraso');
  assert.equal(f(sin, d + 1).frase, 'Fuera de plazo · 1 día de retraso');
  assert.equal(f(sin, d + 3, false, en).frase, 'Past the deadline · 3 days late');
  assert.equal(f(hecha(d + 3), d + 9).frase, 'Entregada con 3 días de retraso');
  assert.equal(f(hecha(d), d + 9).frase, '✓ Entregada');
  assert.equal(f(hecha(d + 3), d + 9, false, en).frase, 'Handed in 3 days late');
  assert.deepEqual([f(sin, d - 2).estado, f(sin, d + 3).estado, f(hecha(d + 3), d + 9).estado, f(hecha(d), d).estado], ['plazo', 'fuera', 'tarde', 'entregada']);
  assert.equal(f(sin, d - 2).etiqueta, 'Obligatoria');
  // Repaso (sin plazo): etiqueta y nada más.
  const repaso = vistaPlazo({ ...TAREA, unidad: 1 }, sin, d + 40, false, es);
  assert.deepEqual([repaso.tipo, repaso.etiqueta, repaso.frase, repaso.fueraDePlazo], ['repaso', 'Repaso', '', false]);
  // Asignada: obligatoria para ti al asignado; al resto, repaso sin plazo ni marca (aunque haya pasado).
  const asignada = { ...tarea, asignada: true };
  const mia = vistaPlazo(asignada, sin, d + 3, true, es);
  assert.deepEqual([mia.etiqueta, mia.frase], ['Obligatoria para ti', 'Fuera de plazo · 3 días de retraso']);
  const ajena = vistaPlazo(asignada, sin, d + 3, false, es);
  assert.deepEqual([ajena.tipo, ajena.etiqueta, ajena.frase, ajena.estado], ['repaso', 'Repaso', '', '']);
  assert.doesNotMatch(JSON.stringify(ajena), /obligatoria|asignad|required/i, 'a un no asignado nada le dice que otros la tienen obligatoria');
});

test('ejercicioFueraDePlazo: solo lo terminado después del plazo, y solo si hay plazo para ese alumno', () => {
  const tarea = { ...TAREA, hasta: '2026-10-22' };
  const d = diaDeFecha('2026-10-22');
  assert.equal(ejercicioFueraDePlazo(tarea, { terminado: true, dia: d }, 'obligatoria'), false);
  assert.equal(ejercicioFueraDePlazo(tarea, { terminado: true, dia: d + 1 }, 'obligatoria'), true);
  assert.equal(ejercicioFueraDePlazo(tarea, { terminado: false, dia: d + 1 }, 'obligatoria'), false);
  assert.equal(ejercicioFueraDePlazo(tarea, { terminado: true, dia: d + 1 }, 'repaso'), false);
  assert.equal(ejercicioFueraDePlazo(TAREA, { terminado: true, dia: 999 }, 'obligatoria'), false, 'sin plazo');
});

test('«· repaso U1» solo cuando la práctica es de otra unidad que la tarea', () => {
  const t1 = tareaPorId(1);
  assert.equal(esRepasoDeOtraUnidad(practicaPorSlug('jerarquia'), t1), true);
  assert.equal(esRepasoDeOtraUnidad(practicaPorSlug('semaforo'), t1), false);
  // La ortografía es transversal: en una tarea de cualquier unidad, nunca «repaso».
  for (const unidad of [2, 3, 4]) assert.equal(esRepasoDeOtraUnidad(practicaPorSlug('ortografia'), { ...t1, unidad }), false);
  assert.equal(esRepasoDeOtraUnidad(practicaPorSlug('errores1'), tareaPorId(14)), false);
  assert.equal(esRepasoDeOtraUnidad(practicaPorSlug('errores'), tareaPorId(4)), false);
  assert.equal(T.es.repaso_de_unidad(1), '· repaso U1');
});

test('asignación: copia en el navegador, nube con prioridad y sin red se sigue con la copia', async () => {
  const tarea = { id: 7, asignada: true };
  assert.equal(asignadaAMi(tarea, [3, 7]), true);
  assert.equal(asignadaAMi(tarea, [3]), false);
  assert.equal(asignadaAMi(tarea, null), false, 'sin red ni copia, como repaso');
  assert.equal(asignadaAMi({ id: 7 }, [7]), false, 'una tarea que no es asignada no se marca');
  await conAlmacen(async almacen => {
    assert.equal(asignacionGuardada('ABCD'), null);
    assert.deepEqual(await cargarAsignacion('ABCD', { leerRemota: async () => null }), null, 'ni nube ni copia');
    assert.deepEqual(await cargarAsignacion('ABCD', { leerRemota: async () => ({ tareas: [7, 9] }) }), [7, 9]);
    assert.equal(almacen.get(claveAsignacion('ABCD')), '[7,9]', 'la copia se guarda');
    assert.deepEqual(asignacionGuardada('ABCD'), [7, 9]);
    assert.deepEqual(await cargarAsignacion('ABCD', { leerRemota: async () => null }), [7, 9], 'sin red: la copia');
    assert.deepEqual(await cargarAsignacion('ABCD', { leerRemota: async () => ({ tareas: [] }) }), [], 'la nube vacía quita la asignación');
    almacen.set(claveAsignacion('ABCD'), '{roto');
    assert.equal(asignacionGuardada('ABCD'), null);
  });
});

test('portada: la unidad actual arriba y las anteriores detrás; sin nada publicado, una unidad no sale', () => {
  const ids = (hoy, opciones) => seccionesPorUnidad(hoy, opciones).map(s => `${s.unidad.n}${s.actual ? '*' : ''}`);
  assert.deepEqual(ids('2026-10-17', { tareas: TAREAS }), ['2*', '1']);
  assert.deepEqual(ids('2026-09-20', { tareas: TAREAS }), ['1*'], 'antes de la unidad 2, solo la 1');
  // El 16-11 la actual pasa a ser la 3, pero sin prácticas ni tareas publicadas no sale.
  const sinU3 = CATALOGO.map(p => (p.unidad === 3 ? { ...p, disponible: false } : p));
  assert.deepEqual(ids('2026-11-16', { tareas: TAREAS, catalogo: sinU3 }), ['2', '1']);
  const u3 = { id: 21, unidad: 3, titulo: { es: 'x', en: 'x' }, estrella: [['recta', 1]], elegir: [], nElegir: 0 };
  assert.deepEqual(ids('2026-11-16', { tareas: [...TAREAS, u3] }), ['3*', '2', '1']);
  assert.deepEqual(ids('2026-10-17', { tareas: [...TAREAS, u3] }), ['2*', '1'], 'una unidad que no ha llegado no sale');
  const [u2, u1] = seccionesPorUnidad('2026-10-17', { tareas: TAREAS });
  assert.deepEqual(u2.tareas.map(t => t.id), [1], 'el 17-10 solo ha llegado la semana 1');
  assert.deepEqual(u1.tareas.map(t => t.id), [11, 12, 13, 14]);
  assert.ok(u2.practicas.every(p => p.unidad === 2 && p.id !== ID_PLANTILLA));
  assert.equal(u1.practicas.length, 15);
  assert.ok(![...u1.practicas, ...u2.practicas].some(p => p.slug === 'plantilla'));
});

test('portada: tareas de la unidad actual, de la más nueva a la más antigua; las de las anteriores, en su orden', async () => {
  const { ordenTareas } = await import('../practicas/portada.js');
  const [u2, u1] = seccionesPorUnidad('2026-10-17', { tareas: TAREAS });
  assert.deepEqual(ordenTareas(u1.tareas, u1.actual).map(t => t.id), [11, 12, 13, 14], 'la U1, de la semana 1 a la 4');
  assert.deepEqual(ordenTareas([{ id: 1 }, { id: 2 }], true).map(t => t.id), [2, 1]);
  assert.equal(u2.actual, true);
});

test('portada: los bloques de la unidad 2 se conservan y la unidad 1 va en una lista sin subtítulos', async () => {
  const { bloquesPublicados, BLOQUES } = await import('../practicas/portada.js');
  assert.ok(BLOQUES.every(b => b.unidad >= 2 && b.unidad <= 8), 'ya no hay bloque «Repaso de la unidad 1»');
  assert.deepEqual(BLOQUES.filter(b => b.unidad === 2).map(b => b.slugs), [
    ['semaforo', 'rectangulos', 'recta'], ['criba', 'arbol', 'divisiones', 'fabrica', 'factorizaciones'],
    ['venn', 'imposibles', 'por-primos'], ['clasificador', 'reloj', 'baldosas', 'errores'], ['leelo', 'divisores'],
    ['fichas-de-pablo'],   // refuerzo de la unidad (tarea 97)
    ['tabla-propiedades'],   // reto opcional (tarea 206)
  ]);
  const u2 = bloquesPublicados(CATALOGO, 2);
  assert.equal(u2.length, 7);   // con el reto, publicado en la tarea 207
  assert.equal(u2.reduce((s, b) => s + b.practicas.length, 0), 19);
  assert.ok(u2.every(b => b.titulo));
  const u1 = bloquesPublicados(CATALOGO.filter(p => !p.seccion), 1);   // como la portada: «Repaso de todo» va en su sección
  assert.equal(u1.length, 1);
  assert.equal(u1[0].titulo, null);
  assert.equal(u1[0].practicas.length, 15);
  // Una práctica de la U2 que no esté en ningún bloque no se pierde.
  const extra = [...CATALOGO, { id: 99, slug: 'nueva', ruta: 'nueva/', unidad: 2, nombre: { es: 'N', en: 'N' }, nEjercicios: 1, disponible: true }];
  const otras = bloquesPublicados(extra, 2).at(-1);
  assert.deepEqual(otras.practicas.map(p => p.slug), ['nueva']);
});

test('portada: los cinco bloques de la unidad 3 (tarea 79), con las doce prácticas y ninguna publicada todavía', async () => {
  const { bloquesPublicados, BLOQUES, DESCRIPCION } = await import('../practicas/portada.js');
  const u3 = BLOQUES.filter(b => b.unidad === 3);
  assert.deepEqual(u3.map(b => b.titulo.es), [
    'Semana 1 · Los enteros: recta, orden, sumas y restas', 'Semana 2 · Dos signos seguidos y la regla de los signos',
    'Semana 3 · Potencias, jerarquía y paréntesis', 'Semana 4 · Problemas y errores típicos', 'Para toda la unidad · Vocabulario',
  ]);
  assert.deepEqual(u3.map(b => b.slugs), [
    ['termometro', 'opuestos', 'situaciones', 'saltos'], ['dos-signos', 'signos-producto'],
    ['potencias-enteros', 'jerarquia-enteros', 'parentesis-enteros', 'coloca-enteros'], ['variacion', 'errores3'], ['leelo3'],
  ]);
  // Las doce de la unidad 3 (sin la ortografía, que es transversal), cada una en un bloque y con su descripción.
  const doce = CATALOGO.filter(p => p.unidad === 3 && !p.transversal);
  assert.deepEqual(doce.map(p => p.slug).sort(), u3.flatMap(b => b.slugs).sort());
  for (const p of doce) {
    const d = DESCRIPCION[p.slug];
    assert.ok(d?.es && d?.en, p.slug);
    assert.ok(!/-\d|×/.test(d.es + d.en), `${p.slug}: el menos es −, y el producto ·`);
  }
  // Cada una se publica en su tarea de la semana (93-96): la portada enseña justo las publicadas.
  assert.deepEqual(bloquesPublicados(CATALOGO, 3).flatMap(b => b.practicas.map(p => p.slug)).sort(),
    CATALOGO.filter(p => p.unidad === 3 && p.disponible).map(p => p.slug).sort());
  const sinPublicar = CATALOGO.map(p => (p.unidad === 3 ? { ...p, disponible: false } : p));
  assert.deepEqual(bloquesPublicados(sinPublicar, 3), [], 'sin publicadas, la unidad 3 no enseña ninguna');
  // Cuando se publiquen, salen en su bloque y en su orden.
  const publicadas = sinPublicar.map(p => (p.unidad === 3 && !p.transversal ? { ...p, disponible: true } : p));
  const bloques = bloquesPublicados(publicadas, 3);
  assert.equal(bloques.length, 5);
  assert.deepEqual(bloques[3].practicas.map(p => p.slug), ['variacion', 'errores3']);
});

test('portada: los cuatro bloques de la unidad 4 (tarea 98), con las diez prácticas y ninguna publicada todavía', async () => {
  const { bloquesPublicados, BLOQUES, DESCRIPCION } = await import('../practicas/portada.js');
  const u4 = BLOQUES.filter(b => b.unidad === 4);
  assert.deepEqual(u4.map(b => b.titulo.es), [
    'Semana 1 · Qué es una fracción, equivalentes y comparar', 'Semana 2 · La fracción de una cantidad, sumas y restas',
    'Semana 3 · Multiplicar, dividir, combinadas y errores', 'Para toda la unidad · Vocabulario',
  ]);
  assert.deepEqual(u4.map(b => b.slugs), [
    ['que-fraccion', 'equivalentes', 'simplifica', 'compara'], ['fraccion-de', 'suma-resta'],
    ['multiplica-divide', 'combinadas-fracciones', 'coloca-fracciones', 'errores4'], ['leelo4'],
  ]);
  const diez = CATALOGO.filter(p => p.unidad === 4);
  assert.deepEqual(diez.map(p => p.slug).sort(), u4.flatMap(b => b.slugs).sort());
  for (const p of diez) {
    const d = DESCRIPCION[p.slug];
    assert.ok(d?.es && d?.en, p.slug);
    assert.ok(!/-\d|×|\d\/\d/.test(d.es + d.en), `${p.slug}: el menos es −, el producto ·, y ninguna fracción con barra`);
  }
  // Cada una se publica en su tarea de la semana (109-111): la portada enseña justo las publicadas.
  assert.deepEqual(bloquesPublicados(CATALOGO, 4).flatMap(b => b.practicas.map(p => p.slug)).sort(),
    CATALOGO.filter(p => p.unidad === 4 && p.disponible).map(p => p.slug).sort());
  const sinPublicar = CATALOGO.map(p => (p.unidad === 4 ? { ...p, disponible: false } : p));
  assert.deepEqual(bloquesPublicados(sinPublicar, 4), [], 'sin publicadas, la unidad 4 no enseña ninguna');
  // La unidad 4 es la actual desde el lunes 14-12, y no antes.
  assert.equal(unidadActual('2026-12-13'), 3);
  assert.equal(unidadActual('2026-12-14'), 4);
  // Cuando se publiquen, salen en su bloque y en su orden.
  const publicadas = CATALOGO.map(p => (p.unidad === 4 ? { ...p, disponible: true } : p));
  const bloques = bloquesPublicados(publicadas, 4);
  assert.equal(bloques.length, 4);
  assert.deepEqual(bloques[2].practicas.map(p => p.slug), ['multiplica-divide', 'combinadas-fracciones', 'coloca-fracciones', 'errores4']);
});

test('portada: los tres bloques de la unidad 5 (tarea 122), con las siete prácticas', async () => {
  const { bloquesPublicados, BLOQUES, DESCRIPCION } = await import('../practicas/portada.js');
  const u5 = BLOQUES.filter(b => b.unidad === 5);
  assert.deepEqual(u5.map(b => b.titulo.es), [
    'Semana 1 · Leer, comparar, redondear, sumar y restar', 'Semana 2 · Multiplicar, dividir, fracciones y decimales, errores',
    'Para toda la unidad · Vocabulario',
  ]);
  assert.deepEqual(u5.map(b => b.slugs), [
    ['lee-decimales', 'compara-decimales', 'suma-resta-decimales'], ['multiplica-divide-decimales', 'coloca-decimales', 'fraccion-decimal', 'errores5'], ['leelo5'],
  ]);
  const siete = CATALOGO.filter(p => p.unidad === 5);
  assert.deepEqual(siete.map(p => p.slug).sort(), u5.flatMap(b => b.slugs).sort());
  for (const p of siete) {
    const d = DESCRIPCION[p.slug];
    assert.ok(d?.es && d?.en, p.slug);
    assert.ok(!/-\d|×|\d\/\d|%/.test(d.es + d.en), `${p.slug}: el menos es −, el producto ·, ninguna fracción con barra y ningún porcentaje`);
  }
  // Cada una se publica en su tarea de la semana (130-131): la portada enseña justo las publicadas.
  assert.deepEqual(bloquesPublicados(CATALOGO, 5).flatMap(b => b.practicas.map(p => p.slug)).sort(),
    CATALOGO.filter(p => p.unidad === 5 && p.disponible).map(p => p.slug).sort());
  const sinPublicar = CATALOGO.map(p => (p.unidad === 5 ? { ...p, disponible: false } : p));
  assert.deepEqual(bloquesPublicados(sinPublicar, 5), [], 'sin publicadas, la unidad 5 no enseña ninguna');
  const publicadas = CATALOGO.map(p => (p.unidad === 5 ? { ...p, disponible: true } : p));
  const bloques = bloquesPublicados(publicadas, 5);
  assert.equal(bloques.length, 3);
  assert.deepEqual(bloques[1].practicas.map(p => p.slug), ['multiplica-divide-decimales', 'coloca-decimales', 'fraccion-decimal', 'errores5']);
});

test('portada: los cinco bloques de la unidad 6 (tarea 144), con las once prácticas, ninguna publicada todavía', async () => {
  const { bloquesPublicados, BLOQUES, DESCRIPCION } = await import('../practicas/portada.js');
  const u6 = BLOQUES.filter(b => b.unidad === 6);
  assert.deepEqual(u6.map(b => b.titulo.es), [
    'Semana 1 · El lenguaje algebraico', 'Semana 2 · Las ecuaciones', 'Semana 3 · Ecuaciones con paréntesis y denominadores',
    'Semana 4 · Problemas', 'Para toda la unidad · Errores y vocabulario',
  ]);
  assert.deepEqual(u6.map(b => b.slugs), [
    ['traduce', 'valor-numerico', 'terminos-semejantes'], ['es-solucion', 'transposicion'], ['resuelve', 'parentesis-algebra', 'denominadores'],
    ['problemas-ecuaciones'], ['errores6', 'leelo6'],
  ]);
  const once = CATALOGO.filter(p => p.unidad === 6);
  assert.deepEqual(once.map(p => p.slug).sort(), u6.flatMap(b => b.slugs).sort());
  for (const p of once) {
    const d = DESCRIPCION[p.slug];
    assert.ok(d?.es && d?.en, p.slug);
    assert.ok(!/-\d|×|\d\/\d|%|\^|²/.test(d.es + d.en), `${p.slug}: el menos es −, el producto ·, ninguna fracción con barra, potencia ni porcentaje`);
  }
  // Cada una se publica en su tarea de la semana (156-159): la portada enseña justo las publicadas.
  assert.deepEqual(bloquesPublicados(CATALOGO, 6).flatMap(b => b.practicas.map(p => p.slug)).sort(),
    CATALOGO.filter(p => p.unidad === 6 && p.disponible).map(p => p.slug).sort());
  const sinPublicar = CATALOGO.map(p => (p.unidad === 6 ? { ...p, disponible: false } : p));
  assert.deepEqual(bloquesPublicados(sinPublicar, 6), [], 'sin publicadas, la unidad 6 no enseña ninguna');
  const publicadas = CATALOGO.map(p => (p.unidad === 6 ? { ...p, disponible: true } : p));
  const bloques = bloquesPublicados(publicadas, 6);
  assert.equal(bloques.length, 5);
  assert.deepEqual(bloques[2].practicas.map(p => p.slug), ['resuelve', 'parentesis-algebra', 'denominadores']);
});

test('portada: los seis bloques de la unidad 7 (tarea 211), con las quince prácticas, ninguna publicada todavía', async () => {
  const { bloquesPublicados, BLOQUES, DESCRIPCION } = await import('../practicas/portada.js');
  const u7 = BLOQUES.filter(b => b.unidad === 7);
  assert.deepEqual(u7.map(b => b.titulo.es), [
    'Semana 1 · Razones, proporciones y proporcionalidad directa', 'Semana 2 · Proporcionalidad inversa y repartos', 'Semana 3 · Porcentajes',
    'Semana 4 · Escalas y unidades de medida', 'Semana 5 · Problemas de toda la unidad', 'Para toda la unidad · Errores y vocabulario',
  ]);
  assert.deepEqual(u7.map(b => b.slugs), [
    ['razones', 'tabla-proporcional', 'regla-de-tres'], ['inversa', 'directa-o-inversa', 'repartos'],
    ['tres-escrituras', 'tanto-por-ciento', 'que-porcentaje', 'descuentos'], ['escalas', 'unidades'], ['problemas-proporcion'], ['errores7', 'leelo7'],
  ]);
  const quince = CATALOGO.filter(p => p.unidad === 7);
  assert.equal(quince.length, 15);
  assert.deepEqual(quince.map(p => p.slug).sort(), u7.flatMap(b => b.slugs).sort());
  for (const p of quince) {
    const d = DESCRIPCION[p.slug];
    assert.ok(d?.es && d?.en, p.slug);
    assert.ok(!/-\d|×|\d\/\d|%|\^|²|\d\s*:\s*\d/.test(d.es + d.en), `${p.slug}: el menos es −, el producto ·, ninguna fracción con barra, porcentaje, potencia ni razón con dos puntos`);
  }
  // Cada una se publica en su tarea de publicación (227-231): la portada enseña justo las publicadas.
  assert.deepEqual(bloquesPublicados(CATALOGO, 7).flatMap(b => b.practicas.map(p => p.slug)).sort(),
    CATALOGO.filter(p => p.unidad === 7 && p.disponible).map(p => p.slug).sort());
  const sinPublicar = CATALOGO.map(p => (p.unidad === 7 ? { ...p, disponible: false } : p));
  assert.deepEqual(bloquesPublicados(sinPublicar, 7), [], 'sin publicadas, la unidad 7 no enseña ninguna');
  const publicadas = CATALOGO.map(p => (p.unidad === 7 ? { ...p, disponible: true } : p));
  const bloques = bloquesPublicados(publicadas, 7);
  assert.equal(bloques.length, 6);
  assert.deepEqual(bloques[2].practicas.map(p => p.slug), ['tres-escrituras', 'tanto-por-ciento', 'que-porcentaje', 'descuentos']);
});

test('portada: los siete bloques de la unidad 8 (tarea 257), con las trece prácticas, ninguna publicada todavía', async () => {
  const { bloquesPublicados, BLOQUES, DESCRIPCION } = await import('../practicas/portada.js');
  const u8 = BLOQUES.filter(b => b.unidad === 8);
  assert.deepEqual(u8.map(b => b.titulo.es), [
    'Semana 1 · Ángulos y perímetros', 'Semana 2 · Áreas y unidades de superficie', 'Semana 3 · Teorema de Pitágoras',
    'Semana 4 · Polígonos, triángulos y cuadriláteros', 'Semana 5 · Círculo, semejanza y movimientos', 'Semana 6 · Simetría, frisos y mosaicos',
    'Para toda la unidad · Errores y vocabulario',
  ]);
  assert.deepEqual(u8.map(b => b.slugs), [
    ['clasifica-angulo', 'angulo-que-falta'], ['unidades-superficie', 'perimetro-o-area'], ['hipotenusa-o-cateto', 'pitagoras-figura'],
    ['nombra-poligono', 'nombre-mas-preciso'], ['elementos-circunferencia', 'que-movimiento'], ['cuenta-ejes'], ['errores8', 'leelo8'],
  ]);
  const trece = CATALOGO.filter(p => p.unidad === 8);
  assert.equal(trece.length, 13);
  assert.deepEqual(trece.map(p => p.slug).sort(), u8.flatMap(b => b.slugs).sort());
  for (const p of trece) {
    const d = DESCRIPCION[p.slug];
    assert.ok(d?.es && d?.en, p.slug);
    assert.ok(!/-\d|×|\d\/\d|%|\^|²|\d\s*:\s*\d|trapezoid|∠/.test(d.es + d.en), `${p.slug}: el menos es −, el producto ·, ninguna fracción con barra, porcentaje, potencia, razón, trapezoid ni ∠`);
  }
  // Cada una se publica en su tarea de publicación (271-276): la portada enseña justo las publicadas.
  assert.deepEqual(bloquesPublicados(CATALOGO, 8).flatMap(b => b.practicas.map(p => p.slug)).sort(),
    CATALOGO.filter(p => p.unidad === 8 && p.disponible).map(p => p.slug).sort());
  const sinPublicar = CATALOGO.map(p => (p.unidad === 8 ? { ...p, disponible: false } : p));
  assert.deepEqual(bloquesPublicados(sinPublicar, 8), [], 'sin publicadas, la unidad 8 no enseña ninguna');
  const publicadas = CATALOGO.map(p => (p.unidad === 8 ? { ...p, disponible: true } : p));
  const bloques = bloquesPublicados(publicadas, 8);
  assert.equal(bloques.length, 7);
  assert.deepEqual(bloques[5].practicas.map(p => p.slug), ['cuenta-ejes']);
});

test('portada: se recuerda qué unidades plegables ha abierto el alumno', () => conAlmacen(() => {
  assert.deepEqual(unidadesAbiertas(), {});
  recordarUnidad(1, true);
  recordarUnidad(3, false);
  assert.deepEqual(unidadesAbiertas(), { 1: true, 3: false });
  recordarUnidad(1, false);
  assert.deepEqual(unidadesAbiertas(), { 1: false, 3: false });
  globalThis.localStorage.setItem('practicas.portada.abiertas', '[1,2]');
  assert.deepEqual(unidadesAbiertas(), {}, 'una lista no vale');
}));

test('semana.js: pasa el ámbito de la tarea a la base y deja la tarea 1 con el día de siempre', () => {
  const fuente = readFileSync(new URL('../practicas/semana.js', import.meta.url), 'utf8');
  assert.match(fuente, /sincronizarGuardado\(slug, suyo, \{ tareaId: ambitoDeTarea\(tarea\), profesor \}\)/);
  assert.match(fuente, /progresoDeTarea\(tarea, codigo\)/);
  assert.match(fuente, /tarea\.progresoPorPractica \? est\.dia : est\.diaEntrega/);
  assert.doesNotMatch(fuente, /semana__pedir/);
});

// --- Portada y página de la tarea con el código de 8: las tareas del profesor (tarea 65) ----

import { identificar, contextoGuardado } from '../practicas/vista-tareas.js';
import { claveEspacio } from '../practicas/_comun/espacio.js';
import { UNIDADES as UNIDADES_CURSO } from '../practicas/_comun/catalogo.js';

const CODIGO8 = 'K7QMP3XA';
const tareaDe = (id, unidad, extra = {}) => ({
  id, unidad, titulo: { es: `Tarea ${id}`, en: `Task ${id}` }, estrella: [['recta', 1], ['semaforo', 1]], elegir: [['criba', 1], ['arbol', 1]], nElegir: 1, ...extra,
});
// Un profesor inventado: la unidad 2 empieza más tarde que en el curso, y sus tareas llevan sus fechas.
const CONFIG_A = {
  unidades: [{ n: 1, desde: '2026-09-14' }, { n: 2, desde: '2026-11-02' }],
  tareas: [
    tareaDe(1, 1, { hasta: '2026-10-30' }),
    tareaDe(2, 1),
    tareaDe(3, 2, { desde: '2026-11-02', hasta: '2026-11-06' }),
    tareaDe(4, 2, { desde: '2026-11-09', hasta: '2026-11-13' }),
    tareaDe(5, 2, { desde: '2026-11-09', asignada: true, hasta: '2026-11-13' }),
  ],
};
const resolverA = async codigo => (codigo === CODIGO8
  ? { modo: 'nuevo', profesor: 'uidProfesorA0001', n: 7, config: CONFIG_A, desdeCache: false }
  : { error: 'no-existe' });

test('identificar: un código de 4 calculable que la nube no conoce no existe (tarea 71); registrado, el de su profesor (tarea 72)', async () => {
  const preguntados = [];
  const sinRegistrar = async codigo => { preguntados.push(codigo); return { error: 'no-existe' }; };
  assert.deepEqual(await identificar('7npd', { resolver: sinRegistrar }), { error: 'no-existe' });
  assert.deepEqual(preguntados, ['7NPD'], 'se pregunta por el código, como con cualquier otro');
  // El mismo código, registrado en el espacio de un profesor: sus tareas y su número de lista.
  const r = await identificar('7NPD', { resolver: async () => ({ modo: 'nuevo', profesor: 'uidProfesorA0001', n: 60, config: CONFIG_A, desdeCache: false }) });
  assert.equal(r.codigo, '7NPD');
  assert.equal(r.profesor, 'uidProfesorA0001');
  assert.equal(r.indice, 60);
  assert.deepEqual(r.tareas.map(t => t.id), [1, 2, 3, 4, 5]);
  // Uno de 4 generado al azar (sin la comprobación antigua) es como uno de 8.
  const g = await identificar('K7QM', { resolver: async () => ({ modo: 'nuevo', profesor: 'uidProfesorA0001', n: 3, config: CONFIG_A }) });
  assert.equal(g.codigo, 'K7QM');
  assert.equal(g.profesor, 'uidProfesorA0001');
  // Una respuesta sin profesor (lo que daba el modo antiguo) ya no vale como contexto.
  assert.deepEqual(await identificar('7NPD', { resolver: async () => ({ modo: 'antiguo', n: 59 }) }), { error: 'sin-red' });
});

test('identificar: con 8 caracteres salen las tareas y las fechas de su profesor (también con guion y en minúsculas)', async () => {
  for (const texto of [CODIGO8, 'K7QM-P3XA', ' k7qm p3xa ']) {
    const c = await identificar(texto, { resolver: resolverA });
    assert.equal(c.codigo, CODIGO8, 'el código se guarda sin guion y en mayúsculas');
    assert.equal(c.profesor, 'uidProfesorA0001');
    assert.equal(c.indice, 7);
    assert.deepEqual(c.tareas.map(t => t.id), [1, 2, 3, 4, 5]);
    assert.equal(c.unidades.find(u => u.n === 2).desde, '2026-11-02', 'la fecha es la suya');
    assert.equal(c.unidades.find(u => u.n === 3).desde, UNIDADES_CURSO.find(u => u.n === 3).desde, 'la que no fija conserva la del curso');
    assert.deepEqual(c.unidades.map(u => u.titulo.es), UNIDADES_CURSO.map(u => u.titulo.es), 'los títulos son comunes');
  }
});

test('identificar: código mal escrito, que no existe o sin red ni copia', async () => {
  assert.deepEqual(await identificar('ABC', { resolver: resolverA }), { error: 'no-valido' });
  assert.deepEqual(await identificar('7N1E', { resolver: resolverA }), { error: 'no-valido' }, 'el 1 no está en el alfabeto');
  // 4 símbolos sin la comprobación antigua: puede ser del sistema nuevo, así que se pregunta.
  assert.deepEqual(await identificar('7NPE', { resolver: resolverA }), { error: 'no-existe' });
  assert.deepEqual(await identificar('ZZZZ-ZZZZ', { resolver: resolverA }), { error: 'no-existe' });
  assert.deepEqual(await identificar(CODIGO8, { resolver: async () => ({ error: 'sin-red' }) }), { error: 'sin-red' });
  // Un número de lista que no cabe en el código de resultado no se usa.
  const grande = await identificar(CODIGO8, { resolver: async () => ({ modo: 'nuevo', profesor: 'u', n: 5000, config: CONFIG_A }) });
  assert.equal(grande.indice, null);
});

test('portada con la configuración del profesor: qué tareas salen cada día, con sus fechas y en qué orden', async () => {
  const c = await identificar(CODIGO8, { resolver: resolverA });
  const ids = (hoy, n) => seccionesPorUnidad(hoy, { tareas: c.tareas, unidades: c.unidades }).find(s => s.unidad.n === n)?.tareas.map(t => t.id);
  // El 17-10 (con las fechas del curso ya sería la unidad 2) para este profesor aún es la 1.
  const el17 = seccionesPorUnidad('2026-10-17', { tareas: c.tareas, unidades: c.unidades });
  assert.deepEqual(el17.map(s => `${s.unidad.n}${s.actual ? '*' : ''}`), ['1*']);
  assert.deepEqual(ids('2026-10-17', 1), [1, 2]);
  // El 2-11 llega su unidad 2 con la tarea 3; la 4 y la 5 esperan al 9-11.
  assert.deepEqual(ids('2026-11-02', 2), [3]);
  assert.deepEqual(ids('2026-11-09', 2), [3, 4, 5]);
  const [u2, u1] = seccionesPorUnidad('2026-11-09', { tareas: c.tareas, unidades: c.unidades });
  assert.equal(u2.actual, true);
  assert.deepEqual(u1.tareas.map(t => t.id), [1, 2]);
  // Con la plantilla del curso (lo que se ve sin código) el mismo día sale lo de hoy, no lo del profesor.
  const deHoy = seccionesPorUnidad('2026-10-17', { tareas: TAREAS, unidades: UNIDADES_CURSO });
  assert.deepEqual(deHoy.map(s => s.unidad.n), [2, 1]);
  assert.deepEqual(deHoy[1].tareas.map(t => t.id), [11, 12, 13, 14]);
});

test('página de la tarea: la tarea se busca entre las del profesor; una que no tiene no existe', async () => {
  const c = await identificar(CODIGO8, { resolver: resolverA });
  assert.equal(tareaPorId(3, c.tareas).titulo.es, 'Tarea 3');
  assert.equal(tareaPorId(11, c.tareas), null, 'la tarea 11 del curso no es de este profesor');
  assert.ok(tareaPorId(11, TAREAS), 'pero en la plantilla sí');
  assert.equal(tareaPorId(NaN, c.tareas), null);
});

test('plazo con las fechas del profesor y asignación del espacio', async () => {
  const c = await identificar(CODIGO8, { resolver: resolverA });
  const t = T.es;
  const tarea3 = tareaPorId(3, c.tareas), tarea5 = tareaPorId(5, c.tareas);
  const sinNada = estadoTarea(tarea3, () => null);
  assert.equal(vistaPlazo(tarea3, sinNada, diaDeFecha('2026-11-04'), false, t).estado, 'plazo');
  assert.equal(vistaPlazo(tarea3, sinNada, diaDeFecha('2026-11-09'), false, t).estado, 'fuera');
  // La 5 es asignada: solo es obligatoria para quien está marcado en el espacio.
  const lista = await cargarAsignacion(CODIGO8, { profesor: 'uidProfesorA0001', leerRemota: async () => ({ tareas: [5] }), escribirClave: () => {} });
  assert.deepEqual(lista, [5]);
  assert.equal(vistaPlazo(tarea5, sinNada, diaDeFecha('2026-11-10'), asignadaAMi(tarea5, lista), t).tipo, 'obligatoria_para_ti');
  assert.equal(vistaPlazo(tarea5, sinNada, diaDeFecha('2026-11-10'), asignadaAMi(tarea5, []), t).tipo, 'repaso');
});

test('la asignación se lee de las asignaciones del espacio; sin profesor conocido, solo la copia', async () => {
  const pedidos = [];
  const anterior = globalThis.fetch;
  globalThis.fetch = async url => { pedidos.push(String(url)); return { ok: true, json: async () => ({ fields: { tareas: { arrayValue: { values: [{ integerValue: '5' }] } } } }) }; };
  try {
    await conAlmacen(async almacen => {
      const espacio = await cargarAsignacion(CODIGO8, { profesor: 'uidProfesorA0001' });
      if (pedidos.length) assert.deepEqual(espacio, [5]);   // sin configuración de Firebase en el entorno de pruebas no se llega a pedir nada
      const antes = pedidos.length;
      assert.equal(await cargarAsignacion('7NPD'), null, 'sin profesor ni copia, nada (tarea 71: ya no hay practicas-asignaciones)');
      almacen.set(claveAsignacion('7NPD'), '[3]');
      assert.deepEqual(await cargarAsignacion('7NPD'), [3], 'con copia, la copia');
      assert.equal(pedidos.length, antes, 'sin profesor no se pregunta a nadie');
    });
  } finally { globalThis.fetch = anterior; }
  if (pedidos.length) assert.match(pedidos[0], /\/practicas-espacios\/uidProfesorA0001\/asignaciones\/K7QMP3XA\?/);
});

test('sin red se sigue con la copia del navegador; sin copia, las prácticas sin tareas', async () => {
  await conAlmacen(almacen => {
    assert.equal(contextoGuardado(CODIGO8), null, 'sin copia no hay nada');
    almacen.set(claveEspacio(CODIGO8), JSON.stringify({ profesor: 'uidProfesorA0001', n: 7, json: JSON.stringify(CONFIG_A) }));
    const c = contextoGuardado('k7qm-p3xa');
    assert.equal(c.profesor, 'uidProfesorA0001');
    assert.deepEqual(c.tareas.map(t => t.id), [1, 2, 3, 4, 5]);
    assert.equal(c.desdeCache, true);
    almacen.set(claveEspacio(CODIGO8), '{roto');
    assert.equal(contextoGuardado(CODIGO8), null, 'una copia rota no vale');
    assert.equal(contextoGuardado('7NPD'), null, 'sin copia de ese código, nada');
  });
});

test('portada.js y semana.js: aceptan códigos de 4 y de 8, mantienen los enlaces de siempre y no tocan la base', () => {
  const semana = readFileSync(new URL('../practicas/semana.js', import.meta.url), 'utf8');
  const portada = readFileSync(new URL('../practicas/portada.js', import.meta.url), 'utf8');
  assert.match(semana, /maxlength="12"/, 'con guion, un código de 8 mide 9');
  assert.match(semana, /await identificar\(texto\)/);
  assert.match(semana, /tareaPorId\(idTarea, tareas\)/);
  assert.match(semana, /cargarAsignacion\(suyo, \{ profesor \}\)/);
  // (P2E, tarea 03: con `previa`, la vista previa de 2.º sin código.)
  assert.match(portada, /seccionesPorUnidad\(fechaISO\(new Date\(\)\), \{ tareas, unidades(, previa)? \}\)/);
  assert.match(portada, /cargarAsignacion\(suyo, \{ profesor \}\)/);
  // Los enlaces de siempre siguen valiendo: t=<id> y c=<código>.
  assert.match(semana, /params\.get\('c'\) \?\? leer\('practicas\.codigo'\)/);
  assert.match(portada, /href="semana\.html\?t=\$\{tarea\.id\}\$\{codigo \? `&c=\$\{codigo\}` : ''\}"/);
});

test('textos del código de 8: sin red y sin tareas, en los dos idiomas', () => {
  for (const idioma of ['es', 'en']) {
    for (const clave of ['espacio_sin_red', 'espacio_sin_tareas', 'entrada_no_existe']) {
      assert.ok(typeof T[idioma][clave] === 'string' && T[idioma][clave].length > 10, `${idioma}.${clave}`);
    }
  }
});

// --- Retos con puntos extra (tarea 205) ------------------------------------------------------

test('reto: erroresTareas comprueba la lista, el tope de 3, el catálogo y que no repita un ★ ni uno de elegir', () => {
  const buena = { id: 9, unidad: 2, titulo: { es: 'a', en: 'b' }, estrella: [['recta', 1]], elegir: [['recta', 2], ['recta', 3]], nElegir: 1 };
  assert.deepEqual(erroresTareas([{ ...buena, reto: [['venn', 1]] }]), []);
  assert.deepEqual(erroresTareas([{ ...buena, reto: [] }]), [], 'un reto vacío es como no tenerlo');
  const mal = reto => erroresTareas([{ ...buena, reto }]).join(' | ');
  assert.match(mal([['recta', 1]]), /recta\/1 está repetido/, 'un ★ no puede ser también reto');
  assert.match(mal([['recta', 3]]), /recta\/3 está repetido/, 'uno de elegir no puede ser también reto');
  assert.match(mal([['venn', 1], ['venn', 1]]), /venn\/1 está repetido/);
  assert.match(mal([['venn', 1], ['venn', 2], ['venn', 3], ['venn', 4]]), new RegExp(`más de ${MAX_RETO} ejercicios de reto`));
  assert.equal(MAX_RETO, 3);
  assert.match(mal([['venn', 9]]), /venn no tiene ejercicio 9/);
  assert.match(mal([['inventada', 1]]), /no está en el catálogo/);
  assert.match(mal('venn'), /«reto» tiene que ser una lista/);
});

test('reto: el extra pesa como un punto normal de la tarea (6 ★ + 4: 1 = 1; 5 ★ + 0: 1 = 2) y suma encima de los 100', () => {
  const diez = { id: 60, titulo: { es: 'x', en: 'x' },
    estrella: Array.from({ length: 6 }, (_, i) => ['divisores', i + 1]), elegir: [['recta', 1], ['recta', 2], ['recta', 3], ['semaforo', 1]], nElegir: 4, reto: [['venn', 1]] };
  const cinco = { id: 61, titulo: { es: 'x', en: 'x' }, estrella: Array.from({ length: 5 }, (_, i) => ['divisores', i + 1]), elegir: [], nElegir: 0, reto: [['venn', 1]] };
  assert.equal(puntosExtra(1, 10), 1);
  assert.equal(puntosExtra(54, 10), 54);
  assert.equal(puntosExtra(1, 5), 2);
  assert.equal(puntosExtra(54, 5), 108);
  assert.equal(puntosExtra(7, 6), 12, 'redondeado: 100 · 7 / 60 = 11,67');
  assert.equal(puntosExtra(0, 10), 0);
  assert.equal(puntosExtra(5, 0), 0, 'sin ejercicios que cuenten no hay peso');

  const todo = { ...Object.fromEntries(diez.estrella.map(([s, n]) => [`${s}/${n}`, hecho()])), ...Object.fromEntries(diez.elegir.map(([s, n]) => [`${s}/${n}`, hecho()])) };
  const conReto = estadoTarea(diez, con({ ...todo, 'venn/1': medias(14, 54) }));
  assert.deepEqual([conReto.base, conReto.extra, conReto.puntos, conReto.maximo, conReto.cumplida], [100, 14, 114, 100, true]);
  assert.equal(conReto.reto[0].puntosReto, 14);
  const terminado = estadoTarea(diez, con({ ...todo, 'venn/1': { puntos: 54, objetivo: 54, aciertos: 4, fallos: 3, terminado: true, dia: 50 } }));
  assert.deepEqual([terminado.extra, terminado.puntos], [54, 154], 'el reto entero: todos sus puntos, sin tope');

  const todoCinco = Object.fromEntries(cinco.estrella.map(([s, n]) => [`${s}/${n}`, hecho()]));
  const deCinco = estadoTarea(cinco, con({ ...todoCinco, 'venn/1': medias(6, 54) }));
  assert.deepEqual([deCinco.base, deCinco.extra, deCinco.puntos], [100, 12, 112]);
});

test('reto: sin empezar da 0; suma aunque la base no esté completa; no cuenta para cumplir, ni fallos, ni día de entrega', () => {
  const tarea = { ...TAREA, reto: [['venn', 1]] };
  const sinReto = estadoTarea(tarea, con({ 'recta/1': hecho() }));
  assert.deepEqual([sinReto.extra, sinReto.puntos, sinReto.base, sinReto.reto[0].empezado], [0, 25, 25, false]);
  assert.equal(RETO_SUMA_SIEMPRE, true);
  const aMedias = estadoTarea(tarea, con({ 'recta/1': hecho(), 'venn/1': medias(6, 54, 5) }));
  // TAREA cuenta 4 ejercicios: cada punto del reto vale 2,5 → 6 puntos = 15.
  assert.deepEqual([aMedias.base, aMedias.extra, aMedias.puntos, aMedias.cumplida, aMedias.fallos], [25, 15, 40, false, 0]);
  const soloReto = estadoTarea(tarea, con({ 'venn/1': { puntos: 6, objetivo: 54, aciertos: 1, fallos: 0, terminado: false, dia: 0 } }));
  assert.deepEqual([soloReto.empezada, soloReto.puntos, soloReto.diaEntrega], [true, 15, 0], 'con solo el reto ya está empezada');
  const cumplida = estadoTarea(tarea, con({ 'recta/1': hecho(0, 40), 'recta/2': hecho(0, 41), 'semaforo/1': hecho(0, 42), 'semaforo/2': hecho(0, 43),
    'venn/1': { puntos: 54, objetivo: 54, aciertos: 4, fallos: 2, terminado: true, dia: 60 } }));
  assert.deepEqual([cumplida.cumplida, cumplida.diaEntrega, cumplida.dia, cumplida.fallos, cumplida.puntos], [true, 43, 43, 0, 100 + 135]);
});

test('reto: una tarea sin reto da exactamente lo de antes (los mismos campos de siempre, extra 0 y base = puntos)', () => {
  const casos = [{}, { 'recta/1': hecho() }, { 'recta/1': medias(5), 'semaforo/2': medias(7) }, { 'recta/1': hecho(), 'recta/2': hecho(2, 44), 'semaforo/1': hecho(), 'semaforo/3': hecho() },
    { 'venn/1': medias(20, 54) }];
  for (const c of casos) {
    const sin = estadoTarea(TAREA, con(c));
    const vacio = estadoTarea({ ...TAREA, reto: [] }, con(c));
    assert.deepEqual(vacio, sin);
    assert.deepEqual([sin.extra, sin.base, sin.reto], [0, sin.puntos, []]);
    assert.ok(sin.puntos <= 100);
  }
});

test('reto: la base abre el ejercicio del reto en el ámbito de la tarea', () => {
  const tarea = { ...TAREA, reto: [['venn', 1]] };
  assert.deepEqual(ambitoDe(50, tarea, 'venn', 1), { tipo: 'tarea', tareaId: 50, semana: 50 });
  assert.deepEqual(ambitoDe(50, TAREA, 'venn', 1), { tipo: 'practica', tareaId: null, semana: null }, 'sin reto, venn 1 no está en la tarea');
});

test('reto: el panel lo lee de la nube de la tarea y la nota pasa de 100; sin reto, todo igual', () => {
  const tarea = { ...TAREA, id: 7, reto: [['venn', 1]] };
  const idDe = slug => practicaPorSlug(slug).id;
  const deNubeTareas = [
    { tarea: 7, practica: idDe('recta'), indice: 0, ej: [hecho(), hecho()] },
    { tarea: 7, practica: idDe('semaforo'), indice: 0, ej: [hecho(), hecho()] },
    { tarea: 7, practica: idDe('venn'), indice: 0, ej: [{ puntos: 54, objetivo: 54, aciertos: 4, fallos: 1, terminado: true, dia: 50 }] },
    { tarea: 7, practica: idDe('venn'), indice: 1, ej: [{ puntos: 14, objetivo: 54, aciertos: 2, fallos: 3, terminado: false, dia: 0 }] },
  ];
  const filas = juntarTareas(['Ana', 'Luis'], [], [], [], [tarea], { deNubeTareas });
  const [ana, luis] = filas.map(f => f.tareas[0]);
  assert.deepEqual([ana.cumplida, ana.base, ana.extra, ana.puntos, ana.nReto, ana.fallos], [true, 100, 135, 235, 1, 0]);
  assert.deepEqual([luis.cumplida, luis.empezada, luis.base, luis.extra, luis.puntos], [false, true, 0, 35, 35]);
  // La misma nube sin el reto en la tarea: los números de siempre.
  const sin = juntarTareas(['Ana', 'Luis'], [], [], [], [{ ...TAREA, id: 7 }], { deNubeTareas }).map(f => f.tareas[0]);
  assert.deepEqual(sin.map(c => [c.puntos, c.base, c.extra, c.nReto, c.empezada]), [[100, 100, 0, 0, true], [0, 0, 0, 0, false]]);
});

test('reto: la página de la semana enseña su sección y la nota «base + extra»; el código de la tarea no lo lleva', () => {
  const semana = readFileSync(new URL('../practicas/semana.js', import.meta.url), 'utf8');
  assert.match(semana, /t\.semana_reto\b/);
  assert.match(semana, /semana_marcador_puntos_reto\(est\.base, est\.maximo, est\.extra\)/);
  assert.match(semana, /width: \$\{Math\.round\(100 \* est\.base/, 'la barra es solo la base, sobre 100');
  assert.doesNotMatch(semana.slice(semana.indexOf('function cajaCodigo'), semana.indexOf('function pintarTarea')), /reto:/, 'codigoTarea no recibe el reto');
  for (const idioma of ['es', 'en']) {
    const t = T[idioma];
    assert.match(t.semana_marcador_puntos_reto(100, 100, 12), /100.*100.*\+ 12.*= 112/);
    assert.doesNotMatch(t.semana_marcador_puntos_reto(80, 100, 0), /=/);
    assert.match(t.semana_reto_ayuda(54), /54/);
    assert.match(t.semana_reto, idioma === 'es' ? /Reto \(opcional\)/ : /Challenge \(optional\)/);
  }
});
