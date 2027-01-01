// Práctica de 2.º «Ecuaciones con dos incógnitas» (`2e-dos-incognitas`, ficha 30 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-dos-incognitas.test.js`.
//
//   Ej. 1  2E-SIS-01  una ecuación con dos incógnitas y el valor de una: se teclea el de la otra.
//   Ej. 2  2E-SIS-02  ¿qué par cumple las dos ecuaciones del sistema? cuatro opciones.
//   Ej. 3  2E-SIS-03  despeja una incógnita: se teclea la expresión (se compara por igualdad de polinomios).

import { huella } from '../_comun/proporcion.js';
import { Fraccion, aTexto as textoFraccion } from '../_comun/fracciones.js';
import {
  leerEcuacion, leerExpresion, leerNumero, despejar, generarSistema, polinomio, monomio, COTAS as COTAS_PIEZA, mayorNumero,
} from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = n => new Fraccion(n, 1);
const MENOS = '−';

// --- Errores con nombre ------------------------------------------------------------------

export const ERRORES_PROPIOS = {
  'sustituir-sin-signo': { nombre: P('Pasa el término al otro miembro sin cambiarle el signo', 'Moves the term across the equals sign without changing its sign') },
  'sin-dividir': { nombre: P('No divide entre el coeficiente de la incógnita', 'Does not divide by the coefficient of the unknown') },
  'divide-solo-un-termino': { nombre: P('Divide solo uno de los términos', 'Divides only one of the terms') },
  'valor-en-la-otra-letra': { nombre: P('Pone el valor en la otra incógnita', 'Puts the value in the other unknown') },
  'signo-del-coeficiente': { nombre: P('Pierde el signo menos del coeficiente al dividir', 'Loses the minus sign of the coefficient when dividing') },
  'solo-la-primera': { nombre: P('Solo cumple la primera ecuación', 'Only satisfies the first equation') },
  'solo-la-segunda': { nombre: P('Solo cumple la segunda ecuación', 'Only satisfies the second equation') },
  'x-e-y-cambiadas': { nombre: P('Cambia el valor de x por el de y', 'Swaps the values of x and y') },
  'signo-de-x': { nombre: P('Cambia el signo de x', 'Changes the sign of x') },
  'signo-de-y': { nombre: P('Cambia el signo de y', 'Changes the sign of y') },
  'signo-de-los-dos': { nombre: P('Cambia el signo de x y de y', 'Changes the sign of both x and y') },
  'despeja-la-otra': { nombre: P('Despeja la otra incógnita', 'Makes the other unknown the subject') },
  'sin-cambiar-signo': { nombre: P('Pasa los términos sin cambiarles el signo', 'Moves the terms without changing their sign') },
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? null;
export const ERRORES1 = ['sustituir-sin-signo', 'sin-dividir', 'divide-solo-un-termino', 'valor-en-la-otra-letra', 'signo-del-coeficiente'];
export const ERRORES2 = ['solo-la-primera', 'solo-la-segunda', 'x-e-y-cambiadas', 'signo-de-x', 'signo-de-y', 'signo-de-los-dos'];
export const ERRORES3 = ['sin-cambiar-signo', 'sin-dividir', 'divide-solo-un-termino', 'despeja-la-otra'];

// --- Cotas ----------------------------------------------------------------------------------

/** Coeficientes hasta 9, constantes hasta 80 (pieza común), valor dado y solución del ej. 1 hasta 12 en valor absoluto. */
export const COTAS = { coeficiente: 9, constante: COTAS_PIEZA.sistema.constante, valor: 12, solucion: COTAS_PIEZA.sistema.solucion };

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.eq}|${it.dada}=${it.valor}`;
export const clave2 = it => `2|${it.eqs.join('&')}|${it.opciones[it.correcta].x},${it.opciones[it.correcta].y}`;
export const clave3 = it => `3|${it.eq}|${it.letra}`;
const CLAVES = [null, clave1, clave2, clave3];
export const huellaDe = (ejercicio, item) => huella(`${ejercicio}|${CLAVES[ejercicio](item)}`);
export const esReservado = (ejercicio, item) => {
  const clave = CLAVES[ejercicio](item);
  return HUELLAS_EXAMEN.has(huellaDe(ejercicio, item)) || CASOS_HOJA.some(c => c.ejercicio === ejercicio && c.clave === clave);
};
function sinReservados(ejercicio, generar) {
  return rng => {
    for (let i = 0; i < 200; i++) {
      const it = generar(rng);
      if (!esReservado(ejercicio, it)) return it;
    }
    return generar(rng);
  };
}

// --- Utilidades ---------------------------------------------------------------------------------

const nz = (rng, lo, hi) => { for (;;) { const v = rng.entero(lo, hi); if (v !== 0) return v; } };
const otra = l => (l === 'x' ? 'y' : 'x');
export const ecuacionDe = texto => leerEcuacion(texto).valor;
const textoEcuacion = (p, c) => `${p.aTexto()} = ${c < 0 ? MENOS : ''}${Math.abs(c)}`;
const ecuacionTexto = (izq, der) => ecuacionDe(`${izq} = ${der}`).aTexto('es');

/** `a·x + b·y = c` como forma general: { a, b, c } con Fracciones (la ecuación ya reducida, x delante). */
export function coeficientesDe(ec) {
  const p = ec.reducida();
  return { a: p.coeficiente({ x: 1 }), b: p.coeficiente({ y: 1 }), c: p.terminoIndependiente().opuesta() };
}

// --- Ej. 1: el valor de una incógnita, dada la otra ------------------------------------------------

/** it: { ej: 1, eq, dada: 'x'|'y', valor, a, b, c, otra, solucion } con a·x + b·y = c. */
function ecuacion1(rng) {
  for (let i = 0; i < 3000; i++) {
    const a = nz(rng, -COTAS.coeficiente, COTAS.coeficiente);
    const b = nz(rng, -COTAS.coeficiente, COTAS.coeficiente);
    if (Math.abs(a) === 1 && Math.abs(b) === 1 && rng.azar() < 0.7) continue;
    const dada = rng.elegir(['x', 'y']);
    const valor = nz(rng, -9, 9);
    const sol = nz(rng, -COTAS.valor, COTAS.valor);
    const x0 = dada === 'x' ? valor : sol, y0 = dada === 'x' ? sol : valor;
    const c = a * x0 + b * y0;
    if (Math.abs(c) > COTAS.constante || c === 0) continue;
    const p = polinomio(monomio(a, { x: 1 }).sumar(monomio(b, { y: 1 })));
    const eq = textoEcuacion(p, c);
    return { ej: 1, eq, dada, valor, otra: otra(dada), a, b, c, solucion: dada === 'x' ? y0 : x0 };
  }
  throw new Error('No sale una ecuación del ej. 1');
}
/** Los coeficientes (de la letra dada y de la buscada) y la constante del ítem. */
export const partes1 = it => (it.dada === 'x' ? { ad: it.a, ab: it.b } : { ad: it.b, ab: it.a });

export const solucion1 = it => {
  const ec = ecuacionDe(it.eq);
  const q = ec.reducida().sustituir(it.dada, F(it.valor));
  const k = q.coeficiente({ [it.otra]: 1 });
  return q.terminoIndependiente().opuesta().dividir(k).simplificar();
};
/** Lo que teclearía el alumno con cada error: Fraccion o null. */
function valorError1(it, id) {
  const { ad, ab } = partes1(it);
  const { c, valor } = it;
  switch (id) {
    case 'sustituir-sin-signo': return F(c + ad * valor).dividir(F(ab));
    case 'sin-dividir': return F(c - ad * valor);
    case 'divide-solo-un-termino': return new Fraccion(c, ab).restar(F(ad * valor));
    case 'valor-en-la-otra-letra': return F(c - ab * valor).dividir(F(ad));
    case 'signo-del-coeficiente': return ab < 0 ? F(c - ad * valor).dividir(F(-ab)) : null;
    default: return null;
  }
}
/** Errores con nombre del ej. 1: [{ id, valor: Fraccion }], distintos de la buena y entre sí. */
export function errores1(it) {
  const buena = solucion1(it);
  const salida = [];
  for (const id of ERRORES1) {
    let v = null;
    try { v = valorError1(it, id); } catch { v = null; }
    if (!v || v.equals(buena) || salida.some(s => s.valor.equals(v))) continue;
    salida.push({ id, valor: v });
  }
  return salida;
}
export const generar1 = sinReservados(1, rng => {
  for (let i = 0; i < 500; i++) {
    const it = ecuacion1(rng);
    if (errores1(it).length >= 2) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 1 con errores suficientes');
});
export function error1(it, valor) {
  const buena = solucion1(it);
  if (valor.equals(buena)) return null;
  return errores1(it).find(e => e.valor.equals(valor))?.id ?? 'otro-error';
}

/** Lee lo tecleado en el ej. 1: { ok, valor: Fraccion } o { ok: false, mensaje }. */
const MSG = {
  numero: P('Escribe un número: entero o fracción (por ejemplo −3 o 5/2).', 'Type a number: a whole number or a fraction (for example −3 or 5/2).'),
};
export function leerValor(texto) {
  const s = String(texto ?? '').trim().replace(/^[xy]\s*=\s*/i, '');
  const v = leerNumero(s);
  return v === null ? { ok: false, motivo: 'no-numero', mensaje: MSG.numero } : { ok: true, valor: v };
}

// --- Ej. 2: qué par es solución del sistema ------------------------------------------------------------

const FORMAS2 = ['general', 'general', 'una-despejada', 'dos-despejadas'];

/** Los pares de la correcta y de cada error con nombre, o null si el error coincide con otro par. */
function candidatos2(ecs, x0, y0) {
  const cumple = (e, x, y) => e.esSolucion({ x: F(x), y: F(y) });
  const [e1, e2] = ecs;
  const lista = [];
  const soloUna = (id, e, otraEc) => {
    // un par de la recta de `e` que no está en la otra
    const { a, b, c } = coeficientesDe(e);
    for (let d = 1; d <= 9; d++) {
      for (const s of [1, -1]) {
        const x = x0 + s * d;
        const yq = c.restar(a.multiplicar(F(x))).dividir(b);
        if (b.num === 0 || yq.den !== 1) continue;
        const y = yq.num;
        if (Math.abs(y) > 12 || Math.abs(x) > 12) continue;
        if (cumple(e, x, y) && !cumple(otraEc, x, y)) { lista.push({ id, x, y }); return; }
      }
    }
  };
  soloUna('solo-la-primera', e1, e2);
  soloUna('solo-la-segunda', e2, e1);
  lista.push({ id: 'x-e-y-cambiadas', x: y0, y: x0 }, { id: 'signo-de-x', x: -x0, y: y0 }, { id: 'signo-de-y', x: x0, y: -y0 }, { id: 'signo-de-los-dos', x: -x0, y: -y0 });
  const vistos = [`${x0},${y0}`];
  const bien = [];
  for (const c of lista) {
    const k = `${c.x},${c.y}`;
    if (vistos.includes(k) || ecs.every(e => cumple(e, c.x, c.y))) continue;
    vistos.push(k);
    bien.push(c);
  }
  return bien;
}

export function generar2Bruto(rng) {
  for (let i = 0; i < 500; i++) {
    const forma = rng.elegir(FORMAS2);
    const g = generarSistema(rng, { forma, tipo: 'una' });
    const { x, y } = g.resultado.solucion;
    const [x0, y0] = [x.num, y.num];
    if (x.den !== 1 || y.den !== 1) continue;
    const pool = candidatos2(g.sistema.ecuaciones, x0, y0);
    if (pool.length < 3) continue;
    // los dos «solo una ecuación» se ofrecen siempre que existan: son los errores que más enseñan
    const fijas = pool.filter(c => c.id.startsWith('solo-'));
    const resto = rng.barajar(pool.filter(c => !c.id.startsWith('solo-')));
    const elegidas = [...fijas, ...resto].slice(0, 3);
    const opciones = rng.barajar([{ x: x0, y: y0, error: null }, ...elegidas.map(c => ({ x: c.x, y: c.y, error: c.id }))]);
    return { ej: 2, eqs: g.sistema.ecuaciones.map(e => e.aTexto('es')), opciones, correcta: opciones.findIndex(o => o.error === null) };
  }
  throw new Error('No sale un sistema del ej. 2');
}
export const generar2 = sinReservados(2, generar2Bruto);
export const sistemaDe = it => it.eqs.map(ecuacionDe);
export const correcta2 = it => it.correcta;
/** Lo que tiene un ítem del ej. 2 cuando se elige `i`. */
export const error2 = (it, i) => it.opciones[i].error;
export const textoPar = o => `x = ${o.x < 0 ? MENOS : ''}${Math.abs(o.x)}, y = ${o.y < 0 ? MENOS : ''}${Math.abs(o.y)}`;

// --- Ej. 3: despejar una incógnita ---------------------------------------------------------------------

/** it: { ej: 3, eq, letra } (la letra que se despeja). */
function ecuacion3(rng) {
  for (let i = 0; i < 3000; i++) {
    const letra = rng.elegir(['x', 'y']);
    const a = nz(rng, -COTAS.coeficiente, COTAS.coeficiente);
    const b = nz(rng, -COTAS.coeficiente, COTAS.coeficiente);
    const c = nz(rng, -30, 30);
    const [ct, co] = letra === 'x' ? [a, b] : [b, a];
    if (Math.abs(ct) === 1 && Math.abs(co) === 1) continue;
    if (Math.abs(ct) === 1 && rng.azar() < 0.5) continue;
    let eq;
    if (rng.azar() < 0.7) {
      eq = textoEcuacion(polinomio(monomio(a, { x: 1 }).sumar(monomio(b, { y: 1 }))), c);
    } else {
      // a·x = b·y + c (una letra en cada miembro); con x de coeficiente 1 ya estaría despejada
      if (letra === 'x' && a === 1) continue;
      eq = ecuacionTexto(monomio(a, { x: 1 }).aTexto(), polinomio(monomio(b, { y: 1 }).sumar(polinomio(c))).aTexto());
    }
    const ec = leerEcuacion(eq);
    if (!ec.ok || despejar(ec.valor, letra) === null) continue;
    return { ej: 3, eq: ec.valor.aTexto('es'), letra };
  }
  throw new Error('No sale una ecuación del ej. 3');
}
export const solucion3 = it => despejar(ecuacionDe(it.eq), it.letra);
export const textoSolucion3 = it => solucion3(it).aTexto();

/** Las formas equivocadas del ítem: [{ id, valor: Polinomio }], distintas de la buena y entre sí. */
export function errores3(it) {
  const ec = ecuacionDe(it.eq);
  const T = it.letra, O = otra(T);
  const buena = solucion3(it);
  const lado = ec.izqP.coeficiente({ [T]: 1 }).num !== 0 ? 1 : -1;
  const p = lado === 1 ? ec.izqP.restar(ec.derP) : ec.derP.restar(ec.izqP);
  const alfa = p.coeficiente({ [T]: 1 });
  const resto = p.restar(monomio(alfa, { [T]: 1 })); // alfa·T + resto = 0
  const sinT = resto.opuesto();
  const cand = {
    'sin-cambiar-signo': () => resto.porNumero(alfa.inversa()),
    'sin-dividir': () => sinT,
    'divide-solo-un-termino': () => {
      const ts = sinT.terminos();
      if (ts.length < 2) return null;
      const [primero, ...otros] = ts;
      const m1 = monomio(primero.coef, primero.exps).porNumero(alfa.inversa());
      return otros.reduce((acc, t) => acc.sumar(monomio(t.coef, t.exps)), m1);
    },
    'despeja-la-otra': () => despejar(ec, O),
  };
  const salida = [];
  for (const id of ERRORES3) {
    let v = null;
    try { v = cand[id](); } catch { v = null; }
    if (!v || v.equals(buena) || salida.some(s => s.valor.equals(v))) continue;
    salida.push({ id, valor: v });
  }
  return salida;
}
export const generar3 = sinReservados(3, rng => {
  for (let i = 0; i < 500; i++) {
    const it = ecuacion3(rng);
    if (errores3(it).length >= 2) return it;
  }
  throw new Error('No se encuentra un ítem del ej. 3 con errores suficientes');
});

const MSG3 = {
  'misma-letra': P('La respuesta no debe llevar la letra que despejas: escribe solo lo que hay al otro lado del igual.', 'The answer must not contain the letter you are isolating: type only what goes on the other side of the equals sign.'),
};
/** Lee lo tecleado en el ej. 3: { ok, valor: Polinomio }. Acepta «y = …» delante. */
export function leerDespeje(texto, it) {
  let s = String(texto ?? '').trim();
  const m = /^([xy])\s*=\s*(.*)$/i.exec(s);
  if (m) {
    if (m[1].toLowerCase() !== it.letra) return { ok: false, motivo: 'otra-letra', mensaje: P(`Aquí hay que despejar ${it.letra}.`, `Here you need to make ${it.letra} the subject.`) };
    s = m[2];
  }
  const r = leerExpresion(s, { letras: ['x', 'y'] });
  if (!r.ok) return r;
  if (r.valor.letras().includes(it.letra)) return { ok: false, motivo: 'misma-letra', mensaje: MSG3['misma-letra'] };
  return { ok: true, valor: r.valor };
}
/** null si acierta (por igualdad de polinomios); si no, el id del error con nombre o 'otro-error'. */
export function error3(it, valor) {
  if (valor.equals(solucion3(it))) return null;
  return errores3(it).find(e => e.valor.equals(valor))?.id ?? 'otro-error';
}

// --- Los pasos (para «No lo sé» y el feedback) ----------------------------------------------------------

export const textoNumero = f => textoFraccion(f);
export const numeroTexto = n => `${n < 0 ? MENOS : ''}${Math.abs(n)}`;
export { mayorNumero };
