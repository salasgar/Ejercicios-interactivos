// Tiempo activo por ejercicio (tarea 279 del reparto PU2, 2026-12-09): el campo `seg`
// (contador.js: el cronómetro con tope por respuesta y pausa con la página oculta, qué
// se mide y qué no), cómo lo usa la base (base.js), la fusión por máximo (nube.js), el
// tamaño del documento con las reglas de Firestore, y la opción `--tiempos` del informe
// (mediana, percentil 75, ejercicios fuera de rango y alumnos lentos) con datos inventados.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ejercicioNuevo, anotar, sumar, ayudar, empezado, medible, sumarSeg, crearCronometro, TOPE_SEG,
} from '../practicas/_comun/contador.js';
import { fusionarEjercicio, fusionarProgreso, canonico } from '../practicas/_comun/nube.js';
import { practicaPorSlug } from '../practicas/_comun/catalogo.js';
import { codigoAlumno } from '../practicas/_comun/codigos.js';
import { tareaPorId } from '../practicas/_comun/tareas.js';
import {
  percentil, mediana, segMedido, tiemposDeTarea, formatearTiempos, minutos, informesDeTareas, listaDeSiempre, ejerciciosDe,
} from '../herramientas/informe-actividad.mjs';

/** Un reloj de mentira: `t.ms` es «ahora»; `t.pasa(s)` avanza s segundos. */
function relojFalso() {
  const t = { ms: 1_000_000, pasa(s) { t.ms += s * 1000; } };
  return t;
}

// --- El cronómetro -------------------------------------------------------------------------

test('cronómetro: cuenta los segundos entre marcas, redondeados, y vuelve a empezar en cada marca', () => {
  const t = relojFalso();
  const c = crearCronometro({ ahora: () => t.ms });
  assert.equal(c.marcar(), 0, 'parado no cuenta');
  c.arrancar();
  t.pasa(12.4);
  assert.equal(c.marcar(), 12);
  t.pasa(7.6);
  assert.equal(c.marcar(), 8);
  assert.equal(c.marcar(), 0, 'sin tiempo desde la marca anterior');
});

test('cronómetro: tope por respuesta (quien deja la pestaña abierta y se va no suma media hora)', () => {
  const t = relojFalso();
  const c = crearCronometro({ ahora: () => t.ms });
  c.arrancar();
  t.pasa(30 * 60);
  assert.equal(c.marcar(), TOPE_SEG);
  t.pasa(TOPE_SEG - 1);
  assert.equal(c.marcar(), TOPE_SEG - 1, 'justo por debajo del tope, entero');
  t.pasa(25);
  assert.equal(c.marcar(), 25, 'la marca anterior no arrastra nada');
  assert.ok(TOPE_SEG >= 120 && TOPE_SEG <= 300, 'un tope razonable (ver la ENTREGA de la 279)');
});

test('cronómetro: con la página oculta no cuenta; al volver sigue donde iba', () => {
  const t = relojFalso();
  const c = crearCronometro({ ahora: () => t.ms });
  c.arrancar();
  t.pasa(10);
  c.visibilidad(true);           // se va a otra pestaña
  t.pasa(600);
  c.visibilidad(true);           // repetido: no cambia nada
  t.pasa(600);
  c.visibilidad(false);          // vuelve
  t.pasa(5);
  assert.equal(c.marcar(), 15, '10 s antes de irse + 5 s después; los 20 min fuera no cuentan');
  // Oculta al marcar (la respuesta llega con la página oculta: no pasa, pero no rompe).
  t.pasa(4);
  c.visibilidad(true);
  t.pasa(100);
  assert.equal(c.marcar(), 4);
  t.pasa(50);
  assert.equal(c.marcar(), 0, 'sigue oculta: nada');
  c.visibilidad(false);
  t.pasa(3);
  assert.equal(c.marcar(), 3);
});

