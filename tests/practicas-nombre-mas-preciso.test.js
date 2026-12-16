// «El nombre más preciso» (PU2 tarea 265): la figura es la clase del ítem, el nombre más preciso es único, las cuatro
// casillas fijas, el banco de frases contra un decisor independiente, errores con nombre, variedad y reservas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import { ERRORES_TIPICOS, verticesDe, clasesCuadrilatero, huellaCaso } from '../practicas/_comun/geometria.js';
import * as L from '../practicas/nombre-mas-preciso/logica.js';
import * as X from '../practicas/nombre-mas-preciso/textos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/nombre-mas-preciso/reserva.js';

const N = 3000;
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'nombre-mas-preciso'));
const [ej1, ej2, ej3, ej4] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: i % 2 ? 'en' : 'es' }));
};
const SOLUCION = /cuadrado|rect[aá]ngulo|rombo|romboide|square|rectangle|rhomb|parallelogram|paralelogramo/i;

test('nombre-mas-preciso · cuatro ejercicios, con explicación y sin sinAyuda', () => {
  assert.equal(practica.ejercicios.length, 4);
  for (const e of practica.ejercicios) { assert.equal(typeof e.explicacion, 'function'); assert.equal(e.sinAyuda, undefined); }
});

test('nombre-mas-preciso · ej. 1 y 4: la figura es de la clase del ítem, con sus marcas, y las cuatro clases salen', () => {
  for (const [def, s] of [[ej1, 1], [ej4, 2]]) {
    const cuenta = {};
    for (const it of items(def, s)) {
      const fig = X.figuraDe(it, 'es');
      assert.equal(fig.datos.clase, it.clase, JSON.stringify(it));
      assert.ok(!/NaN|undefined/.test(fig.svg));
      assert.deepEqual(fig.datos.validos, clasesCuadrilatero(verticesDe(it.clase, it.m)).validos);
      cuenta[it.clase] = (cuenta[it.clase] ?? 0) + 1;
    }
    assert.deepEqual(Object.keys(cuenta).sort(), [...L.CLASES].sort());
    for (const c of Object.values(cuenta)) assert.ok(c > N * 0.2 && c < N * 0.3, JSON.stringify(cuenta));
  }
});

test('nombre-mas-preciso · medidas legibles y giros: un tercio de los cuadrados a 45°, rectángulos inclinados', () => {
  const its = items(ej1, 3);
  const cuadrados = its.filter(it => it.clase === 'cuadrado');
  const a45 = cuadrados.filter(it => it.giro % 90 === 45).length / cuadrados.length;
  assert.ok(a45 > 0.25 && a45 < 0.4, `a 45°: ${a45}`);
  const rect = its.filter(it => it.clase === 'rectangulo');
  assert.ok(rect.every(it => it.m.base >= it.m.altura * 1.3 && it.m.base <= it.m.altura * 3.5));
  const incl = rect.filter(it => it.giro % 90 !== 0).length / rect.length;
  assert.ok(incl > 0.25 && incl < 0.4, `inclinados: ${incl}`);
  for (const it of its.filter(i => i.clase === 'romboide')) {
    const { base, altura, desp } = it.m, lado = Math.hypot(desp, altura);
    assert.ok(Math.abs(base - lado) > 0.19 * lado, 'romboide con aire de rombo');
    const ang = Math.atan2(altura, desp) * 180 / Math.PI;
    assert.ok(ang >= 15 && ang <= 75, `ángulo ${ang}`);
  }
  for (const it of its.filter(i => i.clase === 'rombo')) {
    assert.ok(it.m.D >= it.m.d * 1.3 && it.m.D <= 4 * it.m.d);
    assert.notEqual(it.m.D, it.m.d);
  }
});

test('nombre-mas-preciso · ej. 1 y 2: las casillas son siempre las cuatro clases y el enunciado pide el nombre más preciso', () => {
  assert.deepEqual([...L.CLASES], ['cuadrado', 'rectangulo', 'rombo', 'romboide']);
  for (const [def, enun, s] of [[ej1, X.enunciadoMarcas, 4], [ej2, X.enunciadoPropiedades, 5]]) for (const it of items(def, s).slice(0, 400)) {
    assert.match(enun(it, 'es'), /nombre más preciso/);
    assert.match(enun(it, 'en'), /most precise name/);
  }
});

