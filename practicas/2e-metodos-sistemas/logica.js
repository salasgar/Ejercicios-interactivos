// Práctica de 2.º «Métodos de resolución» (`2e-metodos-sistemas`, ficha 31 del reparto P2E): lógica pura (sin DOM ni red),
// probada por fuerza bruta en `tests/practicas-2e-metodos-sistemas.test.js`. Un ítem es `{ ej, e1, e2, forma, … }`: `e1` y `e2`
// son las ecuaciones tal cual se muestran (se vuelven a leer con `sistemaDe`). La solución es un par `{ x, y }` de Fraccion.
//
//   Ej. 1  por sustitución (una letra ya despejada): se teclean x e y.
//   Ej. 2  por igualación (la misma letra despejada en las dos): se teclean x e y.
//   Ej. 3  por reducción (multiplicando si hace falta): se teclean x e y.
//   Ej. 4  ¿qué método es el más cómodo? tres botones.
//   Ej. 5  con paréntesis o denominadores (se preparan antes): se teclean x e y.

import { huella } from '../_comun/proporcion.js';
import { aTexto as textoFraccion, Fraccion } from '../_comun/fracciones.js';
import {
  leerNumero, generarSistema, sistema, despejar, despejadaEn, metodoMasComodo, ERRORES_TIPICOS, COTAS as COTAS_PIEZA,
  polinomio, monomio, exacto, escribir, sumandos, ecuacion,
} from '../_comun/polinomios.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from './reserva.js';

const P = (es, en) => ({ es, en });
const F = n => new Fraccion(n, 1);
const gcd = (a, b) => { let x = Math.abs(a), y = Math.abs(b); while (y) [x, y] = [y, x % y]; return x; };
const lcm = (a, b) => (a / gcd(a, b)) * b;

// --- Errores con nombre ------------------------------------------------------------------

const METODOS = ['sustitucion', 'igualacion', 'reduccion'];
export const NOMBRES_METODO = {
  sustitucion: P('sustitución', 'substitution'),
  igualacion: P('igualación', 'equating'),
  reduccion: P('reducción', 'elimination'),
};
export const ERRORES_PROPIOS = {
  'sustitucion-transponer-sin-signo': { nombre: P('Pasar el número al otro miembro sin cambiarle el signo', 'Moving a number across the = sign without changing its sign') },
  'sustitucion-dividir-al-reves': { nombre: P('Dividir al revés al despejar la letra', 'Dividing the wrong way round when isolating the letter') },
  'igualar-sumando-constantes': { nombre: P('Al igualar, sumar los números en vez de restarlos', 'Adding the numbers instead of subtracting when equating') },
  'igualar-sumando-coeficientes': { nombre: P('Al igualar, sumar los números de la letra en vez de restarlos', 'Adding the numbers in front of the letter instead of subtracting') },
  'igualar-dividir-al-reves': { nombre: P('Dividir al revés al despejar la letra', 'Dividing the wrong way round when isolating the letter') },
  'reduccion-signo-combinar': { nombre: P('Sumar en vez de restar (o al revés) los términos de la otra letra', 'Adding instead of subtracting (or the other way round) the terms of the other letter') },
  'reduccion-sustituir-signo': { nombre: P('Un signo mal al volver a sustituir para hallar la otra letra', 'A wrong sign when substituting back to find the other letter') },
  ...Object.fromEntries(METODOS.flatMap(b => METODOS.filter(o => o !== b).map(o => [`${b}-dice-${o}`, {
    nombre: P(`Elige ${NOMBRES_METODO[o].es} cuando lo más cómodo es ${NOMBRES_METODO[b].es}`, `Chooses ${NOMBRES_METODO[o].en} when ${NOMBRES_METODO[b].en} is the easiest`),
  }]))),
};
export const nombreError = id => ERRORES_PROPIOS[id]?.nombre ?? ERRORES_TIPICOS[id]?.nombre ?? null;

/** Errores de preparación (ej. 5) que son de la pieza común: se reescriben aquí porque la pieza los calcula con una sola letra. */
export const ERRORES_PREPARAR = ['parentesis-solo-primero', 'menos-parentesis-solo-primero', 'mcm-solo-al-primero', 'sin-multiplicar-enteros', 'menos-delante-de-fraccion'];

