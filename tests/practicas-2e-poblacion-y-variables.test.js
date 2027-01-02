// Práctica de 2.º «Población, muestra y variables» (ficha 46 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (la tabla de tipos escrita a mano en este test).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as L from '../practicas/2e-poblacion-y-variables/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-poblacion-y-variables/reserva.js';
import { TX, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-poblacion-y-variables/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3];
const IDIOMAS = ['es', 'en'];

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.2) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// Segundo camino del ej. 2: el tipo de cada variable, escrito a mano.
const TIPO_A_MANO = {
  'el deporte favorito': 'cualitativa', 'el color de los ojos': 'cualitativa', 'el medio de transporte para ir al instituto': 'cualitativa',
  'el código postal': 'cualitativa', 'la marca del móvil': 'cualitativa', 'el lugar de nacimiento': 'cualitativa', 'el grupo sanguíneo': 'cualitativa',
  'el instrumento musical que tocan': 'cualitativa', 'la fruta favorita': 'cualitativa', 'el idioma que hablan en casa': 'cualitativa',
  'el número de hermanos': 'discreta', 'los goles marcados en un partido': 'discreta', 'el número de mascotas': 'discreta',
  'los libros leídos en verano': 'discreta', 'el número de habitaciones de la casa': 'discreta', 'las faltas de ortografía en un dictado': 'discreta',
  'los mensajes recibidos en un día': 'discreta', 'el número de alumnos de cada clase': 'discreta', 'los días de lluvia de cada mes': 'discreta',
  'el número de personas que viven en casa': 'discreta',
  'la estatura': 'continua', 'el peso de la mochila': 'continua', 'el tiempo en correr 100 m': 'continua', 'la temperatura máxima de cada día': 'continua',
  'la distancia de casa al instituto': 'continua', 'la longitud del palmo': 'continua', 'las horas de sueño': 'continua',
  'el agua que bebe cada uno en un día': 'continua', 'el salto de longitud': 'continua', 'la masa de un recién nacido': 'continua',
};

test('ej. 1: cuatro opciones distintas, la correcta es la parte que se pide y ninguna otra la iguala', () => {
  for (const it of generarN(L.generar1, 11)) {
    const e = L.ESTUDIOS[it.estudio];
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.ok(it.opciones.includes(it.pide));
    for (const idioma of IDIOMAS) {
      const textos = it.opciones.map((o, i) => L.etiqueta(it, i, idioma));
      assert.equal(new Set(textos).size, 4, `textos repetidos: ${textos}`);
      assert.equal(L.solucion(it).texto(idioma), e[it.pide][idioma]);
      assert.equal(textos[L.correcta1(it)], e[it.pide][idioma]);
    }
    it.opciones.forEach((o, i) => { if (i !== L.correcta1(it)) assert.equal(L.error1(it, i), `confunde-con-${o}`); });
  }
});

test('ej. 1: salen los 8 estudios con las 5 partes', () => {
  const vistos = new Set(generarN(L.generar1, 1).map(it => `${it.estudio}|${it.pide}`));
  assert.equal(vistos.size, L.ESTUDIOS.length * 5);
});

test('ej. 2: el tipo sale de la tabla escrita a mano y las tres opciones son siempre las mismas', () => {
  assert.equal(L.VARIABLES.length, Object.keys(TIPO_A_MANO).length);
  for (const it of generarN(L.generar2, 12)) {
    const texto = L.textoVariable2(it, 'es');
    assert.ok(TIPO_A_MANO[texto], `variable sin tabla: ${texto}`);
    assert.deepEqual(it.opciones, ['cualitativa', 'discreta', 'continua']);
    assert.equal(it.opciones[L.correcta2(it)], TIPO_A_MANO[texto]);
    assert.equal(L.tipoReal2(it), TIPO_A_MANO[texto]);
    it.opciones.forEach((o, i) => { if (i !== L.correcta2(it)) assert.equal(L.error2(it, i), `${o}-por-${TIPO_A_MANO[texto]}`); });
  }
});

test('ej. 2: nunca sale una variable discutible (edad, nota, precio, talla…)', () => {
  const dudosas = ['la edad', 'la nota de un examen', 'el precio', 'la talla de ropa', 'el número de calzado', 'el sueldo'];
  for (const it of generarN(L.generar2, 13)) assert.ok(!dudosas.includes(L.textoVariable2(it, 'es')));
});

