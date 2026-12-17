// Práctica «Caza el error» de la unidad 5, Decimals (PU2, tarea 128): lógica pura (sin DOM ni red).
// Los generadores devuelven DATOS (JSON): la base vuelve a montar el mismo ítem al cambiar de idioma,
// así que las líneas del cálculo se guardan como SEGMENTOS y se escriben al pintar, con coma o punto
// según el idioma:
//   'texto'        tal cual (operadores, cifras sueltas)
//   { d: '2,50' }  un decimal, escrito con las cifras que tiene (2,50 no se normaliza)
//   { f: [3, 4] }  una fracción con raya
//   { p: [1, 3] }  su decimal periódico con puntos suspensivos (0,333…)
//   { t: {es,en} } una palabra o frase
//
// Cada plantilla es UN error típico de `ERRORES_TIPICOS` (decimales.js) con sus números. Da una
// cadena de TRES líneas: la 1 es el enunciado y nunca está mal; la 2 o la 3 es la mala. Las líneas
// de después de la mala siguen de ella (el compañero no vuelve a equivocarse). Sin error, las tres
// están bien, y alguna veces el resultado lleva ceros al final (3,50): no es un error (`NO_ES_ERROR`).
//
// Ítem: { tipo: 'donde' | 'que' | 'corrige', plantilla, params, lineas, falsa (0-2 o null), error, ... }.

import {
  decimal, deTexto, aTexto, sumar, restar, multiplicar, dividir, porPotenciaDe10, redondear, truncar,
  mismoValor, comparar, deFraccion, aTextoPeriodico, ERRORES_TIPICOS, MENOS,
} from '../_comun/decimales.js';
import { fraccion, htmlFraccion } from '../_comun/fracciones.js';

const E = ERRORES_TIPICOS;
const D = deTexto;
const tx = d => aTexto(d, 'es');
const pot10 = n => 10 ** n;
const sd = d => ({ d: tx(d) });
const sf = (n, d) => ({ f: [n, d] });
const st = (es, en) => ({ t: { es, en } });

// ─── Casos que no se pueden repetir (regla de oro de contenido, punto 9) ──────
// Los alumnos ya tienen en papel la hoja de la semana (en claro) y tendrán el examen (por huella).

const huella = s => {
  let h = 0x811c9dc5;
  for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
};
const norm = x => tx(D(String(x)).normalizar());
/** Clave de un caso: el tipo de cálculo y sus operandos sin ceros finales (los sumandos y los factores no importan en qué orden). */
export const claveCaso = (tipo, ops, conmuta = false) => {
  const o = ops.map(norm);
  return `${tipo}|${(conmuta ? o.sort() : o).join('|')}`;
};

const HOJA = new Set([
  // Sumas y restas (hoja 1: sesión 3 y estimar; hoja 2: repaso)
  ...[['4,7', '3,25'], ['12,6', '0,84'], ['8,6', '2,75'], ['3,6', '1,25'], ['2,5', '0,4'], ['14,6', '8,3'], ['5,6', '12,9'], ['6,7', '2,85']]
    .map(c => claveCaso('suma+', c, true)),
  ...[['9,05', '3,8'], ['15,2', '7,64'], ['8', '0,46'], ['20', '7,35'], ['31,2', '9,8'], ['13,8', '6,1'], ['12', '4,37'], ['0,9', '0,36']]
    .map(c => claveCaso('suma−', c)),
  // Productos
  ...[['3,4', '6'], ['0,15', '7'], ['2,6', '0,3'], ['1,25', '0,8'], ['0,07', '0,4'], ['4,3', '2,1'], ['0,6', '0,7'], ['3,9', '2,1'], ['2,5', '0,4'], ['0,5', '0,8'], ['2,4', '1,5']]
    .map(c => claveCaso('producto', c, true)),
  // ×10, ×100, ×1000 (el decimal y el exponente)
  ...[['6,82', 1], ['0,072', 2], ['1,6', 3], ['23,8', 2], ['0,58', 1], ['5,3', 2], ['3,4', 1]].map(c => claveCaso('por10', c)),
  // Divisiones (dividendo y divisor)
  ...[['7,5', '5'], ['0,84', '7'], ['21,6', '8'], ['0,045', '5'], ['3,6', '0,4'], ['1,5', '0,25'], ['7', '0,05'], ['2,04', '0,6'], ['0,3', '0,012'], ['4,8', '0,12'],
    ['14,9', '3'], ['8,15', '0,7'], ['2,53', '0,06'], ['3,1', '0,6'], ['2,7', '0,09'], ['9,6', '3'], ['11', '4'], ['17', '5'], ['21', '8'], ['23', '6'], ['6,3', '0,9'], ['9', '2']]
    .map(c => claveCaso('division', c)),
  // Fracciones (numerador y denominador)
  ...[['1', '4'], ['4', '9'], ['9', '40'], ['5', '3'], ['3', '4']].map(c => claveCaso('fraccion', c)),
  // Redondeos (el número que se redondea, sea cual sea el orden)
  ...['4,726', '9,153', '12,849', '5,97', '0,996', '6,349', '5,847', '4,98', '7,354', '15,996'].map(s => claveCaso('redondeo', [s])),
  // Comparaciones (la pareja, en cualquier orden)
  ...[['9,3', '9,25'], ['0,6', '0,59'], ['5,6', '5,6'], ['3,04', '3,4'], ['0,37', '0,4'], ['12,09', '12,1'], ['8,62', '8,602'], ['4,12', '4,7'], ['8,7', '8,12'],
    ['2,08', '2,8'], ['0,509', '0,51'], ['5,8', '5,79'], ['5,8', '5,093'], ['5,8', '5,791'], ['5,79', '5,791']].map(c => claveCaso('compara', c, true)),
]);

/** Huellas (FNV-1a de `claveCaso`) de los casos de los exámenes 1 y 2 y del final de la unidad 5. */
export const HUELLAS_EXAMEN = new Set(["1qm50tk","47nn6w","e2i56g","qk3wj4","znke80","2zrvpe","13sbsxw","1h4baqg","pgzn7","1wjpzkz","cqm24p","1l1rqhw","4nzf4x","6e3i1q","1vaece3","a1qjzo","b77gnn","1df64ac","11iulqa","1tq2npa","2g901g","pfenks","em9bow","585ysb","1t3wp7s","1ixktzy","xegl6t","1jhrt1k","1hgygf8","1pujpfe","1cp7rhi","lumgtk","idsxrv","2v0uv8","1vuehdb","19irqnf","qyrnm7","195esx3","14re1uc","1dk1l4g","1b7jvh0","1af7slm","78w26i","en8xun","1dgp45q","vtolxo","1k1cbtl","sjrip2","11l6qjd","fn3asl","ypqvci","9ptbwe","1l3e8xb","yf0scm","sfybs6","ei817d","zt7y9v","iqexj7","bfwm1","6ggiro","pewuzb","16bmj58","1hi5bra","14edfet","m6lagw","1w56vl2","1ni210","1qgq9id","et3hy5","p2e0df","1tr864i","1oazo6z","1gb3835","12a2dg7","diqp60","14lseex","rgusbf","zaex84","1q8joh6","pjx5tb","iqoiui","1cv3bd8","1d5cheg","96105a","rqsivq","sr3gfv","glawqr","1k0wj6y","1c0329x","ouaq24","p5j6co","1its2ud","1y1m6sf","14111yf","xqvymu","1f4y1nd","nfuoy5","w2xc6k","w0wn9i","1oz9r88","1nqzmls","qcpre1","pr65ud","14zpxty","pzk9at","1av3ftf","amqbi6","e7lezx","k3ymzv","1yco5j8","1aacpme","ox37vw","1vdqnkc","eqakds","1gkqofa","1mn32ep","1qsu5ba","gwida","l1wdyf","1ehjcc6","6ghjsh","1vzyg1p","262ol2","1civpx","10f67xs","1xs7pp2","uqjjcj","1l8qbsy","nvitwk","1db21eb","1xhi5s","nqa16z","fvyipr","1i0uoio","1fgd7xi","lsn636","124a1me","7vay9s","125nnzx","fymzzc","1fsjqo0","149s6ok","18f52gy","uwz70","v0hg2w","1fon1pp"]);
export { huella, HOJA };

const prohibida = clave => HOJA.has(clave) || HUELLAS_EXAMEN.has(huella(clave));
const prohibido = (plantilla, params) => prohibida(plantilla.caso(params)) || (plantilla.casoPrimera && prohibida(plantilla.casoPrimera(params)));

// ─── Ayudas para los números ───────────────────────────────────────────────────

/** Decimal de `k` cifras con la parte entera en [lo, hi] y la última cifra distinta de 0. */
function dec(rng, k, lo, hi) {
  for (let i = 0; i < 50; i++) {
    const m = rng.entero(Math.round(lo * pot10(k)), Math.round(hi * pot10(k)));
    if (k === 0 || m % 10 !== 0) return decimal(m, k);
  }
  return decimal(Math.round(lo * pot10(k)) + 1, k);
}
const mEntre = (rng, k, lo, hi) => {
  for (let i = 0; i < 50; i++) { const m = rng.entero(lo, hi); if (m % 10 !== 0) return decimal(m, k); }
  return decimal(lo + 1, k);
};
/** ¿Termina en cero la escritura (3,50)? */
const conCerosFinales = d => d.k > 0 && d.m % 10 === 0;
const digitoSiguiente = (s, c) => Math.floor(Math.abs(s.m) / pot10(s.k - c - 1)) % 10;
const cmpTexto = rel => (rel < 0 ? '<' : rel > 0 ? '>' : '=');

// ─── Plantillas ────────────────────────────────────────────────────────────────
// Cada una: id (= error), clase (a qué cálculo se aplica), tipo (para `claveCaso`), `corrige` (¿el resultado
// bueno se puede teclear?), `params(rng)`, `caso(p)`, `cadena(p, mal)` → { lineas, falsa },
// `bien(p)` (Decimal) y `malFinal(p)` (la última línea mala), `valorError(p)` (lo que da la función
// del error, para comprobar qué nombres NO explican el resultado), `args(id, p)` y `porque(p, idioma)`.

