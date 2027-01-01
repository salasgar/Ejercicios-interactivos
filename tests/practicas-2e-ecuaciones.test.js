// Práctica de 2.º «Ecuaciones de primer grado» (ficha 27 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con un segundo camino independiente (comprobar la solución sustituyendo).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { leerEcuacion, mayorNumero } from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-ecuaciones/reserva.js';
import * as L from '../practicas/2e-ecuaciones/logica.js';
import {
  TX, OPCIONES3, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, pistaDe, ERRORES_CON_PISTA,
} from '../practicas/2e-ecuaciones/textos.js';

const N = 3000;
const IDIOMAS = ['es', 'en'];
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const sinHtml = t => t.replace(/<[^>]*>/g, '');

/** Segundo camino: sustituir x por valores en el texto de la ecuación leída, sin usar `resolver`. */
function valorDeMiembros(it, x) {
  const q = leerEcuacion(it.eq).valor;
  return [q.izqP.evaluar(x), q.derP.evaluar(x)];
}
const igualF = (a, b) => a.equals(b);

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
  assert.ok(mayorNumero(it.eq) <= L.COTAS.constante, `número ${mayorNumero(it.eq)} en ${it.eq}`);
  const s = L.solucionDe(it);
  if (s) {
    assert.ok(s.den <= L.COTAS.denominadorSolucion, `denominador ${s.den}`);
    assert.ok(Math.abs(s.valor()) <= L.COTAS.solucionEntera + 1e-9 || s.den > 1 && Math.abs(s.valor()) <= L.COTAS.numeroSolucion, `solución ${s.valor()}`);
  }
}

function comprobarUna(it) {
  const s = L.solucionDe(it);
  assert.ok(s, it.eq);
  const [a, b] = valorDeMiembros(it, s);
  assert.ok(igualF(a, b), `x = ${s.clave()} no cumple ${it.eq}`);
  // y una solución falsa cercana no la cumple (la ecuación no es una identidad)
  const [c, d] = valorDeMiembros(it, s.sumar(new Fraccion(1, 1)));
  assert.ok(!igualF(c, d), `también vale x + 1 en ${it.eq}`);
}

function comprobarErrores(it) {
  const lista = L.errores(it);
  assert.ok(lista.length >= 2, `solo ${lista.length} errores con nombre en ${it.eq}`);
  const buena = L.solucionDe(it);
  for (const e of lista) {
    assert.ok(errorValido(e.id), e.id);
    assert.ok(L.nombreError(e.id), `sin nombre: ${e.id}`);
    assert.ok(TX.pista[e.id], `sin pista: ${e.id}`);
    assert.ok(!e.valor.soluciones[0].equals(buena), 'un error vale lo mismo que la buena');
    assert.equal(L.errorNumerico(it, e.valor.soluciones[0]), e.id);
  }
  for (let i = 0; i < lista.length; i++) for (let j = i + 1; j < lista.length; j++) assert.ok(!lista[i].valor.soluciones[0].equals(lista[j].valor.soluciones[0]), 'dos errores valen lo mismo');
  assert.equal(L.errorNumerico(it, buena), null);
  assert.equal(L.errorNumerico(it, buena.sumar(new Fraccion(1000, 7))), 'otro-error');
}

test('ej. 1: paréntesis, una solución comprobada por sustitución y dentro de las cotas', () => {
  const plantillas = new Set();
  for (const it of generarN(L.generar1, 11)) {
    comprobarUna(it);
    cotasDe(it);
    assert.ok(L.tieneParentesis(it), it.eq);
    assert.ok(!/\/\d/.test(it.eq), `denominador en el ej. 1: ${it.eq}`);
    plantillas.add(it.plantilla);
  }
  assert.ok(plantillas.size >= 4, [...plantillas].join());
});

test('ej. 1: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar1, 12, 1000)) comprobarErrores(it);
});

test('ej. 2: denominadores, una solución comprobada por sustitución y dentro de las cotas', () => {
  const plantillas = new Set();
  let fracciones = 0;
  for (const it of generarN(L.generar2, 21)) {
    comprobarUna(it);
    cotasDe(it);
    assert.ok(/\/\d/.test(it.eq), it.eq);
    assert.ok(L.mcmDenominadores(it) > 1 && L.mcmDenominadores(it) <= 60);
    plantillas.add(it.plantilla);
    if (L.solucionDe(it).den > 1) fracciones++;
  }
  assert.ok(plantillas.size >= 4 && fracciones > 200, `${plantillas.size} plantillas, ${fracciones} fracciones`);
});