test('ej. 3: método: una situación, tres métodos y solo uno vale', () => {
  const metodos = generarN(L.generar3, 14).filter(it => it.tipo === 'metodo');
  assert.ok(metodos.length > 500);
  for (const it of metodos) {
    const s = L.situacion3(it);
    assert.deepEqual(it.opciones, ['encuesta', 'observacion', 'experimento']);
    assert.equal(it.correcta, s.metodo);
    assert.equal(it.opciones[L.correcta3(it)], s.metodo);
    it.opciones.forEach((o, i) => { if (i !== L.correcta3(it)) assert.equal(L.error3(it, i), `elige-${o}`); });
  }
  const vistos = new Set(metodos.map(it => it.id));
  assert.equal(vistos.size, L.SITUACIONES_METODO.length);
  for (const m of ['encuesta', 'observacion', 'experimento']) assert.ok(L.SITUACIONES_METODO.some(s => s.metodo === m), m);
});

test('ej. 3: muestras: una buena al azar y grande, y tres sesgadas; cotas de tamaño creíbles', () => {
  for (const m of L.MUESTRAS) {
    assert.ok(m.n >= 20 && m.n / m.N >= 0.03 && m.n / m.N <= 0.1, `muestra buena ${m.id}: ${m.n} de ${m.N}`);
    assert.ok(m.chico <= 5 && m.chico / m.N <= 0.02, `muestra pequeña ${m.id}`);
    assert.ok(m.quiere.es.includes(String(m.N)) && m.quiere.en.includes(String(m.N)), `la población ${m.N} no sale en el texto de ${m.id}`);
    assert.ok(m.ok(m.n).es.includes(String(m.n)) && m.pocos(m.chico).es.includes(String(m.chico)));
  }
  const muestras = generarN(L.generar3, 15).filter(it => it.tipo === 'muestra');
  assert.ok(muestras.length > 500);
  for (const it of muestras) {
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.deepEqual([...it.opciones].sort(), ['conv', 'grupo', 'ok', 'pocos']);
    for (const idioma of IDIOMAS) assert.equal(new Set(it.opciones.map(o => L.etiqueta3(it, o, idioma))).size, 4);
    assert.equal(it.opciones[L.correcta3(it)], 'ok');
    const malos = it.opciones.map((o, i) => [o, i]).filter(([o]) => o !== 'ok');
    for (const [o, i] of malos) assert.equal(L.error3(it, i), L.ERRORES_MUESTRA[o]);
    const buena = L.etiqueta3(it, 'ok', 'es'), pocos = L.etiqueta3(it, 'pocos', 'es');
    assert.ok(/al azar/.test(buena) && /al azar/.test(pocos));
    assert.ok(!/al azar/.test(L.etiqueta3(it, 'grupo', 'es')) && !/al azar/.test(L.etiqueta3(it, 'conv', 'es')));
  }
  assert.equal(new Set(muestras.map(it => it.id)).size, L.MUESTRAS.length);
});

test('ej. 3: preguntas: una neutra y tres sesgadas, todas distintas', () => {
  const preguntas = generarN(L.generar3, 16).filter(it => it.tipo === 'pregunta');
  assert.ok(preguntas.length > 500);
  for (const it of preguntas) {
    assert.deepEqual([...it.opciones].sort(), ['dirigida', 'doble', 'ok', 'vaga']);
    for (const idioma of IDIOMAS) assert.equal(new Set(it.opciones.map(o => L.etiqueta3(it, o, idioma))).size, 4);
    assert.equal(it.opciones[L.correcta3(it)], 'ok');
    it.opciones.forEach((o, i) => { if (o !== 'ok') assert.equal(L.error3(it, i), L.ERRORES_PREGUNTA[o]); });
  }
  for (const q of L.PREGUNTAS) {
    assert.equal((q.ok.es.match(/¿/g) ?? []).length, 1);
    assert.ok(!/ y cuántos| y cuántas/.test(q.ok.es) && !/ and how many/.test(q.ok.en), 'la pregunta buena no puede ser doble');
    assert.ok(/ y /.test(q.doble.es) && /(and|,)/.test(q.doble.en));
  }
  assert.equal(new Set(preguntas.map(it => it.id)).size, L.PREGUNTAS.length);
});

