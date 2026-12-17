// Ejercicios `ocultos` (catálogo): se retiran a mitad de curso sin romper las tareas ya mandadas.
// El primero, el 3 de «Caza el error» de la U2 («Nombra el error»): JL, 16-12-2026, «no me gusta, elimínalo».
// La tarea 4 de la plantilla lo lleva entre los de elegir y no se toca.

import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOGO, practicaPorSlug, ejercicioOculto, ejerciciosVisibles } from '../practicas/_comun/catalogo.js';
import { TAREAS, tareaPorId, erroresTareas } from '../practicas/_comun/tareas.js';
import { ejerciciosDeUnidad, ejerciciosDelFormulario, retosDeOtraUnidad } from '../practicas/profesor-tareas.js';

test('ocultos: el 3 de «errores» y el de «errores1» están ocultos, y los demás no', () => {
  assert.equal(ejercicioOculto('errores', 3), true);
  assert.equal(ejercicioOculto('errores', 1), false);
  // U1: el 3, «Nombra el error» (JL, 17-12-2026: «no me gusta, quítalo»); la tarea 14 lo lleva entre los de elegir.
  assert.equal(ejercicioOculto('errores1', 3), true);
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores1')), [1, 2, 4]);
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores')), [1, 2]);
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('venn')), [1, 2, 3, 4]);
  // U3: el 2, «¿Qué error es?» (JL, 16-12-2026); la tarea 19 del panel lo lleva como ★.
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores3')), [1, 3]);
  assert.ok(!ejerciciosDeUnidad(3).some(e => e.slug === 'errores3' && e.n === 2));
  // U4: el 1, el 2 y el 3 (JL, 16-12-2026); queda el 4, el tipo test nuevo.
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores4')), [4]);
  // U5: lo mismo (JL, 16-12-2026).
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores5')), [4]);
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores6')), [4]);
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores7')), [4]);
  assert.deepEqual(ejerciciosVisibles(practicaPorSlug('errores8')), [4]);
});

test('ocultos: cada uno es un ejercicio que existe y queda al menos uno visible', () => {
  for (const p of CATALOGO.filter(q => q.ocultos)) {
    assert.ok(p.ocultos.every(n => Number.isInteger(n) && n >= 1 && n <= p.nEjercicios), p.slug);
    assert.ok(ejerciciosVisibles(p).length > 0, p.slug);
  }
});

test('ocultos: la tarea 4, que lo lleva, sigue siendo válida', () => {
  assert.ok(tareaPorId(4, TAREAS).elegir.some(([s, n]) => s === 'errores' && n === 3));
  assert.deepEqual(erroresTareas(TAREAS), []);
});

test('ocultos: el editor no lo ofrece, pero sale (marcado) en la tarea que ya lo lleva', () => {
  assert.ok(!ejerciciosDeUnidad(2).some(e => e.slug === 'errores' && e.n === 3));
  assert.ok(ejerciciosDeUnidad(2).some(e => e.slug === 'errores' && e.n === 2));
  const nueva = { id: 99, unidad: 3, titulo: { es: 'a', en: 'b' }, estrella: [], elegir: [], nElegir: 0 };
  assert.ok(!retosDeOtraUnidad(nueva).some(e => e.slug === 'errores' && e.n === 3), 'tampoco como reto de otra unidad');
  const fila = ejerciciosDelFormulario(tareaPorId(4, TAREAS)).find(e => e.slug === 'errores' && e.n === 3);
  assert.ok(fila?.oculto, 'la tarea 4 lo conserva y el formulario lo marca como retirado');
  assert.ok(!fila.otraUnidad);
});