test('ej. 2: errores con nombre distintos de la buena, entre sí, con pista y reconocibles', () => {
  for (const it of generarN(L.generar2, 22, 1000)) comprobarErrores(it);
});

test('ej. 3: una, ninguna e infinitas por igual; ninguna y infinitas comprobadas sustituyendo', () => {
  const cuenta = { una: 0, ninguna: 0, infinitas: 0 };
  for (const it of generarN(L.generar3, 31)) {
    cuenta[it.tipo]++;
    assert.equal(L.correcta3(it), it.tipo);
    cotasDe(it);
    if (it.tipo === 'una') comprobarUna(it);
    else for (const x of [-7, 0, 1, 3, 11]) {
      const [a, b] = valorDeMiembros(it, new Fraccion(x, 1));
      assert.equal(igualF(a, b), it.tipo === 'infinitas', `${it.eq} en x = ${x}`);
    }
  }
  for (const k of Object.keys(cuenta)) assert.ok(cuenta[k] > N * 0.28 && cuenta[k] < N * 0.38, `${k}: ${cuenta[k]}`);
});

test('ej. 3: cada opción equivocada tiene su error con nombre y pista; la buena no tiene error', () => {
  for (const it of generarN(L.generar3, 32, 600)) {
    const buena = L.correcta3(it);
    assert.equal(L.error3(it, buena), null);
    for (const otra of L.OPCIONES3.filter(o => o !== buena)) {
      const id = L.error3(it, otra);
      assert.ok(errorValido(id) && L.nombreError(id) && TX.pista[id], id);
    }
  }
  for (const o of L.OPCIONES3) assert.ok(OPCIONES3[o].es && OPCIONES3[o].en);
  const ids = L.OPCIONES3.flatMap(b => L.OPCIONES3.filter(o => o !== b).map(o => `${b}-dice-${o}`));
  assert.equal(new Set(ids).size, 6);
  for (const id of ids) assert.ok(L.ERRORES_PROPIOS[id], id);
});

test('ej. 4: mixtas y con identidad notable, comprobadas por sustitución y dentro de las cotas', () => {
  const plantillas = new Set();
  for (const it of generarN(L.generar4, 41)) {
    comprobarUna(it);
    cotasDe(it);
    plantillas.add(it.plantilla === 'notable' ? 'notable' : 'mixta');
    if (it.plantilla === 'notable') {
      assert.ok(/²/.test(it.eq), it.eq);
      assert.equal(leerEcuacion(it.eq).valor.grado(), 1, 'la x² debe cancelarse');
      assert.ok(Math.abs(it.a) >= 1 && Math.abs(it.a) <= 6);
    } else assert.ok(L.tieneParentesis(it) && /\/\d/.test(it.eq), it.eq);
  }
  assert.deepEqual([...plantillas].sort(), ['mixta', 'notable']);
});

test('ej. 4: errores con nombre (también el cuadrado sin doble producto) distintos de la buena', () => {
  let cuadrado = 0;
  for (const it of generarN(L.generar4, 42, 1500)) {
    comprobarErrores(it);
    if (L.errores(it).some(e => e.id === 'cuadrado-sin-doble-producto')) cuadrado++;
  }
  assert.ok(cuadrado > 50, `solo ${cuadrado} con cuadrado-sin-doble-producto`);
});

test('lo que teclea el alumno: formas equivalentes valen y lo que no es un número, no', () => {
  const casos = [['5/2', 5, 2], ['2,5', 5, 2], ['2.5', 5, 2], ['x = 5/2', 5, 2], ['10/4', 5, 2], ['-3', -3, 1], ['−3', -3, 1], [' x=−3 ', -3, 1], ['(−6)/2', -3, 1], ['+4', 4, 1]];
  for (const [t, n, d] of casos) {
    const r = L.leerSolucion(t);
    assert.ok(r.ok, t);
    assert.ok(r.valor.equals(new Fraccion(n, d)), t);
  }
  for (const t of ['', 'hola', '3, 4', 'no tiene solución', 'x = ', '3/0']) assert.equal(L.leerSolucion(t).ok, false, t);
  assert.ok(L.leerSolucion('3, 4').mensaje.es);
});

