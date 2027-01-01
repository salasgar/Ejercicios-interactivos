// Práctica de 2.º «Métodos de resolución» (ficha 31 del reparto P2E): la lógica se prueba por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (sustituir la solución en el texto de las ecuaciones).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerEcuacion, mayorNumero } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-metodos-sistemas/reserva.js';
import * as L from '../practicas/2e-metodos-sistemas/logica.js';
import {
  TX, OPCIONES, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5, explica1, explica2, explica3, explica4, explica5,
  feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-metodos-sistemas/textos.js';

const N = 3000;
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');

/** Segundo camino: las dos ecuaciones, leídas del texto, se cumplen con la solución y no con otra cercana. */
function comprobarSolucion(it) {
  const s = L.solucionDe(it);
  const eqs = [it.e1, it.e2].map(t => leerEcuacion(t).valor);
  for (const e of eqs) assert.ok(e.esSolucion({ x: s.x, y: s.y }), `${textoDe(it)} no cumple ${e}`);
  assert.equal(s.x.den, 1, 'x no entera');
  assert.equal(s.y.den, 1, 'y no entera');
  assert.ok(Math.abs(s.x.valor()) <= L.COTAS.solucion && Math.abs(s.y.valor()) <= L.COTAS.solucion, 'solución fuera de cota');
  assert.ok(!(s.x.num === 0 && s.y.num === 0));
  const cerca = { x: s.x.sumar(1), y: s.y };
  assert.ok(!eqs.every(e => e.esSolucion(cerca)), 'sistema indeterminado');
}
const textoDe = it => `${it.e1} ; ${it.e2}`;

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * 0.05, `${seguidos} ítems repetidos seguidos`);
}

function cotasDe(it) {
  assert.ok(mayorNumero(it.e1) <= L.COTAS.constante && mayorNumero(it.e2) <= L.COTAS.constante, textoDe(it));
}

function comprobarErrores(it, minimo = 2) {
  const lista = L.errores(it);
  assert.ok(lista.length >= minimo, `solo ${lista.length} errores con nombre en ${textoDe(it)}`);
  const buena = L.solucionDe(it);
  for (const e of lista) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.nombreError(e.id), `sin nombre: ${e.id}`);
    assert.ok(pistaDe(e.id), `sin pista: ${e.id}`);
    assert.ok(!L.mismoPar(e.valor, buena), 'un error vale lo mismo que la buena');
    assert.equal(L.errorPar(it, e.valor), e.id);
  }
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) assert.ok(!L.mismoPar(lista[i].valor, lista[j].valor), 'dos errores valen lo mismo');
  assert.equal(L.errorPar(it, buena), null);
  assert.equal(L.errorPar(it, { x: buena.x.sumar(1000), y: buena.y }), 'otro-error');
}

test('ej. 1: una letra despejada, solución comprobada por sustitución y dentro de las cotas', () => {
  for (const it of generarN(L.generar1, 11)) {
    comprobarSolucion(it);
    cotasDe(it);
    const d = L.datosSustitucion(it);
    assert.ok(d.s && d.o && d.s !== d.o);
    // solo una de las dos está despejada
    const ecs = [it.e1, it.e2].map(t => leerEcuacion(t).valor);
    assert.equal(ecs.filter(e => /^[xy] = /.test(e.aTexto('es'))).length, 1, textoDe(it));
    // al sustituir sale A·o = B con el valor de la solución
    const { A, B } = L.ecuacionSustituida(d);
    assert.ok(A.num !== 0 && A.multiplicar(L.solucionDe(it)[d.o]).equals(B), textoDe(it));
  }
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12, 1000)) comprobarErrores(it);
});

test('ej. 2: la misma letra despejada en las dos, solución comprobada y dentro de las cotas', () => {
  for (const it of generarN(L.generar2, 21)) {
    comprobarSolucion(it);
    cotasDe(it);
    assert.match(it.e1, /^[xy] = /);
    assert.equal(it.e1[0], it.e2[0], textoDe(it));
    const d = L.datosIgualacion(it);
    const A = d.m1.restar(d.m2), B = d.n2.restar(d.n1);
    assert.ok(A.num !== 0 && A.multiplicar(L.solucionDe(it)[d.o]).equals(B), textoDe(it));
  }
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar2, 22, 1000)) comprobarErrores(it);
});

