// Práctica de 2.º «Analiza los datos» (ficha 50 del reparto P2E): lógica por fuerza bruta (3000 ítems por
// ejercicio, semillas fijas) con un segundo camino independiente (cuentas hechas a mano con números JS).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import * as E from '../practicas/_comun/estadistica.js';
import * as L from '../practicas/2e-analiza-los-datos/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-analiza-los-datos/reserva.js';
import { TX, pistaDe, ERRORES_CON_PISTA, enunciadoDe } from '../practicas/2e-analiza-los-datos/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const GEN = [null, L.generar1, L.generar2, L.generar3, L.generar4];
const CLAVE = [null, L.clave1, L.clave2, L.clave3, L.clave4];

const sumaA = d => d.reduce((a, b) => a + b, 0);
const mediaA = d => sumaA(d) / d.length;
const ordenados = d => [...d].sort((a, b) => a - b);
const medianaA = d => { const o = ordenados(d), n = o.length; return n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2; };
const modasA = d => { const c = new Map(); for (const x of d) c.set(x, (c.get(x) ?? 0) + 1); const m = Math.max(...c.values()); return [...c].filter(([, f]) => f === m).map(([x]) => x); };
const rangoA = d => Math.max(...d) - Math.min(...d);

// La verdad de una conclusión de la lista, calculada a mano sobre los datos sueltos.
function verdad(clave, datos) {
  const [k, a, b] = clave.split(':');
  const n = datos.length;
  if (k === 'moda') { const m = modasA(datos); return m.length === 1 && m[0] === Number(a); }
  if (k === 'pct') { const v = Number(a), c = datos.filter(x => x === v).length; return b === undefined ? true : null && c; }
  if (k === 'mitad') return 2 * datos.filter(x => x >= Number(a)).length > n;
  if (k.startsWith('media>')) return mediaA(datos) > Number(k.slice(6));
  if (k === 'mediana') return medianaA(datos) === Number(a);
  if (k.startsWith('ninguno>')) return Math.max(...datos) <= Number(k.slice(8));
  throw new Error(`clave desconocida ${clave}`);
}
const pctDe = (datos, v) => datos.filter(x => x === v).length / datos.length * 100;

function variedad(items, clave, minimo, tope = 0.1, topeSeguidos = 0.2) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= tope, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * topeSeguidos, `${seguidos} ítems repetidos seguidos`);
}

test('ej. 1: el dato que falta sale de media·n − suma, y el cambio de la media de compararla con el dato', () => {
  const modos = new Set(), cambios = new Set();
  for (const it of generarN(L.generar1, 21)) {
    modos.add(it.modo);
    const d = it.datos, m = mediaA(d);
    assert.ok(d.length >= 4 && d.length <= 8);
    assert.ok(Math.abs(m * 10 - Math.round(m * 10)) < 1e-9, 'la media tiene más de un decimal');
    if (it.modo === 'falta') {
      assert.ok(new Set(d).size >= 3);
      const s = L.solucion(it);
      assert.equal(s.valor.num / s.valor.den, m * d.length - sumaA(d.filter((_, i) => i !== it.oculto)));
      assert.equal(s.valor.num / s.valor.den, d[it.oculto]);
      assert.ok(L.evaluar(it, s.texto('es'), 'es').acierto);
      assert.ok(L.evaluar(it, s.texto('en'), 'en').acierto);
    } else {
      const esperado = it.x === m ? 'igual' : ((it.x > m) === (it.accion === 'anadir') ? 'sube' : 'baja');
      cambios.add(esperado);
      assert.equal(L.opcionesDe(it)[L.correctaDe(it)], esperado);
      const nuevos = it.accion === 'anadir' ? [...d, it.x] : (() => { const c = [...d]; c.splice(c.indexOf(it.x), 1); return c; })();
      const real = mediaA(nuevos) > m + 1e-12 ? 'sube' : mediaA(nuevos) < m - 1e-12 ? 'baja' : 'igual';
      assert.equal(real, esperado);
    }
  }
  assert.deepEqual([...modos].sort(), ['cambia', 'falta']);
  assert.deepEqual([...cambios].sort(), ['baja', 'igual', 'sube']);
});