export const PLANTILLAS = [];
const nueva = p => { PLANTILLAS.push(p); return p; };

// — Sumar o restar alineando a la derecha —
nueva({
  id: 'alinea-a-la-derecha', clase: 'suma', tipo: 'suma', corrige: true,
  params(rng) {
    const [ka, kb] = rng.elegir([[1, 2], [2, 1], [0, 2], [2, 0]]);
    let a = ka === 0 ? decimal(rng.entero(2, 30), 0) : mEntre(rng, ka, ka === 1 ? 12 : 105, ka === 1 ? 99 : 399);
    let b = kb === 0 ? decimal(rng.entero(2, 30), 0) : mEntre(rng, kb, kb === 1 ? 12 : 105, kb === 1 ? 99 : 399);
    const op = rng.elegir(['+', MENOS]);
    if (op === MENOS && a.valor() < b.valor()) [a, b] = [b, a];
    const mal = E['alinea-a-la-derecha'].fn(a, b, op);
    return mal && mal.m > 0 ? [tx(a), tx(b), op] : null;
  },
  caso: p => claveCaso(`suma${p[2] === '+' ? '+' : '−'}`, [p[0], p[1]], p[2] === '+'),
  cadena(p, mal) {
    const [a, b, op] = [D(p[0]), D(p[1]), p[2]];
    const k = Math.max(a.k, b.k);
    const l1 = [sd(a), ` ${op} `, sd(b)];
    if (!mal) return { lineas: [l1, ['= ', sd(a.conCifras(k)), ` ${op} `, sd(b.conCifras(k))], ['= ', sd(this.bien(p))]], falsa: null };
    // JL, 23-11: antes «3,81 + 7,9 = 381 + 79 = 4,60» tenía DOS líneas falsas (381 + 79 no es 4,60). El alumno
    // que alinea a la derecha hace la cuenta en vertical y escribe directamente el resultado: una sola línea mala.
    return { lineas: [l1, ['= ', sd(this.malFinal(p))]], falsa: 1 };
  },
  bien: p => (p[2] === '+' ? sumar(p[0], p[1]) : restar(p[0], p[1])),
  malFinal: p => E['alinea-a-la-derecha'].fn(D(p[0]), D(p[1]), p[2]),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[D(p[0]), D(p[1]), p[2]]],
  porque(p, i) {
    const [a, b, op] = [D(p[0]), D(p[1]), p[2]], k = Math.max(a.k, b.k), T = x => aTexto(x, i);
    const pa = T(a.conCifras(k)), pb = T(b.conCifras(k));
    return i === 'en'
      ? `${T(a)} ${op} ${T(b)} = ${pa} ${op} ${pb} = ${T(this.bien(p))}. Working with ${a.m} and ${b.m} without looking at the points gives another number.`
      : `${T(a)} ${op} ${T(b)} = ${pa} ${op} ${pb} = ${T(this.bien(p))}. Operar ${a.m} y ${b.m} sin mirar las comas da otro número.`;
  },
});

// — La coma del producto —
nueva({
  id: 'coma-mal-puesta', clase: 'producto', tipo: 'producto', corrige: true,
  params(rng) {
    const [ka, kb] = rng.elegir([[1, 1], [1, 2], [2, 1]]);
    const a = ka === 1 ? mEntre(rng, 1, 12, 99) : mEntre(rng, 2, 105, 399);
    const b = kb === 1 ? mEntre(rng, 1, 2, 9) : mEntre(rng, 2, 11, 99);
    return E['coma-mal-puesta'].fn(a, b) ? [tx(a), tx(b), rng.entero(0, 1)] : null;
  },
  caso: p => claveCaso('producto', [p[0], p[1]], true),
  cadena(p, mal) {
    const [a, b] = [D(p[0]), D(p[1])];
    // JL, 22-11: «2,12 · 0,9 = 212 · 9» es falso. El paso sin comas no se escribe como igualdad, y la última
    // línea vuelve a escribir la cuenta con su resultado.
    const l1 = [sd(a), ' · ', sd(b)], l2 = [st('Sin comas: ', 'Without the points: '), `${a.m} · ${b.m} = ${a.m * b.m}`];
    if (!mal) return { lineas: [l1, l2, [...l1, ' = ', sd(p[2] ? this.bien(p).normalizar() : this.bien(p))]], falsa: null };
    return { lineas: [l1, l2, [...l1, ' = ', sd(this.malFinal(p))]], falsa: 2 };
  },
  bien: p => multiplicar(p[0], p[1]),
  malFinal: p => E['coma-mal-puesta'].fn(D(p[0]), D(p[1])).normalizar(),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[D(p[0]), D(p[1])]],
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], T = x => aTexto(x, i);
    return i === 'en'
      ? `${T(a)} · ${T(b)}: ${a.m} · ${b.m} = ${a.m * b.m}, with ${a.k} + ${b.k} = ${a.k + b.k} decimal places: ${T(this.bien(p))}.`
      : `${T(a)} · ${T(b)}: ${a.m} · ${b.m} = ${a.m * b.m}, con ${a.k} + ${b.k} = ${a.k + b.k} cifras decimales: ${T(this.bien(p))}.`;
  },
});

// — Multiplicar por 10, 100 o 1000 añadiendo ceros —
nueva({
  id: 'por-diez-anadiendo-cero', clase: 'por10', tipo: 'por10', corrige: true,
  params(rng) {
    const k = rng.elegir([1, 2]);
    const d = k === 1 ? mEntre(rng, 1, 12, 99) : mEntre(rng, 2, 11, 99);
    const n = rng.entero(1, 3);
    return [tx(d), n, rng.entero(2, 9)];
  },
  caso: p => claveCaso('por10', [p[0], p[1]]),
  cadena(p, mal) {
    const [d, n, c] = [D(p[0]), p[1], p[2]];
    const l1 = [sd(d), ` · ${pot10(n)} + ${c}`];
    if (!mal) { const x = porPotenciaDe10(d, n); return { lineas: [l1, ['= ', sd(x), ` + ${c}`], ['= ', sd(sumar(x, c))]], falsa: null }; }
    const x = E['por-diez-anadiendo-cero'].fn(d, n);
    return { lineas: [l1, ['= ', sd(x), ` + ${c}`], ['= ', sd(sumar(x, c))]], falsa: 1 };
  },
  bien: p => sumar(porPotenciaDe10(D(p[0]), p[1]), p[2]),
  malFinal: p => sumar(E['por-diez-anadiendo-cero'].fn(D(p[0]), p[1]), p[2]),
  valorError: p => E['por-diez-anadiendo-cero'].fn(D(p[0]), p[1]),
  args: (id, p) => [[D(p[0]), p[1]]],
  porque(p, i) {
    const [d, n] = [D(p[0]), p[1]], T = x => aTexto(x, i);
    const x = porPotenciaDe10(d, n);
    return i === 'en'
      ? `${T(d)} · ${pot10(n)}: the decimal point moves ${n} place${n > 1 ? 's' : ''} to the right, so it is ${T(x)}. Adding a zero (${T(this.valorError(p))}) does not change the number. The total is ${T(this.bien(p))}.`
      : `${T(d)} · ${pot10(n)}: la coma se mueve ${n} lugar${n > 1 ? 'es' : ''} a la derecha y sale ${T(x)}. Añadir un cero (${T(this.valorError(p))}) no cambia el número. El total es ${T(this.bien(p))}.`;
  },
});

// — Redondear cortando y redondear en cadena —
const ORDEN = { 0: st('a la unidad', 'to the nearest whole number'), 1: st('a la décima', 'to one decimal place'), 2: st('a la centésima', 'to two decimal places') };
function redondeo(id) {
  return nueva({
    id, clase: 'redondeo', tipo: 'redondeo', corrige: true,
    params(rng) {
      const c = rng.entero(0, 2);
      const ks = id === 'redondea-en-cadena' ? c + 2 : rng.elegir([c + 1, c + 2]);
      const s = mEntre(rng, ks, 2 * pot10(ks), 19 * pot10(ks));
      if (E[id].fn(s, c) === null) return null;
      const a = decimal(rng.entero(1, Math.floor(s.valor() * 10) - 1), 1);
      if (a.m % 10 === 0) return null;
      const b = restar(s, a);
      return b.m > 0 && b.m % 10 !== 0 ? [tx(a), tx(b), c] : null;
    },
    caso: p => claveCaso('redondeo', [tx(sumar(p[0], p[1]))]),
    casoPrimera: p => claveCaso('suma+', [p[0], p[1]], true),
    cadena(p, mal) {
      const [a, b, c] = [D(p[0]), D(p[1]), p[2]], s = sumar(a, b);
      const l3 = r => ['≈ ', sd(r), ' (', ORDEN[c], ')'];
      return { lineas: [[sd(a), ' + ', sd(b)], ['= ', sd(s)], l3(mal ? this.malFinal(p) : this.bien(p))], falsa: mal ? 2 : null };
    },
    bien: p => redondear(sumar(p[0], p[1]), p[2]),
    malFinal: p => E[id].fn(sumar(p[0], p[1]), p[2]),
    valorError(p) { return this.malFinal(p); },
    args: (idx, p) => [[sumar(p[0], p[1]), p[2]]],
    cifras: p => p[2],
    porque(p, i) {
      const s = sumar(p[0], p[1]), c = p[2], T = x => aTexto(x, i), r = this.bien(p);
      const orden = ORDEN[c].t[i];
      if (id === 'redondea-truncando') {
        return i === 'en'
          ? `${T(s)} ${orden}: the next digit is ${digitoSiguiente(s, c)}, so it is ${T(r)}, not ${T(this.malFinal(p))}. Cutting is not rounding.`
          : `${T(s)} ${orden}: la cifra siguiente es ${digitoSiguiente(s, c)}, así que sale ${T(r)}, no ${T(this.malFinal(p))}. Cortar no es redondear.`;
      }
      const pasos = [T(s)];
      for (let k = s.k - 1; k >= c; k--) pasos.push(T(redondear(s, k)));
      return i === 'en'
        ? `${T(s)} ${orden}: the next digit is ${digitoSiguiente(s, c)}, so it is ${T(r)}. Rounding digit by digit (${pasos.join(' → ')}) gives ${T(this.malFinal(p))}.`
        : `${T(s)} ${orden}: la cifra siguiente es ${digitoSiguiente(s, c)}, así que sale ${T(r)}. Redondear cifra a cifra (${pasos.join(' → ')}) da ${T(this.malFinal(p))}.`;
    },
  });
}
redondeo('redondea-truncando');
redondeo('redondea-en-cadena');

