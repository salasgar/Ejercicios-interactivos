// Gráficas de 2.º (practicas/_comun/graficas.js, reparto P2E, tarea 09): casos hechos a mano, 3000 casos al azar
// con semillas fijas recalculados por otro camino (coma flotante, muestreo o geometria.js), los planos (SVG bien
// formado, rótulos dentro y sin pisarse, 12 px o más a 375 px, texto alternativo sin la respuesta), lo que tiene que
// lanzar, los errores típicos, la huella, la interacción (pura y con un DOM de juguete) y los contextos con sus cotas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../practicas/_comun/graficas.js';
import * as Geo from '../practicas/_comun/geometria.js';
import { crearRng } from '../practicas/_comun/rng.js';
import * as Pol from '../practicas/_comun/polinomios.js';
import { fraccion } from '../practicas/_comun/fracciones.js';

const F = x => G.exacto(x);
const N = x => (x === null ? null : x.valor());
const par = p => p.map(x => x.toString()).join(',');
const eq = (a, b, msg) => assert.ok(G.mismoValor(a, b), `${msg ?? ''}: ${G.claveValor(a)} frente a ${G.claveValor(b)}`);
const entero = (rng, a, b) => rng.entero(a, b);
const VECES = 3000;

/** XML bien formado, sin NaN, con viewBox y aria-label; rótulos dentro y sin pisarse; 12 px o más a 375 px. */
function svgBien(r, que) {
  const s = r.svg;
  assert.ok(/^<svg [^>]*viewBox="[-\d. ]+"[^>]*role="img"[^>]*aria-label="[^"]+"/.test(s), `${que}: cabecera`);
  assert.ok(!/NaN|undefined|Infinity|null/.test(s), `${que}: NaN o undefined en el SVG`);
  const pila = [];
  for (const m of s.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) assert.equal(pila.pop(), m[2], `${que}: etiquetas sin cerrar`);
    else pila.push(m[2]);
  }
  assert.equal(pila.length, 0, `${que}: etiquetas sin cerrar`);
  const [x0, y0, W, H] = r.viewBox;
  for (const t of r.rotulos) {
    assert.ok(t.x - t.w / 2 >= x0 && t.x + t.w / 2 <= x0 + W && t.y - t.h / 2 >= y0 && t.y + t.h / 2 <= y0 + H, `${que}: «${t.texto}» se sale del lienzo`);
  }
  for (let i = 0; i < r.rotulos.length; i++) for (let j = i + 1; j < r.rotulos.length; j++) {
    const a = r.rotulos[i], b = r.rotulos[j];
    const pisan = Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
    assert.ok(!pisan, `${que}: «${a.texto}» y «${b.texto}» se pisan`);
  }
  assert.ok(G.letraPx(r) >= 12, `${que}: rótulos de ${G.letraPx(r).toFixed(1)} px a 375 px`);
  assert.ok(r.alt.length > 20 && r.alts.es && r.alts.en, `${que}: texto alternativo`);
}

// ─── Números, pares e intervalos ───────────────────────────────────────────────