test('variedad: ningún ítem pasa del 10 % y no se repite seguido', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 300);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 150);
  variedad(generarN(L.generar4, 54), L.clave4, 300);
});

test('los enunciados, explicaciones y feedbacks salen limpios en los dos idiomas', () => {
  for (const idioma of IDIOMAS) {
    const c = ctx(idioma);
    for (const [gen, en, ex, semilla] of [[L.generar1, enunciado1, explica1, 61], [L.generar2, enunciado2, explica2, 62], [L.generar3, enunciado3, explica3, 63], [L.generar4, enunciado4, explica4, 64]]) {
      for (const it of generarN(gen, semilla, 400)) {
        const t = `${en(it, idioma)} ${ex(it, c)} ${feedback('x = 1', ex(it, c), c, 'otro-error')}`;
        assert.ok(limpio(t), t);
        assert.ok(!/\bx\s*=\s*x\b/.test(sinHtml(t)));
      }
    }
    for (const e of TX.ejercicios) assert.ok(limpio(e.nombre[idioma] + e.detalle[idioma]));
    for (const ej of [TX.ej1, TX.ej2, TX.ej3, TX.ej4]) assert.ok(limpio(ej.introduccion[idioma]) && ej.introduccion[idioma].length > 80);
    for (const id of ERRORES_CON_PISTA) assert.ok(pistaDe(id)[idioma].length > 10 && limpio(pistaDe(id)[idioma]), id);
    for (const o of L.OPCIONES3) assert.ok(limpio(OPCIONES3[o][idioma]));
  }
  assert.ok(!/ [×] /.test(sinHtml(TX.ej1.introduccion.es + TX.ej2.introduccion.es)));
});

test('los enunciados no dan la solución', () => {
  for (const idioma of IDIOMAS) {
    for (const [gen, en, semilla] of [[L.generar1, enunciado1, 71], [L.generar2, enunciado2, 72], [L.generar4, enunciado4, 73]]) {
      for (const it of generarN(gen, semilla, 500)) assert.ok(!sinHtml(en(it, idioma).replace(/<p class="ecuacion">.*?<\/p>/, '')).includes(`x = ${L.textoSolucion(it)}`));
    }
    for (const it of generarN(L.generar3, 74, 500)) {
      const t = sinHtml(enunciado3(it, idioma));
      assert.ok(!/solution|solución|infinit|ningun|none/i.test(t.replace(/How many solutions|¿Cuántas soluciones/, '')), t);
    }
  }
});

test('la ecuación escrita se muestra con las fracciones apiladas y sin signos raros', () => {
  for (const it of generarN(L.generar2, 81, 300)) {
    const h = enunciado2(it, 'es');
    assert.ok(h.includes('class="ecuacion"') && !/[*]/.test(h), h);
  }
  for (const it of generarN(L.generar1, 82, 300)) assert.ok(!/[*×]/.test(enunciado1(it, 'en')));
});

test('no hay figuras: la práctica no lleva SVG y lo que se muestra sale de los datos del ítem', () => {
  for (const it of generarN(L.generar4, 83, 300)) {
    assert.ok(!/<svg/.test(enunciado4(it, 'es')));
    assert.equal(leerEcuacion(it.eq).valor.aTexto('es'), it.eq, 'la ecuación guardada se vuelve a leer igual');
  }
});

test('nada reservado para el papel todavía, y lo reservado no se genera', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (const ej of [1, 2, 3, 4]) {
    const gen = [null, L.generar1, L.generar2, L.generar3, L.generar4][ej];
    const clave = [null, L.clave1, L.clave2, L.clave3, L.clave4][ej];
    const it = generarN(gen, 90 + ej, 1)[0];
    assert.equal(L.esReservado(ej, it), false);
    assert.ok(L.huellaDe(ej, it).length > 3);
    CASOS_HOJA.push({ ejercicio: ej, clave: clave(it) });
    try {
      assert.equal(L.esReservado(ej, it), true);
      for (let i = 0; i < 1500; i++) assert.notEqual(clave(gen(crearRng(1000 + i))), clave(it));
    } finally { CASOS_HOJA.pop(); }
  }
});