test('variedad: ningún ítem en más del 10 % de 3000', () => {
  for (const [ej, min] of [[1, 40], [2, 30], [3, 20]]) {
    variedad(generarN(GEN[ej], 40 + ej), it => L.huellaDe(ej, it), min, 0.1, 0.2);
  }
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const e of ERRORES_CON_PISTA) {
    assert.ok(errorValido(e), e);
    assert.ok(L.nombreError(e)?.es && L.nombreError(e)?.en, `sin nombre: ${e}`);
    assert.ok(pistaDe(e)?.es && pistaDe(e)?.en, `sin pista: ${e}`);
  }
  for (const ej of [1, 2, 3]) for (const it of generarN(GEN[ej], 50 + ej, 500)) {
    it.opciones.forEach((_, i) => { if (i !== L.correcta(it)) assert.ok(ERRORES_CON_PISTA.includes(L.errorDe(it, i)), L.errorDe(it, i)); });
  }
});

test('los enunciados, las opciones y las introducciones salen limpios en es y en', () => {
  for (const ej of [1, 2, 3]) {
    for (const it of generarN(GEN[ej], 60 + ej, 400)) for (const idioma of IDIOMAS) {
      assert.ok(limpio(enunciadoDe(ej, it, idioma)), enunciadoDe(ej, it, idioma));
      assert.ok(limpio(it.opciones.map((_, i) => L.etiqueta(it, i, idioma)).join()));
    }
    assert.ok(TX[`ej${ej}`].introduccion.es && TX[`ej${ej}`].introduccion.en);
    assert.ok(limpio((TX[`ej${ej}`].introduccion.es + TX[`ej${ej}`].introduccion.en).replaceAll('×', ' ')));
    assert.ok(TX.ejercicios[ej - 1].nombre.en && TX.ejercicios[ej - 1].detalle.en);
  }
});

test('el enunciado no da la respuesta del ej. 3 (ni la de método, ni el nombre de la pregunta buena)', () => {
  for (const it of generarN(L.generar3, 17, 600)) for (const idioma of IDIOMAS) {
    const enun = enunciadoDe(3, it, idioma);
    if (it.tipo === 'metodo') assert.ok(!new RegExp(L.NOMBRE_METODO[it.correcta][idioma], 'i').test(enun), enun);
    if (it.tipo === 'pregunta') assert.ok(!enun.includes(L.etiqueta3(it, 'ok', idioma)), enun);
  }
});

test('reserva: sin casos de hoja ni de examen', () => {
  assert.ok(HUELLAS_EXAMEN instanceof Set && Array.isArray(CASOS_HOJA));
  assert.equal(HUELLAS_EXAMEN.size + CASOS_HOJA.length, 0);
  for (const ej of [1, 2, 3]) for (const it of generarN(GEN[ej], 70 + ej, 500)) assert.equal(L.esReservado(ej, it), false);
});

// Revisión de la tarea 83 (P2E): «¿Qué pregunta da datos sin empujar la respuesta?» también la cumplían la pregunta doble y
// la vaga (ninguna de las dos empuja): había tres respuestas buenas. Ahora se pide la que cumple las tres condiciones.
test('ej. 3: la consigna de las preguntas pide las tres condiciones, no solo «sin empujar»', () => {
  for (const it of generarN(L.generar3, 8301).filter(x => x.tipo === 'pregunta')) {
    const es = enunciadoDe(3, it, 'es'), en = enunciadoDe(3, it, 'en');
    assert.match(es, /clara, neutra y pregunta una sola cosa/);
    assert.match(en, /clear, neutral and asks only one thing/);
    assert.doesNotMatch(es + en, /sin empujar|does not push/);
  }
});

// Revisión de la tarea 83 (P2E): «45 students chosen at random from every year» se leía como 45 por curso (y «3 … from
// every year», como 3 por curso), pero el español dice «de todos los cursos» (45 en total) y el «No lo sé», «only 3 out of
// 900». Ninguna muestra en inglés dice «every year» ni «each year».
test('ej. 3: en inglés, el tamaño de la muestra se lee como total (sin «from every year»)', () => {
  for (const m of L.MUESTRAS) {
    for (const k of ['ok', 'pocos']) assert.doesNotMatch(m[k](m.n).en, /\b(every|each) year\b/, `${m.id}.${k}`);
  }
});