test('ej. 2: los errores se recalculan aparte, con los coeficientes leídos del texto de las ecuaciones', () => {
  const veces = {};
  for (const it of generarN(L.generar2, 23, 800)) {
    // s = m·o + n en cada ecuación, leído de la forma reducida (s − m·o − n = 0)
    const [e1, e2] = [it.e1, it.e2].map(t => leerEcuacion(t).valor.reducida());
    const s = it.e1[0], o = s === 'x' ? 'y' : 'x';
    const m = e => e.coeficiente({ [o]: 1 }).opuesta(), n = e => e.terminoIndependiente().opuesta();
    const A = m(e1).restar(m(e2)), B = n(e2).restar(n(e1));
    const sol = L.solucionDe(it);
    const esperado = {
      'igualar-sumando-constantes': () => n(e2).sumar(n(e1)).dividir(A),
      'igualar-sumando-coeficientes': () => B.dividir(m(e1).sumar(m(e2))),
    };
    for (const e of L.errores(it)) {
      veces[e.id] = (veces[e.id] ?? 0) + 1;
      const v = esperado[e.id];
      if (v) assert.ok(e.valor[o].equals(v()), `${e.id} en ${textoDe(it)}`);
      if (e.id === 'igualar-dividir-al-reves') assert.ok(e.valor[o].equals(A.dividir(B)), textoDe(it));
      assert.ok(e.valor[s].equals(m(e1).multiplicar(e.valor[o]).sumar(n(e1))), `la otra letra de ${e.id}`);
    }
    assert.ok(sol[o].equals(B.dividir(A)));
  }
  for (const id of ['igualar-sumando-constantes', 'igualar-sumando-coeficientes', 'igualar-dividir-al-reves']) assert.ok(veces[id] > 400, `${id}: ${veces[id]}`);
});

test('ej. 3: reducción, el plan elimina la letra y deja A·resto = B con la solución', () => {
  const formas = new Set();
  let multiplican = 0;
  for (const it of generarN(L.generar3, 31)) {
    comprobarSolucion(it);
    cotasDe(it);
    formas.add(it.forma);
    const p = L.planDe(it);
    assert.equal(p.k1 * p.ce1 + p.s * p.k2 * p.ce2, 0, `no elimina la ${p.elim} en ${textoDe(it)}`);
    assert.ok(p.A !== 0);
    const s = L.solucionDe(it);
    assert.ok(s[p.resto].multiplicar(p.A).equals(p.B), textoDe(it));
    assert.ok(Math.abs(p.k1) <= 9 && Math.abs(p.k2) <= 9);
    if (p.k1 > 1 || p.k2 > 1) multiplican++;
  }
  assert.ok(formas.size >= 3, [...formas].join());
  assert.ok(multiplican > N * 0.3 && multiplican < N * 0.9, `multiplican ${multiplican}`);
});

test('ej. 3: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar3, 32, 1500)) { comprobarErrores(it); for (const e of L.errores(it)) vistos.add(e.id); }
  for (const id of ['reduccion-sumar-constantes', 'reduccion-sin-multiplicar-c', 'reduccion-signo-combinar', 'reduccion-sustituir-signo']) assert.ok(vistos.has(id), id);
});

test('ej. 4: los tres métodos por igual y solo sistemas donde uno es claramente el mejor', () => {
  const cuenta = { sustitucion: 0, igualacion: 0, reduccion: 0 };
  for (const it of generarN(L.generar4, 41)) {
    comprobarSolucion(it);
    cotasDe(it);
    cuenta[L.correcta4(it)]++;
    assert.equal(L.correcta4(it), it.metodo);
  }
  for (const k of Object.keys(cuenta)) assert.ok(cuenta[k] > N * 0.28 && cuenta[k] < N * 0.38, `${k}: ${cuenta[k]}`);
});

test('ej. 4: cada opción equivocada tiene su error con nombre y pista; la buena no tiene error', () => {
  for (const it of generarN(L.generar4, 42, 600)) {
    const buena = L.correcta4(it);
    assert.equal(L.error4(it, buena), null);
    for (const otra of L.OPCIONES4.filter(o => o !== buena)) {
      const id = L.error4(it, otra);
      assert.ok(errorValido(id) && L.nombreError(id) && pistaDe(id), id);
    }
  }
  for (const o of L.OPCIONES4) assert.ok(OPCIONES[o].es && OPCIONES[o].en);
  const ids = L.OPCIONES4.flatMap(b => L.OPCIONES4.filter(o => o !== b).map(o => `${b}-dice-${o}`));
  assert.equal(new Set(ids).size, 6);
  for (const id of ids) assert.ok(L.ERRORES_PROPIOS[id], id);
});

test('ej. 5: con paréntesis o con denominadores, solución comprobada y sistema preparado equivalente', () => {
  let parentesis = 0, denominadores = 0;
  for (const it of generarN(L.generar5, 51)) {
    comprobarSolucion(it);
    cotasDe(it);
    assert.ok(L.tieneParentesis(it) || L.tieneDenominadores(it), textoDe(it));
    if (L.tieneParentesis(it)) parentesis++;
    if (L.tieneDenominadores(it)) denominadores++;
    const s = L.solucionDe(it);
    for (const g of L.preparadoDe(it)) {
      assert.ok(Number.isInteger(g.a) && Number.isInteger(g.b) && Number.isInteger(g.c));
      assert.equal(g.a * s.x.valor() + g.b * s.y.valor(), g.c, `preparado mal en ${textoDe(it)}`);
    }
  }
  assert.ok(parentesis > N * 0.3 && denominadores > N * 0.3, `${parentesis} / ${denominadores}`);
});