test('gráficas: pares e intervalos se escriben y se leen', () => {
  assert.equal(G.parATexto([2, -3]), '(2, −3)');
  assert.equal(G.parATexto([F('2,5'), 3]), '(2,5; 3)');
  assert.equal(G.parATexto([F('2,5'), 3], 'en'), '(2.5, 3)');
  for (const [t, p] of [['(2, −3)', '2,-3'], ['2,-3', '2,-3'], ['(2,5; 3)', '5/2,3'], ['(2,5, 3)', '5/2,3'], ['(−1/2, 0)', '-1/2,0'], ['( -4 ; 7 )', '-4,7'], ['3 4', '3,4']]) {
    const l = G.leerPar(t);
    assert.ok(l, `«${t}» no se lee`);
    assert.equal(l.map(x => `${x.num}/${x.den}`).join(',').replace(/\/1(?=,|$)/g, ''), p.replace(/\//g, '/'), `«${t}»`);
  }
  for (const t of ['2,5,3', '(a, 3)', '', '(1, 2, 3)', '2 + 3', null]) assert.equal(G.leerPar(t), null, `«${t}» se lee`);
  const i = G.intervalo(0, 3, { cerradoA: false });
  assert.equal(G.intervaloATexto(i), '[0, 3)');
  assert.equal(G.intervaloATexto(G.intervalo('1,5', 3)), '[1,5; 3]');
  assert.equal(G.intervaloATexto(G.intervalo('1,5', 3), 'en'), '[1.5, 3]');
  assert.throws(() => G.intervalo(3, 3, { cerradoA: false }), /vacío/);
  // Unir: se tocan por un extremo cerrado → uno; los dos abiertos → dos (hay un hueco).
  const u = G.unirIntervalos([G.intervalo(2, 4), G.intervalo(0, 2, { cerradoA: false }), G.intervalo(5, 6), G.intervalo(6, 7, { cerradoDe: false, cerradoA: false })]);
  assert.equal(G.intervalosATexto(u), '[0, 4] ∪ [5, 7)');
  const h = G.unirIntervalos([G.intervalo(0, 2, { cerradoA: false }), G.intervalo(2, 4, { cerradoDe: false })]);
  assert.equal(h.length, 2);
  assert.ok(G.mismosIntervalos([G.intervalo(0, 1), G.intervalo(1, 2)], [G.intervalo(0, 2)]));
});

// ─── Funciones ─────────────────────────────────────────────────────────────────

test('gráficas: rectas, pendientes, cortes y tipos, a mano', () => {
  const r = G.rectaPorDosPuntos([0, 1], [2, 7]);
  eq(r, G.recta(3, 1));
  assert.equal(G.rectaATexto(r), 'y = 3x + 1');
  assert.equal(G.rectaATexto(G.recta(-1, 0)), 'y = −x');
  assert.equal(G.rectaATexto(G.recta(0, 4)), 'y = 4');
  assert.equal(G.rectaATexto(G.recta(F('1/2'), -1)), 'y = x/2 − 1');
  assert.equal(G.rectaATexto(G.recta(F('0,5'), -1)), 'y = x/2 − 1');
  assert.equal(G.rectaATexto(G.recta(F('-5/2'), 3), 'en'), 'y = −5x/2 + 3');
  assert.equal(G.parabolaATexto(G.parabola(F('1/2'), 0, 0)), 'y = x²/2');
  assert.equal(G.parabolaATexto(G.parabola(-5, 10, 0)), 'y = −5x² + 10x');
  assert.equal(G.rectaATexto(G.rectaPorDosPuntos([3, 0], [3, 5])), 'x = 3');
  assert.equal(G.pendiente([3, 0], [3, 5]), null);
  assert.throws(() => G.pendiente([1, 1], [1, 1]), /dos puntos iguales/);
  eq(G.rectaDeEcuacion(2, 1, 5), G.recta(-2, 5));
  eq(G.rectaDeEcuacion(1, -2, 4), G.recta(F('1/2'), -2));
  assert.equal(G.rectaDeEcuacion(2, 0, 6).tipo, 'vertical');
  assert.deepEqual(['constante', 'directa', 'afin'], [G.recta(0, 3), G.recta(2, 0), G.recta(2, 3)].map(G.tipoDeFuncion));
  assert.equal(G.tipoDeFuncion(G.parabola(1, 0, 0)), 'cuadratica');
  assert.equal(G.tipoDeFuncion(G.inversa(6)), 'inversa');
  const c = G.corteDeRectas(G.rectaDeEcuacion(1, 1, 5), G.rectaDeEcuacion(1, -1, 1));
  assert.equal(c.tipo, 'secantes'); assert.equal(par(c.punto), '3,2');
  assert.equal(G.corteDeRectas(G.recta(2, 1), G.rectaDeEcuacion(-4, 2, 2)).tipo, 'coincidentes');
  assert.equal(G.corteDeRectas(G.recta(2, 1), G.recta(2, -3)).tipo, 'paralelas');
  assert.equal(par(G.corteDeRectas({ tipo: 'vertical', x: F(2) }, G.recta(1, 1)).punto), '2,3');
  assert.deepEqual(G.cortesConEjes(G.recta(2, 4)).x.map(String), ['−2']);
  assert.deepEqual(G.cortesConEjes(G.recta(0, 0)).x, null, 'y = 0 corta en todos');
  assert.deepEqual(G.cortesConEjes(G.recta(0, 3)).x, []);
  assert.equal(G.valor(G.inversa(6), 0), null);
  assert.equal(G.valor(G.inversa(6), 4).toString(), '3/2');
});

test('gráficas: las expresiones se escriben igual que en polinomios.js (3000 al azar)', () => {
  const rng = crearRng(2808);
  for (let i = 0; i < VECES; i++) {
    const c = [0, 1, 2].map(() => fraccion(entero(rng, -9, 9), entero(rng, 1, 4)));
    const grado = entero(rng, 1, 2);
    if (c[grado].esCero()) continue;
    const desc = c.slice(0, grado + 1).reverse();   // del grado mayor al independiente
    assert.equal(G.polinomioATexto(c.slice(0, grado + 1)), Pol.desdeCoeficientes(desc).aTexto());
  }
});

test('gráficas: parábolas, a mano', () => {
  const p = G.parabola(1, -4, 3);
  assert.equal(G.parabolaATexto(p), 'y = x² − 4x + 3');
  assert.equal(G.parabolaATexto(G.parabola(-1, 0, 4)), 'y = −x² + 4');
  assert.equal(par(G.vertice(p)), '2,−1');
  assert.equal(G.ejeDeSimetria(p).toString(), '2');
  assert.equal(G.abertura(p), 'arriba');
  assert.equal(G.abertura(G.parabola(-5, 10, 0)), 'abajo');
  assert.deepEqual(G.cortesConEjes(p).x.map(String), ['1', '3']);
  assert.equal(G.cortesConEjes(p).y.toString(), '3');
  assert.equal(G.cortesConEjes(G.parabola(1, 0, -2)).x, null, 'raíz de 2: no se lee');
  assert.deepEqual(G.cortesConEjes(G.parabola(1, 0, 2)).x, []);
  assert.deepEqual(G.cortesConEjes(G.parabola(1, -2, 1)).x.map(String), ['1']);
  assert.deepEqual(G.cortesConEjes(G.parabola(4, 0, -1)).x.map(String), ['−1/2', '1/2']);
  assert.deepEqual(G.tablaDeValores(p, [0, 1, 2, 3, 4]).map(([, y]) => y.toString()), ['3', '0', '−1', '0', '3']);
  assert.throws(() => G.parabola(0, 1, 1), /a ≠ 0/);
});

test('gráficas: 3000 rectas y parábolas al azar, por otro camino', () => {
  const rng = crearRng(9001);
  for (let i = 0; i < VECES; i++) {
    const p = [entero(rng, -8, 8), entero(rng, -8, 8)], q = [entero(rng, -8, 8), entero(rng, -8, 8)];
    if (p[0] === q[0] && p[1] === q[1]) continue;
    const r = G.rectaPorDosPuntos(p, q);
    if (p[0] === q[0]) { assert.equal(r.tipo, 'vertical'); continue; }
    assert.ok(G.valor(r, p[0]).equals(p[1]) && G.valor(r, q[0]).equals(q[1]), 'la recta pasa por los dos puntos');
    assert.ok(Math.abs(N(r.m) - (q[1] - p[1]) / (q[0] - p[0])) < 1e-12);
    // Corte con otra recta: el punto está en las dos.
    const s = G.recta(F(`${entero(rng, -6, 6)}/${entero(rng, 1, 3)}`), entero(rng, -5, 5));
    const c = G.corteDeRectas(r, s);
    if (c.tipo === 'secantes') { assert.ok(G.valor(r, c.punto[0]).equals(c.punto[1]) && G.valor(s, c.punto[0]).equals(c.punto[1])); } else assert.ok(r.m.equals(s.m));
    assert.equal(c.tipo === 'coincidentes', r.m.equals(s.m) && r.n.equals(s.n));
    // ax + by = c con los coeficientes de la recta: la misma recta.
    const [a, b] = [entero(rng, -5, 5), entero(rng, 1, 5)];
    const e = G.rectaDeEcuacion(a, b, entero(rng, -9, 9));
    for (const x of [-2, 0, 3]) { const y = G.valor(e, x); assert.ok(F(a).multiplicar(x).sumar(F(b).multiplicar(y)).simplificar().equals(e.n.multiplicar(b))); }
  }
  for (let i = 0; i < VECES; i++) {
    const a = entero(rng, -3, 3) || 1, b = entero(rng, -8, 8), c = entero(rng, -9, 9);
    const p = G.parabola(a, b, c);
    const [h, k] = G.vertice(p);
    for (const d of [1, 2, F('1/2')]) assert.ok(G.valor(p, F(h).sumar(d)).equals(G.valor(p, F(h).restar(d))), 'simétrica respecto de su eje');
    for (let x = -10; x <= 10; x++) assert.ok(a > 0 ? G.valor(p, x).valor() >= N(k) : G.valor(p, x).valor() <= N(k), 'el vértice es el mínimo o el máximo');
    const cx = G.cortesConEjes(p).x;
    const D = b * b - 4 * a * c;
    if (D < 0) assert.deepEqual(cx, []);
    else if (cx === null) assert.ok(!Number.isInteger(Math.sqrt(D)));
    else { assert.equal(cx.length, D === 0 ? 1 : 2); cx.forEach(x => assert.ok(G.valor(p, x).esCero())); }
  }
});

test('gráficas: ¿es una función?', () => {
  assert.ok(G.esFuncion(G.recta(1, 1)) && G.esFuncion(G.parabola(1, 0, 0)) && G.esFuncion(G.inversa(2)));
  assert.ok(!G.esFuncion({ tipo: 'vertical', x: 2 }) && !G.esFuncion({ tipo: 'circunferencia', centro: [0, 0], radio: 2 }));
  assert.ok(G.esFuncion({ tipo: 'curva', puntos: [[0, 0], [1, 3], [2, 1], [4, 4]] }));
  assert.ok(!G.esFuncion({ tipo: 'curva', puntos: [[0, 0], [2, 3], [1, 4]] }), 'vuelve hacia atrás');
  assert.ok(!G.esFuncion({ tipo: 'curva', puntos: [[0, 0], [0, 3], [2, 4]] }), 'un tramo vertical');
  assert.ok(G.esFuncionTabla([[1, 2], [2, 2], [3, 5]]) && G.esFuncionTabla([[1, 2], [1, 2]]));
  assert.ok(!G.esFuncionTabla([[1, 2], [3, 1], [1, 5]]));
});

// ─── Gráficas a trozos ─────────────────────────────────────────────────────────

test('gráficas: lecturas a mano de una gráfica a trozos', () => {
  // Sube de (0, 1) a (2, 5), baja a (4, 1), se para hasta 5, salta (hueco en (5, 1), lleno en (5, 3)) y baja a (7, 0].
  const g = G.trozos([
    { de: [0, 1], a: [2, 5] }, { de: [2, 5], a: [4, 1] }, { de: [4, 1], a: [5, 1], abiertoA: true }, { de: [5, 3], a: [7, 0] },
  ]);
  assert.equal(G.valorEn(g, 1).toString(), '3');
  assert.equal(G.valorEn(g, 5).toString(), '3', 'en el salto vale el cerrado');
  assert.equal(G.valorEn(g, 8), null);
  assert.equal(G.valorEn(g, 6).toString(), '3/2');
  assert.equal(G.intervalosATexto(G.dominio(g)), '[0, 7]');
  assert.equal(G.intervalosATexto(G.recorrido(g)), '[0, 5]');
  const m = G.monotonia(g);
  assert.equal(G.intervalosATexto(m.crece), '(0, 2)');
  assert.equal(G.intervalosATexto(m.decrece), '(2, 4) ∪ (5, 7)');
  assert.equal(G.intervalosATexto(m.constante), '(4, 5)');
  const e = G.extremos(g);
  assert.deepEqual(e.maximos.map(par), ['2,5']);
  assert.deepEqual(e.minimos.map(par), [], 'baja y se para: no hay mínimo relativo en 4');
  assert.equal(e.maximoAbsoluto.valor.toString(), '5');
  assert.equal(e.minimoAbsoluto.valor.toString(), '0');
  assert.ok(!G.esContinua(g));
  const c = G.cortes(g);
  assert.deepEqual(c.x.puntos.map(String), ['7']);
  assert.equal(c.y.toString(), '1');
  const d = G.dondeVale(g, 1);
  assert.deepEqual(d.puntos.map(String), ['0', '19/3']);
  assert.equal(G.intervalosATexto(d.intervalos), '[4, 5)');
  assert.deepEqual(G.dondeVale(g, 3).puntos.map(String), ['1', '3', '5']);
  // Una con un extremo abierto que no se alcanza: el máximo absoluto no existe.
  const h = G.trozos([{ de: [0, 0], a: [2, 4], abiertoA: true }, { de: [2, 1], a: [4, 2] }]);
  assert.equal(G.extremos(h).maximoAbsoluto, null);
  assert.equal(G.intervalosATexto(G.recorrido(h)), '[0, 4)');
  // No es función: dos cerrados en la misma x con distinto valor; ni un tramo vertical.
  assert.throws(() => G.trozos([{ de: [0, 0], a: [1, 1] }, { de: [1, 2], a: [2, 2] }]), /dos valores/);
  assert.throws(() => G.trozos([{ de: [1, 0], a: [1, 3] }]), /vertical/);
  assert.throws(() => G.trozos([{ de: [0, 0], a: [3, 1] }, { de: [2, 1], a: [4, 2] }]), /se montan/);
  // Meseta en lo alto: no legible.
  assert.ok(!G.esLegible(G.poligonal([[0, 0], [2, 4], [3, 4], [5, 0]])));
  assert.ok(G.esLegible(G.poligonal([[0, 0], [2, 4], [5, 0]])));
});

/** Una gráfica a trozos al azar en una cuadrícula, con saltos y huecos de vez en cuando. */
function trozosAlAzar(rng) {
  const tramos = [];
  let x = entero(rng, -6, 0), y = entero(rng, -5, 5);
  const n = entero(rng, 1, 5);
  for (let i = 0; i < n; i++) {
    const dx = entero(rng, 1, 3), y2 = entero(rng, -5, 5);
    const t = { de: [x, y], a: [x + dx, y2] };
    tramos.push(t);
    x += dx; y = y2;
    const r = rng.azar();
    if (r < 0.15) { y = y2 + (entero(rng, 1, 3) * (rng.azar() < 0.5 ? -1 : 1)); if (rng.azar() < 0.5) t.abiertoA = true; else tramos.push(null); }
    else if (r < 0.22) { x += entero(rng, 1, 2); }
  }
  // null = el siguiente tramo empieza abierto (el salto con el lleno a la izquierda).
  const limpio = [];
  for (let i = 0; i < tramos.length; i++) if (tramos[i]) limpio.push(tramos[i - 1] === null ? { ...tramos[i], abiertoDe: true } : tramos[i]);
  return G.trozos(limpio);
}

test('gráficas: 3000 gráficas a trozos al azar, contra el muestreo en coma flotante', () => {
  const rng = crearRng(4242);
  for (let k = 0; k < VECES; k++) {
    const g = trozosAlAzar(rng);
    const ts = g.tramos;
    const fl = x => {   // otro camino: interpolar en coma flotante
      for (const t of ts) {
        const [a, b] = [N(t.de[0]), N(t.a[0])];
        if (x < a - 1e-12 || x > b + 1e-12) continue;
        if (Math.abs(x - a) < 1e-12 && t.abiertoDe) continue;
        if (Math.abs(x - b) < 1e-12 && t.abiertoA) continue;
        return N(t.de[1]) + ((N(t.a[1]) - N(t.de[1])) * (x - a)) / (b - a);
      }
      return null;
    };
    const x0 = N(ts[0].de[0]), x1 = N(ts[ts.length - 1].a[0]);
    for (let x = x0 - 1; x <= x1 + 1; x += 0.25) {
      const v = G.valorEn(g, F(`${Math.round(x * 4)}/4`));
      const w = fl(x);
      assert.equal(v === null, w === null, `valorEn(${x})`);
      if (v !== null) assert.ok(Math.abs(N(v) - w) < 1e-9);
    }
    // Dominio y recorrido: cada valor muestreado cae dentro; los extremos cerrados se alcanzan.
    const dentro = (v, l) => l.some(i => (v > N(i.de) || (v === N(i.de) && i.cerradoDe)) && (v < N(i.a) || (v === N(i.a) && i.cerradoA)));
    const dom = G.dominio(g), rec = G.recorrido(g);
    for (let x = x0 - 1; x <= x1 + 1; x += 0.125) { const w = fl(x); assert.equal(dentro(x, dom), w !== null, `dominio en ${x}`); if (w !== null) assert.ok(dentro(Math.round(w * 1e9) / 1e9, rec), `recorrido: ${w}`); }
    for (const i of rec) { if (i.cerradoDe) assert.ok(G.dondeVale(g, i.de).puntos.length + G.dondeVale(g, i.de).intervalos.length > 0); }
    // Monotonía: en el punto medio de cada intervalo, la pendiente tiene el signo dicho.
    const m = G.monotonia(g);
    for (const [clave, s] of [['crece', 1], ['decrece', -1], ['constante', 0]]) for (const i of m[clave]) {
      const x = (N(i.de) + N(i.a)) / 2, d = 1e-4;
      assert.equal(Math.sign(Math.round((fl(x + d) - fl(x - d)) * 1e6)), s, `${clave} en ${x}`);
    }
    // Extremos absolutos: nadie por encima del máximo ni por debajo del mínimo.
    const e = G.extremos(g);
    for (let x = x0; x <= x1; x += 0.125) {
      const w = fl(x);
      if (w === null) continue;
      if (e.maximoAbsoluto) assert.ok(w <= N(e.maximoAbsoluto.valor) + 1e-9);
      if (e.minimoAbsoluto) assert.ok(w >= N(e.minimoAbsoluto.valor) - 1e-9);
    }
    for (const p of e.maximos) for (const d of [0.05, -0.05]) assert.ok(fl(N(p[0]) + d) < N(p[1]), 'máximo relativo');
    for (const p of e.minimos) for (const d of [0.05, -0.05]) assert.ok(fl(N(p[0]) + d) > N(p[1]), 'mínimo relativo');
    // Continua: sin huecos de más de una muestra.
    let salto = false;
    const n = Math.round((x1 - x0) * 100);   // los extremos del dominio, por dentro (pueden ser abiertos)
    for (let i = 0; i < n; i++) { const a = fl(i ? x0 + i / 100 : x0 + 1e-7), b = fl(i + 1 < n ? x0 + (i + 1) / 100 : x1 - 1e-7); if (a === null || b === null || Math.abs(a - b) > 0.5) salto = true; }
    assert.equal(G.esContinua(g), !salto, 'continuidad');
  }
});

// ─── Movimientos ───────────────────────────────────────────────────────────────

test('gráficas: movimientos con coordenadas, a mano y contra geometria.js', () => {
  assert.equal(par(G.trasladarPunto([1, 2], [3, -1])), '4,1');
  assert.equal(par(G.simetrico([2, 3], 'x')), '2,−3');
  assert.equal(par(G.simetrico([2, 3], 'y')), '−2,3');
  assert.equal(par(G.simetrico([2, 3], 'origen')), '−2,−3');
  assert.equal(par(G.girarEnOrigen([2, 1], 90, 'antihorario')), '−1,2');
  assert.equal(par(G.girarEnOrigen([2, 1], 90, 'horario')), '1,−2');
  assert.equal(par(G.girarEnOrigen([2, 1], 180)), '−2,−1');
  const rng = crearRng(77);
  for (let i = 0; i < VECES; i++) {
    const f = Array.from({ length: entero(rng, 1, 4) }, () => [entero(rng, -6, 6), entero(rng, -6, 6)]);
    const fq = f.map(p => p.map(x => F(x)));
    for (const [ang, sen] of [[90, 'antihorario'], [90, 'horario'], [180, null], [270, 'horario']]) {
      assert.deepEqual(G.girarEnOrigen(f, ang, sen ?? 'antihorario').map(par), Geo.girar(fq, [0, 0], ang, sen ?? 'horario').map(par), `giro ${ang} ${sen}`);
    }
    assert.deepEqual(G.simetrico(f, 'x').map(par), Geo.reflejar(fq, ['horizontal', 0]).map(par));
    assert.deepEqual(G.simetrico(f, 'y').map(par), Geo.reflejar(fq, ['vertical', 0]).map(par));
    const v = [entero(rng, -4, 4), entero(rng, -4, 4)];
    assert.deepEqual(G.trasladarPunto(f, v).map(par), Geo.trasladar(fq, v[0], v[1]).map(par));
    // Ida y vuelta.
    assert.deepEqual(G.girarEnOrigen(G.girarEnOrigen(f, 90, 'horario'), 90, 'antihorario').map(par), fq.map(par));
  }
  // Todas las descripciones que valen (regla de oro: la simetría central es el giro de 180°).
  const L = [[1, 1], [3, 1], [1, 2]];   // un triángulo sin simetría
  const d = G.movimientosQueLlevan(L, G.simetrico(L, 'origen'));
  assert.deepEqual(d.map(m => `${m.tipo}:${m.eje ?? m.centro ?? m.angulo}`).sort(), ['giro:180', 'simetria:origen']);
  const d2 = G.movimientosQueLlevan(L, G.girarEnOrigen(L, 90, 'horario'));
  assert.deepEqual(d2.map(m => `${m.angulo}-${m.sentido}`).sort(), ['270-antihorario', '90-horario']);
  assert.deepEqual(G.movimientosQueLlevan(L, G.trasladarPunto(L, [2, -3])).map(m => m.tipo), ['traslacion']);
  assert.deepEqual(G.movimientosQueLlevan(L, G.simetrico(L, 'y')).map(m => m.eje), ['y']);
  assert.deepEqual(G.movimientosQueLlevan(L, [[0, 0], [5, 5], [1, 1]]), []);
  assert.equal(G.ordenDeGiro([[0, 0], [2, 0], [2, 2], [0, 2]]), 4);
  assert.equal(G.ordenDeGiro([[0, 0], [4, 0], [4, 2], [0, 2]]), 2);
  assert.equal(G.ordenDeGiro(L), 1);
  assert.equal(G.ordenDeGiro({ regular: 6 }), 6);
});

// ─── El plano ──────────────────────────────────────────────────────────────────

test('gráficas: el plano de los cuatro cuadrantes, con todo lo que trae', () => {
  const r = G.plano({
    x: { min: -6, max: 6 }, y: { min: -5, max: 5 },
    elementos: [
      { tipo: 'punto', x: 2, y: -3, letra: 'A' }, { tipo: 'punto', x: -4, y: 1, letra: 'B', rotulo: true },
      { tipo: 'recta', m: 2, n: -1, rotulo: true }, { tipo: 'recta', m: F('-1/2'), n: 2, estilo: 'segunda', rotulo: 's' },
      { tipo: 'parabola', a: 1, b: -2, c: -3 }, { tipo: 'inversa', k: 4 }, { tipo: 'vertical', x: -5 },
      { tipo: 'poligono', vertices: [[1, 1], [3, 1], [1, 2]], letras: ['P', 'Q', 'R'] }, { tipo: 'vector', de: [0, 0], a: [2, 1] },
      { tipo: 'intervalo', eje: 'x', de: -2, a: 3, cerradoA: false }, { tipo: 'circunferencia', centro: [-3, -3], radio: 1 },
    ],
  });
  svgBien(r, 'cuatro cuadrantes');
  assert.ok(r.svg.includes('>−6<') && r.svg.includes('>6<') && r.svg.includes('>0<'));
  assert.ok(r.svg.includes('y = 2x − 1'), 'la ecuación rotulada sale del dato');
  assert.ok(r.svg.includes('B (−4, 1)'));
  assert.ok(!r.alt.includes('(2, −3)') && !r.alt.includes('2x'), 'el texto alternativo no da coordenadas ni ecuaciones');
  assert.ok(r.alt.includes('A, B'));
  // El dibujo está donde dicen los datos: A en su cruce.
  const [px, py] = G.aSvg(r.marco, [2, -3]);
  assert.deepEqual(r.puntos.A.map(Math.round), [px, py].map(Math.round));
  assert.equal(par(G.deSvg(r.marco, r.puntos.A)), '2,−3');
  assert.ok(r.svg.includes(`cx="${Math.round(px * 100) / 100}" cy="${Math.round(py * 100) / 100}"`), 'el punto se pinta en su sitio');
  // En inglés: punto decimal y textos en inglés.
  const en = G.plano({ x: { min: 0, max: 3, paso: '0,5' }, y: { min: 0, max: 2, paso: '0,5' }, idioma: 'en', elementos: [{ tipo: 'punto', x: '1,5', y: 1, rotulo: true }] });
  svgBien(en, 'en inglés');
  assert.ok(en.svg.includes('(1.5, 1)') && en.svg.includes('>1.5<') && en.alt.startsWith('Coordinate axes'));
});

test('gráficas: lo que no se puede dibujar lanza', () => {
  const base = { x: { min: -5, max: 5 }, y: { min: -5, max: 5 } };
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'punto', x: 6, y: 0 }] }), /fuera del plano/);
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'punto', x: '0,5', y: 0 }] }), /no cae en un cruce/);
  assert.doesNotThrow(() => G.plano({ ...base, elementos: [{ tipo: 'punto', x: '0,5', y: 0, libre: true }] }));
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'trozos', tramos: [{ de: [0, 0], a: [1, 1] }, { de: [1, 2], a: [2, 2] }] }] }), /dos valores/);
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'trozos', tramos: [{ de: [0, 0], a: [1, '1,5'] }] }] }), /cruce/);
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'recta', m: 0, n: 9 }] }), /no pasa por el plano/);
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'circunferencia', centro: [4, 4], radio: 2 }] }), /se sale/);
  assert.throws(() => G.plano({ x: { min: 0, max: 20 }, y: { min: 0, max: 5 } }), /como mucho 16 × 12/);
  assert.throws(() => G.plano({ x: { min: 0, max: 5, paso: 2 }, y: { min: 0, max: 4 } }), /múltiplos del paso/);
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'punto', x: 2, y: -3, letra: 'A' }], alt: { es: 'El punto (2, −3).', en: 'The point (2, −3).' }, oculto: ['(2, −3)'] }), /texto alternativo dice/);
  assert.throws(() => G.plano({ ...base, elementos: [{ tipo: 'triangulo' }] }), /desconocido/);
});