// --- Cotas ----------------------------------------------------------------------------------

/** Las del sistema (pieza común): |coeficiente| ≤ 9, |número| ≤ 80, |solución| ≤ 7. En el ej. 5 los denominadores llegan a 5. */
export const COTAS = { coeficiente: COTAS_PIEZA.sistema.coeficiente, constante: COTAS_PIEZA.sistema.constante, solucion: COTAS_PIEZA.sistema.solucion, denominador: 5 };

// --- El sistema y su solución ---------------------------------------------------------------------

export const sistemaDe = it => sistema(it.e1, it.e2);
export const solucionDe = it => sistemaDe(it).resolver().solucion;
export const textoSolucion = it => { const s = solucionDe(it); return `x = ${textoFraccion(s.x)}, y = ${textoFraccion(s.y)}`; };
const par = (x, y) => Object.freeze({ x: x.simplificar(), y: y.simplificar() });
export const mismoPar = (a, b) => a.x.equals(b.x) && a.y.equals(b.y);
/** `a x + b y = c` como texto, con a, b, c números o Fraccion. */
export const textoEc = (a, b, c) => `${polinomio(monomio(exacto(a), { x: 1 }).sumar(monomio(exacto(b), { y: 1 }))).aTexto()} = ${textoFraccion(exacto(c))}`;
export const textoTermino = (k, letra) => monomio(exacto(k), { [letra]: 1 }).aTexto();
const otra = l => (l === 'x' ? 'y' : 'x');

// --- Casos reservados -------------------------------------------------------------------

export const clave1 = it => `1|${it.e1}|${it.e2}`;
export const clave2 = it => `2|${it.e1}|${it.e2}`;
export const clave3 = it => `3|${it.e1}|${it.e2}`;
export const clave4 = it => `4|${it.e1}|${it.e2}`;
export const clave5 = it => `5|${it.e1}|${it.e2}`;
const CLAVES = [null, clave1, clave2, clave3, clave4, clave5];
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

// --- Ej. 1: sustitución -----------------------------------------------------------------------------

/** La ecuación despejada (s = m·o + n) y la otra (coefS·s + coefO·o = c). */
export function datosSustitucion(it) {
  const S = sistemaDe(it);
  const i = despejadaEn(S.ecuaciones[0]) ? 0 : 1;
  const s = despejadaEn(S.ecuaciones[i]);
  const o = otra(s);
  const p = despejar(S.ecuaciones[i], s);
  const g = S.formaGeneral()[1 - i];
  return {
    i, s, o, m: p.coeficiente({ [o]: 1 }), n: p.terminoIndependiente(), expr: p.aTexto(),
    coefS: s === 'x' ? g.a : g.b, coefO: s === 'x' ? g.b : g.a, c: g.c, otraEcuacion: i === 0 ? it.e2 : it.e1,
  };
}
/** Al sustituir: A·o = B. */
export function ecuacionSustituida(d) {
  return { A: d.coefS.multiplicar(d.m).sumar(d.coefO), B: d.c.restar(d.coefS.multiplicar(d.n)) };
}
function parDe(s, o, valorO, m, n) {
  const vs = m.multiplicar(valorO).sumar(n);
  return s === 'x' ? par(vs, valorO) : par(valorO, vs);
}
function errores1(it) {
  const d = datosSustitucion(it);
  const { A, B } = ecuacionSustituida(d);
  const candidatos = [
    ['sustitucion-sin-parentesis', d.c.restar(d.n), A],
    ['sustitucion-transponer-sin-signo', d.c.sumar(d.coefS.multiplicar(d.n)), A],
    ['sustitucion-dividir-al-reves', A, B],
  ];
  return candidatos.filter(([, num, den]) => den.num !== 0).map(([id, num, den]) => ({ id, valor: parDe(d.s, d.o, num.dividir(den), d.m, d.n) }));
}

// --- Ej. 2: igualación --------------------------------------------------------------------------------