test('cronómetro: arrancar con la página oculta no cuenta hasta que se ve; parar lo olvida todo', () => {
  const t = relojFalso();
  const c = crearCronometro({ ahora: () => t.ms });
  c.arrancar(true);
  t.pasa(60);
  c.visibilidad(false);
  t.pasa(9);
  assert.equal(c.marcar(), 9);
  t.pasa(40);
  c.parar();
  t.pasa(40);
  assert.equal(c.marcar(), 0, 'parado (fuera del ejercicio): ni lo de antes de parar ni lo de después');
  c.arrancar();
  t.pasa(2);
  assert.equal(c.marcar(), 2, 'arrancar empieza de cero');
});

test('cronómetro: el tope se aplica al total de la respuesta, también con tramos ocultos por medio', () => {
  const t = relojFalso();
  const c = crearCronometro({ ahora: () => t.ms, tope: 120 });
  c.arrancar();
  t.pasa(100);
  c.visibilidad(true);
  t.pasa(1000);
  c.visibilidad(false);
  t.pasa(100);
  assert.equal(c.marcar(), 120);
});

// --- Qué se mide ----------------------------------------------------------------------------

test('seg: no está en el ejercicio nuevo (sin medir no es 0); se crea con la primera respuesta medida', () => {
  const nuevo = ejercicioNuevo();
  assert.equal('seg' in nuevo, false);
  assert.equal(medible(nuevo), true, 'sin empezar: se mide');
  const uno = sumarSeg(anotar(nuevo, true, 100), 14);
  assert.equal(uno.seg, 14);
  assert.equal(medible(uno), true, 'ya se mide: se sigue midiendo');
  assert.equal(sumarSeg(uno, 9.6).seg, 24, 'entero');
  assert.equal(sumarSeg(uno, -3).seg, 14, 'nunca resta');
  assert.equal(nuevo.seg, undefined, 'el de entrada no se toca');
});

test('seg: datos viejos. Empezado o terminado sin seg = no medido (no se mide al retomarlo); sin empezar, sí', () => {
  const aMedias = anotar(anotar(ejercicioNuevo(), true, 90), false, 90);   // guardado antes de la tarea 279
  assert.equal(empezado(aMedias), true);
  assert.equal(medible(aMedias), false, 'retomarlo no puede sumar tiempo como si fuera nuevo');
  const terminado = { ...ejercicioNuevo(1), puntos: 1, aciertos: 1, terminado: true, dia: 90 };
  assert.equal(medible(terminado), false);
  assert.equal(medible({ ...terminado, seg: 300 }), false, 'terminado: lo que venga (repetirlo) ya no se mide');
  assert.equal(medible({ ...ejercicioNuevo(), ayudas: 1 }), false, 'una ayuda ya es empezar');
  assert.equal(medible({ ...ejercicioNuevo(), reinicios: 1 }), false);
  assert.equal(medible({ ...ejercicioNuevo(), seg: 0 }), true, 'abierto con la medida y aún sin respuesta');
  assert.equal(medible(null), true, 'sin nada guardado');
});

test('seg: los reinicios por quedarse sin vidas cuentan (el tiempo sigue sumando y no vuelve a 0)', () => {
  let ej = ejercicioNuevo(10, 2);
  ej = sumarSeg(anotar(ej, false, 100, { vidas: 2 }), 20);
  ej = sumarSeg(anotar(ej, false, 100, { vidas: 2 }), 20);
  assert.equal(ej.reinicios, 1);
  assert.equal(ej.seg, 40);
  assert.equal(medible(ej), true);
  ej = sumarSeg(sumar(ej, 10, 101), 30);
  assert.deepEqual([ej.terminado, ej.seg], [true, 70]);
  ej = sumarSeg(ayudar(ejercicioNuevo()), 12);
  assert.equal(ej.seg, 12, 'el «No lo sé» también marca');
});

// --- La base -----------------------------------------------------------------------------------