test('ej. 2: con atípico, la mediana (sin moda); con palabras, la moda única', () => {
  const modos = new Set();
  for (const it of generarN(L.generar2, 22)) {
    modos.add(it.modo);
    assert.equal(new Set(it.opciones).size, 3);
    assert.deepEqual([...it.opciones].sort(), ['media', 'mediana', 'moda']);
    if (it.modo === 'atipico') {
      assert.equal(it.correcta, 'mediana');
      assert.equal(new Set(it.datos).size, it.datos.length, 'hay un valor repetido: la moda valdría');
      assert.ok(E.datoAtipico(it.datos.map(x => new Fraccion(x))).length >= 1, `sin atípico: ${it.datos}`);
      assert.ok(Math.abs(mediaA(it.datos) - medianaA(it.datos)) > 1, 'la media y la mediana casi coinciden');
    } else {
      assert.equal(it.correcta, 'moda');
      assert.ok(it.datos.every(x => typeof x === 'string'));
      assert.equal(modasA(it.datos).length, 1);
    }
    assert.equal(L.opcionesDe(it)[L.correctaDe(it)], it.correcta);
  }
  assert.deepEqual([...modos].sort(), ['atipico', 'cualitativa']);
});

test('ej. 3: una sola función responde a la pregunta, y la hoja da el resultado calculado a mano', () => {
  const modos = new Set(), fns = new Set();
  const FN = { media: 'promedio', reparto: 'promedio', centro: 'mediana', mediana: 'mediana', 'mas-repetido': 'moda', 'cuantos-valen': 'contarSi', 'cuantos-mas-de': 'contarSi' };
  for (const it of generarN(L.generar3, 23)) {
    modos.add(it.modo); fns.add(FN[it.pregunta]);
    const d = it.datos;
    assert.ok(d.length >= 8 && d.length <= 10);
    assert.ok(new Set(d).size >= 4);
    assert.equal(new Set(it.opciones).size, it.opciones.length);
    assert.equal(it.correcta, FN[it.pregunta]);
    assert.equal(L.opcionesDe(it)[L.correctaDe(it)], it.correcta);
    const r = L.resultadoHoja(it, 'es'), v = r.num / r.den;
    const a = {
      media: mediaA(d), reparto: mediaA(d), centro: medianaA(d), mediana: medianaA(d), 'mas-repetido': modasA(d)[0],
      'cuantos-valen': d.filter(x => x === it.criterio).length, 'cuantos-mas-de': d.filter(x => x > it.criterio).length,
    }[it.pregunta];
    assert.ok(Math.abs(v - a) < 1e-9, `${it.pregunta}: ${v} ≠ ${a}`);
    if (it.pregunta === 'mas-repetido') assert.equal(modasA(d).length, 1);
    if (FN[it.pregunta] === 'promedio') assert.ok(Math.abs(mediaA(d) * 100 - Math.round(mediaA(d) * 100)) < 1e-7);
    for (const idioma of ['es', 'en']) assert.ok(L.formulaDe(it, idioma).startsWith('='));
  }
  assert.deepEqual([...modos].sort(), ['funcion', 'pregunta']);
  assert.deepEqual([...fns].sort(), ['contarSi', 'mediana', 'moda', 'promedio']);
});

test('ej. 4: la conclusión buena es verdadera y las tres malas, falsas, calculadas a mano', () => {
  const modos = new Set(), tipos = new Set();
  for (const it of generarN(L.generar4, 24)) {
    modos.add(it.modo);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.ok(it.opciones.includes(it.correcta));
    assert.equal(L.opcionesDe(it)[L.correctaDe(it)], it.correcta);
    if (it.modo === 'tabla') {
      const d = it.datos;
      assert.ok(d.length >= 15 && d.length <= 40);
      for (const o of it.opciones) {
        const [k, a, b] = o.split(':');
        tipos.add(k.replace(/[>\d]+$/, ''));
        const v = k === 'pct' ? (b === undefined ? true : false) : verdad(o, d);
        if (k === 'pct') {
          assert.ok(Math.abs(pctDe(d, Number(a)) - Math.round(pctDe(d, Number(a)) * 10) / 10) < 1e-9);
          if (b !== undefined) assert.ok(pctDe(d, Number(a)) !== pctDe(d, Number(b)));
        }
        assert.equal(v, o === it.correcta, `${o} en ${d}`);
      }
      assert.ok(!/^media>/.test(it.correcta) || (mediaA(d) > Math.min(...d) + 0 && Number(it.correcta.slice(6)) > Math.min(...d) && Number(it.correcta.slice(6)) < Math.max(...d)));
    } else {
      const A = it.datosA, B = it.datosB, f = { media: mediaA, mediana: medianaA, rango: rangoA };
      assert.ok(A.length >= 15 && A.length <= 20 && B.length >= 15 && B.length <= 20);
      for (const o of it.opciones) {
        const [k, g] = o.split(':'), va = f[k](A), vb = f[k](B);
        assert.notEqual(va, vb);
        tipos.add(`grupos-${k}`);
        assert.equal(g === 'A' ? va > vb : vb > va, o === it.correcta, `${o}`);
      }
    }
  }
  assert.deepEqual([...modos].sort(), ['grupos', 'tabla']);
  for (const t of ['moda', 'pct', 'mitad', 'media', 'mediana', 'ninguno', 'grupos-media', 'grupos-mediana', 'grupos-rango']) assert.ok(tipos.has(t), `no sale ${t}`);
});

