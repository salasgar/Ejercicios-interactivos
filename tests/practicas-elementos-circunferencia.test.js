// «Elementos de la circunferencia» (PU2 tarea 266): opciones sin ambigüedad (un diámetro es cuerda), figura y
// ítem de acuerdo, ejercicio 3 con exactamente una respuesta, variedad, casos reservados y textos sanos.

import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/elementos-circunferencia/logica.js';
import * as X from '../practicas/elementos-circunferencia/textos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/elementos-circunferencia/reserva.js';

const N = 3000;
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'elementos-circunferencia'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: i % 2 ? 'en' : 'es' }));
};
const dif = (a, b) => { const d = (((a - b) % 360) + 360) % 360; return Math.min(d, 360 - d); };

test('elementos-circunferencia · la práctica declara tres ejercicios y sin sinAyuda', () => {
  assert.equal(practica.ejercicios.length, 3);
  for (const e of practica.ejercicios) { assert.equal(typeof e.explicacion, 'function'); assert.equal(e.sinAyuda, undefined); }
});

test('elementos-circunferencia · ej. 1: nunca «cuerda» con un diámetro; cinco elementos salen; errores con nombre', () => {
  const its = items(ej1, 1);
  const vistos = new Set();
  for (const it of its) {
    vistos.add(it.elemento);
    assert.ok(it.opciones.includes(it.elemento));
    assert.equal(new Set(it.opciones).size, it.opciones.length);
    if (it.elemento === 'diametro') assert.ok(!it.opciones.includes('cuerda'));
    else assert.equal(it.opciones.length, 5);
    L.erroresQue(it).forEach((e, i) => assert.equal(e === null, it.opciones[i] === it.elemento));
    if (it.elemento === 'cuerda') assert.ok(it.distancia >= 0.5 && it.distancia <= 0.7);
    if (it.elemento === 'arco') assert.ok(it.amplitud >= 60 && it.amplitud <= 120);
  }
  assert.deepEqual([...vistos].sort(), [...L.ELEMENTOS].sort());
});

test('elementos-circunferencia · ej. 1: la figura se dibuja y su texto alternativo no da la respuesta', () => {
  for (const it of items(ej1, 2).slice(0, 400)) for (const idioma of ['es', 'en']) {
    const svg = X.figuraQue(it, idioma);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined/.test(svg));
    const html = X.enunciadoQue(it, idioma).toLowerCase();
    for (const e of L.ELEMENTOS) assert.ok(!html.replace(/<svg[\s\S]*?<\/svg>/, '').includes(L.nombreDe(e, idioma)), html);
  }
});

test('elementos-circunferencia · ej. 2: las frases se reparten y cada parte sale en figura y en frase', () => {
  const its = items(ej2, 3);
  for (const t of ['figura', 'frase']) for (const p of ['circunferencia', 'circulo']) assert.ok(its.filter(i => i.tipo === t && i.parte === p).length > N * 0.15, `${t} ${p}`);
  assert.ok(L.BANCO.filter(f => f.parte === 'borde').length >= 6 && L.BANCO.filter(f => f.parte === 'superficie').length >= 6);
  assert.equal(new Set(L.BANCO.map(f => f.id)).size, L.BANCO.length);
  for (const it of its) {
    assert.equal(L.errorCual(it, it.parte), null);
    const otra = it.parte === 'circunferencia' ? 'circulo' : 'circunferencia';
    assert.ok(typeof L.errorCual(it, otra) === 'string');
    const svg = it.tipo === 'figura' ? X.figuraCual(it, 'es') : '';
    assert.ok(!/NaN|undefined/.test(svg));
  }
});

test('elementos-circunferencia · ej. 3: exactamente un elemento cumple; sin diámetro cuando se pide cuerda; letras sin chocar', () => {
  const its = items(ej3, 4);
  for (const it of its) {
    assert.equal(it.elementos.length, 4);
    assert.equal(new Set(it.elementos).size, 4);
    assert.equal(it.elementos.filter(e => L.cumple(e, it.pregunta)).length, 1);
    assert.equal(it.elementos[it.buena], it.pregunta);
    if (it.pregunta === 'cuerda') assert.ok(!it.elementos.includes('diametro'));
    const etq = L.etiquetas(it, 'es');
    assert.equal(new Set(etq).size, 4);
    assert.ok(L.erroresElige(it).every((e, i) => (e === null) === (i === it.buena)));
    const svg = X.figuraElige(it, 'es');
    assert.ok(!/NaN|undefined/.test(svg));
    assert.ok(it.distancia >= 0.5 && it.distancia <= 0.7);
  }
  assert.ok(L.PREGUNTAS.every(p => its.filter(i => i.pregunta === p).length > N * 0.2));
});

test('elementos-circunferencia · ej. 3: las puntas de la figura están separadas al menos 26°', () => {
  for (const it of items(ej3, 5).slice(0, 800)) {
    const h = Math.round(Math.acos(it.distancia) * 180 / Math.PI);
    const puntas = [];
    it.elementos.forEach(e => {
      const a = it.angulos[e];
      if (e === 'radio' || e === 'senuelo-interior') puntas.push(a);
      else if (e === 'diametro' || e === 'senuelo-centro') puntas.push(a, a + 180);
      else if (e === 'cuerda') puntas.push(a - h, a + h);
      else puntas.push(a[0], a[1]);
    });
    for (let i = 0; i < puntas.length; i++) for (let j = i + 1; j < puntas.length; j++) assert.ok(dif(puntas[i], puntas[j]) >= 26, `${i} ${j} ${JSON.stringify(it.angulos)}`);
  }
});