// — Dividir: la coma del cociente, la coma solo en el divisor y el resto de la original —
nueva({
  id: 'olvida-coma-cociente', clase: 'division', tipo: 'division', corrige: true,
  params(rng) {
    const q = rng.elegir([1, 2]) === 1 ? mEntre(rng, 1, 11, 99) : mEntre(rng, 2, 101, 299);
    const b = rng.entero(2, 9);
    const a = multiplicar(q, b);
    return a.m % 10 === 0 || a.k !== q.k ? null : [tx(a), String(b)];
  },
  caso: p => claveCaso('division', [p[0], p[1]]),
  cadena(p, mal) {
    const [a, b] = [D(p[0]), D(p[1])], q = this.bien(p);
    // JL, 22-11: «10,14 : 6 = 1014 : 6» es falso; el paso sin coma no es una igualdad (como en el producto).
    const l1 = [sd(a), ' : ', sd(b)], l2 = [st('Sin la coma: ', 'Without the point: '), `${a.m} : ${b.m} = ${q.m}`];
    return { lineas: [l1, l2, [...l1, ' = ', mal ? `${q.m}` : sd(q)]], falsa: mal ? 2 : null };
  },
  bien: p => dividir(p[0], p[1]).cociente,
  malFinal: p => E['olvida-coma-cociente'].fn(D(p[0]), D(p[1])),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[D(p[0]), D(p[1]), id === 'resto-sin-deshacer' ? 2 : null]],
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], q = this.bien(p), T = x => aTexto(x, i);
    return i === 'en'
      ? `${T(a)} : ${T(b)}: ${a.m} : ${b.m} = ${q.m}, and with the point in its place the quotient is ${T(q)}.`
      : `${T(a)} : ${T(b)}: ${a.m} : ${b.m} = ${q.m}, y con la coma en su sitio el cociente es ${T(q)}.`;
  },
});

nueva({
  id: 'coma-solo-en-divisor', clase: 'division', tipo: 'division', corrige: true,
  params(rng) {
    const kb = rng.elegir([1, 2]);
    const b = kb === 1 ? mEntre(rng, 1, 12, 99) : mEntre(rng, 2, 11, 99);
    const q = rng.entero(2, 9), a = multiplicar(b, q);
    return a.m % 10 === 0 || !E['coma-solo-en-divisor'].fn(a, b) ? null : [tx(a), tx(b)];
  },
  caso: p => claveCaso('division', [p[0], p[1]]),
  cadena(p, mal) {
    const [a, b] = [D(p[0]), D(p[1])], l1 = [sd(a), ' : ', sd(b)];
    if (!mal) return { lineas: [l1, ['= ', sd(porPotenciaDe10(a, b.k)), ` : ${b.m}`], ['= ', sd(this.bien(p))]], falsa: null };
    return { lineas: [l1, ['= ', sd(a), ` : ${b.m}`], ['= ', sd(this.malFinal(p))]], falsa: 1 };
  },
  bien: p => dividir(p[0], p[1]).cociente,
  malFinal: p => E['coma-solo-en-divisor'].fn(D(p[0]), D(p[1])),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[D(p[0]), D(p[1]), id === 'resto-sin-deshacer' ? 2 : null]],
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], q = this.bien(p), T = x => aTexto(x, i);
    return i === 'en'
      ? `${T(a)} : ${T(b)} = ${T(porPotenciaDe10(a, b.k))} : ${b.m} = ${T(q)}. Moving it only in the divisor gives ${T(this.malFinal(p))}.`
      : `${T(a)} : ${T(b)} = ${T(porPotenciaDe10(a, b.k))} : ${b.m} = ${T(q)}. Moverla solo en el divisor da ${T(this.malFinal(p))}.`;
  },
});

nueva({
  id: 'resto-sin-deshacer', clase: 'division', tipo: 'division', corrige: true,
  params(rng) {
    const kb = rng.elegir([1, 2]);
    const b = kb === 1 ? mEntre(rng, 1, 2, 9) : mEntre(rng, 2, 11, 99);
    const ka = rng.elegir([2, 3]);
    const a = ka === 2 ? mEntre(rng, 2, 110, 999) : mEntre(rng, 3, 1100, 9999);
    const { resto } = dividir(a, b, 2);
    return !resto.esCero() && E['resto-sin-deshacer'].fn(a, b, 2) ? [tx(a), tx(b)] : null;
  },
  caso: p => claveCaso('division', [p[0], p[1]]),
  cadena(p, mal) {
    const [a, b] = [D(p[0]), D(p[1])];
    const a2 = porPotenciaDe10(a, b.k), b2 = decimal(b.m, 0), { cociente, resto } = dividir(a2, b2, 2);
    return {
      lineas: [
        [sd(a), ' : ', sd(b), ' ', st('(cociente con dos decimales)', '(quotient with two decimal places)')],
        ['= ', sd(a2), ' : ', sd(b2), ' = ', sd(cociente), ', ', st('resto', 'remainder'), ' ', sd(resto)],
        [st('Resto de la división original: ', 'Remainder of the original division: '), sd(mal ? this.malFinal(p) : this.bien(p))],
      ],
      falsa: mal ? 2 : null,
    };
  },
  bien: p => dividir(p[0], p[1], 2).resto,
  malFinal: p => E['resto-sin-deshacer'].fn(D(p[0]), D(p[1]), 2),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[D(p[0]), D(p[1]), 2]],
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], T = x => aTexto(x, i);
    const a2 = porPotenciaDe10(a, b.k), b2 = decimal(b.m, 0), { cociente, resto: r2 } = dividir(a2, b2, 2), resto = this.bien(p);
    return i === 'en'
      ? `${T(a)} : ${T(b)}: we did ${T(a2)} : ${b.m}, so the remainder was multiplied by ${pot10(b.k)}. The remainder of the original division is ${T(r2)} : ${pot10(b.k)} = ${T(resto)}. Proof: ${T(b)} · ${T(cociente)} + ${T(resto)} = ${T(a)}.`
      : `${T(a)} : ${T(b)}: se hizo ${T(a2)} : ${b.m}, así que el resto quedó multiplicado por ${pot10(b.k)}. El resto de la original es ${T(r2)} : ${pot10(b.k)} = ${T(resto)}. Prueba: ${T(b)} · ${T(cociente)} + ${T(resto)} = ${T(a)}.`;
  },
});

// — De fracción a decimal —
nueva({
  id: 'fraccion-al-reves', clase: 'fraccion', tipo: 'fraccion', corrige: true,
  params(rng) {
    const d = rng.elegir([2, 4, 5, 8, 10, 20, 25]), n = rng.entero(1, 2 * d - 1);
    const f = fraccion(n, d);
    return f.esIrreducible() && deFraccion(f) && E['fraccion-al-reves'].fn(f) ? [f.num, f.den] : null;
  },
  caso: p => claveCaso('fraccion', [p[0], p[1]]),
  cadena(p, mal) {
    const [n, d] = p, l1 = [sf(n, d)];
    return mal
      ? { lineas: [l1, ['= ', `${d} : ${n}`], ['= ', sd(this.malFinal(p))]], falsa: 1 }
      : { lineas: [l1, ['= ', `${n} : ${d}`], ['= ', sd(this.bien(p))]], falsa: null };
  },
  bien: p => deFraccion(fraccion(p[0], p[1])),
  malFinal: p => E['fraccion-al-reves'].fn(fraccion(p[0], p[1])).normalizar(),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[fraccion(p[0], p[1])]],
  porque(p, i) {
    const [n, d] = p, T = x => aTexto(x, i);
    return i === 'en'
      ? `${htmlFraccion(fraccion(n, d))} = ${n} : ${d} = ${T(this.bien(p))}. Dividing ${d} : ${n} gives ${T(this.malFinal(p))}.`
      : `${htmlFraccion(fraccion(n, d))} = ${n} : ${d} = ${T(this.bien(p))}. Dividir ${d} : ${n} da ${T(this.malFinal(p))}.`;
  },
});

nueva({
  id: 'periodico-por-redondeo', clase: 'fraccion', tipo: 'fraccion', corrige: false,
  params(rng) {
    const d = rng.elegir([3, 6, 9]), n = rng.entero(1, d - 1);
    const f = fraccion(n, d);
    return f.esIrreducible() && deFraccion(f) === null ? [f.num, f.den] : null;
  },
  caso: p => claveCaso('fraccion', [p[0], p[1]]),
  cadena(p, mal) {
    const [n, d] = p;
    return { lineas: [[sf(n, d)], ['= ', `${n} : ${d}`], ['= ', mal ? sd(this.malFinal(p)) : { p: [n, d] }]], falsa: mal ? 2 : null };
  },
  bien: () => null,
  malFinal: p => E['periodico-por-redondeo'].fn(fraccion(p[0], p[1])),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[fraccion(p[0], p[1])]],
  porque(p, i) {
    const [n, d] = p, T = x => aTexto(x, i), f = fraccion(n, d);
    return i === 'en'
      ? `${htmlFraccion(f)} = ${aTextoPeriodico(f, i)}: the digits keep repeating forever. ${T(this.malFinal(p))} is only the rounded number, not the same number.`
      : `${htmlFraccion(f)} = ${aTextoPeriodico(f, i)}: las cifras se repiten siempre. ${T(this.malFinal(p))} es solo el número redondeado, no el mismo número.`;
  },
});