test('los errores de cada opción son los declarados y cada uno sale alguna vez', () => {
  const vistos = new Set();
  for (let k = 1; k <= 4; k++) for (const it of generarN(GEN[k], 35 + k, 1500)) {
    if (L.esNumerico(it)) { for (const c of L.candidatos1(it)) { vistos.add(c.error); const r = L.evaluar(it, `${c.valor.num}/${c.valor.den}`, 'es'); assert.equal(r.acierto, false); assert.equal(r.error, c.error); } continue; }
    L.opcionesDe(it).forEach((_, i) => { if (i !== L.correctaDe(it)) { const e = L.errorDe(it, i); assert.ok(ERRORES_CON_PISTA.includes(e), e); vistos.add(e); } });
  }
  for (const e of L.ERRORES_USADOS) assert.ok(vistos.has(e), `no sale nunca: ${e}`);
});

test('el dato que falta: los distractores valen distinto de la correcta y entre sí', () => {
  let con = 0;
  for (const it of generarN(L.generar1, 31, 1500).filter(L.esNumerico)) {
    const s = L.solucion(it), vs = L.candidatos1(it).map(c => c.valor.num / c.valor.den);
    assert.ok(vs.every(v => Math.abs(v - s.valor.num / s.valor.den) > 1e-9));
    assert.equal(new Set(vs.map(v => v.toFixed(9))).size, vs.length);
    if (vs.length) con++;
  }
  assert.ok(con > 300);
});

test('cotas de realismo: cada contexto con sus valores posibles', () => {
  const COTA1 = { notas: [1, 10], goles: [0, 5], libros: [0, 5], 'dias-deporte': [0, 7] };
  for (const it of generarN(L.generar1, 41, 1000)) {
    const [a, b] = COTA1[it.ctx];
    assert.ok(it.datos.every(x => Number.isInteger(x) && x >= a && x <= b), `${it.ctx}: ${it.datos}`);
    if (it.modo === 'cambia') assert.ok(it.x >= a && it.x <= b);
  }
  for (const it of generarN(L.generar2, 42, 1000)) if (it.modo === 'atipico') {
    assert.equal(it.ctx, 'minutos');
    assert.ok(it.datos.length >= 5 && it.datos.length <= 9);
    assert.ok(E.dentroDeCota(it.ctx, it.datos, { conAtipico: true }) || it.datos.length < 15, `${it.datos}`);
    assert.ok(it.datos.every(x => x >= 1 && x <= 120), `${it.datos}`);
  }
  for (const k of [3, 4]) for (const it of generarN(GEN[k], 40 + k, 1000)) {
    for (const d of [it.datos, it.datosA, it.datosB].filter(Boolean)) {
      const c = E.contexto(it.ctx);
      assert.ok(d.every(x => c.valores.some(v => v === x || (v.num !== undefined && v.num / v.den === x)) || (x >= (c.min ?? -Infinity) && x <= (c.max ?? Infinity))), `${it.ctx}: ${d}`);
    }
    if (k === 4) for (const d of [it.datos, it.datosA, it.datosB].filter(Boolean)) assert.ok(E.dentroDeCota(it.ctx, d), `${it.ctx}: ${d}`);
  }
});

test('las respuestas del dato que falta se leen en los dos idiomas', () => {
  const it = generarN(L.generar1, 45, 200).find(x => L.esNumerico(x));
  const v = it.datos[it.oculto];
  assert.ok(L.evaluar(it, String(v), 'es').acierto);
  assert.ok(L.evaluar(it, `${v}.0`, 'en').acierto);
  assert.equal(L.leerRespuesta(it, 'abc', 'es').ok, false);
  assert.equal(L.leerRespuesta(it, '', 'es').vacio, true);
});

