// «Clasifica el ángulo» (PU2, tarea 258): la lógica de los tres ejercicios, con 3000 ítems por ejercicio.

import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from '../practicas/_comun/textos.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { claseAngulo, anguloValido, ERRORES_TIPICOS } from '../practicas/_comun/geometria.js';
import * as L from '../practicas/clasifica-angulo/logica.js';
import * as X from '../practicas/clasifica-angulo/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'clasifica-angulo'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: IDIOMAS[i % 2] }));
};
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/[\s  ]+/g, ' ').trim();
const sano = (html, donde) => {
  assert.equal(typeof html, 'string', donde);
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×|∠|trapezoid/, `${donde}: ${plano(html)}`);
};
const entre = (x, min, max, donde) => assert.ok(x >= min && x <= max, `${donde}: ${x}`);
const maximo = (lista, def) => {
  const cuenta = new Map();
  for (const i of lista) cuenta.set(def.clave(i), (cuenta.get(def.clave(i)) ?? 0) + 1);
  for (const [k, v] of cuenta) assert.ok(v / N <= 0.10, `${k}: ${v}`);
};

test('las cinco casillas, fijas y en su orden; la clase de cada medida', () => {
  assert.deepEqual([...L.CLASES], ['agudo', 'recto', 'obtuso', 'llano', 'completo']);
  assert.deepEqual(L.CLASES.map(c => X.CASILLA[c].es), ['Agudo', 'Recto', 'Obtuso', 'Llano', 'Completo']);
  assert.deepEqual(L.CLASES.map(c => X.CASILLA[c].en), ['Acute', 'Right', 'Obtuse', 'Straight', 'Full turn']);
});

test('reservados: los de la hoja salen de las clases con muchas medidas; recto, llano y completo no se pueden apartar', () => {
  for (const g of [75, 160, 25, 100]) assert.equal(L.esReservado(g), true, String(g));
  for (const g of [90, 180, 360, 85, 95]) assert.equal(L.esReservado(g), false, String(g));
});

test('ej. 1: reparto por clases, medida válida, la clase es la de verdad y nada reservado', () => {
  const lista = items(ej1, 258);
  const por = c => lista.filter(i => i.clase === c).length / N;
  entre(por('agudo'), 0.26, 0.34, 'agudo'); entre(por('obtuso'), 0.26, 0.34, 'obtuso');
  entre(por('recto'), 0.11, 0.19, 'recto'); entre(por('llano'), 0.11, 0.19, 'llano'); entre(por('completo'), 0.07, 0.13, 'completo');
  for (const i of lista) {
    assert.ok(anguloValido(i.g, { extremos: true }), String(i.g));
    assert.equal(claseAngulo(i.g), i.clase);
    assert.equal(L.esReservado(i.g), false, `${i.g} reservado`);
    if (i.clase === 'agudo') assert.ok(i.g <= 85 && i.g % 5 === 0);
    if (i.clase === 'obtuso') assert.ok(i.g >= 95 && i.g <= 175);
  }
  const mixtos = lista.filter(i => i.clase === 'agudo' || i.clase === 'obtuso');
  entre(mixtos.filter(i => [80, 85, 95, 170, 175].includes(i.g)).length / mixtos.length, 0.25, 0.50, 'cerca de la frontera');
  entre(lista.filter(i => i.forma === 'numero').length / N, 0.45, 0.55, 'solo el número');
  maximo(lista, ej1);
});

test('ej. 1: textos sanos, con los números, y el id del error', () => {
  for (const idioma of IDIOMAS) for (const item of items(ej1, 259).slice(0, 600)) {
    const enun = X.enunciadoMedida(item, idioma);
    sano(enun, 'ej1 enunciado');
    assert.ok(plano(enun).includes(`${item.g}°`), plano(enun));
    for (const c of L.CLASES) sano(X.feedbackMedida(item, c, idioma), 'ej1 feedback');
  }
  assert.equal(L.errorDe('llano', 'obtuso'), 'llano-por-obtuso');
  assert.equal(L.errorDe('agudo', 'obtuso'), 'agudo-por-obtuso');
  assert.equal(L.errorDe('obtuso', 'agudo'), 'agudo-por-obtuso');
  for (const id of ['llano-por-obtuso', 'recto-por-agudo', 'recto-por-obtuso', 'agudo-por-obtuso', 'completo-por-llano']) assert.ok(ERRORES_TIPICOS[id], id);
});

