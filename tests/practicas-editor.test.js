// Editor de tareas del panel (tarea 67 del reparto PU2; DISENO.md, D.5): ids, duplicar,
// bloqueo desde `desde`, avisos antes de guardar, plantilla, fechas de unidad.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  siguienteId, tareaNueva, duplicarTarea, estaBloqueada, conservarSiBloqueada, guardarTarea,
  ponerFechaUnidad, cargarPlantilla, tareasPorUnidad, ejerciciosDeUnidad, tareaDeFormulario,
  avisosDeTarea, resumenTarea,
} from '../practicas/profesor-tareas.js';
import { erroresConfig, configPlantilla, configAJSON, configDeJSON, MAX_ESTRELLA, MAX_ELEGIR } from '../practicas/_comun/tareas.js';
import { CATALOGO, UNIDADES } from '../practicas/_comun/catalogo.js';

const vacia = () => ({ unidades: [], tareas: [] });
const bien = (extra = {}) => ({
  id: 1, unidad: 2, titulo: { es: 'Una', en: 'One' },
  estrella: [['semaforo', 1], ['recta', 1]], elegir: [['semaforo', 2], ['recta', 2], ['recta', 3]], nElegir: 2, ...extra,
});

test('los ids: el mayor + 1, y el 1 en una configuración vacía', () => {
  assert.equal(siguienteId([]), 1);
  assert.equal(siguienteId([{ id: 3 }, { id: 11 }, { id: 4 }]), 12);
  const c = { ...vacia(), tareas: [bien({ id: 7 })] };
  assert.equal(tareaNueva(c, 1).id, 8);
  assert.equal(tareaNueva(c, 1).unidad, 1);
});

test('duplicar: id nuevo, sin fechas ni asignada, ejercicios iguales y independientes', () => {
  const c = { ...vacia(), tareas: [bien({ id: 5, desde: '2026-10-01', hasta: '2026-10-05', asignada: true })] };
  const copia = duplicarTarea(c, 5);
  assert.equal(copia.id, 6);
  assert.equal(copia.desde, undefined);
  assert.equal(copia.hasta, undefined);
  assert.equal(copia.asignada, undefined);
  assert.deepEqual(copia.estrella, c.tareas[0].estrella);
  assert.match(copia.titulo.es, /\(copia\)$/);
  copia.estrella.push(['raiz', 1]);
  assert.equal(c.tareas[0].estrella.length, 2);
  assert.equal(duplicarTarea(c, 99), null);
});

test('una tarea se bloquea desde su día de comienzo (el mismo día ya), no antes ni sin fecha', () => {
  assert.equal(estaBloqueada(bien({ desde: '2026-10-20' }), '2026-10-19'), false);
  assert.equal(estaBloqueada(bien({ desde: '2026-10-20' }), '2026-10-20'), true);
  assert.equal(estaBloqueada(bien({ desde: '2026-10-20' }), '2026-12-01'), true);
  assert.equal(estaBloqueada(bien(), '2026-12-01'), false);
});

test('bloqueada: el título y las fechas cambian, los ejercicios no', () => {
  const original = bien({ desde: '2026-10-01', hasta: '2026-10-09' });
  const editada = { ...original, titulo: { es: 'Otro', en: 'Other' }, hasta: '2026-10-12', estrella: [['raiz', 1]], elegir: [], nElegir: 0 };
  const r = conservarSiBloqueada(original, editada, '2026-10-05');
  assert.equal(r.titulo.es, 'Otro');
  assert.equal(r.hasta, '2026-10-12');
  assert.deepEqual(r.estrella, original.estrella);
  assert.deepEqual(r.elegir, original.elegir);
  assert.equal(r.nElegir, 2);
  // Sin empezar, todo cambia.
  assert.deepEqual(conservarSiBloqueada(original, editada, '2026-09-30').estrella, [['raiz', 1]]);
});

test('guardarTarea sustituye por id o añade, sin tocar la configuración original', () => {
  const c = { ...vacia(), tareas: [bien()] };
  const a = guardarTarea(c, bien({ titulo: { es: 'Cambiada', en: 'Changed' } }));
  assert.equal(a.tareas.length, 1);
  assert.equal(a.tareas[0].titulo.es, 'Cambiada');
  assert.equal(c.tareas[0].titulo.es, 'Una');
  assert.equal(guardarTarea(c, bien({ id: 2 })).tareas.length, 2);
});