// — Comparar —
nueva({
  id: 'compara-por-cifras', clase: 'comparacion', tipo: 'compara', corrige: false,
  params(rng) {
    const e = rng.entero(0, 9), k1 = rng.elegir([1, 2]), k2 = k1 + rng.entero(1, 2);
    const a = decimal(e * pot10(k1) + rng.entero(2, pot10(k1) - 1), k1), b = decimal(e * pot10(k2) + rng.entero(pot10(k2 - 1), pot10(k2) - 1), k2);
    if (a.m % 10 === 0 || b.m % 10 === 0 || !E['compara-por-cifras'].fn(a, b)) return null;
    return rng.azar() < 0.5 ? [tx(a), tx(b)] : [tx(b), tx(a)];
  },
  caso: p => claveCaso('compara', [p[0], p[1]], true),
  cadena(p, mal) {
    const [a, b] = [D(p[0]), D(p[1])], k = Math.max(a.k, b.k);
    const rel = mal ? this.malFinal(p) : this.bien(p);
    return { lineas: [[sd(a), st(' y ', ' and '), sd(b)], ['= ', sd(a.conCifras(k)), st(' y ', ' and '), sd(b.conCifras(k))], ['= ', sd(a), ` ${cmpTexto(rel)} `, sd(b)]], falsa: mal ? 2 : null };
  },
  bien: p => comparar(D(p[0]), D(p[1])),
  malFinal: p => E['compara-por-cifras'].fn(D(p[0]), D(p[1])),
  valorError(p) { return this.malFinal(p); },
  args: (id, p) => [[D(p[0]), D(p[1])]],
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], k = Math.max(a.k, b.k), T = x => aTexto(x, i), r = ESC_CMP[cmpTexto(this.bien(p))];
    return i === 'en'
      ? `${T(a)} and ${T(b)}: with the same number of decimal places, ${T(a.conCifras(k))} ${r} ${T(b.conCifras(k))}, so ${T(a)} ${r} ${T(b)}. The decimal parts are not compared as whole numbers (${a.m % pot10(a.k)} and ${b.m % pot10(b.k)}).`
      : `${T(a)} y ${T(b)}: con las mismas cifras decimales, ${T(a.conCifras(k))} ${r} ${T(b.conCifras(k))}, luego ${T(a)} ${r} ${T(b)}. No se comparan las partes decimales como números enteros (${a.m % pot10(a.k)} y ${b.m % pot10(b.k)}).`;
  },
});

export const PLANTILLA_POR_ID = Object.fromEntries(PLANTILLAS.map(p => [p.id, p]));

// ─── Cómo se hace bien (para el «No lo sé») ─────────────────────────────────────
// El método con los números del ítem, SIN la frase del error que lleva `porque` (el feedback): así vale
// también cuando todo está bien, y no arrastra lo que el feedback dice mal («añadir un cero» con · 1000,
// la cadena de redondeos 14,2745 → 14,275 → 14,27). Pura: no cambia ningún ítem ni el feedback.

const ESC_CMP = { '<': '&lt;', '>': '&gt;', '=': '=' };
const lugaresTxt = (n, i) => (i === 'en' ? `${n} place${n === 1 ? '' : 's'}` : `${n} lugar${n === 1 ? '' : 'es'}`);
const COMO_SE_HACE = {
  'alinea-a-la-derecha'(p, i, T) {
    const [a, b, op] = [D(p[0]), D(p[1]), p[2]], k = Math.max(a.k, b.k), bien = PLANTILLA_POR_ID['alinea-a-la-derecha'].bien(p);
    const cuenta = `${T(a.conCifras(k))} ${op} ${T(b.conCifras(k))} = ${T(bien)}`;
    return i === 'en'
      ? `${T(a)} ${op} ${T(b)}: the decimal points go one under the other and the gaps are filled with zeros: ${cuenta}.`
      : `${T(a)} ${op} ${T(b)}: las comas van una debajo de otra y los huecos se rellenan con ceros: ${cuenta}.`;
  },
  'coma-mal-puesta'(p, i, T) {
    const [a, b] = [D(p[0]), D(p[1])], r = multiplicar(a, b), rn = r.normalizar();
    const igual = rn.k !== r.k ? (i === 'en' ? `, that is, ${T(rn)}` : `, o sea, ${T(rn)}`) : '';
    return i === 'en'
      ? `${T(a)} · ${T(b)}: ${a.m} · ${b.m} = ${a.m * b.m}, with ${a.k} + ${b.k} = ${a.k + b.k} decimal places: ${T(r)}${igual}.`
      : `${T(a)} · ${T(b)}: ${a.m} · ${b.m} = ${a.m * b.m}, con ${a.k} + ${b.k} = ${a.k + b.k} cifras decimales: ${T(r)}${igual}.`;
  },
  'por-diez-anadiendo-cero'(p, i, T) {
    const [d, n, c] = [D(p[0]), p[1], p[2]], x = porPotenciaDe10(d, n);
    return i === 'en'
      ? `${T(d)} · ${pot10(n)}: the decimal point moves ${lugaresTxt(n, i)} to the right: ${T(x)}. Then ${T(x)} + ${c} = ${T(sumar(x, c))}.`
      : `${T(d)} · ${pot10(n)}: la coma se mueve ${lugaresTxt(n, i)} a la derecha: ${T(x)}. Después, ${T(x)} + ${c} = ${T(sumar(x, c))}.`;
  },
  'olvida-coma-cociente': (p, i) => PLANTILLA_POR_ID['olvida-coma-cociente'].porque(p, i),
  'coma-solo-en-divisor'(p, i, T) {
    const [a, b] = [D(p[0]), D(p[1])], q = dividir(a, b).cociente;
    return i === 'en'
      ? `${T(a)} : ${T(b)}: the decimal point moves ${lugaresTxt(b.k, i)} to the right in the dividend and in the divisor: ${T(porPotenciaDe10(a, b.k))} : ${b.m} = ${T(q)}.`
      : `${T(a)} : ${T(b)}: la coma se mueve ${lugaresTxt(b.k, i)} a la derecha en el dividendo y en el divisor: ${T(porPotenciaDe10(a, b.k))} : ${b.m} = ${T(q)}.`;
  },
  'resto-sin-deshacer': (p, i) => PLANTILLA_POR_ID['resto-sin-deshacer'].porque(p, i),
  'fraccion-al-reves'(p, i, T) {
    const [n, d] = p, v = deFraccion(fraccion(n, d));
    return i === 'en'
      ? `${htmlFraccion(fraccion(n, d))} means ${n} : ${d}, the numerator divided by the denominator: ${T(v)}.`
      : `${htmlFraccion(fraccion(n, d))} significa ${n} : ${d}, el numerador entre el denominador: ${T(v)}.`;
  },
  'periodico-por-redondeo'(p, i) {
    const [n, d] = p, f = fraccion(n, d);
    return i === 'en'
      ? `${htmlFraccion(f)} = ${n} : ${d} = ${aTextoPeriodico(f, i)}: the division never ends and the digits repeat for ever, so it is written with “…”. A rounded number is not the same number.`
      : `${htmlFraccion(f)} = ${n} : ${d} = ${aTextoPeriodico(f, i)}: la división no termina y las cifras se repiten siempre; por eso se escribe con «…». Un redondeo no es el mismo número.`;
  },
  'compara-por-cifras'(p, i, T) {
    const [a, b] = [D(p[0]), D(p[1])], k = Math.max(a.k, b.k), r = ESC_CMP[cmpTexto(comparar(a, b))];
    return i === 'en'
      ? `${T(a)} and ${T(b)}: with the same number of decimal places, ${T(a.conCifras(k))} ${r} ${T(b.conCifras(k))}, so ${T(a)} ${r} ${T(b)}.`
      : `${T(a)} y ${T(b)}: con las mismas cifras decimales, ${T(a.conCifras(k))} ${r} ${T(b.conCifras(k))}, luego ${T(a)} ${r} ${T(b)}.`;
  },
};
const comoRedondear = (p, i, T) => {
  const [a, b, c] = [D(p[0]), D(p[1]), p[2]], s = sumar(a, b), dig = digitoSiguiente(s, c), r = redondear(s, c);
  const orden = ORDEN[c].t[i], sube = dig >= 5;
  return i === 'en'
    ? `${T(a)} + ${T(b)} = ${T(s)}. To round ${orden}, look only at the next digit, ${dig}: ${sube ? 'it is 5 or more, so round up' : 'it is less than 5, so leave it'}: ${T(r)}.`
    : `${T(a)} + ${T(b)} = ${T(s)}. Para redondear ${orden}, se mira solo la cifra siguiente, ${dig}: ${sube ? 'como es 5 o más, se sube' : 'como es menor que 5, se deja'}: ${T(r)}.`;
};
COMO_SE_HACE['redondea-truncando'] = comoRedondear;
COMO_SE_HACE['redondea-en-cadena'] = comoRedondear;

/** Cómo se hace bien el cálculo del ítem, con sus números (HTML corto, en ese idioma). */
export const comoSeHace = (item, idioma) => COMO_SE_HACE[item.plantilla](item.params, idioma, x => aTexto(x, idioma));
/** Los errores que se pueden nombrar (los de las plantillas más los hermanos de su clase) y a qué cálculo se aplican. */
export const CLASE_DE = {
  'alinea-a-la-derecha': 'suma', 'coma-mal-puesta': 'producto', 'por-diez-anadiendo-cero': 'por10', 'entre-diez-quitando-cero': 'por10',
  'redondea-truncando': 'redondeo', 'redondea-en-cadena': 'redondeo', 'redondea-otro-orden': 'redondeo',
  'olvida-coma-cociente': 'division', 'coma-solo-en-divisor': 'division', 'resto-sin-deshacer': 'division',
  'fraccion-al-reves': 'fraccion', 'periodico-por-redondeo': 'fraccion', 'numerador-como-decimas': 'fraccion',
  'compara-por-cifras': 'comparacion',
};

// ─── Pintar las líneas ─────────────────────────────────────────────────────────

const ESCAPE = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const esc = s => String(s).replace(/[&<>]/g, c => ESCAPE[c]);
function segmento(s, idioma, html) {
  if (typeof s === 'string') return html ? esc(s) : s;
  if (s.d !== undefined) return aTexto(D(s.d), idioma);
  if (s.f) return html ? htmlFraccion(fraccion(s.f[0], s.f[1])) : `${s.f[0]}/${s.f[1]}`;
  if (s.p) return aTextoPeriodico(fraccion(s.p[0], s.p[1]), idioma, 3);
  return s.t[idioma];
}
/** Una línea del cálculo como texto plano en ese idioma (para los tests y el registro). */
export const textoLinea = (linea, idioma) => linea.map(s => segmento(s, idioma, false)).join('');
/** La misma línea como HTML (con la raya de las fracciones). */
export const htmlLinea = (linea, idioma) => linea.map(s => segmento(s, idioma, true)).join('');