test('base: mide en las tres vías de respuesta y en el «No lo sé», arranca al abrir y para al salir', () => {
  const base = readFileSync(new URL('../practicas/_comun/base.js', import.meta.url), 'utf8');
  const arranque = base.slice(base.indexOf('export function arrancar('));
  // Las respuestas (responder e intentoFallido pasan por anotarRespuesta), las sumas y las ayudas.
  assert.match(arranque, /actual\.sesion = conTiempo\(anotar\(actual\.sesion, acierto,/);
  assert.match(arranque, /actual\.sesion = conTiempo\(sumar\(actual\.sesion, k,/);
  assert.match(arranque, /actual\.sesion = conTiempo\(ayudar\(actual\.sesion\)\)/);
  assert.equal((arranque.match(/actual\.sesion = (anotar|sumar|ayudar)\(/g) ?? []).length, 0, 'ninguna anotación sin tiempo');
  assert.match(arranque, /intentoFallido:[\s\S]*?anotarRespuesta\(false, 0\)/);
  assert.match(arranque, /function registrar\(acierto, pistas\) \{[\s\S]*?anotarRespuesta\(acierto, pistas\)/);
  // Al abrir: solo si no es una repetición y el ejercicio se mide.
  assert.match(arranque, /const medir = !repeticion && medible\(estado\.ej\[n\]\);/);
  assert.match(arranque, /if \(medir\) reloj\.arrancar\(paginaOculta\(\)\); else reloj\.parar\(\);/);
  // Con la página oculta, el reloj se para; fuera del ejercicio, también.
  assert.match(arranque, /addEventListener\('visibilitychange', \(\) => reloj\.visibilidad\(paginaOculta\(\)\)\);/);
  for (const f of ['pintarMenu', 'pintarEntrada', 'salirDelEjercicio']) {
    const cuerpo = arranque.slice(arranque.indexOf(`function ${f}(`), arranque.indexOf(`function ${f}(`) + 200);
    assert.match(cuerpo, /reloj\.parar\(\);/, `${f} para el reloj`);
  }
  // Al terminar el ejercicio deja de medir (lo que siga es repetirlo).
  assert.match(arranque, /function conTiempo\(sig\) \{\s+if \(!actual\.medir\) return sig;\s+const conSeg = sumarSeg\(sig, reloj\.marcar\(\)\);\s+if \(conSeg\.terminado\) \{ actual\.medir = false; reloj\.parar\(\); \}/);
  // Ninguna escritura ni subida nueva: `subir()` sigue llamándose en los mismos sitios.
  assert.equal((arranque.match(/subir\(\);/g) ?? []).length, 3);
});

test('base: seg no viaja en el código de resultado (codigos.js no lo conoce)', () => {
  const codigos = readFileSync(new URL('../practicas/_comun/codigos.js', import.meta.url), 'utf8');
  assert.doesNotMatch(codigos, /\bseg\b/);
});

// --- Fusión ----------------------------------------------------------------------------------

test('fusión: seg es un acumulado (el máximo), en los dos sentidos, también contra documentos viejos sin seg', () => {
  const viejo = anotar(anotar(ejercicioNuevo(), true, 90), true, 90);                 // sin seg
  const nuevo = sumarSeg(anotar(anotar(anotar(ejercicioNuevo(), true, 95), true, 95), true, 95), 61);
  for (const [a, b] of [[viejo, nuevo], [nuevo, viejo]]) {
    const f = fusionarEjercicio(a, b);
    assert.equal(f.seg, 61, 'el lado sin seg no lo borra');
    assert.equal(f.aciertos, 3, 'gana el más avanzado, como siempre');
  }
  // El más avanzado sin seg y el otro con más tiempo: el tiempo no baja.
  const avanzadoSinSeg = { ...viejo, puntos: 8, aciertos: 8 };
  assert.equal(fusionarEjercicio(avanzadoSinSeg, nuevo).seg, 61);
  assert.equal(fusionarEjercicio(nuevo, avanzadoSinSeg).seg, 61);
  // Dos medidos: el máximo, aunque gane el otro.
  const a = sumarSeg({ ...nuevo, puntos: 9, aciertos: 9 }, 0);
  const b = { ...nuevo, seg: 200 };
  assert.equal(fusionarEjercicio(a, b).seg, 200);
  assert.equal(fusionarEjercicio(b, a).seg, 200);
  // Ninguno con seg: no aparece (sigue siendo «no medido»).
  assert.equal('seg' in fusionarEjercicio(viejo, { ...viejo, fallos: 3 }), false);
  // Idempotente y conmutativa con seg.
  const f1 = fusionarProgreso([viejo, b, null], [nuevo, a, nuevo]);
  assert.equal(canonico(fusionarProgreso(f1, [nuevo, a, nuevo])), canonico(f1));
  assert.equal(canonico(fusionarProgreso([nuevo, a, nuevo], [viejo, b, null])), canonico(f1));
});

// --- Tamaño ----------------------------------------------------------------------------------

test('tamaño: la práctica con más ejercicios, todo lleno y con seg enorme, cabe en estado.size() < 4000', () => {
  const reglas = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const limite = Number(reglas.match(/estado\.size\(\) < (\d+)/)[1]);
  assert.equal(limite, 4000);
  const ficha = practicaPorSlug('ortografia');
  assert.equal(ficha.nEjercicios, 11, 'si cambia la más larga, cambia este test');
  const lleno = {
    puntos: 99, objetivo: 99, vidas: 99, racha: 99999, aciertos: 99999, fallos: 99999, rapidos: 99999, reinicios: 99999,
    terminado: false, dia: 1023, repeticiones: 99999, en_aciertos: 99999, en_fallos: 99999, ayudas: 99999, seg: 9999999,
  };
  const estado = JSON.stringify({ v: 1, idioma: 'alterno', ej: Array.from({ length: 11 }, () => lleno) });
  assert.ok(estado.length < limite, `${estado.length} caracteres`);
});

// --- El informe (--tiempos) ------------------------------------------------------------------

test('percentil y mediana: interpolación lineal; vacíos y no números', () => {
  assert.equal(mediana([3, 1, 2]), 2);
  assert.equal(mediana([4, 1, 3, 2]), 2.5);
  assert.equal(percentil([1, 2, 3, 4, 5], 0.75), 4);
  assert.equal(percentil([10, 20], 0.75), 17.5);
  assert.equal(percentil([7], 0.75), 7);
  assert.equal(mediana([]), null);
  assert.equal(mediana([NaN, 5, undefined]), 5);
  assert.equal(minutos(246), '4,1 min');
  assert.equal(minutos(null), '—');
});

test('segMedido: solo terminados con seg > 0 (sin seg o con 0 es «no medido»)', () => {
  assert.equal(segMedido({ terminado: true, seg: 200 }), 200);
  assert.equal(segMedido({ terminado: true, seg: 0 }), null);
  assert.equal(segMedido({ terminado: true }), null);
  assert.equal(segMedido({ terminado: false, seg: 200 }), null, 'sin terminar no dice cuánto cuesta terminarlo');
  assert.equal(segMedido(null), null);
});

/** Tarea inventada: 2 ★ (a ej. 1 y 2), elegir 2 de 3 (b ej. 1-3) y un reto (c ej. 1). */
const TAREA = { id: 7, titulo: { es: 'Tarea de prueba', en: 'Test task' }, estrella: [['a', 1], ['a', 2]], elegir: [['b', 1], ['b', 2], ['b', 3]], nElegir: 2, reto: [['c', 1]] };
const hecho = seg => ({ puntos: 10, objetivo: 10, vidas: 5, racha: 0, aciertos: 10, fallos: 0, reinicios: 0, terminado: true, dia: 100, repeticiones: 0, ...(seg !== undefined && { seg }) });
const aMedias = { puntos: 4, objetivo: 10, vidas: 5, racha: 0, aciertos: 4, fallos: 1, reinicios: 0, terminado: false, dia: 0, repeticiones: 0, seg: 90 };

/** Los documentos de un alumno (índice i) en la tarea: { a: [..], b: [..], c: [..] }. */
const docsDe = (i, porSlug) => Object.entries(porSlug).map(([slug, ej]) => [`t${TAREA.id}--${slug}--${codigoAlumno(i)}`, { ej, actualizado: 1 }]);

test('tiemposDeTarea: mediana y P75 por ejercicio, solo con terminados medidos', () => {
  const docs = new Map([
    ...docsDe(0, { a: [hecho(240), hecho(60)], b: [hecho(300), hecho(300)] }),
    ...docsDe(1, { a: [hecho(300), hecho(120)], b: [hecho(240), null, hecho(180)] }),
    ...docsDe(2, { a: [hecho(), hecho(0)], b: [aMedias] }),                       // nada medido
    ...docsDe(3, { a: [hecho(360), aMedias] }),
  ]);
  const t = tiemposDeTarea({ docs, tarea: TAREA, alumnos: 4 });
  const a1 = t.ejercicios[0];
  assert.deepEqual([a1.slug, a1.n, a1.estrella, a1.medidos, a1.mediana, a1.p75], ['a', 1, true, 3, 300, 330]);
  assert.deepEqual([t.ejercicios[1].medidos, t.ejercicios[1].mediana], [2, 90]);
  assert.deepEqual([t.ejercicios[3].medidos, t.ejercicios[3].mediana], [1, 300]);
  assert.equal(t.ejercicios[5].reto, true);
  assert.equal(t.ejercicios[5].mediana, null);
  // Con menos de 5 medidos por ejercicio no se opina: nada fuera de rango, ningún lento.
  assert.equal(t.referencia, null);
  assert.ok(t.ejercicios.every(e => e.fuera === null));
  // Tarea: alumno 0 (★ 240 + 60, elegir 300 y 300 → 900) y alumno 1 (300 + 120 + 2 × 210 = 840). El 2 no tiene
  // nada medido y el 3 no la ha completado.
  assert.deepEqual(t.tarea, { completas: 2, mediana: 870 });
  assert.deepEqual(t.lentos, []);
});

test('tiemposDeTarea: quien hace más de elegir no sale más lento (nElegir × su media); un ★ sin medir lo deja fuera', () => {
  const docs = new Map([
    ...docsDe(0, { a: [hecho(100), hecho(100)], b: [hecho(100), hecho(200), hecho(300)] }),   // 200 + 2 × 200
    ...docsDe(1, { a: [hecho(100), hecho()], b: [hecho(100), hecho(100)] }),                   // un ★ sin medir
    ...docsDe(2, { a: [hecho(100), hecho(100)], b: [hecho(100), hecho()] }),                   // un elegir sin medir
  ]);
  const t = tiemposDeTarea({ docs, tarea: TAREA, alumnos: 3 });
  assert.deepEqual(t.tarea, { completas: 1, mediana: 600 });
});

test('tiemposDeTarea: ejercicios con más del doble o menos de la mitad de la mediana; alumnos con más del doble', () => {
  // Diez alumnos. Medianas: a1 4 min, a2 4 min, b1 10 min (⬆), b2 1,5 min (⬇), b3 4 min. Referencia: 4 min.
  const docs = new Map();
  for (let i = 0; i < 10; i++) {
    const lento = i === 9 ? 5 : 1;   // el último tarda cinco veces más en todo
    for (const [k, v] of docsDe(i, { a: [hecho(240 * lento), hecho(240 * lento)], b: [hecho(600 * lento), hecho(90 * lento), hecho(240)], c: [hecho(1200)] })) docs.set(k, v);
  }
  const t = tiemposDeTarea({ docs, tarea: TAREA, alumnos: 10, grupos: [{ nombre: '1.º A', desde: 1, hasta: 29 }] });
  assert.equal(t.referencia, 240);
  assert.deepEqual(t.ejercicios.map(e => e.fuera), [null, null, 'mas', 'menos', null, 'mas'], 'el reto se señala pero no entra en la referencia');
  // Tarea por alumno: 480 + 2 × 310 = 1100 (el 10.º: 2400 + 2 × (3000 + 450 + 240) / 3 = 4860).
  assert.equal(t.tarea.completas, 10);
  assert.equal(t.tarea.mediana, 1100);
  assert.deepEqual(t.lentos, [{ numero: 10, codigo: codigoAlumno(9), grupo: '1.º A', seg: 4860 }]);
  const texto = formatearTiempos(t);
  assert.match(texto, /\| b ej\. 1 ⬆ \| 10 \| 10,0 min \| 10,0 min \|/);
  assert.match(texto, /\| b ej\. 2 ⬇ \| 10 \| 1,5 min \|/);
  assert.match(texto, /Tarea entera: mediana \*\*18,3 min\*\* \(10 alumnos/);
  assert.match(texto, /⬆ b ej\. 1 \(10,0 min\); ⬆ c ej\. 1 \(reto\) \(20,0 min\); ⬇ b ej\. 2 \(1,5 min\)/);
  assert.match(texto, /más del doble de la mediana de la tarea \(pueden necesitar ayuda\): 10 \(1\.º A, 81,0 min\)/);
  assert.match(texto, /Solo cuenta lo hecho desde el 2026-12-09/);
  assert.doesNotMatch(texto, /undefined|NaN/);
});

test('tiemposDeTarea: sin alumnos de prueba (n.º ≥ 1000) y, en una tarea asignada, solo los asignados', () => {
  const docs = new Map();
  for (let i = 0; i < 6; i++) for (const [k, v] of docsDe(i, { a: [hecho(60), hecho(60)], b: [hecho(60), hecho(60)] })) docs.set(k, v);
  const lista = [...listaDeSiempre(5), { numero: 1000, codigo: codigoAlumno(5) }];
  assert.equal(tiemposDeTarea({ docs, tarea: TAREA, lista }).ejercicios[0].medidos, 5, 'el 1000 (AJJN) no cuenta');
  const asignaciones = new Map([[codigoAlumno(0), { tareas: [7] }], [codigoAlumno(1), { tareas: [3] }]]);
  assert.equal(tiemposDeTarea({ docs, tarea: { ...TAREA, asignada: true }, lista, asignaciones }).ejercicios[0].medidos, 1);
});

test('sin datos (todo hecho antes de medir): el informe lo dice sin cifras inventadas', () => {
  const docs = new Map(docsDe(0, { a: [hecho(), hecho()], b: [hecho(), hecho()] }));
  const t = tiemposDeTarea({ docs, tarea: TAREA, alumnos: 1 });
  assert.ok(t.ejercicios.every(e => e.medidos === 0 && e.mediana === null));
  const texto = formatearTiempos(t);
  assert.match(texto, /nadie la ha completado todavía con todo medido/);
  assert.match(texto, /Aún no hay ejercicios con datos suficientes/);
  assert.doesNotMatch(texto, /undefined|NaN/);
});

test('informesDeTareas con tiempos: la sección va antes de la fuente y el JSON lleva resumen.tiempos; sin ella, igual que antes', () => {
  const tarea = tareaPorId(1);
  const [slug, n] = tarea.estrella[0];
  const docs = new Map([[`${slug}--${codigoAlumno(0)}`, { ej: Object.assign([], { [n - 1]: hecho(200) }), actualizado: 1 }]]);
  const ahora = Date.UTC(2026, 11, 10, 12);
  const sin = informesDeTareas({ tareas: [tarea], ids: [1], docs, listaFija: listaDeSiempre(3), ahora });
  const con = informesDeTareas({ tareas: [tarea], ids: [1], docs, listaFija: listaDeSiempre(3), ahora, tiempos: true });
  assert.equal(sin[0].resumen.tiempos, undefined);
  assert.doesNotMatch(sin[0].texto, /## Tiempo/);
  const texto = con[0].texto;
  assert.ok(texto.indexOf('## Tiempo') > texto.indexOf('## Alumnos'));
  assert.ok(texto.indexOf('## Tiempo') < texto.indexOf('_Fuente:'));
  assert.equal(texto.replace(/## Tiempo[\s\S]*?\n(?=_Fuente:)/, ''), sin[0].texto, 'lo demás no cambia');
  assert.equal(con[0].resumen.tiempos.ejercicios.length, ejerciciosDe(tarea).length);
  assert.equal(con[0].resumen.tiempos.ejercicios[0].mediana, 200);
  assert.doesNotThrow(() => JSON.stringify(con[0].resumen));
});

test('informe: --tiempos documentado en la cabecera y en el uso', () => {
  const fuente = readFileSync(new URL('../herramientas/informe-actividad.mjs', import.meta.url), 'utf8');
  assert.match(fuente.slice(0, fuente.indexOf('import ')), /--tiempos/);
  assert.match(fuente, /const USO = [^;]*--tiempos/);
});