test('ej. 5: errores con nombre (preparación y reducción) distintos de la buena y reconocibles', () => {
  const vistos = new Set();
  for (const it of generarN(L.generar5, 52, 1500)) { comprobarErrores(it); for (const e of L.errores(it)) vistos.add(e.id); }
  for (const id of ['parentesis-solo-primero', 'menos-parentesis-solo-primero', 'sin-multiplicar-enteros', 'menos-delante-de-fraccion']) assert.ok(vistos.has(id), id);
});

test('lo que teclea el alumno: formas equivalentes valen y lo que no es un número, no', () => {
  const casos = [['5/2', 5, 2], ['2,5', 5, 2], ['2.5', 5, 2], ['x = 5/2', 5, 2], ['10/4', 5, 2], ['-3', -3, 1], ['−3', -3, 1], [' x=−3 ', -3, 1], ['+4', 4, 1]];
  for (const [t, n, d] of casos) {
    const r = L.leerValor(t, 'x');
    assert.ok(r.ok, t);
    assert.ok(r.valor.equals(new Fraccion(n, d)), t);
  }
  assert.ok(L.leerValor('y = 4', 'y').ok);
  for (const t of ['', 'hola', '3, 4', 'x = ', '3/0']) assert.equal(L.leerValor(t, 'x').ok, false, t);
  assert.ok(L.leerValor('hola', 'x').mensaje.es);
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 61), L.clave1, 300);
  variedad(generarN(L.generar2, 62), L.clave2, 300);
  variedad(generarN(L.generar3, 63), L.clave3, 300);
  variedad(generarN(L.generar4, 64), L.clave4, 300);
  variedad(generarN(L.generar5, 65), L.clave5, 300);
});

const TODOS = [[L.generar1, enunciado1, explica1, 1], [L.generar2, enunciado2, explica2, 2], [L.generar3, enunciado3, explica3, 3], [L.generar4, enunciado4, explica4, 4], [L.generar5, enunciado5, explica5, 5]];

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of ['es', 'en']) {
    const c = ctx(idioma);
    for (const [gen, en, ex, n] of TODOS) {
      for (const it of generarN(gen, 70 + n, 400)) {
        const t = `${en(it, idioma)} ${ex(it, c)} ${feedback('x = 1, y = 1', ex(it, c), c, 'otro-error')}`;
        assert.ok(limpio(t), t);
      }
    }
    for (const e of TX.ejercicios) assert.ok(limpio(e.nombre[idioma] + e.detalle[idioma]));
    for (const ej of [TX.ej1, TX.ej2, TX.ej3, TX.ej4, TX.ej5]) assert.ok(limpio(ej.introduccion[idioma]) && ej.introduccion[idioma].length > 80);
    for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)[idioma].length > 10 && limpio(pistaDe(id)[idioma]), id);
    for (const id of Object.keys(L.ERRORES_PROPIOS)) assert.ok(L.nombreError(id)[idioma], id);
  }
});

test('los enunciados no dan la solución', () => {
  for (const idioma of ['es', 'en']) {
    for (const [gen, en, , n] of TODOS) {
      for (const it of generarN(gen, 80 + n, 500)) {
        const t = sinHtml(en(it, idioma).replace(/<p class="ecuacion">.*?<\/p>/, ''));
        assert.ok(!t.includes(L.textoSolucion(it)), t);
        if (n === 4) assert.ok(!/sustitución|igualación|reducción|substitution|equating|elimination/i.test(t.replace(/¿Qué método[^?]*\?|Which method[^?]*\?/, '')), t);
      }
    }
  }
});

test('el sistema se muestra con llave y sin signos raros, y se vuelve a leer igual', () => {
  for (const [gen, en, , n] of TODOS) {
    for (const it of generarN(gen, 90 + n, 300)) {
      const h = en(it, 'es');
      assert.ok(h.includes('class="sistema"') && !/[*]/.test(h) && !/<svg/.test(h), h);
      for (const t of [it.e1, it.e2]) assert.equal(leerEcuacion(t).valor.aTexto('es'), t);
    }
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const ej of [1, 2, 3, 4, 5]) {
    const gen = [null, L.generar1, L.generar2, L.generar3, L.generar4, L.generar5][ej];
    const clave = [null, L.clave1, L.clave2, L.clave3, L.clave4, L.clave5][ej];
    const it = generarN(gen, 100 + ej, 1)[0];
    assert.equal(L.esReservado(ej, it), false);
    assert.ok(L.huellaDe(ej, it).length > 3);
    CASOS_HOJA.push({ ejercicio: ej, clave: clave(it) });
    try {
      assert.equal(L.esReservado(ej, it), true);
      for (let i = 0; i < 1500; i++) assert.notEqual(clave(gen(crearRng(1000 + i))), clave(it));
    } finally { CASOS_HOJA.pop(); }
  }
});
