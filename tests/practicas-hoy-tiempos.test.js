// Los tiempos (tarea 279) en la pestaña «Hoy» del panel (tarea 282 del reparto PU2): `calcularHoy`
// devuelve `tiempos` con los mismos documentos, sin los alumnos de prueba y con nombres para los lentos.
// Datos y códigos inventados.

import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularHoy } from '../practicas/profesor-hoy.js';
import { claveDocumento } from '../herramientas/informe-actividad.mjs';
import { codigoAlumno } from '../practicas/_comun/codigos.js';

const AHORA = Date.UTC(2026, 11, 14, 19, 30);
const TAREA = {
  id: 77, unidad: 2, titulo: { es: 'Tarea de prueba', en: 'Test task' }, hasta: '2026-12-20',
  estrella: [['recta', 1]], elegir: [['semaforo', 1]], nElegir: 1,
};
const hecho = seg => ({ puntos: 10, objetivo: 10, vidas: 5, racha: 0, aciertos: 10, fallos: 0, reinicios: 0, terminado: true, dia: 100, repeticiones: 0, ...(seg !== undefined && { seg }) });
const crudo = (codigo, slug, ejs) => ({ id: claveDocumento(TAREA, slug, codigo), estado: JSON.stringify({ ej: ejs }), actualizado: AHORA - 1000 });
const alumnos = n => Array.from({ length: n }, (_, i) => ({ n: i + 1, nombre: `Alumno ${i + 1}`, codigo: codigoAlumno(i) }));

function documentosDe(lista, segDe) {
  const docs = [];
  lista.forEach((a, i) => {
    docs.push(crudo(a.codigo, 'recta', [hecho(segDe(i))]));
    docs.push(crudo(a.codigo, 'semaforo', [hecho(segDe(i))]));
  });
  return { 'progreso-libre': [], 'progreso-tareas': docs, asignaciones: [] };
}

test('calcularHoy: devuelve los tiempos de la tarea con los mismos documentos', () => {
  const lista = alumnos(6);
  const hoy = calcularHoy({ tareas: [TAREA], alumnos: lista, documentos: documentosDe(lista, () => 120), ahora: AHORA });
  assert.equal(hoy.tiempos.ejercicios.length, 2);
  assert.deepEqual([hoy.tiempos.ejercicios[0].medidos, hoy.tiempos.ejercicios[0].mediana], [6, 120]);
  assert.equal(hoy.tiempos.tarea.completas, 6);
  assert.equal(hoy.tiempos.tarea.mediana, 240);
});

test('calcularHoy: los lentos llevan nombre y los alumnos de prueba no cuentan', () => {
  const lista = [...alumnos(6), { n: 1000, nombre: 'Prueba', codigo: 'AJJN' }];
  const hoy = calcularHoy({ tareas: [TAREA], alumnos: lista, documentos: documentosDe(lista, i => (i === 2 ? 900 : 100)), ahora: AHORA });
  assert.equal(hoy.tiempos.tarea.completas, 6, 'el 1000 no entra');
  assert.deepEqual(hoy.tiempos.lentos.map(a => [a.numero, a.nombre]), [[3, 'Alumno 3']]);
});

test('calcularHoy: una tarea sin seg da medianas null y nadie lento', () => {
  const lista = alumnos(6);
  const hoy = calcularHoy({ tareas: [TAREA], alumnos: lista, documentos: documentosDe(lista, () => undefined), ahora: AHORA });
  assert.ok(hoy.tiempos.ejercicios.every(e => e.mediana === null && e.medidos === 0));
  assert.equal(hoy.tiempos.tarea.mediana, null);
  assert.deepEqual(hoy.tiempos.lentos, []);
});