// ─── Nombres de errores y qué explica cada resultado ───────────────────────────

/** ¿Este error, aplicado a los números del ítem, da lo mismo que el cálculo malo? Si es de otro cálculo, nunca. */
export function explica(plantilla, id, params) {
  if (CLASE_DE[id] !== plantilla.clase) return false;
  const mostrado = plantilla.valorError(params);
  for (const args of plantilla.args(id, params)) {
    let r;
    try { r = E[id].fn(...args); } catch { r = null; }
    if (r !== null && r !== undefined && mismoValor(r, mostrado)) return true;
  }
  return false;
}

/** El error bueno y tres que no se han cometido (los de su clase que darían otro resultado van primero); barajados. */
export function opcionesDeNombre(rng, plantilla, params) {
  const otros = Object.keys(CLASE_DE).filter(id => id !== plantilla.id && !explica(plantilla, id, params));
  const mismos = rng.barajar(otros.filter(id => CLASE_DE[id] === plantilla.clase));
  const resto = rng.barajar(otros.filter(id => CLASE_DE[id] !== plantilla.clase));
  return rng.barajar([plantilla.id, ...[...mismos.slice(0, 1), ...resto].slice(0, 3)]);
}

// ─── Generadores ───────────────────────────────────────────────────────────────

function conParams(plantilla, rng) {
  for (let i = 0; i < 600; i++) {
    const params = plantilla.params(rng);
    if (params && !prohibido(plantilla, params)) return params;
  }
  throw new Error(`La plantilla «${plantilla.id}» no encuentra números`);
}
const baseItem = (tipo, p, params, mal, extra = {}) => {
  const { lineas, falsa } = p.cadena(params, mal);
  return { tipo, plantilla: p.id, params, lineas, falsa, error: mal ? p.id : null, ...extra };
};

// ─── Ejercicio 1 en columnas (JL, 22-11) ────────────────────────────────────────
//
// El mismo cálculo resuelto por varios alumnos, uno por columna: de 2 a 4 columnas, 1 o 2 bien (de formas
// distintas) y 1 o 2 con un error (errores distintos). Una FAMILIA es un tipo de cálculo: sus números salen de
// una plantilla (`plantillas`), las columnas malas son plantillas con error que se aplican a esos números
// (`mal`) y las buenas son rutas (`bien`: lineas(p) → líneas con el enunciado, o null si no valen con esos
// números; porque(p, idioma) → qué ha hecho). Todas las columnas de un ítem empiezan por el mismo enunciado.

const PL = id => PLANTILLA_POR_ID[id];
const bienLineas = (id, p) => PL(id).cadena(p, false).lineas;

/** Errores del catálogo sin plantilla propia: se aplican a los números de la plantilla `base` (misma interfaz que ella). */
const EXTRA = {
  'numerador-como-decimas': {
    base: 'fraccion-al-reves',
    valorError(p) { const v = E['numerador-como-decimas'].fn(fraccion(p[0], p[1])); return v && v.m % 10 !== 0 ? v : null; },
    cadena(p, mal) { return mal ? { lineas: [[sf(p[0], p[1])], ['= ', sd(this.valorError(p))]], falsa: 1 } : PL(this.base).cadena(p, false); },
    bien: p => PL('fraccion-al-reves').bien(p),
    porque(p, i) {
      const [n, d] = p, T = x => aTexto(x, i);
      return i === 'en' ? `${htmlFraccion(fraccion(n, d))} = ${n} : ${d} = ${T(this.bien(p))}. Writing ${n} and ${d} after the point (${T(this.valorError(p))}) is not dividing.`
        : `${htmlFraccion(fraccion(n, d))} = ${n} : ${d} = ${T(this.bien(p))}. Escribir el ${n} y el ${d} detrás de la coma (${T(this.valorError(p))}) no es dividir.`;
    },
  },
  'redondea-otro-orden': {
    base: 'redondea-truncando',
    valorError(p) { return E['redondea-otro-orden'].fn(sumar(p[0], p[1]), p[2]); },
    cadena(p, mal) {
      if (!mal) return PL(this.base).cadena(p, false);
      const [a, b, c] = [D(p[0]), D(p[1]), p[2]];
      return { lineas: [[sd(a), ' + ', sd(b)], ['= ', sd(sumar(a, b))], ['≈ ', sd(this.valorError(p)), ' (', ORDEN[c], ')']], falsa: 2 };
    },
    bien: p => PL('redondea-truncando').bien(p),
    porque(p, i) {
      const s = sumar(p[0], p[1]), c = p[2], T = x => aTexto(x, i), orden = ORDEN[c].t[i];
      return i === 'en' ? `${T(s)} ${orden}: the next digit is ${digitoSiguiente(s, c)}, so it is ${T(this.bien(p))}. ${T(this.valorError(p))} is rounded to another place.`
        : `${T(s)} ${orden}: la cifra siguiente es ${digitoSiguiente(s, c)}, así que sale ${T(this.bien(p))}. ${T(this.valorError(p))} está redondeado a otro orden.`;
    },
  },
};
const MAL = id => EXTRA[id] ?? PL(id);

const SUMA_CEROS = {
  id: 'suma-con-ceros', lineas: p => bienLineas('alinea-a-la-derecha', p),
  porque(p, i) {
    const [a, b, op] = [D(p[0]), D(p[1]), p[2]], k = Math.max(a.k, b.k), T = x => aTexto(x, i);
    return i === 'en' ? `Zeros fill the gaps so the points are one under the other: ${T(a.conCifras(k))} ${op} ${T(b.conCifras(k))}.`
      : `Los ceros rellenan los huecos y las comas quedan una debajo de otra: ${T(a.conCifras(k))} ${op} ${T(b.conCifras(k))}.`;
  },
};
/** Separa el segundo número en su parte entera y su parte decimal: 4,7 + 3,25 = 4,7 + 3 + 0,25. */
function partesDe(p) {
  const [a, b, op] = [D(p[0]), D(p[1]), p[2]];
  if (b.k === 0) return null;
  const e = decimal(Math.floor(b.m / pot10(b.k)), 0), f = decimal(b.m % pot10(b.k), b.k);
  if (e.m === 0 || f.m === 0) return null;
  const x = op === '+' ? sumar(a, e) : restar(a, e), r = op === '+' ? sumar(x, f) : restar(x, f);
  return { a, b, op, e, f, x, r };
}
const SUMA_PARTES = {
  id: 'suma-por-partes',
  lineas(p) {
    const q = partesDe(p);
    if (!q) return null;
    const { a, b, op, e, f, x, r } = q;
    return [[sd(a), ` ${op} `, sd(b)], ['= ', sd(a), ` ${op} `, sd(e), ` ${op} `, sd(f)], ['= ', sd(x), ` ${op} `, sd(f)], ['= ', sd(r)]];
  },
  porque(p, i) {
    const { b, e, f } = partesDe(p), T = x => aTexto(x, i);
    return i === 'en' ? `${T(b)} is split into ${T(e)} and ${T(f)}, and each part is added or subtracted in turn.`
      : `${T(b)} se separa en ${T(e)} y ${T(f)}, y cada parte se suma o se resta por separado.`;
  },
};

const PRODUCTO_SIN_COMAS = {
  id: 'producto-sin-comas', lineas: p => bienLineas('coma-mal-puesta', p),
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])];
    return i === 'en' ? `Without the points: ${a.m} · ${b.m} = ${a.m * b.m}, and the product has ${a.k} + ${b.k} = ${a.k + b.k} decimal places.`
      : `Sin comas: ${a.m} · ${b.m} = ${a.m * b.m}, y el producto lleva ${a.k} + ${b.k} = ${a.k + b.k} cifras decimales.`;
  },
};
const PRODUCTO_ENTRE = {
  id: 'producto-entre-potencia',
  lineas(p) {
    const [a, b] = [D(p[0]), D(p[1])], k = pot10(b.k), r = multiplicar(a, b);
    return [[sd(a), ' · ', sd(b)], ['= ', sd(a), ` · ${b.m} : ${k}`], ['= ', sd(multiplicar(a, b.m)), ` : ${k}`], ['= ', sd(p[2] ? r.normalizar() : r)]];
  },
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], T = x => aTexto(x, i);
    return i === 'en' ? `${T(b)} is ${b.m} : ${pot10(b.k)}: first ${T(a)} · ${b.m} = ${T(multiplicar(a, b.m))}, and then it is divided by ${pot10(b.k)}.`
      : `${T(b)} es ${b.m} : ${pot10(b.k)}: primero ${T(a)} · ${b.m} = ${T(multiplicar(a, b.m))}, y después se divide entre ${pot10(b.k)}.`;
  },
};

const POR10_COMA = {
  id: 'por-diez-mueve-la-coma', lineas: p => bienLineas('por-diez-anadiendo-cero', p),
  porque(p, i) {
    const [d, n] = [D(p[0]), p[1]], T = x => aTexto(x, i);
    return i === 'en' ? `The decimal point moves ${lugaresTxt(n, i)} to the right: ${T(porPotenciaDe10(d, n))}.`
      : `La coma se mueve ${lugaresTxt(n, i)} a la derecha: ${T(porPotenciaDe10(d, n))}.`;
  },
};
const POR10_PASOS = {
  id: 'por-diez-de-diez-en-diez',
  lineas(p) {
    const [d, n, c] = [D(p[0]), p[1], p[2]];
    if (n < 2) return null;
    const l = [[sd(d), ` · ${pot10(n)} + ${c}`]];
    for (let j = 1; j <= n; j++) l.push(['= ', sd(porPotenciaDe10(d, j)), ' · 10'.repeat(n - j), ` + ${c}`]);
    l.push(['= ', sd(sumar(porPotenciaDe10(d, n), c))]);
    return l;
  },
  porque(p, i) {
    const [d, n] = [D(p[0]), p[1]];
    return i === 'en' ? `${pot10(n)} is ${n} tens, and each · 10 moves the point one place to the right: ${aTexto(porPotenciaDe10(d, n), i)}.`
      : `${pot10(n)} son ${n} dieces, y cada · 10 mueve la coma un lugar a la derecha: ${aTexto(porPotenciaDe10(d, n), i)}.`;
  },
};