test('gráficas: 3000 planos al azar caben a 375 px, con los rótulos dentro y sin pisarse', () => {
  const rng = crearRng(31337);
  for (let k = 0; k < VECES; k++) {
    const paso = rng.elegir(['1', '2', '5', '0,5', '10', '100']);
    const pasoY = rng.elegir(['1', '2', '5', '0,5', '20', '100']);
    const cx = entero(rng, 4, 16), cy = entero(rng, 4, 12);
    const desdeX = rng.azar() < 0.5 ? 0 : -entero(rng, 1, cx - 1), desdeY = rng.azar() < 0.5 ? 0 : -entero(rng, 1, cy - 1);
    const ex = { min: F(paso).multiplicar(desdeX), max: F(paso).multiplicar(desdeX + cx), paso };
    const ey = { min: F(pasoY).multiplicar(desdeY), max: F(pasoY).multiplicar(desdeY + cy), paso: pasoY };
    const cruce = () => [F(paso).multiplicar(desdeX + entero(rng, 0, cx)), F(pasoY).multiplicar(desdeY + entero(rng, 0, cy))];
    const elementos = [];
    for (let i = 0; i < entero(rng, 0, 3); i++) elementos.push({ tipo: 'punto', x: cruce()[0], y: cruce()[1], letra: 'ABCD'[i], rotulo: rng.azar() < 0.3 });
    const [a, b] = [cruce(), cruce()];
    if (a[0].valor() !== b[0].valor()) elementos.push({ tipo: 'recta', funcion: G.rectaPorDosPuntos(a, b), rotulo: rng.azar() < 0.5 ? true : 'r' });
    const nombre = rng.elegir([null, { es: 'Tiempo', en: 'Time' }, { es: 'Distancia a casa', en: 'Distance from home' }]);
    const r = G.plano({ x: { ...ex, nombre, unidad: nombre ? 'min' : null }, y: { ...ey, nombre: nombre ? { es: 'Temperatura', en: 'Temperature' } : null, unidad: nombre ? '°C' : null }, elementos, idioma: rng.elegir(['es', 'en']) });
    svgBien(r, `plano ${k}`);
  }
});