test('elementos-circunferencia · variedad: ningún ítem en más del 10 % por clave', () => {
  for (const [def, s] of [[ej1, 10], [ej2, 11], [ej3, 12]]) {
    const cuenta = new Map();
    for (const it of items(def, s)) cuenta.set(def.clave(it), (cuenta.get(def.clave(it)) ?? 0) + 1);
    assert.ok(Math.max(...cuenta.values()) <= N * 0.1, `${def.nombre.es}: ${Math.max(...cuenta.values())}`);
  }
});

test('elementos-circunferencia · casos reservados: hoja y examen no salen nunca (con listas de prueba)', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.ok(HUELLAS_EXAMEN.size > 0);
  assert.ok(items(ej1, 16).every(it => !L.esReservado(1, L.casoQue(it))));
  const its = items(ej2, 13);
  const caso = L.casoCual(its.find(i => i.tipo === 'frase'));
  CASOS_HOJA.push([2, caso]);
  try {
    assert.ok(L.esReservado(2, caso));
    assert.ok(items(ej2, 14).every(it => L.casoCual(it) !== caso));
  } finally { CASOS_HOJA.pop(); }
  const h = L.huellaDe(1, 'radio:0');
  HUELLAS_EXAMEN.add(h);
  try {
    assert.ok(L.esReservado(1, 'radio:0'));
    assert.ok(items(ej1, 15).every(it => L.casoQue(it) !== 'radio:0'));
  } finally { HUELLAS_EXAMEN.delete(h); }
});

test('elementos-circunferencia · ej. 3: ninguna etiqueta lleva el nombre de lo que se pregunta', () => {
  for (const it of items(ej3, 17)) for (const idioma of ['es', 'en']) {
    for (const t of L.etiquetas(it, idioma)) assert.match(t, /^[A-Z]{2}$/, t);
  }
});

test('elementos-circunferencia · ej. 1: los elementos finos no son el resaltado y la figura cambia', () => {
  const its = items(ej1, 18);
  for (const it of its) {
    assert.ok(!it.extras.includes(it.elemento));
    assert.ok(L.elementosQue(it).includes(it.elemento));
    if (it.elemento !== 'centro') assert.equal(L.elementosQue(it).at(-1), it.elemento);
  }
  assert.ok(its.filter(i => i.extras.length > 0).length > N * 0.5);
  assert.ok(its.filter(i => i.elemento === 'radio').length < N * 0.3);
});

test('elementos-circunferencia · errores con nombre', () => {
  assert.equal(L.errorPor('cuerda', 'diametro'), 'diametro-por-cuerda');
  assert.equal(L.errorPor('cuerda', 'arco'), 'arco-por-cuerda');
});

test('elementos-circunferencia · ej. 2: el feedback no repite la definición dos veces seguidas (revisión de la app, 23-12)', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const it of items(ej2, 81).slice(0, 300)) for (const idioma of ['es', 'en']) {
    const mal = it.parte === 'circulo' ? 'circunferencia' : 'circulo';
    const t = plano(X.feedbackCual(it, mal, idioma));
    assert.equal((t.match(/la línea del borde|the line round the edge/g) ?? []).length, 1, t);
  }
});

test('elementos-circunferencia · el segmento que pasa por el centro no llega por ninguno de los dos lados (revisión de la app, 23-12)', () => {
  const todo = Object.values(X).filter(v => typeof v === 'object').map(v => JSON.stringify(v)).join(' ') + readFileSync(new URL('../practicas/elementos-circunferencia/textos.js', import.meta.url), 'utf8');
  assert.doesNotMatch(todo, /por los dos lados|on both sides/);
});

test('elementos-circunferencia · ej. 3: ningún segmento que sale del centro tacha la letra O (publicación de la U8, 297)', () => {
  for (const it of items(ej3, 297)) {
    for (const e of it.elementos) for (const r of L.rayosDelCentro(e, it.angulos[e])) assert.ok(dif(r, L.ANGULO_O) >= L.HUECO_O, `${e} a ${r}°`);
  }
  // La O va donde dice ANGULO_O: el rótulo del centro, abajo a la izquierda (geometria.js, dirección [-0,6, -1]).
  assert.ok(Math.abs(Math.atan2(-1, -0.6) * 180 / Math.PI + 360 - L.ANGULO_O) < 1);
});

test('elementos-circunferencia · ej. 3: ningún segmento pasa junto a la letra de un punto de dentro (297)', () => {
  const its = items(ej3, 2970);
  for (const it of its) assert.ok(L.letrasLibres(it.elementos, it.angulos, it.distancia), JSON.stringify(it));
  // Sin el filtro, un 8 % de las figuras tenía una letra tachada: el filtro tiene que poder fallar.
  const juntos = { elementos: ['senuelo-interior', 'cuerda'], angulos: { 'senuelo-interior': 0, cuerda: 0 }, distancia: 0.6 };
  assert.equal(L.letrasLibres(juntos.elementos, juntos.angulos, juntos.distancia), false);
});

test('elementos-circunferencia · ej. 3: el texto alternativo solo nombra el arco si lo hay, y los pasos empiezan con mayúscula (297)', () => {
  for (const it of items(ej3, 2971).slice(0, 600)) for (const idioma of ['es', 'en']) {
    const alt = /aria-label="([^"]*)"/.exec(X.figuraElige(it, idioma))[1];
    assert.equal(/\barco\b|\barc\b/.test(alt), it.elementos.includes('arco'), alt);
    const paso1 = /<li>([^<]*)/.exec(X.explicaElige(it, idioma))[1];
    assert.match(paso1, /^[A-ZÁÉÍÓÚ]/, paso1);
  }
});