const DIV_ENTERA_SIN_COMA = {
  id: 'division-sin-la-coma', lineas: p => bienLineas('olvida-coma-cociente', p),
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], q = dividir(a, b).cociente;
    return i === 'en' ? `Without the point: ${a.m} : ${b.m} = ${q.m}, and the quotient has the decimal places of ${aTexto(a, i)}.`
      : `Sin la coma: ${a.m} : ${b.m} = ${q.m}, y el cociente lleva las cifras decimales de ${aTexto(a, i)}.`;
  },
};
const DIV_ENTERA_ENTRE = {
  id: 'division-entre-potencia',
  lineas(p) {
    const [a, b] = [D(p[0]), D(p[1])], q = dividir(a, b).cociente, k = pot10(a.k);
    return [[sd(a), ' : ', sd(b)], ['= ', sd(decimal(a.m, 0)), ' : ', sd(b), ` : ${k}`], ['= ', sd(decimal(q.m, 0)), ` : ${k}`], ['= ', sd(q)]];
  },
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], q = dividir(a, b).cociente;
    return i === 'en' ? `${aTexto(a, i)} is ${a.m} : ${pot10(a.k)}: ${a.m} : ${b.m} = ${q.m}, and then it is divided by ${pot10(a.k)}.`
      : `${aTexto(a, i)} es ${a.m} : ${pot10(a.k)}: ${a.m} : ${b.m} = ${q.m}, y después se divide entre ${pot10(a.k)}.`;
  },
};

const DIV_DECIMAL_MOVER = {
  id: 'division-quita-la-coma', lineas: p => bienLineas('coma-solo-en-divisor', p),
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], T = x => aTexto(x, i);
    return i === 'en' ? `The point moves ${lugaresTxt(b.k, i)} to the right in both numbers: ${T(porPotenciaDe10(a, b.k))} : ${b.m}.`
      : `La coma se mueve ${lugaresTxt(b.k, i)} a la derecha en los dos números: ${T(porPotenciaDe10(a, b.k))} : ${b.m}.`;
  },
};
const DIV_DECIMAL_DIRECTA = {
  id: 'division-directa',
  lineas(p) {
    const [a, b] = [D(p[0]), D(p[1])];
    return [[sd(a), ' : ', sd(b)], ['= ', sd(dividir(a, b).cociente)]];
  },
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], q = dividir(a, b).cociente, T = x => aTexto(x, i);
    return i === 'en' ? `Directly: ${T(b)} · ${T(q)} = ${T(a)}.` : `Directamente: ${T(b)} · ${T(q)} = ${T(a)}.`;
  },
};

const DIV_RESTO = {
  id: 'division-resto-original', lineas: p => bienLineas('resto-sin-deshacer', p),
  porque: (p, i) => PL('resto-sin-deshacer').porque(p, i),
};

const REDONDEO_SUMA = {
  id: 'redondeo-de-la-suma', lineas: p => bienLineas('redondea-truncando', p),
  porque(p, i) { return comoRedondear(p, i, x => aTexto(x, i)); },
};
const REDONDEO_CIFRA = {
  id: 'redondeo-cifra-siguiente',
  lineas(p) {
    const [a, b, c] = [D(p[0]), D(p[1]), p[2]], s = sumar(a, b), dig = digitoSiguiente(s, c);
    return [[sd(a), ' + ', sd(b)], ['= ', sd(s)],
      [st('Cifra siguiente: ', 'Next digit: '), `${dig} `, dig >= 5 ? st('(5 o más: se sube)', '(5 or more: round up)') : st('(menos de 5: se deja)', '(less than 5: leave it)')],
      ['≈ ', sd(redondear(s, c)), ' (', ORDEN[c], ')']];
  },
  porque(p, i) {
    const s = sumar(p[0], p[1]);
    return i === 'en' ? `Only the next digit counts: ${digitoSiguiente(s, p[2])}.` : `Solo cuenta la cifra siguiente: ${digitoSiguiente(s, p[2])}.`;
  },
};

const FRACCION_DIVIDE = {
  id: 'fraccion-numerador-entre-denominador', lineas: p => bienLineas('fraccion-al-reves', p),
  porque: (p, i) => (i === 'en' ? `${htmlFraccion(fraccion(p[0], p[1]))} is ${p[0]} : ${p[1]}.` : `${htmlFraccion(fraccion(p[0], p[1]))} es ${p[0]} : ${p[1]}.`),
};
/** El número por el que se multiplica el denominador para llegar a una potencia de 10 (o null si ya lo es). */
const haciaPotencia10 = d => { for (let k = 1; k <= 3; k++) if (pot10(k) % d === 0) return pot10(k) / d; return null; };
const FRACCION_EQUIVALENTE = {
  id: 'fraccion-con-denominador-10',
  lineas(p) {
    const [n, d] = p, m = haciaPotencia10(d);
    if (!m || m === 1) return null;
    return [[sf(n, d)], ['= ', sf(n * m, d * m)], ['= ', sd(deFraccion(fraccion(n, d)))]];
  },
  porque(p, i) {
    const [n, d] = p, m = haciaPotencia10(d), v = aTexto(deFraccion(fraccion(n, d)), i);
    return i === 'en' ? `Multiplying the top and the bottom by ${m}, the denominator is ${d * m} and it can be read straight off: ${v}.`
      : `Multiplicando arriba y abajo por ${m}, el denominador es ${d * m} y se lee directamente: ${v}.`;
  },
};
const FRACCION_PERIODICA = {
  id: 'fraccion-periodica', lineas: p => bienLineas('periodico-por-redondeo', p),
  porque: (p, i) => COMO_SE_HACE['periodico-por-redondeo'](p, i),
};

const COMPARA_IGUALANDO = {
  id: 'compara-igualando-cifras', lineas: p => bienLineas('compara-por-cifras', p),
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], k = Math.max(a.k, b.k), T = x => aTexto(x, i), r = ESC_CMP[cmpTexto(comparar(a, b))];
    return i === 'en' ? `With the same number of decimal places: ${T(a.conCifras(k))} ${r} ${T(b.conCifras(k))}.` : `Con las mismas cifras decimales: ${T(a.conCifras(k))} ${r} ${T(b.conCifras(k))}.`;
  },
};
const LUGARES = [st('las décimas', 'the tenths'), st('las centésimas', 'the hundredths'), st('las milésimas', 'the thousandths'), st('las diezmilésimas', 'the ten-thousandths')];
/** La primera cifra decimal en la que difieren dos decimales, con las cifras de cada uno. */
function primeraDistinta(a, b) {
  const k = Math.max(a.k, b.k), da = String(a.conCifras(k).m % pot10(k)).padStart(k, '0'), db = String(b.conCifras(k).m % pot10(k)).padStart(k, '0');
  const i = [...da].findIndex((x, j) => x !== db[j]);
  return i < 0 ? null : { i, x: da[i], y: db[i] };
}
const COMPARA_CIFRA = {
  id: 'compara-cifra-a-cifra',
  lineas(p) {
    const [a, b] = [D(p[0]), D(p[1])], q = primeraDistinta(a, b);
    if (!q) return null;
    return [[sd(a), st(' y ', ' and '), sd(b)], [st(`Primera cifra distinta: `, 'First different digit: '), LUGARES[q.i], `, ${q.x} `, st('y', 'and'), ` ${q.y}`],
      ['= ', sd(a), ` ${cmpTexto(comparar(a, b))} `, sd(b)]];
  },
  porque(p, i) {
    const [a, b] = [D(p[0]), D(p[1])], q = primeraDistinta(a, b), T = x => aTexto(x, i);
    const r = ESC_CMP[cmpTexto(comparar(a, b))];
    return i === 'en' ? `The first different digit is in ${LUGARES[q.i].t.en}: ${q.x} and ${q.y}, so ${T(a)} ${r} ${T(b)}.`
      : `La primera cifra distinta está en ${LUGARES[q.i].t.es}: ${q.x} y ${q.y}, luego ${T(a)} ${r} ${T(b)}.`;
  },
};

export const FAMILIAS = [
  { id: 'suma', plantillas: ['alinea-a-la-derecha'], bien: [SUMA_CEROS, SUMA_PARTES], mal: ['alinea-a-la-derecha'], peso: 3 },
  { id: 'producto', plantillas: ['coma-mal-puesta'], bien: [PRODUCTO_SIN_COMAS, PRODUCTO_ENTRE], mal: ['coma-mal-puesta'], peso: 2 },
  { id: 'por10', plantillas: ['por-diez-anadiendo-cero'], bien: [POR10_COMA, POR10_PASOS], mal: ['por-diez-anadiendo-cero'], peso: 2 },
  { id: 'division-entera', plantillas: ['olvida-coma-cociente'], bien: [DIV_ENTERA_SIN_COMA, DIV_ENTERA_ENTRE], mal: ['olvida-coma-cociente'], peso: 2 },
  { id: 'division-decimal', plantillas: ['coma-solo-en-divisor'], bien: [DIV_DECIMAL_MOVER, DIV_DECIMAL_DIRECTA], mal: ['coma-solo-en-divisor'], peso: 2 },
  { id: 'division-resto', plantillas: ['resto-sin-deshacer'], bien: [DIV_RESTO], mal: ['resto-sin-deshacer'], peso: 1 },
  { id: 'redondeo', plantillas: ['redondea-truncando', 'redondea-en-cadena'], bien: [REDONDEO_SUMA, REDONDEO_CIFRA], mal: ['redondea-truncando', 'redondea-en-cadena', 'redondea-otro-orden'], peso: 3 },
  { id: 'fraccion', plantillas: ['fraccion-al-reves'], bien: [FRACCION_DIVIDE, FRACCION_EQUIVALENTE], mal: ['fraccion-al-reves', 'numerador-como-decimas'], peso: 3 },
  { id: 'fraccion-periodica', plantillas: ['periodico-por-redondeo'], bien: [FRACCION_PERIODICA], mal: ['periodico-por-redondeo'], peso: 1 },
  { id: 'comparacion', plantillas: ['compara-por-cifras'], bien: [COMPARA_IGUALANDO, COMPARA_CIFRA], mal: ['compara-por-cifras'], peso: 2 },
];
export const FAMILIA_POR_ID = Object.fromEntries(FAMILIAS.map(fa => [fa.id, fa]));
const SORTEO = FAMILIAS.flatMap(fa => Array(fa.peso).fill(fa));
const RUTAS_BIEN = Object.fromEntries(FAMILIAS.flatMap(fa => fa.bien).map(r => [r.id, r]));