// ─── Interacción ───────────────────────────────────────────────────────────────

test('gráficas: tocar, el teclado y los tramos del eje (la parte pura)', () => {
  const r = G.plano({ x: { min: -6, max: 6 }, y: { min: -4, max: 4 } });
  const m = r.marco;
  for (let x = -6; x <= 6; x++) for (let y = -4; y <= 4; y++) {
    const [px, py] = G.aSvg(m, [x, y]);
    assert.equal(par(G.deSvg(m, [px, py])), par([F(x), F(y)]));
    for (const [dx, dy] of [[0.45, -0.45], [-0.45, 0.45], [0.45, 0.45], [-0.45, -0.45]]) assert.equal(par(G.deSvg(m, [px + m.s * dx, py + m.s * dy])), par([F(x), F(y)]), 'un toque a menos de medio cuadro, hacia cualquier lado');
  }
  assert.equal(par(G.deSvg(m, [-500, 500])), '−6,−4', 'fuera del plano: el cruce del borde');
  assert.equal(par(G.deSvg(m, G.aSvg(m, [3, 3]), { restringir: 'x', fijo: [0, 1] })), '3,1');
  let p = G.moverCursor(m, null, 'ArrowUp');
  assert.equal(par(p), '0,0', 'el cursor empieza en el origen');
  for (let i = 0; i < 10; i++) p = G.moverCursor(m, p, 'ArrowRight');
  assert.equal(par(p), '6,0', 'no se sale del plano');
  p = G.moverCursor(m, G.moverCursor(m, p, 'ArrowDown'), 'ArrowLeft');
  assert.equal(par(p), '5,−1');
  assert.equal(par(G.moverCursor(m, p, 'Home')), '0,0');
  assert.equal(par(G.moverCursor(m, p, 'a')), '5,−1');
  const q = G.plano({ x: { min: 0, max: 60, paso: 10 }, y: { min: 0, max: 3, paso: '0,5' } }).marco;
  assert.equal(par(G.moverCursor(q, null, 'Home')), '0,0');
  assert.equal(par(G.moverCursor(q, [F(20), F(1)], 'ArrowUp')), '20,3/2');
  // Un cuadro de un plano de 12 × 8 a 375 px no llega a 44 px: tocar pone el cursor y se confirma aparte.
  assert.ok(G.celdaPx(m) < G.ZONA_MIN && !G.confirmarAlTocar(m));
  assert.ok(G.confirmarAlTocar(G.plano({ x: { min: 0, max: 6 }, y: { min: 0, max: 4 } }).marco, 375 - 32));
  // Los tramos del eje: franja de 44 px a 375 px, y se encuentran tocando en su centro.
  const tramos = G.tramosDelEje(m, [-6, -2, 1, 6]);
  assert.equal(tramos.length, 3);
  for (const [i, t] of tramos.entries()) {
    assert.ok(t.zona.h * G.pxPorUnidad(m) >= G.ZONA_MIN - 1e-9, 'franja de 44 px');
    assert.equal(G.tramoEn(m, tramos, [t.zona.x + t.zona.w / 2, t.zona.y + t.zona.h / 2]), i);
  }
  assert.equal(G.tramoEn(m, tramos, [0, -1000]), -1);
  assert.throws(() => G.tramosDelEje(m, [1, -2]), /ordenados/);
  const ty = G.tramosDelEje(m, [-4, 0, 4], 'y');
  assert.equal(G.tramoEn(m, ty, [ty[1].zona.x + 1, ty[1].zona.y + 1]), 1);
  assert.deepEqual(G.alternar([0, 2], 1), [0, 1, 2]);
  assert.deepEqual(G.alternar([0, 1, 2], 1), [0, 2]);
  let l = G.ponerPunto([], [1, 1], 2);
  l = G.ponerPunto(l, [2, 3], 2);
  assert.deepEqual(l.map(par), ['1,1', '2,3']);
  assert.deepEqual(G.ponerPunto(l, [4, 4], 2).map(par), ['1,1', '4,4'], 'con max puestos, el nuevo sustituye al último');
  assert.deepEqual(G.ponerPunto(l, [1, 1], 2).map(par), ['2,3'], 'tocar uno puesto lo quita');
});