test('ej. 2: ángulos de 20° a 70° y de 110° a 160°, 2 de cada 3 sin lado horizontal y brazos distintos en la mitad', () => {
  const lista = items(ej2, 260);
  for (const i of lista) {
    assert.equal(claseAngulo(i.g), i.clase);
    if (i.clase === 'agudo') assert.ok(i.g >= 20 && i.g <= 70, String(i.g));
    if (i.clase === 'obtuso') assert.ok(i.g >= 110 && i.g <= 160, String(i.g));
    assert.equal(L.esReservado(i.g), false);
    const horizontal = i.giro % 180 === 0 || (i.g !== 360 && (i.giro + i.g) % 180 === 0);
    assert.equal(horizontal, i.giro === 0, JSON.stringify(i));
  }
  entre(lista.filter(i => i.giro !== 0).length / N, 0.62, 0.72, 'sin lado horizontal');
  entre(lista.filter(i => i.brazos[0] !== i.brazos[1]).length / N, 0.25, 0.55, 'brazos distintos');
  maximo(lista, ej2);
  for (const idioma of IDIOMAS) for (const item of lista.slice(0, 300)) {
    const html = X.enunciadoFigura(item, idioma);
    sano(html, 'ej2 enunciado');
    assert.match(html, /<svg/);
    assert.doesNotMatch(html, /\d°/, 'la figura sin valor no lo dice');
    assert.doesNotMatch(plano(html), /recto|right|agudo|acute|obtuso|obtuse|llano|straight|completo|full turn/i, 'ni la clase');
    for (const c of L.CLASES) sano(X.feedbackFigura(item, c, idioma), 'ej2 feedback');
  }
});

test('ej. 3: cuatro ángulos distintos, exactamente uno de la clase pedida, nunca «completo», un tercio con valor', () => {
  const lista = items(ej3, 261);
  for (const i of lista) {
    assert.equal(i.angulos.length, 4);
    assert.notEqual(i.pedido, 'completo');
    assert.equal(i.angulos.filter(a => claseAngulo(a.g) === i.pedido).length, 1, JSON.stringify(i));
    assert.equal(claseAngulo(i.angulos[i.correcta].g), i.pedido);
    assert.equal(new Set(i.angulos.map(a => a.g)).size, 4);
    for (const a of i.angulos) {
      assert.equal(L.esReservado(a.g), false);
      if (!i.conValor && claseAngulo(a.g) === 'agudo') assert.ok(a.g >= 20 && a.g <= 70);
      if (!i.conValor && claseAngulo(a.g) === 'obtuso') assert.ok(a.g >= 110 && a.g <= 160);
    }
  }
  entre(lista.filter(i => i.conValor).length / N, 0.28, 0.38, 'con valor');
  for (const c of ['agudo', 'recto', 'obtuso', 'llano']) assert.ok(lista.filter(i => i.pedido === c).length / N > 0.15, c);
  maximo(lista, ej3);
  for (const i of lista.slice(0, 300)) assert.ok(new Set(i.angulos.map(a => a.g)).size === 4 && [0, 1, 2, 3].includes(i.correcta));
  for (const idioma of IDIOMAS) for (const item of lista.slice(0, 300)) {
    const html = X.enunciadoCual(item, idioma);
    sano(html, 'ej3 enunciado');
    assert.equal((html.match(/<svg/g) ?? []).length, 4);
    for (let k = 0; k < 4; k++) sano(X.feedbackCual(item, k, idioma), 'ej3 feedback');
  }
});

test('clasifica-angulo · el 40° de la hoja 1 no sale en los ej. 1 y 2, y el inglés no dice «right» suelto', async () => {
  const { generarMedida, generarFigura, CASOS_HOJA } = await import('../practicas/clasifica-angulo/logica.js');
  const { TX, feedbackFigura, feedbackMedida } = await import('../practicas/clasifica-angulo/textos.js');
  assert.ok(CASOS_HOJA.includes(40));
  let n = 0;
  const rng = { azar: () => Math.random(), elegir: l => l[Math.floor(Math.random() * l.length)], barajar: l => [...l].sort(() => Math.random() - 0.5) };
  for (let i = 0; i < 5000; i++) {
    assert.notEqual(generarMedida(rng).g, 40);
    const f = generarFigura(rng);
    assert.notEqual(f.g, 40);
    n++;
    const html = feedbackFigura(f, 'recto', 'en') + feedbackMedida({ ...f, g: f.g }, 'agudo', 'en');
    assert.doesNotMatch(html.replace(/<[^>]+>/g, ' '), /\bis right\b|\bnot right\b|not full turn|is full turn|answer is right/);
  }
  assert.ok(n && TX);
});

test('ejercicio 1: la frase no habla de un dibujo que no se ve (revisión de la app, 23-12)', () => {
  for (const it of items(ej1, 61).filter(i => i.forma === 'frase').slice(0, 300)) {
    for (const idioma of IDIOMAS) assert.doesNotMatch(plano(X.enunciadoMedida(it, idioma)), /dibuj|drew|drawn|picture/, plano(X.enunciadoMedida(it, idioma)));
  }
});

test('reserva (tarea 295, 30-12): el caso de los finales del bloque A también está apartado y no sale', async () => {
  const { HUELLAS_EXAMEN } = await import('../practicas/clasifica-angulo/reserva.js');
  const { huellaCaso } = await import('../practicas/_comun/geometria.js');
  assert.equal(HUELLAS_EXAMEN.size, 3);   // dos del examen 1 y uno de los finales A
  for (const def of [ej1, ej2, ej3]) for (const it of items(def, 71)) {
    for (const g of it.angulos ? it.angulos.map(a => a.g) : [it.g]) assert.ok(!HUELLAS_EXAMEN.has(huellaCaso('angulo', { grados: g })), String(g));
  }
});