test('nombre-mas-preciso · ej. 2: cada descripción determina una sola clase (por sus lados y sus ángulos)', () => {
  const clasifica = t => {
    const lados = /cuatro lados iguales|four equal sides|sus lados son iguales|all its sides are equal|mismo|same length|Todos sus lados son iguales/i.test(t) && !/no .*iguales|not have four equal|not all|no todos|not all equal|no miden todos|hay lados de distinta|different length|distinta longitud/i.test(t);
    const rectos = !/ningún ángulo recto|no right angle|none of its angles|ninguno de sus ángulos|no tiene ningún|no miden 90|not 90|ni ángulos rectos|or right angles|no angle is|ningún ángulo es recto/i.test(t) && /recto|90°|right angle/i.test(t);
    if (lados && rectos) return 'cuadrado';
    if (rectos) return 'rectangulo';
    if (lados) return 'rombo';
    return 'romboide';
  };
  for (const idioma of ['es', 'en']) for (const clase of L.CLASES) for (let r = 0; r < L.REDACCIONES; r++) {
    const t = X.descripcionDe({ clase, redaccion: r }, idioma);
    assert.equal(clasifica(t), clase, `${idioma} ${clase} ${r}: ${t}`);
    assert.doesNotMatch(t, SOLUCION.source.replace(/\|paralelogramo|\|parallelogram/g, '') ? /cuadrado|rect[aá]ngulo|rombo|romboide|square|rectangle|rhomb/i : /x^/);
  }
  const its = items(ej2, 6);
  assert.deepEqual([...new Set(its.map(i => i.clase))].sort(), [...L.CLASES].sort());
});

// Decisor independiente: un cuadrilátero real de cada clase y lo que dice la base de él.
const EJEMPLOS = { cuadrado: { lado: 4 }, rectangulo: { base: 6, altura: 3 }, rombo: { D: 8, d: 4 }, romboide: { base: 6, altura: 3, desp: 2 } };
const validosDe = c => clasesCuadrilatero(verticesDe(c, EJEMPLOS[c])).validos;
const instancias = a => L.CLASES.filter(c => validosDe(c).includes(a));
const PROP_DE_CLASE = { lados4: c => ['cuadrado', 'rombo'].includes(c), rectos4: c => ['cuadrado', 'rectangulo'].includes(c), paralelos: () => true };

function decisor(f) {
  switch (f.tipo) {
    case 'todo': return instancias(f.a).every(c => validosDe(c).includes(f.b));
    case 'algunos': return L.CLASES.some(c => validosDe(c).includes(f.a) && validosDe(c).includes(f.b));
    case 'ninguno': return !L.CLASES.some(c => validosDe(c).includes(f.a) && validosDe(c).includes(f.b));
    case 'tienen': return instancias(f.a).every(PROP_DE_CLASE[f.p]);
    default: return f.v;
  }
}

test('nombre-mas-preciso · ej. 3: todo el banco coincide con el decisor independiente; sin romboide ni trapecio', () => {
  assert.ok(L.BANCO.length >= 32, `banco: ${L.BANCO.length}`);
  for (const f of L.BANCO) {
    if (f.tipo !== 'posicion') assert.equal(L.esVerdadera(f), decisor(f), f.id);
    for (const idioma of ['es', 'en']) {
      const t = X.textoFrase(L.fraseDe(f.id), idioma);
      assert.doesNotMatch(t, /romboide|rhomboid|trapecio|trapezi|trapezoid|undefined|NaN|×|∠/i, t);
    }
  }
  assert.equal(new Set(L.BANCO.map(f => f.id)).size, L.BANCO.length);
  assert.equal(new Set(L.BANCO.map(f => X.textoFrase(f, 'es'))).size, L.BANCO.length, 'frases repetidas');
  const its = items(ej3, 7);
  const v = its.filter(it => L.verdaderaVF(it)).length / N;
  assert.ok(v > 0.45 && v < 0.55, `verdaderas ${v}`);
  for (const f of its.slice(0, 200)) assert.equal(L.errorVF(f, L.verdaderaVF(f)), null);
  for (const f of its.slice(0, 200)) assert.ok(typeof L.errorVF(f, !L.verdaderaVF(f)) === 'string');
});

test('nombre-mas-preciso · ej. 4: el conjunto que vale es el de la base y los errores tienen nombre', () => {
  for (const it of items(ej4, 8)) {
    const buenos = L.valen(it.clase);
    assert.deepEqual([...buenos].sort(), L.CASILLAS.filter(c => validosDe(it.clase).includes(c)).sort());
    assert.equal(L.errorSeleccion(it.clase, buenos), null);
    assert.equal(L.errorSeleccion(it.clase, [...buenos].reverse()), null);
  }
  assert.equal(L.errorSeleccion('cuadrado', ['cuadrado']), 'exclusiva');
  assert.equal(L.errorSeleccion('cuadrado', ['rectangulo', 'rombo', 'cuadrado']), 'olvidar-paralelogramo');
  assert.equal(L.errorSeleccion('rectangulo', ['rectangulo']), 'exclusiva');
  assert.equal(L.errorSeleccion('rombo', ['rombo', 'cuadrado']), 'nombre-de-mas');
  assert.equal(L.errorSeleccion('romboide', ['rectangulo']), 'nombre-de-mas');
  assert.equal(L.errorSeleccion('cuadrado', ['cuadrado', 'rombo']), 'nombre-de-menos');
  for (const id of ['exclusiva', 'olvidar-paralelogramo']) assert.ok(ERRORES_TIPICOS[id]);
});