/** Un DOM de juguete: lo justo para que activarPlano funcione en Node. */
function domDeJuguete() {
  const crear = tag => {
    const el = {
      tag, attrs: {}, hijos: [], escuchas: {}, style: {}, parentNode: null, textContent: '',
      setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; },
      appendChild(h) { h.parentNode = this; this.hijos.push(h); return h; },
      removeChild(h) { this.hijos = this.hijos.filter(x => x !== h); h.parentNode = null; },
      insertBefore(h) { h.parentNode = this; this.hijos.push(h); },
      remove() { this.parentNode?.removeChild(this); },
      get firstChild() { return this.hijos[0] ?? null; },
      addEventListener(ev, fn) { (this.escuchas[ev] ??= []).push(fn); },
      removeEventListener(ev, fn) { this.escuchas[ev] = (this.escuchas[ev] ?? []).filter(f => f !== fn); },
      disparar(ev, datos = {}) { for (const fn of this.escuchas[ev] ?? []) fn({ preventDefault() {}, ...datos }); },
    };
    return el;
  };
  const doc = { createElementNS: (ns, t) => crear(t), createElement: crear, activeElement: null };
  return { doc, crear };
}

test('gráficas: activarPlano con un DOM de juguete (toque, arrastre, teclado y tramos)', () => {
  const r = G.plano({ x: { min: -6, max: 6 }, y: { min: -4, max: 4 } });
  const { doc, crear } = domDeJuguete();
  const padre = crear('div');
  const svg = crear('svg');
  svg.ownerDocument = doc;
  padre.appendChild(svg);
  const [vx, vy, vw, vh] = r.viewBox;
  svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: vw, height: vh });   // 1 px = 1 unidad
  const cliente = p => { const [x, y] = G.aSvg(r.marco, p); return { clientX: x - vx, clientY: y - vy, pointerId: 1 }; };
  // Modo punto: el teclado mueve el cursor y Enter elige.
  const elegidos = [], cambios = [];
  const c = G.activarPlano(svg, r.marco, { alElegir: p => elegidos.push(par(p)), alCambiar: p => cambios.push(par(p)) });
  assert.equal(svg.attrs.tabindex, '0');
  svg.disparar('focus');
  svg.disparar('keydown', { key: 'ArrowRight' });
  svg.disparar('keydown', { key: 'ArrowRight' });
  svg.disparar('keydown', { key: 'ArrowDown' });
  svg.disparar('keydown', { key: 'Enter' });
  assert.deepEqual(elegidos, ['2,−1']);
  assert.equal(cambios[cambios.length - 1], '2,−1');
  // Tocar y arrastrar: el cursor va al cruce; con cuadros pequeños, soltar no elige.
  svg.disparar('pointerdown', cliente([-3, 2]));
  svg.disparar('pointermove', cliente([-4, 2]));
  svg.disparar('pointerup', {});
  assert.equal(par(c.obtener()), '−4,2');
  assert.deepEqual(elegidos, ['2,−1'], 'con cuadros de menos de 44 px, tocar no responde');
  c.bloquear();
  svg.disparar('keydown', { key: 'Enter' });
  assert.deepEqual(elegidos, ['2,−1'], 'bloqueado');
  c.destruir();
  assert.equal((svg.escuchas.keydown ?? []).length, 0);
  // Modo puntos: tocar pone, tocar otra vez quita, arrastrar uno puesto lo mueve.
  const s2 = crear('svg'); s2.ownerDocument = doc; padre.appendChild(s2); s2.getBoundingClientRect = svg.getBoundingClientRect;
  const listos = [];
  const c2 = G.activarPlano(s2, r.marco, { modo: 'puntos', max: 2, alElegir: l => listos.push(l.map(par).join(' ')) });
  for (const p of [[1, 1], [2, 3]]) { s2.disparar('pointerdown', cliente(p)); s2.disparar('pointerup', {}); }
  assert.deepEqual(listos, ['1,1 2,3']);
  s2.disparar('pointerdown', cliente([1, 1])); s2.disparar('pointermove', cliente([0, -2])); s2.disparar('pointerup', {});
  assert.deepEqual(c2.obtener().map(par), ['0,−2', '2,3'], 'arrastrado');
  s2.disparar('pointerdown', cliente([2, 3])); s2.disparar('pointerup', {});
  assert.deepEqual(c2.obtener().map(par), ['0,−2'], 'quitado');
  // Modo tramos: tocar y teclado.
  const s3 = crear('svg'); s3.ownerDocument = doc; padre.appendChild(s3); s3.getBoundingClientRect = svg.getBoundingClientRect;
  const tramos = G.tramosDelEje(r.marco, [-6, 0, 3, 6]);
  const c3 = G.activarPlano(s3, r.marco, { modo: 'tramos', tramos });
  const z = tramos[1].zona;
  s3.disparar('pointerdown', { clientX: z.x + z.w / 2 - vx, clientY: z.y + z.h / 2 - vy });
  assert.deepEqual(c3.obtener().map(t => `${t.de}-${t.a}`), ['0-3']);
  s3.disparar('keydown', { key: 'ArrowRight' }); s3.disparar('keydown', { key: ' ' });
  assert.deepEqual(c3.obtener().map(t => `${t.de}-${t.a}`), ['0-3', '3-6']);
});