export function datosIgualacion(it) {
  const S = sistemaDe(it);
  const s = despejadaEn(S.ecuaciones[0]);
  const o = otra(s);
  const [p1, p2] = S.ecuaciones.map(e => despejar(e, s));
  return {
    s, o, m1: p1.coeficiente({ [o]: 1 }), n1: p1.terminoIndependiente(), m2: p2.coeficiente({ [o]: 1 }), n2: p2.terminoIndependiente(),
    expr1: p1.aTexto(), expr2: p2.aTexto(),
  };
}
function errores2(it) {
  const d = datosIgualacion(it);
  const A = d.m1.restar(d.m2), B = d.n2.restar(d.n1);
  const candidatos = [
    ['igualar-sumando-constantes', d.n2.sumar(d.n1), A],
    ['igualar-sumando-coeficientes', B, d.m1.sumar(d.m2)],
    ['igualar-dividir-al-reves', A, B],
  ];
  return candidatos.filter(([, num, den]) => den.num !== 0).map(([id, num, den]) => ({ id, valor: parDe(d.s, d.o, num.dividir(den), d.m1, d.n1) }));
}

// --- Ej. 3: reducción ------------------------------------------------------------------------------------

/** La forma general con enteros: [{ a, b, c }, { a, b, c }] (números). */
export const enterosDe = g => g.map(({ a, b, c }) => ({ a: a.valor(), b: b.valor(), c: c.valor() }));

/**
 * El plan de la reducción de dos ecuaciones a·x + b·y = c con enteros: se elimina la letra que menos multiplicaciones pide
 * (la y si empatan). k1 y k2 multiplican a cada ecuación y s = −1 si hay que restarlas (los coeficientes de la letra tienen el
 * mismo signo) o +1 si hay que sumarlas. Queda A·resto = B.
 */
export function planReduccion(g1, g2) {
  const coste = (p, q) => { const L = lcm(Math.abs(p), Math.abs(q)); return L / Math.abs(p) + L / Math.abs(q); };
  const elim = coste(g1.a, g2.a) < coste(g1.b, g2.b) ? 'x' : 'y';
  const [ce1, ce2, cr1, cr2] = elim === 'y' ? [g1.b, g2.b, g1.a, g2.a] : [g1.a, g2.a, g1.b, g2.b];
  const L = lcm(Math.abs(ce1), Math.abs(ce2));
  const k1 = L / Math.abs(ce1), k2 = L / Math.abs(ce2);
  const s = Math.sign(ce1) === Math.sign(ce2) ? -1 : 1;
  const A = k1 * cr1 + s * k2 * cr2, B = k1 * g1.c + s * k2 * g2.c;
  return { elim, resto: otra(elim), ce1, ce2, cr1, cr2, c1: g1.c, c2: g2.c, k1, k2, s, A, B };
}
const parDePlan = (p, restoValor, elimValor) => (p.resto === 'x' ? par(restoValor, elimValor) : par(elimValor, restoValor));
/** La solución del plan: el valor de la letra que queda y el de la eliminada (de la 1.ª ecuación). */
export function solucionPlan(p) {
  const resto = F(p.B).dividir(F(p.A));
  return { resto, elim: F(p.c1).restar(F(p.cr1).multiplicar(resto)).dividir(F(p.ce1)) };
}
export function erroresReduccion(p) {
  const { resto: restoBien } = solucionPlan(p);
  const desde = (A2, B2) => {
    if (A2 === 0) return null;
    const r = F(B2).dividir(F(A2));
    return parDePlan(p, r, F(p.c1).restar(F(p.cr1).multiplicar(r)).dividir(F(p.ce1)));
  };
  const lista = [];
  if (p.s === -1) lista.push(['reduccion-sumar-constantes', desde(p.A, p.k1 * p.c1 + p.k2 * p.c2)]);
  if (p.k1 > 1 || p.k2 > 1) lista.push(['reduccion-sin-multiplicar-c', desde(p.A, (p.k1 > 1 ? p.c1 : p.k1 * p.c1) + p.s * (p.k2 > 1 ? p.c2 : p.k2 * p.c2))]);
  lista.push(['reduccion-signo-combinar', desde(p.k1 * p.cr1 - p.s * p.k2 * p.cr2, p.B)]);
  const vuelta = F(p.c1).sumar(F(p.cr1).multiplicar(restoBien)).dividir(F(p.ce1));
  lista.push(['reduccion-sustituir-signo', parDePlan(p, restoBien, vuelta)]);
  return lista.filter(([, v]) => v).map(([id, valor]) => ({ id, valor }));
}
export const planDe = it => { const [g1, g2] = enterosDe(sistemaDe(it).formaGeneral()); return planReduccion(g1, g2); };
function errores3(it) { return erroresReduccion(planDe(it)); }