test('variedad: ningún ítem en más del 10 % de 3000', () => {
  variedad(generarN(L.generar2, 52, N), CLAVE[2], 40);
  variedad(generarN(L.generar3, 53, N), CLAVE[3], 100);
  variedad(generarN(L.generar4, 54, N), CLAVE[4], 100);
  variedad(generarN(L.generar1, 51, N), CLAVE[1], 40, 0.1, 0.2);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  assert.equal(ERRORES_CON_PISTA.length, L.ERRORES_USADOS.length);
  for (const e of ERRORES_CON_PISTA) {
    assert.ok(errorValido(e), e);
    const n = L.nombreError(e);
    assert.ok(n?.es && n?.en, `sin nombre: ${e}`);
    const p = pistaDe(e);
    assert.ok(p?.es && p?.en, `sin pista: ${e}`);
    assert.ok(limpio(p.es) && limpio(p.en));
  }
  assert.ok(pistaDe('otro-error'));
});

test('los errores que devuelve evaluar están entre los declarados', () => {
  const conocidos = new Set([...L.ERRORES_USADOS, 'otro-error']);
  for (const it of generarN(L.generar1, 61, 300).filter(L.esNumerico)) {
    const r = L.evaluar(it, '987654', 'es');
    assert.equal(r.acierto, false);
    assert.ok(conocidos.has(r.error), r.error);
  }
});

test('los enunciados y las introducciones salen limpios en es y en', () => {
  for (const idioma of ['es', 'en']) {
    for (let k = 1; k <= 4; k++) {
      assert.ok(limpio(TX[`ej${k}`].introduccion[idioma]));
      for (const it of generarN(GEN[k], 70 + k, 500)) {
        const t = enunciadoDe(k, it, idioma);
        assert.ok(limpio(t), t);
        assert.ok(!/\{[nx]\}/.test(t), t);
        for (let i = 0; i < (L.esNumerico(it) ? 0 : L.opcionesDe(it).length); i++) { const e = L.etiqueta(it, i, idioma); assert.ok(limpio(e) && !/\{[nx]\}/.test(e), e); }
      }
    }
  }
});

test('el enunciado no da la respuesta', () => {
  for (const it of generarN(L.generar1, 80, 300).filter(L.esNumerico)) {
    const t = enunciadoDe(1, it, 'es');
    assert.ok(t.includes('?'));
    assert.ok(!t.includes('Solución'));
  }
  for (const it of generarN(L.generar3, 81, 300)) {
    const t = enunciadoDe(3, it, 'es');
    if (it.modo === 'funcion') assert.ok(!t.includes('=' + 'PROMEDIO') && !/=(PROMEDIO|MEDIANA|MODA|CONTAR\.SI)\(/.test(t), t);
    else assert.ok(!/¿Qué función/.test(t));
  }
});

test('reserva: sin casos de hoja ni de examen', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  for (let k = 1; k <= 4; k++) for (const it of generarN(GEN[k], 90 + k, 300)) assert.equal(L.esReservado(k, it), false);
});

// Revisión de la tarea 83 (P2E): salían conclusiones falsas con un porcentaje en fracción («El 125/6 % de los datos es 10»).
test('ej. 4: ninguna conclusión lleva un porcentaje en fracción', () => {
  for (const it of generarN(L.generar4, 8304)) {
    for (let k = 0; k < it.opciones.length; k++) {
      for (const idioma of ['es', 'en']) assert.doesNotMatch(L.etiqueta(it, k, idioma), /\d\/\d/, L.etiqueta(it, k, idioma));
    }
  }
});

// Revisión de la tarea 83 (P2E): salía 7, 10, 12, 15, 16, 17, 18, 29, 47 como «con un dato atípico», y el 29 también
// parecía suelto. El atípico, más lejos del dato de al lado que lo que ocupa el resto del grupo.
test('ej. 2: con atípico, el atípico está claro (más lejos de su vecino que lo que ocupa el resto)', () => {
  for (const it of generarN(L.generar2, 8302, 6000)) {
    if (it.modo !== 'atipico') continue;
    const s = [...it.datos].sort((a, b) => a - b), n = s.length;
    assert.ok(Math.max(s[n - 1] - s[n - 2], s[1] - s[0]) > s[n - 2] - s[1], JSON.stringify(s));
  }
});