// ─── Errores típicos ───────────────────────────────────────────────────────────

test('gráficas: cada error típico da otro valor o null, y los distractores no repiten ni dan la correcta', () => {
  for (const [id, e] of Object.entries(G.ERRORES_TIPICOS)) {
    assert.ok(e.ejemplo && e.nombre.es && e.nombre.en, `${id}: ejemplo y nombre en los dos idiomas`);
  }
  const rng = crearRng(555);
  const g0 = G.poligonal([[0, 1], [2, 5], [4, 1], [6, 3]]);
  for (let k = 0; k < VECES; k++) {
    const p = [entero(rng, -6, 6), entero(rng, -6, 6)], q = [entero(rng, -6, 6), entero(rng, -6, 6)];
    const v = [entero(rng, -4, 4), entero(rng, -4, 4)];
    const eje = rng.elegir(['x', 'y', 'origen']);
    const ang = rng.elegir([90, 180]), sen = rng.elegir(['horario', 'antihorario']);
    const r = G.recta(F(`${entero(rng, -6, 6)}/${entero(rng, 1, 3)}`), entero(rng, -5, 5));
    const pb = G.parabola(entero(rng, -2, 2) || 1, entero(rng, -6, 6), entero(rng, -5, 5));
    const g = trozosAlAzar(rng);
    const casos = [
      ['coordenadas-al-reves', [p], p.map(F)],
      ['signo-de-x', [p], p.map(F)], ['signo-de-y', [p], p.map(F)],
      ['cuadros-sin-escala', [p[0] * 2, 2], F(p[0] * 2)],
      ['traslacion-restando', [p, v], G.trasladarPunto(p, v)], ['vector-cambiado', [p, v], G.trasladarPunto(p, v)],
      ['eje-cambiado', [p, eje], G.simetrico(p, eje)], ['simetria-de-los-dos', [p, eje], G.simetrico(p, eje)],
      ['giro-sentido', [p, ang, sen], G.girarEnOrigen(p, ang, sen)], ['giro-cambiar-coordenadas', [p, ang, sen], G.girarEnOrigen(p, ang, sen)],
      ['giro-180-un-signo', [p], G.girarEnOrigen(p, 180)],
      ['ordenada-por-corte-x', [r], r.n], ['m-por-n', [r], r], ['n-con-signo-cambiado', [r], r],
      ['pendiente-en-cuadros', [r.m, 1, rng.elegir([1, 2, 5])], r.m],
      ['directa-por-afin', [r], G.tipoDeFuncion(r)],
      ['vertice-signo', [pb], G.vertice(pb)], ['vertice-sin-el-2', [pb], G.vertice(pb)],
      ['maximo-por-minimo', [pb], G.abertura(pb) === 'arriba' ? 'minimo' : 'maximo'],
      ['cuadrado-del-negativo', [pb, entero(rng, -4, 4)], null],
      ['dominio-por-recorrido', [g], G.dominio(g)],
      ['extremos-cerrados', [G.dominio(g)], G.dominio(g)], ['extremos-abiertos', [G.recorrido(g)], G.recorrido(g)],
      ['intervalos-con-la-y', [g0, 'crece'], G.monotonia(g0).crece], ['maximo-por-su-x', [g], G.extremos(g).maximoAbsoluto?.valor ?? null],
      ['corte-x-por-corte-y', [r], G.cortesConEjes(r).x?.[0] ?? null],
      ['paralelas-por-coincidentes', [rng.elegir(['paralelas', 'coincidentes', 'secantes'])], null],
    ];
    if (p[0] !== q[0] || p[1] !== q[1]) casos.push(['pendiente-al-reves', [p, q], G.pendiente(p, q)], ['pendiente-signo', [p, q], G.pendiente(p, q)]);
    const x = entero(rng, -2, 8);
    if (G.valorEn(g, x) !== null) casos.push(['lee-en-el-otro-eje', [g, x], G.valorEn(g, x)]);
    for (const [id, args, bien] of casos) {
      const mal = G.ERRORES_TIPICOS[id].fn(...args);
      if (mal === null) continue;
      if (id === 'cuadrado-del-negativo') { assert.ok(!G.mismoValor(mal, G.valor(args[0], args[1])), id); continue; }
      if (id === 'paralelas-por-coincidentes') { assert.notEqual(mal, args[0]); continue; }
      if (bien === null || bien === undefined) continue;
      assert.ok(!G.mismoValor(mal, bien), `${id} da lo mismo que la correcta: ${G.claveValor(mal)}`);
    }
  }
  // A mano: los ejemplos de la tabla.
  assert.equal(par(G.ERRORES_TIPICOS['coordenadas-al-reves'].fn([2, -3])), '−3,2');
  assert.equal(G.ERRORES_TIPICOS['coordenadas-al-reves'].fn([2, 2]), null);
  assert.equal(G.ERRORES_TIPICOS['pendiente-al-reves'].fn([0, 1], [2, 7]).toString(), '1/3');
  assert.equal(G.ERRORES_TIPICOS['pendiente-al-reves'].fn([0, 1], [1, 2]), null, 'pendiente 1: dar la vuelta da lo mismo');
  assert.equal(G.ERRORES_TIPICOS['ordenada-por-corte-x'].fn(G.recta(2, 4)).toString(), '−2');
  assert.equal(par(G.ERRORES_TIPICOS['vertice-signo'].fn(G.parabola(1, -4, 0))), '−2,12');
  assert.equal(G.ERRORES_TIPICOS['vertice-signo'].fn(G.parabola(1, 0, 4)), null);
  assert.equal(par(G.ERRORES_TIPICOS['giro-sentido'].fn([2, 1], 90, 'antihorario')), '1,−2');
  assert.equal(G.ERRORES_TIPICOS['giro-sentido'].fn([2, 1], 180), null);
  assert.equal(par(G.ERRORES_TIPICOS['eje-cambiado'].fn([2, 3], 'x')), '−2,3');
  assert.equal(G.ERRORES_TIPICOS['eje-cambiado'].fn([0, 0], 'x'), null);
  assert.equal(G.ERRORES_TIPICOS['cuadrado-del-negativo'].fn(G.parabola(1, 0, 0), -3).toString(), '−9');
  assert.equal(G.intervalosATexto(G.ERRORES_TIPICOS['intervalos-con-la-y'].fn(G.poligonal([[0, 1], [3, 4], [5, 0]]))), '(1, 4)');
  // Distractores: sin null, sin la correcta (por valor) y sin dos iguales.
  const d = G.distractores([['coordenadas-al-reves', [3, 3]], ['signo-de-x', [3, 3]], ['signo-de-y', [3, 3]], ['giro-180-un-signo', [3, 3]]], [F(3), F(3)]);
  assert.deepEqual(d.map(x => par(x.valor)), ['−3,3', '3,−3']);
  assert.deepEqual(d.map(x => x.error), ['signo-de-x', 'signo-de-y']);
  assert.throws(() => G.distractores([['no-existe']], 1), /desconocido/);
  assert.ok(G.mismoValor(F('0,5'), F('1/2')) && G.mismoValor(G.recta('0,5', 1), G.recta(F('2/4'), 1)) && !G.mismoValor([1, 2], [2, 1]));
});