/**
 * Las columnas posibles de una familia con unos números: { bien: [...], mal: [...] }, cada una
 * { ruta, lineas (con el enunciado), falsa, error }, sin dos iguales ni dos con el mismo error.
 */
export function columnasPosibles(familia, params) {
  const base = PL(familia.plantillas[0]), enunciado = JSON.stringify(base.cadena(params, false).lineas[0]);
  const vistas = new Set();
  const nueva = c => { const k = JSON.stringify(c.lineas); if (vistas.has(k)) return false; vistas.add(k); return true; };
  const bien = [];
  for (const r of familia.bien) {
    const lineas = r.lineas(params);
    if (lineas && JSON.stringify(lineas[0]) === enunciado) {
      const c = { ruta: r.id, lineas, falsa: null, error: null };
      if (nueva(c)) bien.push(c);
    }
  }
  const mal = [];
  for (const id of familia.mal) {
    const p = MAL(id);
    let valor, cadena;
    try { valor = p.valorError(params); cadena = p.cadena(params, true); } catch { continue; }
    const buenoFinal = p.bien(params);
    if (valor === null || valor === undefined) continue;
    if (buenoFinal !== null && buenoFinal !== undefined && (typeof valor === 'number' ? valor === buenoFinal : mismoValor(valor, buenoFinal))) continue;
    if (JSON.stringify(cadena.lineas[0]) !== enunciado) continue;
    const c = { ruta: id, lineas: cadena.lineas, falsa: cadena.falsa, error: id };
    if (nueva(c)) mal.push(c);
  }
  return { bien, mal };
}

/** Las LETRAS de las columnas. */
export const LETRAS = ['A', 'B', 'C', 'D'];

/**
 * El fallo de cuenta (JL, 23-11): un error que no está en el catálogo, así que no tiene nombre y su columna no lleva
 * pregunta tipo test ni regla. Es una ruta buena que no sale en el ítem con la última cuenta mal hecha: cambia UNA
 * cifra del resultado (la de las unidades o la última decimal, ±1), sin mover nunca la coma, y nunca da el resultado de
 * otra columna, de un error con nombre de la familia ni de mover la coma del bueno.
 */
export const CUENTA = 'fallo-de-cuenta';

/** El decimal con la coma `n` lugares a la derecha (n > 0) o a la izquierda (n < 0), solo para descartar valores. */
const desplazada = (d, n) => (n > 0 ? porPotenciaDe10(d, n) : decimal(d.m, d.k - n));

/** Los decimales que salen en una línea. */
const decimalesDe = linea => linea.filter(s => s && s.d !== undefined).map(s => D(s.d));

function columnaDeCuenta(rng, origen, prohibidos) {
  const ultima = origen.lineas.length - 1, ult = origen.lineas[ultima], antes = origen.lineas[ultima - 1];
  // Solo una última línea «= resultado» tras una cuenta de números (sin palabras ni periódicos): «4,7 + 3 + 0,25 = 7,95».
  if (ultima < 1 || ult.length !== 2 || ult[0] !== '= ' || ult[1].d === undefined) return null;
  if (!antes.every(s => typeof s === 'string' || s.d !== undefined || s.f)) return null;
  const bien = D(ult[1].d), vetados = new Set([bien.clave(), ...prohibidos]);
  for (const n of [1, 2, -1, -2]) vetados.add(desplazada(bien, n).clave());
  const posibles = [...new Set([bien.m + 1, bien.m - 1, bien.m + pot10(bien.k), bien.m - pot10(bien.k)])]
    .filter(m => m > 0).map(m => decimal(m, bien.k)).filter(d => !vetados.has(d.clave()));
  if (!posibles.length) return null;
  const mal = rng.elegir(posibles);
  return { ...origen, lineas: [...origen.lineas.slice(0, -1), ['= ', sd(mal)]], falsa: ultima, error: CUENTA, cuenta: { antes, bien: tx(bien), mal: tx(mal) } };
}

/** Lo que explica una columna: { porque (idioma), corregida: línea buena | null }. */
export function explicaColumna(item, c) {
  if (c.error === CUENTA) {
    const cuenta = c.cuenta.antes[0] === '= ' ? c.cuenta.antes.slice(1) : c.cuenta.antes;
    return {
      porque: i => `${htmlLinea(cuenta, i)} = ${aTexto(D(c.cuenta.bien), i)}, ${i === 'en' ? 'not' : 'no'} ${aTexto(D(c.cuenta.mal), i)}.`,
      corregida: ['= ', { d: c.cuenta.bien }],
    };
  }
  if (c.error) return { porque: i => (COMO_SE_HACE[c.error] ?? MAL(c.error).porque.bind(MAL(c.error)))(item.params, i, x => aTexto(x, i)), corregida: MAL(c.error).cadena(item.params, false).lineas[c.falsa] };
  return { porque: i => RUTAS_BIEN[c.ruta].porque(item.params, i), corregida: null };
}

/** ¿Acaba en cero tras la coma (3,50) la última línea de la columna? */
export const columnaConCeros = c => c.lineas.at(-1).some(s => s && s.d !== undefined && conCerosFinales(D(s.d)));

/** Un error de otro tipo de cálculo que no puede describir esta columna (dos de ellos van con el bueno). */
function nombresPara(rng, error) {
  const otros = Object.keys(CLASE_DE).filter(id => CLASE_DE[id] !== CLASE_DE[error]);
  return rng.barajar([error, ...rng.barajar(otros).slice(0, 2)]);
}

/**
 * Ejercicio 1: ¿dónde está el error? El mismo cálculo en 2-4 columnas, 1-2 bien y 1-2 mal. La respuesta
 * (`solucion`) es, por columna, el índice de la línea mala (contando el enunciado) o null; después, una pregunta
 * por cada columna mala con el nombre bueno y dos que no pueden describirla.
 */
export function generarDonde(rng) {
  for (let intento = 0; intento < 500; intento++) {
    const familia = rng.elegir(SORTEO);
    const base = PL(rng.elegir(familia.plantillas)), params = conParams(base, rng);
    const { bien, mal } = columnasPosibles(familia, params);
    if (!bien.length || !mal.length) continue;
    const dos = () => (rng.azar() < 0.6 ? 2 : 1);
    const buenas = rng.barajar(bien), nBien = Math.min(buenas.length, dos()), malas = rng.barajar(mal).slice(0, dos());
    const elegidas = [...buenas.slice(0, nBien), ...malas];
    // Con una sola columna mala con nombre, a veces otra con un fallo de cuenta, sacada de una ruta buena que no sale.
    if (malas.length === 1 && buenas.length > nBien && rng.azar() < 0.8) {
      const prohibidos = [...bien, ...mal].flatMap(c => decimalesDe(c.lineas.at(-1))).map(d => d.clave());
      const cuenta = columnaDeCuenta(rng, buenas[nBien], prohibidos);
      if (cuenta) elegidas.push(cuenta);
    }
    const columnas = rng.barajar(elegidas);
    // Pregunta tipo test solo para los errores con nombre: el fallo de cuenta no se puede nombrar (JL, 23-11).
    const preguntas = columnas.map((c, col) => ({ c, col })).filter(({ c }) => c.error && c.error !== CUENTA)
      .map(({ c, col }) => ({ col, opciones: nombresPara(rng, c.error), solucion: c.error }));
    return {
      tipo: 'donde', plantilla: base.id, familia: familia.id, params, enunciado: columnas[0].lineas[0], columnas, preguntas,
      solucion: columnas.map(c => c.falsa),
    };
  }
  throw new Error('generarDonde: no salen columnas');
}

/** Ejercicio 2: ¿qué error es? Siempre hay error; cuatro nombres, uno solo verdadero. */
export function generarQue(rng) {
  const p = rng.elegir(PLANTILLAS), params = conParams(p, rng);
  return baseItem('que', p, params, true, { opciones: opcionesDeNombre(rng, p, params), solucion: p.id });
}

/** Ejercicio 3: corrígelo. Solo las plantillas cuyo resultado bueno se puede teclear. */
export function generarCorrige(rng) {
  const p = rng.elegir(PLANTILLAS.filter(x => x.corrige)), params = conParams(p, rng);
  return baseItem('corrige', p, params, true, { bien: tx(p.bien(params)), cifras: p.cifras ? p.cifras(params) : null });
}

/** El resultado bueno del ejercicio 3 como Decimal. */
export const resultadoBueno = item => PLANTILLA_POR_ID[item.plantilla].bien(item.params);

/**
 * Corrige lo que escribe el alumno (un Decimal). Devuelve { acierto, error }: 'repite-el-error' si pone
 * lo mismo que el cálculo malo, 'cifras' si el valor es bueno pero el enunciado pedía otro número de
 * decimales (redondeo), 'otro-resultado' en el resto.
 */
export function corregirCorrige(item, escrito) {
  const p = PLANTILLA_POR_ID[item.plantilla], bien = p.bien(item.params);
  if (mismoValor(escrito, bien)) {
    return item.cifras !== null && escrito.k !== item.cifras ? { acierto: false, error: 'cifras' } : { acierto: true, error: null };
  }
  if (mismoValor(escrito, p.malFinal(item.params))) return { acierto: false, error: 'repite-el-error' };
  return { acierto: false, error: 'otro-resultado' };
}

/** Clave para que la base no repita el ítem anterior. */
export const claveItem = item => `${item.plantilla}|${item.params.join(',')}|${item.falsa === undefined ? 'x' : item.falsa}`;