test('fechas de unidad: se ponen, se sustituyen y se quitan', () => {
  let c = ponerFechaUnidad(vacia(), 2, '2026-10-13');
  c = ponerFechaUnidad(c, 1, '2026-09-14');
  assert.deepEqual(c.unidades, [{ n: 1, desde: '2026-09-14' }, { n: 2, desde: '2026-10-13' }]);
  c = ponerFechaUnidad(c, 2, '2026-10-20');
  assert.equal(c.unidades.find(u => u.n === 2).desde, '2026-10-20');
  assert.equal(ponerFechaUnidad(c, 1, '').unidades.length, 1);
  assert.deepEqual(erroresConfig(ponerFechaUnidad(vacia(), 2, '2026-02-30')).length > 0, true);
});

test('la plantilla: sin tareas las sustituye; con tareas las añade con ids nuevos', () => {
  const sin = cargarPlantilla(vacia());
  assert.equal(sin.sustituye, true);
  assert.deepEqual(erroresConfig(sin.config), []);
  assert.equal(sin.config.tareas.length, configPlantilla().tareas.length);

  const mia = bien({ id: 3 });
  const con = cargarPlantilla({ unidades: [{ n: 2, desde: '2026-10-20' }], tareas: [mia] });
  assert.equal(con.sustituye, false);
  assert.equal(con.config.tareas[0], mia);
  assert.equal(con.config.tareas.length, 1 + configPlantilla().tareas.length);
  const ids = con.config.tareas.map(t => t.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(Math.min(...ids.slice(1)), 4);
  assert.deepEqual(con.config.unidades, [{ n: 2, desde: '2026-10-20' }]);
  assert.deepEqual(erroresConfig(con.config), []);
});

test('tareasPorUnidad sigue el orden de UNIDADES y deja vacías las que no tienen tareas', () => {
  const g = tareasPorUnidad({ ...vacia(), tareas: [bien({ id: 1, unidad: 2 }), bien({ id: 2, unidad: 1 })] });
  assert.deepEqual(g.map(x => x.unidad.n), UNIDADES.map(u => u.n));
  assert.deepEqual(g.map(x => x.tareas.length), [1, 1, 0, 0, 0, 0, 0, 0]);
});

// --- Vistas del panel (reparto P2E, tarea 06; docs/diseno-curso-2eso.md, §9) ---

test('tareasPorUnidad sin vista (o con null) es la de siempre; con la de 2.º, las nueve en orden de numero; con p1, la 20', async () => {
  const { vistaPorId } = await import('../practicas/_comun/cursos.js');
  const { UNIDADES_2 } = await import('../practicas/_comun/catalogo.js');
  const c = { ...vacia(), tareas: [bien({ id: 1, unidad: 2 }), bien({ id: 2, unidad: 22 }), bien({ id: 3, unidad: 20 }), bien({ id: 4, unidad: 21 })] };
  assert.deepEqual(tareasPorUnidad(c, null), tareasPorUnidad(c));
  assert.deepEqual(tareasPorUnidad(c, vistaPorId('1')).map(x => x.unidad.n), UNIDADES.map(u => u.n));
  const dos = tareasPorUnidad(c, vistaPorId('2'));
  assert.deepEqual(dos.map(x => x.unidad.n), [...UNIDADES_2].sort((a, b) => a.numero - b.numero).map(u => u.n));
  assert.equal(dos.length, 9);
  assert.deepEqual(dos.find(x => x.unidad.n === 21).tareas.map(t => t.id), [4]);
  assert.deepEqual(dos.find(x => x.unidad.n === 22).tareas.map(t => t.id), [2]);
  const p1 = tareasPorUnidad(c, vistaPorId('p1'));
  assert.deepEqual(p1.map(x => [x.unidad.n, x.tareas.map(t => t.id)]), [[20, [3]]]);
});

test('ejercicios por curso: la 20 sin propios y solo con 1.º para añadir; las unidades de 1.º, como siempre', async () => {
  const { practicasDeUnidad, retosDeOtraUnidad, hayPlantilla, nombreUnidad, laUnidad } = await import('../practicas/profesor-tareas.js');
  const { vistaPorId } = await import('../practicas/_comun/cursos.js');
  const { cursoDePractica, UNIDAD_PENDIENTES_1, UNIDADES_2 } = await import('../practicas/_comun/catalogo.js');
  assert.deepEqual(practicasDeUnidad(20), []);
  const deUnaPendiente = retosDeOtraUnidad({ ...bien({ unidad: 20 }), estrella: [], elegir: [], nElegir: 0 });
  assert.ok(deUnaPendiente.length > 0 && deUnaPendiente.every(e => cursoDePractica(e.practica) === 1));
  // Las de 1.º: lo mismo que antes del cambio (las suyas y las transversales; aún no hay ninguna práctica de 2.º).
  for (const u of UNIDADES) {
    const disponibles = CATALOGO.filter(p => p.disponible);
    const antes = [...disponibles.filter(p => p.unidad === u.n), ...disponibles.filter(p => p.transversal && p.unidad !== u.n)];
    assert.deepEqual(practicasDeUnidad(u.n).map(p => p.slug), antes.map(p => p.slug), `unidad ${u.n}`);
  }
  assert.equal(hayPlantilla(null), true);
  assert.equal(hayPlantilla(vistaPorId('1')), true);
  assert.equal(hayPlantilla(vistaPorId('2')), false);
  assert.equal(hayPlantilla(vistaPorId('p1')), false);
  assert.equal(nombreUnidad(UNIDADES[2]), `Unidad 3 · ${UNIDADES[2].titulo.es}`, 'las de 1.º, como siempre');
  assert.match(nombreUnidad(UNIDADES_2.find(u => u.n === 21)), /^2\.º · Unidad 1 · /);
  assert.equal(nombreUnidad(UNIDAD_PENDIENTES_1), UNIDAD_PENDIENTES_1.titulo.es);
  assert.equal(laUnidad(4), 'la unidad 4');
  assert.equal(laUnidad(22), 'la unidad 2 de 2.º');
});

test('ejerciciosDeUnidad: las prácticas disponibles de esa unidad y, detrás, las transversales; sin la plantilla', () => {
  const transversales = CATALOGO.filter(p => p.transversal && p.disponible);
  assert.ok(transversales.some(p => p.slug === 'ortografia'));
  for (const u of UNIDADES) {
    const lista = ejerciciosDeUnidad(u.n);
    const propias = CATALOGO.filter(p => p.unidad === u.n && p.disponible);
    const ajenas = transversales.filter(p => p.unidad !== u.n);
    // Sin los `ocultos` del catálogo (retirados, solo para las tareas que ya los llevan).
    assert.equal(lista.length, [...propias, ...ajenas].reduce((s, p) => s + p.nEjercicios - (p.ocultos?.length ?? 0), 0));
    assert.ok(lista.every(e => (e.practica.unidad === u.n || e.practica.transversal) && e.slug !== 'plantilla'));
    // Cada ejercicio una sola vez, y las transversales de otra unidad al final.
    assert.equal(new Set(lista.map(e => `${e.slug}/${e.n}`)).size, lista.length);
    const primeraAjena = lista.findIndex(e => e.practica.unidad !== u.n);
    if (primeraAjena >= 0) assert.ok(lista.slice(primeraAjena).every(e => e.practica.transversal));
  }
  // La ortografía, en una tarea de la U4 (el ★ semanal de la tarea 121).
  assert.ok(ejerciciosDeUnidad(4).some(e => e.slug === 'ortografia' && e.n === 5));
  assert.equal(ejerciciosDeUnidad(null).length, 0);
});

test('una tarea de la U4 con la ortografía como ★ se guarda sin avisos', () => {
  const t = {
    id: 20, unidad: 4, titulo: { es: 'U4 · Semana 1', en: 'U4 · Week 1' }, desde: '2026-12-14', hasta: '2026-12-17',
    estrella: [['que-fraccion', 1], ['ortografia', 5]], elegir: [['que-fraccion', 2], ['que-fraccion', 3]], nElegir: 1,
  };
  assert.deepEqual(avisosDeTarea(vacia(), t), []);
});

test('tareaDeFormulario separa ★ y a elegir, recorta el título y acota nElegir', () => {
  const marcas = [
    { slug: 'semaforo', n: 1, tipo: 'estrella' }, { slug: 'semaforo', n: 2, tipo: '' },
    { slug: 'recta', n: 1, tipo: 'elegir' }, { slug: 'recta', n: 2, tipo: 'elegir' },
  ];
  const base = { id: 4 };
  const t = tareaDeFormulario(base, { tituloEs: '  Hola ', tituloEn: 'Hi', unidad: 2, desde: '', hasta: '2026-11-01', asignada: false, nElegir: 9, marcas });
  assert.deepEqual(t, { id: 4, unidad: 2, titulo: { es: 'Hola', en: 'Hi' }, hasta: '2026-11-01', estrella: [['semaforo', 1]], elegir: [['recta', 1], ['recta', 2]], nElegir: 2 });
  assert.equal(tareaDeFormulario(base, { tituloEs: 'a', tituloEn: 'b', unidad: 1, desde: '', hasta: '', asignada: true, nElegir: NaN, marcas }).nElegir, 0);
  assert.equal(tareaDeFormulario(base, { tituloEs: 'a', tituloEn: 'b', unidad: 1, desde: '', hasta: '', asignada: true, nElegir: -3, marcas }).asignada, true);
});

test('avisos antes de guardar: título, topes, repetidos, plazo anterior al comienzo, sin nada', () => {
  const c = vacia();
  assert.deepEqual(avisosDeTarea(c, bien()), []);
  assert.ok(avisosDeTarea(c, bien({ titulo: { es: '', en: 'x' } })).some(a => /título en español/.test(a)));
  assert.ok(avisosDeTarea(c, bien({ titulo: { es: 'x', en: '' } })).some(a => /inglés/.test(a)));
  assert.ok(avisosDeTarea(c, bien({ desde: '2026-10-10', hasta: '2026-10-05' })).some(a => /anterior/.test(a)));
  assert.ok(avisosDeTarea(c, bien({ estrella: [['semaforo', 1], ['semaforo', 1]], elegir: [], nElegir: 0 })).some(a => /repetido/.test(a)));
  assert.ok(avisosDeTarea(c, bien({ estrella: [], elegir: [], nElegir: 0 })).some(a => /no pide nada/.test(a)));
  const muchos = ejerciciosDeUnidad(1).map(e => [e.slug, e.n]);
  assert.ok(muchos.length > MAX_ESTRELLA + MAX_ELEGIR - 1);
  assert.ok(avisosDeTarea(c, bien({ estrella: muchos.slice(0, MAX_ESTRELLA + 1), elegir: [], nElegir: 0 })).some(a => /más de 10/.test(a)));
  assert.ok(avisosDeTarea(c, bien({ estrella: [], elegir: muchos.slice(0, MAX_ELEGIR + 1), nElegir: 1 })).some(a => /más de 15/.test(a)));
});

test('los avisos de una tarea no arrastran los errores de otra tarea ya guardada', () => {
  const rota = bien({ id: 1, hasta: '2026-01-01', desde: '2026-02-01' });
  const c = { ...vacia(), tareas: [rota] };
  assert.deepEqual(avisosDeTarea(c, bien({ id: 2 })), []);
});

test('lo que se guarda vuelve a leerse igual y sin errores', () => {
  const sin = cargarPlantilla(vacia()).config;
  const leida = configDeJSON(configAJSON(sin));
  assert.deepEqual(leida, { unidades: sin.unidades.map(u => ({ n: u.n, desde: u.desde })), tareas: sin.tareas });
  assert.deepEqual(erroresConfig(leida), []);
});

test('el resumen de la lista dice ★, a elegir y fechas', () => {
  assert.equal(resumenTarea(bien()), '2 ★ + 2 de 3 · sin fecha de comienzo');
  assert.equal(resumenTarea(bien({ desde: '2026-10-26', hasta: '2026-10-29', asignada: true })), '2 ★ + 2 de 3 · asignada · desde 26-10 · plazo 29-10');
});