// ─── Huella ────────────────────────────────────────────────────────────────────

test('gráficas: la huella es por valor', () => {
  assert.equal(G.huellaCaso('punto', { p: [F('0,5'), 2] }), G.huellaCaso('punto', { p: [F('1/2'), 2] }));
  assert.notEqual(G.huellaCaso('punto', { p: [1, 2] }), G.huellaCaso('punto', { p: [2, 1] }));
  assert.equal(G.huellaCaso('recta', { recta: { p: [0, 1], q: [2, 5] } }), G.huellaCaso('recta', { recta: { p: [1, 3], q: [3, 7] } }), 'la misma recta por otros dos puntos');
  assert.equal(G.huellaCaso('recta', { recta: { p: [0, 1], q: [2, 5] } }), G.huellaCaso('recta', { recta: G.recta(2, 1) }));
  const g = G.poligonal([[0, 0], [2, 4]]);
  assert.equal(G.huellaCaso('g', { grafica: g }), G.huellaCaso('g', { grafica: G.poligonal([[0, 0], [2, F('8/2')]]) }));
  assert.notEqual(G.huellaCaso('g', { grafica: g }), G.huellaCaso('g', { grafica: G.trozos([{ de: [0, 0], a: [2, 4], abiertoA: true }]) }));
  assert.match(G.huellaCaso('x', { a: 1 }), /^[0-9a-z]+$/);
});