// ─── Ejercicio 4: elige el resultado (JL, 16-12-2026) ─────────────────────────────────────────────────────────
// Como en la U4: los ejercicios 1-3 se retiran y en su lugar sale la operación con 3 o 4 resultados, el bueno y los
// que dan los errores típicos con esos mismos números. Dos errores no están en `ERRORES_TIPICOS` (su nombre y su
// regla, en textos.js): sumar la parte entera y la decimal por separado (2,5 + 1,25 = 3,30) y mover la coma al revés
// al multiplicar por 10, 100 o 1000. Ningún distractor vale lo mismo que el bueno (regla de oro).
// Ítem: { tipo: 'elige', familia, plantilla (= familia), params (textos 'es'), pregunta, solucion (texto 'es'),
//         opciones: [{ texto, error }] }. `pregunta`: { op: '+' | '·' | ':' | 'por10', a, b } o { redondeo: x, cifras }
//         o { fraccion: [p, q] }.

const E_ = (id, ...args) => { try { return E[id].fn(...args); } catch { return null; } };
/** Sumar la parte entera y la decimal por separado: 2,5 + 1,25 = 3,30 (null si no se puede leer así). */
function partesPorSeparado(a, b) {
  const [ea, da = ''] = tx(a).split(','), [eb, db = ''] = tx(b).split(',');
  if (!da || !db || da.startsWith('0') || db.startsWith('0')) return null;
  const s = String(Number(da) + Number(db));
  if (s.length !== Math.max(da.length, db.length)) return null;
  return D(`${Number(ea) + Number(eb)},${s}`);
}

const FAMILIAS_ELIGE = {
  suma(rng) {
    const [a, b] = rng.barajar([dec(rng, 1, 1, 9), dec(rng, 2, 0, 9)]);
    return { caso: claveCaso('suma+', [tx(a), tx(b)], true), pregunta: { op: '+', a: tx(a), b: tx(b) }, bien: sumar(a, b),
      malos: [['alinea-a-la-derecha', E_('alinea-a-la-derecha', a, b)], ['partes-por-separado', partesPorSeparado(a, b)]] };
  },
  producto(rng) {
    const a = dec(rng, 1, 1, 9), b = rng.azar() < 0.5 ? dec(rng, 1, 0, 5) : dec(rng, 2, 0, 1);
    return { caso: claveCaso('producto', [tx(a), tx(b)], true), pregunta: { op: '·', a: tx(a), b: tx(b) }, bien: multiplicar(a, b),
      malos: [['coma-mal-puesta', E_('coma-mal-puesta', a, b)], ['coma-mal-puesta', E_('coma-mal-puesta', a, b, -1)]] };
  },
  por10(rng) {
    const a = dec(rng, rng.elegir([1, 2]), 0, 30), n = rng.elegir([1, 2, 3]);
    return { caso: claveCaso('por10', [tx(a), n]), pregunta: { op: 'por10', a: tx(a), b: String(10 ** n) }, bien: porPotenciaDe10(a, n),
      malos: [['por-diez-anadiendo-cero', E_('por-diez-anadiendo-cero', a, n)], ['coma-al-reves', porPotenciaDe10(a, -n)]] };
  },
  division(rng) {
    const q = dec(rng, 1, 1, 9), b = dec(rng, 1, 1, 5), a = multiplicar(q, b).normalizar();
    return { caso: claveCaso('division', [tx(a), tx(b)]), pregunta: { op: ':', a: tx(a), b: tx(b) }, bien: q,
      malos: [['coma-solo-en-divisor', E_('coma-solo-en-divisor', a, b)], ['olvida-coma-cociente', E_('olvida-coma-cociente', a, b)]] };
  },
  redondeo(rng) {
    const cifras = rng.elegir([0, 1, 1, 2]), x = dec(rng, cifras + 2, 0, 20);
    return { crudo: true, caso: claveCaso('redondeo', [tx(x)]), pregunta: { redondeo: tx(x), cifras }, bien: redondear(x, cifras),
      malos: ['redondea-truncando', 'redondea-en-cadena', 'redondea-otro-orden'].map(id => [id, E_(id, x, cifras)]) };
  },
  fraccion(rng) {
    const q = rng.elegir([2, 4, 5, 8, 20, 25]), p = rng.entero(1, q - 1);
    if (fraccion(p, q).simplificar().den !== q) return null;
    return { caso: claveCaso('fraccion', [String(p), String(q)]), pregunta: { fraccion: [p, q] }, bien: deFraccion(fraccion(p, q)),
      malos: ['fraccion-al-reves', 'numerador-como-decimas'].map(id => [id, E_(id, fraccion(p, q))]) };
  },
};
const PESOS_ELIGE = { suma: 3, producto: 2, por10: 2, division: 2, redondeo: 2, fraccion: 2 };
const SORTEO_ELIGE = Object.entries(PESOS_ELIGE).flatMap(([id, n]) => Array(n).fill(id));

export function generarElige(rng) {
  for (let intento = 0; intento < 500; intento++) {
    const familia = rng.elegir(SORTEO_ELIGE);
    const r = FAMILIAS_ELIGE[familia](rng);
    if (!r || prohibida(r.caso)) continue;
    // Al redondear se escriben las cifras que se piden (17,0 a la décima); en lo demás, sin ceros finales.
    const solucion = tx(r.crudo ? r.bien : r.bien.normalizar());
    const vistas = new Set([solucion]);
    const pool = [];
    for (const [error, x] of r.malos) {
      if (!x || mismoValor(x, r.bien)) continue;
      // Sin ceros finales, salvo el de añadir un cero al multiplicar: «2,50» es justo ese error.
      const texto = tx(r.crudo || error === 'por-diez-anadiendo-cero' ? x : D(tx(x)).normalizar());
      if (vistas.has(texto) || vistas.has(tx(D(texto).normalizar()))) continue;
      vistas.add(texto);
      pool.push({ texto, error });
    }
    if (pool.length < 2) continue;
    const opciones = rng.barajar([{ texto: solucion, error: null }, ...rng.barajar(pool).slice(0, 3)]);
    return { tipo: 'elige', familia, plantilla: familia, params: [r.caso], pregunta: r.pregunta, solucion, opciones };
  }
  throw new Error('generarElige: no sale ningún ítem');
}

/** El error con el que se explica cada familia en el «No lo sé» (su regla va en negrita). */
export const ERROR_DE_FAMILIA_ELIGE = {
  suma: 'alinea-a-la-derecha', producto: 'coma-mal-puesta', por10: 'por-diez-anadiendo-cero',
  division: 'coma-solo-en-divisor', redondeo: 'redondea-truncando', fraccion: 'fraccion-al-reves',
};
const lugares = (n, i) => (i === 'en' ? `${n} place${n === 1 ? '' : 's'}` : `${n} lugar${n === 1 ? '' : 'es'}`);

/** La operación del ejercicio 4 en HTML, sin el resultado («2,5 + 1,25»; en el redondeo, solo el número). */
export function preguntaElige(item, idioma) {
  const q = item.pregunta, T = s => aTexto(D(s), idioma);
  if (q.fraccion) return htmlFraccion(fraccion(...q.fraccion));
  if (q.redondeo) return T(q.redondeo);
  return `${T(q.a)} ${q.op === 'por10' ? '·' : q.op} ${q.op === 'por10' ? q.b : T(q.b)}`;
}
/** Para el redondeo, «a la décima» / «to one decimal place». */
export const ordenElige = (item, idioma) => ORDEN[item.pregunta.cifras].t[idioma];

/** Cómo se hace bien, con los números del ítem (texto, en ese idioma). */
export function comoSeHaceElige(item, i) {
  const q = item.pregunta, T = x => aTexto(D(String(x)), i), sol = T(item.solucion), en = i === 'en';
  if (q.fraccion) {
    const [p, d] = q.fraccion;
    return en ? `${p}/${d} means ${p} : ${d} = ${sol}.` : `${p}/${d} es ${p} : ${d} = ${sol}.`;
  }
  if (q.redondeo) {
    const x = D(q.redondeo), dig = digitoSiguiente(x, q.cifras), orden = ordenElige(item, i), sube = dig >= 5;
    return en
      ? `To round ${orden}, look at the next digit, ${dig}: ${sube ? 'it is 5 or more, so round up' : 'it is less than 5, so leave it'}: ${sol}.`
      : `Para redondear ${orden}, se mira la cifra siguiente, ${dig}: ${sube ? 'como es 5 o más, se sube' : 'como es menor que 5, se deja'}: ${sol}.`;
  }
  const a = D(q.a), b = D(q.b);
  if (q.op === '+') {
    const k = Math.max(a.k, b.k), A = aTexto(a, i, k), B = aTexto(b, i, k);
    return en ? `Point under point, with the same decimal places: ${A} + ${B} = ${sol}.` : `Coma debajo de coma, con las mismas cifras decimales: ${A} + ${B} = ${sol}.`;
  }
  if (q.op === '·') {
    const p = multiplicar(a, b), r = T(tx(p)) === sol ? sol : `${T(tx(p))} = ${sol}`;   // 2,970 = 2,97
    return en
      ? `Without the points, ${a.m} · ${b.m} = ${p.m}. The factors have ${a.k} + ${b.k} = ${p.k} decimal places, so the product has ${p.k}: ${r}.`
      : `Sin las comas, ${a.m} · ${b.m} = ${p.m}. Los factores tienen ${a.k} + ${b.k} = ${p.k} cifras decimales, así que el producto lleva ${p.k}: ${r}.`;
  }
  if (q.op === 'por10') {
    const n = q.b.length - 1;
    return en ? `Multiplying by ${q.b} moves the point ${lugares(n, i)} to the right: ${T(q.a)} · ${q.b} = ${sol}.`
      : `Multiplicar por ${q.b} es mover la coma ${lugares(n, i)} a la derecha: ${T(q.a)} · ${q.b} = ${sol}.`;
  }
  const k = b.k, A = T(tx(porPotenciaDe10(a, k).normalizar())), B = T(tx(porPotenciaDe10(b, k).normalizar()));
  return en ? `Move the point ${lugares(k, i)} in both numbers: ${T(q.a)} : ${T(q.b)} = ${A} : ${B} = ${sol}.`
    : `Se mueve la coma ${lugares(k, i)} en los dos números: ${T(q.a)} : ${T(q.b)} = ${A} : ${B} = ${sol}.`;
}