// --- Ej. 4: qué método ---------------------------------------------------------------------------------------

export const OPCIONES4 = METODOS;
export const correcta4 = it => metodoMasComodo(sistemaDe(it));
export function error4(it, elegida) {
  const buena = correcta4(it);
  return elegida === buena ? null : `${buena}-dice-${elegida}`;
}

// --- Ej. 5: preparar antes --------------------------------------------------------------------------------------

/** El sistema ya preparado: a·x + b·y = c con enteros sin factor común (un factor en cada ecuación). */
export function preparadoDe(it) {
  return sistemaDe(it).formaGeneral().map(({ a, b, c }) => {
    const m = [a, b, c].reduce((acc, f) => lcm(acc, f.den), 1);
    const [A, B, C] = [a, b, c].map(f => f.multiplicar(F(m)).valor());
    const g = gcd(gcd(A, B), C) || 1;
    return { a: A / g, b: B / g, c: C / g, entre: g };
  });
}
export const tieneParentesis = it => /\(/.test(it.e1 + it.e2) && !/\/\d/.test(it.e1 + it.e2);
export const tieneDenominadores = it => /\/\d/.test(it.e1 + it.e2);

const vp = n => polinomio(escribir(n));
const valorDe = (ts, m, modo, cuenta) => ts.reduce((acc, { signo, e }) => {
  const sig = v => v.porNumero(signo);
  const sub = n => sumandos(n.t === '()' ? n.a : n).map(t => vp(t.e).porNumero(t.signo));
  if (e.t === '/') {
    const f = F(m).dividir(vp(e.b).terminoIndependiente());
    const num = sub(e.a);
    if (num.length > 1 && modo === 'mcm-solo-al-primero') { cuenta.n++; return acc.sumar(sig(num[0].porNumero(f).sumar(num.slice(1).reduce((a, t) => a.sumar(t), polinomio(0))))); }
    if (num.length > 1 && modo === 'menos-delante-de-fraccion' && signo === -1) {
      cuenta.n++;
      return acc.sumar(num[0].porNumero(f).opuesto().sumar(num.slice(1).reduce((a, t) => a.sumar(t.porNumero(f)), polinomio(0))));
    }
    return acc.sumar(sig(vp(e).porNumero(m)));
  }
  if (e.t === '*' || e.t === '()') {
    const [k, par_] = e.t === '()' ? [polinomio(1), e] : [e.a, e.b].every(n => n.t !== '()') ? [null, null] : (e.a.t === '()' ? [vp(e.b), e.a] : [vp(e.a), e.b]);
    if (par_ && sub(par_).length > 1 && k.esConstante()) {
      const dentro = sub(par_), K = k;
      if (modo === 'parentesis-solo-primero' && e.t === '*') { cuenta.n++; return acc.sumar(sig(dentro[0].multiplicar(K).sumar(dentro.slice(1).reduce((a, t) => a.sumar(t), polinomio(0))))); }
      if (modo === 'menos-parentesis-solo-primero' && signo === -1) {
        cuenta.n++;
        return acc.sumar(dentro[0].multiplicar(K).opuesto().sumar(dentro.slice(1).reduce((a, t) => a.sumar(t.multiplicar(K)), polinomio(0))));
      }
    }
  }
  return acc.sumar(sig(modo === 'sin-multiplicar-enteros' ? vp(e) : vp(e).porNumero(m)));
}, polinomio(0));

const mcmDe = ts => ts.reduce((m, { e }) => (e.t === '/' ? lcm(m, Math.abs(vp(e.b).terminoIndependiente().num)) : m), 1);

/** El sistema mal preparado con un error de procedimiento (o null si no se aplica). */
function malPreparado(it, modo) {
  const S = sistemaDe(it);
  const cuenta = { n: 0 };
  const eqs = S.ecuaciones.map(e => {
    const izq = sumandos(e.izq), der = sumandos(e.der);
    const m = lcm(mcmDe(izq), mcmDe(der));
    return ecuacion(valorDe(izq, m, modo, cuenta).aTexto(), valorDe(der, m, modo, cuenta).aTexto());
  });
  if (!cuenta.n && modo !== 'sin-multiplicar-enteros') return null;
  try {
    const r = sistema(eqs[0], eqs[1]).resolver();
    return r.tipo === 'una' ? par(r.solucion.x, r.solucion.y) : null;
  } catch { return null; }
}
function errores5(it) {
  const lista = [];
  for (const id of ERRORES_PREPARAR) {
    const valor = malPreparado(it, id);
    if (valor) lista.push({ id, valor });
  }
  const [g1, g2] = preparadoDe(it);
  return [...lista, ...erroresReduccion(planReduccion(g1, g2)).filter(e => e.id === 'reduccion-signo-combinar' || e.id === 'reduccion-sustituir-signo')];
}

// --- Errores de un ítem --------------------------------------------------------------------------------------------

const ERRORES_DE = [null, errores1, errores2, errores3, null, errores5];
/** Los errores con nombre de un ítem de respuesta numérica: [{ id, valor: {x, y} }], todos distintos de la buena y entre sí. */
export function errores(it) {
  const buena = solucionDe(it);
  const salida = [];
  for (const e of ERRORES_DE[it.ej](it)) {
    if (mismoPar(e.valor, buena) || salida.some(s => mismoPar(s.valor, e.valor))) continue;
    salida.push(e);
  }
  return salida;
}

// --- Generadores -------------------------------------------------------------------------------

const desde = (rng, ej, opciones) => {
  const g = generarSistema(rng, opciones);
  const [e1, e2] = g.sistema.ecuaciones.map(e => e.aTexto('es'));
  return { ej, e1, e2, forma: opciones.forma };
};
const conErrores = (fabricar, minimo = 2) => rng => {
  for (let i = 0; i < 500; i++) {
    const it = fabricar(rng);
    if (errores(it).length >= minimo) return it;
  }
  throw new Error('No se encuentra un ítem con errores suficientes');
};

export const generar1 = sinReservados(1, conErrores(rng => desde(rng, 1, { forma: 'una-despejada' })));
export const generar2 = sinReservados(2, conErrores(rng => desde(rng, 2, { forma: 'dos-despejadas' })));
export const generar3 = sinReservados(3, conErrores(rng => desde(rng, 3, { forma: rng.elegir(['general', 'general', 'opuestos', 'iguales']) })));
export const generar5 = sinReservados(5, conErrores(rng => desde(rng, 5, { forma: rng.elegir(['parentesis', 'denominadores']) })));

/** Ej. 4: se reparte por igual entre los tres métodos; solo sistemas en los que uno lo es claramente. */
export const generar4 = sinReservados(4, rng => {
  const metodo = rng.elegir(METODOS);
  for (let i = 0; i < 500; i++) {
    const forma = metodo === 'sustitucion' ? 'una-despejada' : metodo === 'igualacion' ? 'dos-despejadas' : rng.elegir(['opuestos', 'iguales']);
    const it = desde(rng, 4, { forma });
    if (correcta4(it) === metodo) return { ...it, metodo };
  }
  throw new Error('No sale un sistema con un método claro');
});

// --- Lo que teclea el alumno ---------------------------------------------------------------------

const MSG = P('Escribe un número (por ejemplo −3 o 5/2).', 'Type a number (for example −3 or 5/2).');
/** Lee lo tecleado en la casilla de una letra: { ok, valor: Fraccion } o { ok: false, mensaje: { es, en } }. */
export function leerValor(texto, letra) {
  const t = String(texto ?? '').trim().replace(new RegExp(`^${letra}\\s*=\\s*`, 'i'), '');
  const v = t === '' ? null : leerNumero(t);
  return v ? { ok: true, valor: v } : { ok: false, mensaje: MSG };
}

/** null si acierta; si no, el id del error con nombre o 'otro-error'. `valor`: { x: Fraccion, y: Fraccion }. */
export function errorPar(it, valor) {
  if (mismoPar(valor, solucionDe(it))) return null;
  const e = errores(it).find(x => mismoPar(x.valor, valor));
  return e ? e.id : 'otro-error';
}
export const error1 = errorPar;
export const error2 = errorPar;
export const error3 = errorPar;
export const error5 = errorPar;