// ─── Contextos ─────────────────────────────────────────────────────────────────

test('gráficas: los contextos, 3000 casos cada uno, dentro de su cota, legibles y dibujables', () => {
  assert.ok(G.CONTEXTOS.length >= 8);
  const ids = new Set();
  for (const ctx of G.CONTEXTOS) {
    assert.ok(!ids.has(ctx.id)); ids.add(ctx.id);
    assert.ok(ctx.es && ctx.en && ctx.x.nombre.es && ctx.y.nombre.en, `${ctx.id}: textos`);
    const rng = crearRng(1000 + ids.size);
    const huellas = new Map();
    for (let k = 0; k < VECES; k++) {
      const caso = G.generarGrafica(ctx, rng);
      assert.ok(G.dentroDeCota(ctx, caso), `${ctx.id}: fuera de su cota (${k})`);
      if (caso.grafica) {
        assert.equal(G.esLegible(caso.grafica), !ctx.mesetaArriba, `${ctx.id}: meseta en un extremo`);
        assert.equal(G.esContinua(caso.grafica), ctx.continua, `${ctx.id}: continuidad`);
      }
      assert.ok(G.puntosLegibles(caso).length >= 3, `${ctx.id}: menos de tres puntos que se leen`);
      const h = G.huellaCaso(ctx.id, caso.grafica ? { grafica: caso.grafica } : { f: caso.funcion });
      huellas.set(h, (huellas.get(h) ?? 0) + 1);
      if (k < 200) {
        const r = G.plano({ ...G.ejesDe(ctx, caso, k % 2 ? 'en' : 'es'), elementos: G.elementosDe(caso), idioma: k % 2 ? 'en' : 'es' });
        svgBien(r, `${ctx.id} ${k}`);
        assert.ok(G.enunciadoGrafica(ctx, caso, 'es', { rng }).length > 20);
      }
    }
    // Variedad: los contextos de forma libre no repiten un caso más del 10 % de las veces.
    if (!['parabola', 'afin-baja', 'afin-sube'].includes(ctx.forma)) {
      for (const [h, n] of huellas) assert.ok(n <= VECES / 10, `${ctx.id}: el caso ${h} sale ${n} veces de ${VECES}`);
    }
  }
  // La cota se comprueba de verdad: un paseo a 12 km/h, una bañera que se llena a 40 L/min o un taxi a 3 €/km, fuera.
  const paseo = { grafica: G.poligonal([[0, 0], [10, 2], [20, 2], [40, 0]]), ejes: { x: { min: 0, max: 40, paso: 10 }, y: { min: 0, max: 2, paso: '0,5' } } };
  assert.ok(!G.dentroDeCota('paseo', paseo));
  assert.ok(G.dentroDeCota('paseo', { grafica: G.poligonal([[0, 0], [30, 2], [40, 2], [70, 0]]), ejes: { ...paseo.ejes, x: { min: 0, max: 70, paso: 10 } } }));
  const banera = { grafica: G.poligonal([[0, 0], [4, 160], [12, 160], [18, 0]]), ejes: { x: { min: 0, max: 18, paso: 2 }, y: { min: 0, max: 160, paso: 20 } } };
  assert.ok(!G.dentroDeCota('banera', banera));
  assert.ok(!G.dentroDeCota('taxi', { grafica: G.poligonal([[0, 3], [4, 15]]), funcion: G.recta(3, 3), ejes: { x: { min: 0, max: 4, paso: 1 }, y: { min: 0, max: 16, paso: 2 } } }));
  const dia = G.poligonal([[0, 10], [6, 4], [14, 30], [24, 12]]);
  assert.ok(!G.dentroDeCota('temperatura', { grafica: dia, ejes: { x: { min: 0, max: 24, paso: 2 }, y: { min: 0, max: 30, paso: 2 } } }), 'más de 3 °C por hora');
  // La carrera: dos gráficas en los mismos ejes, las dos dentro de la cota, que llegan al mismo sitio a distinta hora.
  const rng = crearRng(8);
  for (let k = 0; k < VECES; k++) {
    const c = G.generarCarrera('bici', rng);
    assert.ok(G.dentroDeCota('bici', c));
    const [a, b] = c.graficas.map(g => g.tramos[g.tramos.length - 1].a);
    assert.ok(a[1].equals(b[1]) && !a[0].equals(b[0]));
    if (k < 100) svgBien(G.plano({ ...G.ejesDe('bici', c), elementos: G.elementosDe(c) }), `carrera ${k}`);
  }
  assert.throws(() => G.contexto('noria'), /desconocido/);
  assert.throws(() => G.generarCarrera('temperatura', rng), /bici/);
});

test('gráficas: el texto alternativo de los contextos no da la respuesta', () => {
  const rng = crearRng(99);
  for (const ctx of G.CONTEXTOS) for (let k = 0; k < 50; k++) {
    const caso = G.generarGrafica(ctx, rng);
    const r = G.plano({ ...G.ejesDe(ctx, caso), elementos: G.elementosDe(caso) });
    // Ni el máximo, ni dónde se alcanza, ni los intervalos de crecimiento.
    if (caso.grafica) {
      const m = G.monotonia(caso.grafica);
      for (const i of [...m.crece, ...m.decrece]) assert.ok(!r.alt.includes(G.intervaloATexto(i)), `${ctx.id}: ${r.alt}`);
      const e = G.extremos(caso.grafica);
      if (e.maximoAbsoluto?.en.length) assert.ok(!r.alt.includes(G.parATexto([e.maximoAbsoluto.en[0], e.maximoAbsoluto.valor])));
    } else assert.ok(!r.alt.includes(G.parATexto(G.vertice(caso.funcion))) && !r.alt.includes(G.funcionATexto(caso.funcion)));
  }
});