test('nombre-mas-preciso · errores de nombre: los de la base cuando existen y uno distinto por casilla errada', () => {
  assert.equal(L.errorDeNombre('cuadrado', 'rombo'), 'rombo-por-cuadrado-girado');
  assert.equal(L.errorDeNombre('rombo', 'cuadrado'), 'cuadrado-por-rombo');
  assert.equal(L.errorDeNombre('cuadrado', 'rectangulo'), 'rectangulo-por-cuadrado');
  assert.equal(L.errorDeNombre('romboide', 'rectangulo'), 'rectangulo-por-romboide');
  assert.equal(L.errorDeNombre('rombo', 'rombo'), null);
  for (const c of L.CLASES) {
    const ids = L.CLASES.filter(x => x !== c).map(x => L.errorDeNombre(c, x));
    assert.equal(new Set(ids).size, 3);
    assert.ok(ids.every(e => typeof e === 'string' && e.length > 3));
  }
});

test('nombre-mas-preciso · variedad: ningún ítem en más del 10 % de su ejercicio', () => {
  for (const [def, s] of [[ej1, 10], [ej2, 11], [ej3, 12], [ej4, 13]]) {
    const cuenta = new Map();
    for (const it of items(def, s)) cuenta.set(def.clave(it), (cuenta.get(def.clave(it)) ?? 0) + 1);
    assert.ok(Math.max(...cuenta.values()) <= N * 0.1, `${def.nombre.es}: ${Math.max(...cuenta.values())}`);
  }
});

test('nombre-mas-preciso · el texto alternativo no da la clase', () => {
  for (const it of items(ej1, 14).slice(0, 300)) for (const idioma of ['es', 'en']) {
    assert.doesNotMatch(X.altDe(it, idioma), SOLUCION, X.altDe(it, idioma));
  }
});

test('nombre-mas-preciso · casos reservados: la hoja y el examen no salen nunca', () => {
  assert.ok(CASOS_HOJA.length > 0 && HUELLAS_EXAMEN.size > 0);
  assert.equal(L.esReservado('rombo', { D: 8, d: 4 }), true);
  assert.equal(L.esReservado('rombo', { D: 12, d: 6 }), true);
  assert.equal(L.esReservado('rombo', { D: 10, d: 4 }), false);
  assert.equal(L.esReservado('cuadrado', { lado: 5 }), false);
  for (const it of [...items(ej1, 15), ...items(ej4, 16)]) assert.equal(L.esReservado(it.clase, it.m), false, L.claveFigura(it));
});

test('nombre-mas-preciso · casos reservados: el mecanismo aparta lo que se le da (copias de las listas)', () => {
  const hoja = CASOS_HOJA.splice(0), examen = [...HUELLAS_EXAMEN]; HUELLAS_EXAMEN.clear();
  try {
    assert.equal(L.esReservado('cuadrado', { lado: 5 }), false);
    CASOS_HOJA.push({ tipo: 'cuadrado', lado: 5 });
    HUELLAS_EXAMEN.add(huellaCaso('cuadrilatero', { vertices: verticesDe('rombo', { D: 10, d: 6 }) }));
    assert.equal(L.esReservado('cuadrado', { lado: 5 }), true);
    assert.equal(L.esReservado('rombo', { D: 10, d: 6 }), true);
    assert.equal(L.esReservado('rombo', { D: 10, d: 4 }), false);
    for (const it of [...items(ej1, 15), ...items(ej4, 16)]) {
      assert.ok(!(it.clase === 'cuadrado' && it.m.lado === 5));
      assert.ok(!(it.clase === 'rombo' && it.m.D === 10 && it.m.d === 6));
    }
  } finally { CASOS_HOJA.length = 0; CASOS_HOJA.push(...hoja); HUELLAS_EXAMEN.clear(); examen.forEach(h => HUELLAS_EXAMEN.add(h)); }
});

test('nombre-mas-preciso · el ejemplo de la introducción no es un caso del papel', () => {
  assert.equal(L.esReservado(X.EJEMPLO.clase, X.EJEMPLO.m), false);
});

test('nombre-mas-preciso · textos: el feedback del romboide no niega lados iguales y la concordancia es plural', () => {
  for (const idioma of ['es', 'en']) {
    const t = X.motivoNombre('rombo', 'romboide', idioma);
    assert.doesNotMatch(t, /no tiene lados iguales|has no equal sides/);
  }
  assert.match(X.motivoNombre('rombo', 'romboide', 'es'), /los cuatro lados iguales ni ningún ángulo recto/);
  for (const f of L.BANCO) assert.doesNotMatch(X.explicaVF({ id: f.id }, 'es'), /Le falta /, f.id);
});

test('nombre-mas-preciso · textos: sin restos, sin × ni ∠, sin trapecio ni cometa', () => {
  for (const idioma of ['es', 'en']) {
    for (const k of Object.keys(X.INTRO)) assert.doesNotMatch(X.INTRO[k][idioma], /undefined|NaN|×|∠|trapecio|trapezi|cometa|kite/i);
    for (const x of Object.values(X.TX)) for (const v of Object.values(x)) assert.doesNotMatch(v[idioma], /undefined|×|∠/);
    assert.match(X.INTRO.marcas[idioma], idioma === 'es' ? /romboide/i : /rhomboid/i);
  }
});
