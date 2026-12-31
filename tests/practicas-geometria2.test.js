// Geometría plana de 2.º (practicas/_comun/geometria2.js, reparto P2E, tarea 10): casos hechos a mano, 3000 casos al
// azar con semillas fijas recalculados por otro camino (coma flotante, coordenadas, la fórmula cerrada de cada
// plantilla, fuerza bruta), las figuras (SVG bien formado, rótulos dentro y sin pisarse, 12 px o más a 375 px, texto
// alternativo sin la respuesta, lanzan si lo rotulado no coincide con lo dibujado), los errores típicos, la huella y
// los contextos con sus cotas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../practicas/_comun/geometria2.js';
import * as Geo from '../practicas/_comun/geometria.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { mismoValor } from '../practicas/_comun/proporcion.js';

const F = x => G.exacto(x);
const N = x => (x && x.valor !== undefined && typeof x.valor !== 'function' ? x.valor.valor() : F(x).valor());
const VECES = 3000;
const fr = (n, d = 1) => F(`${n}/${d}`);
const T = x => String(x).replace(/[\u00a0\u202f]/g, ' ');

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
  for (const t of r.rotulos) assert.ok(t.x - t.w / 2 >= x0 - 1e-6 && t.x + t.w / 2 <= x0 + W + 1e-6 && t.y - t.h / 2 >= y0 - 1e-6 && t.y + t.h / 2 <= y0 + H + 1e-6, `${que}: «${t.texto}» se sale del lienzo`);
  for (let i = 0; i < r.rotulos.length; i++) for (let j = i + 1; j < r.rotulos.length; j++) {
    const a = r.rotulos[i], b = r.rotulos[j];
    assert.ok(!(Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2), `${que}: «${a.texto}» y «${b.texto}» se pisan`);
  }
  assert.ok(G.letraPx(r) >= 12, `${que}: rótulos de ${G.letraPx(r).toFixed(1)} px a 375 px`);
  assert.ok(r.alt.length > 20 && r.alts.es && r.alts.en, `${que}: texto alternativo`);
}
const altSin = (r, ...cosas) => { for (const c of cosas) for (const k of ['es', 'en']) assert.ok(!r.alts[k].includes(c), `el texto alternativo dice «${c}»: ${r.alts[k]}`); };

// ─── Raíces y Pitágoras ────────────────────────────────────────────────────────

test('geometría 2: raíces aproximadas, a mano', () => {
  const r = G.raizAproximada(52, 1);
  assert.equal(r.valor.toString(), '36/5');
  assert.deepEqual(r.entre, [7, 8]);
  assert.ok(r.aproximada && !r.exacta);
  assert.equal(G.raizAproximada(27, 1).valor.toString(), '26/5');       // 5,196… → 5,2
  assert.equal(G.raizAproximada(27, 1).truncada.toString(), '51/10');   // cortado, 5,1
  assert.equal(G.raizAproximada(2, 2).valor.toString(), '141/100');
  assert.equal(G.raizAproximada(16, 1).valor.toString(), '4');
  assert.ok(!G.raizAproximada(16, 1).aproximada);
  assert.ok(G.raizAproximada('0,0625', 1).aproximada);                 // 0,25 tiene dos decimales: 0,3
  assert.equal(G.raizAproximada('0,0625', 1).valor.toString(), '3/10');  // la mitad, hacia arriba
  assert.equal(G.raizAproximada('2,25', 1).valor.toString(), '3/2');
  assert.ok(!G.raizAproximada('2,25', 1).aproximada);
  assert.equal(G.raizAproximada(10 ** 12 + 1, 0).valor.toString(), '1000000');
  assert.throws(() => G.raizAproximada(-1), /negativo/);
  assert.equal(G.decimales('2,25'), 2); assert.equal(G.decimales(3), 0); assert.equal(G.decimales(fr(1, 3)), null);
});

test('geometría 2: raíces aproximadas, 3000 al azar contra los cuadrados y contra la coma flotante', () => {
  const rng = crearRng(101);
  for (let k = 0; k < VECES; k++) {
    const q = fr(rng.entero(0, 40000), rng.elegir([1, 4, 100, 25])), c = rng.entero(0, 3), s = 10 ** c;
    const r = G.raizAproximada(q, c), v = r.valor, m = fr(1, 2 * s);
    // (v − 1/(2s))² ≤ q < (v + 1/(2s))², exacto
    const lo = v.restar(m).simplificar(), hi = v.sumar(m).simplificar();
    assert.ok((lo.num < 0 || lo.multiplicar(lo).simplificar().restar(q).simplificar().num <= 0) && hi.multiplicar(hi).simplificar().restar(q).simplificar().num > 0, `√${q} a ${c}: ${v}`);
    const t = r.truncada, t1 = t.sumar(fr(1, s)).simplificar();
    assert.ok(t.multiplicar(t).simplificar().restar(q).simplificar().num <= 0 && t1.multiplicar(t1).simplificar().restar(q).simplificar().num > 0, `√${q} truncada`);
    const [e] = r.entre;
    assert.ok(e * e <= q.valor() && (e + 1) * (e + 1) > q.valor());
    const f = Math.sqrt(q.valor()) * s;
    if (Math.abs(f - Math.floor(f) - 0.5) > 1e-7) assert.equal(v.valor(), Math.round(f) / s, `√${q} a ${c}: frente a la coma flotante`);
  }
});

test('geometría 2: valorar una aproximación y leer √', () => {
  assert.equal(G.valorarAproximacion('7,2', 52, 1), 'redondeo');
  assert.equal(G.valorarAproximacion('7,21', 52, 1), 'mas-cifras');
  assert.equal(G.valorarAproximacion('5,1', 27, 1), 'truncada');
  assert.equal(G.valorarAproximacion('7', 52, 1), 'menos-cifras');
  assert.equal(G.valorarAproximacion('52', 52, 1), 'sin-raiz');
  assert.equal(G.valorarAproximacion('8', 64, 1), 'exacta');
  assert.equal(G.valorarAproximacion('7,3', 52, 1), 'mal');
  assert.equal(G.valorarAproximacion('7,22', 52, 1), 'mal');   // dos decimales, pero mal redondeada
  for (const t of ['√52', '√(52)', ' √ 52 ', 'raíz de 52', 'sqrt(52)', 'root 52']) assert.equal(G.leerRaiz(t)?.toString(), '52', t);
  assert.equal(G.leerRaiz('√2,25')?.toString(), '9/4');
  for (const t of ['52', '√', '√-4', '2√13', 'x', null]) assert.equal(G.leerRaiz(t), null, `«${t}»`);
  assert.deepEqual([...G.ACEPTABLES], ['exacta', 'redondeo', 'mas-cifras']);
});

test('geometría 2: Pitágoras, a mano y con sus pasos', () => {
  const p = G.pitagoras({ a: 6, b: 4, unidad: 'cm' });
  assert.equal(p.resultado.valor.toString(), '36/5');
  assert.equal(p.resultado.unidad, 'cm');
  assert.deepEqual(p.pasos.map(x => x.es), ['x² = 6² + 4²', 'x² = 36 + 16 = 52', 'x = √52 ≈ 7,2 cm']);
  assert.equal(p.pasos[2].en, 'x = √52 ≈ 7.2 cm');
  const c = G.pitagoras({ c: 10, b: 6 });
  assert.equal(c.resultado.valor.toString(), '8');
  assert.ok(c.exacta);
  assert.equal(c.pasos[2].es, 'x = √64 = 8');
  assert.equal(G.pitagoras({ c: '2,5', a: '1,5' }).resultado.valor.toString(), '2');
  assert.throws(() => G.pitagoras({ c: 5, b: 6 }), /hipotenusa/);
  assert.throws(() => G.pitagoras({ c: 5, b: 5 }), /hipotenusa/);
  assert.throws(() => G.pitagoras({ a: 3 }), /falta/);
  assert.equal(G.pitagoras({ c: 3, b: 2, cifras: 2 }).resultado.valor.toString(), '56/25');   // √5 = 2,236… → 2,24
});

test('geometría 2: Pitágoras, 3000 al azar contra la coma flotante', () => {
  const rng = crearRng(202);
  for (let k = 0; k < VECES; k++) {
    const a = fr(rng.entero(1, 300), 10), b = fr(rng.entero(1, 300), 10);
    const h = G.pitagoras({ a, b });
    assert.ok(Math.abs(h.resultado.valor.valor() - Math.hypot(a.valor(), b.valor())) <= 0.05 + 1e-9);
    if (h.exacta) assert.ok(h.resultado.valor.multiplicar(h.resultado.valor).simplificar().equals(a.multiplicar(a).sumar(b.multiplicar(b)).simplificar()));
    const [c, l] = a.valor() > b.valor() ? [a, b] : [b, a];
    if (c.equals(l)) continue;
    const x = G.pitagoras({ c, b: l });
    assert.ok(Math.abs(x.resultado.valor.valor() - Math.sqrt(c.valor() ** 2 - l.valor() ** 2)) <= 0.05 + 1e-9);
  }
});

test('geometría 2: Pitágoras dentro de las figuras, a mano y contra las coordenadas', () => {
  const caso = (t, d, v) => assert.equal(G.pitagorasEnFigura(t, d).resultado.valor.toString(), v, t);
  caso('diagonal-rectangulo', { base: 8, altura: 6 }, '10');
  caso('altura-rectangulo', { diagonal: 13, base: 12 }, '5');
  caso('diagonal-cuadrado', { lado: 5 }, '71/10');                  // 7,07…
  caso('altura-isosceles', { base: 10, lado: 13 }, '12');
  caso('lado-isosceles', { base: 16, altura: 6 }, '10');
  caso('altura-equilatero', { lado: 6 }, '26/5');                   // 5,196…
  caso('lado-rombo', { D: 16, d: 12 }, '10');
  caso('diagonal-rombo', { lado: 5, D: 8 }, '6');
  caso('apotema-hexagono', { lado: 4 }, '7/2');                     // 3,46…
  caso('apotema-regular', { radio: 5, lado: 6 }, '4');
  caso('altura-trapecio', { B: 14, b: 8, lado: 5 }, '4');
  const t = G.pitagorasEnFigura('altura-isosceles', { base: 10, lado: 13 }, { unidad: 'cm' });
  assert.equal(t.pasosPrevios[0].es, '10 : 2 = 5 cm (la mitad de la base)');
  // La diagonal del rombo: redondear la mitad y doblarla puede dar otra cosa → `ambiguo`.
  let ambiguos = 0;
  const rng = crearRng(303);
  for (let k = 0; k < VECES; k++) {
    const D = rng.entero(2, 40), d = rng.entero(2, 40), b = rng.entero(2, 40), h = rng.entero(2, 40), l = rng.entero(2, 40);
    const near = (t2, dd, v) => assert.ok(Math.abs(G.pitagorasEnFigura(t2, dd).resultado.valor.valor() - v) <= 0.05 + 1e-9, `${t2} ${JSON.stringify(dd)}`);
    near('lado-rombo', { D, d }, Math.hypot(D / 2, d / 2));
    near('diagonal-rectangulo', { base: b, altura: h }, Math.hypot(b, h));
    near('lado-isosceles', { base: b, altura: h }, Math.hypot(b / 2, h));
    near('altura-equilatero', { lado: l }, l * Math.sqrt(3) / 2);
    near('apotema-hexagono', { lado: l }, l / (2 * Math.tan(Math.PI / 6)));
    if (l > D / 2) {
      const r = G.pitagorasEnFigura('diagonal-rombo', { lado: l, D });
      near('diagonal-rombo', { lado: l, D }, 2 * Math.sqrt(l * l - D * D / 4));
      if (r.ambiguo) { ambiguos++; assert.ok(!r.redondeoIntermedio.valor.equals(r.resultado.valor)); }
    }
  }
  assert.ok(ambiguos > 0, 'tiene que haber casos ambiguos (por eso existe la marca)');
  assert.throws(() => G.pitagorasEnFigura('altura-isosceles', { base: 30, lado: 10 }), /hipotenusa/);
  assert.throws(() => G.pitagorasEnFigura('cono', {}), /figura/);
});

// ─── Polígonos ─────────────────────────────────────────────────────────────────

test('geometría 2: ángulos de los polígonos, y de vuelta', () => {
  assert.equal(G.sumaAngulos(5), 540);
  assert.equal(G.anguloInterior(6).toString(), '120');
  assert.equal(G.anguloInterior(7).toString(), '900/7');
  assert.equal(G.anguloCentral(8).toString(), '45');
  for (let n = 3; n <= 20; n++) {
    assert.equal(G.sumaAngulos(n), Math.round((n - 2) * 180));
    assert.ok(Math.abs(G.anguloInterior(n).valor() - (180 - 360 / n)) < 1e-9);
    assert.equal(G.ladosDesdeInterior(G.anguloInterior(n)), n);
    assert.equal(G.ladosDesdeSuma(G.sumaAngulos(n)), n);
    assert.equal(G.N_ANGULO_ENTERO.includes(n), n <= 12 && G.anguloInterior(n).esEntera());
  }
  assert.equal(G.ladosDesdeInterior(100), null);
  assert.equal(G.ladosDesdeSuma(500), null);
  assert.deepEqual(G.angulosPoligono(6).interior.pasos.map(p => p.es), ['180° · (6 − 2) = 720°', '720° : 6 = 120°']);
  assert.throws(() => G.sumaAngulos(2), /lados/);
});

test('geometría 2: apotema y área de los polígonos regulares', () => {
  assert.equal(G.apotemaRegular(4, 6).resultado.toString(), '3');
  assert.equal(G.apotemaRegular(6, 6, 1).resultado.toString(), '26/5');
  assert.equal(G.apotemaRegular(5, 4).resultado.toString(), '11/4');   // 2,7528 → 2,75
  for (let n = 3; n <= 12; n++) for (let l = 1; l <= 30; l++) {
    let a;
    try { a = G.apotemaRegular(n, l, 2); } catch (e) { assert.equal(e.codigo, 'redondeo'); continue; }
    assert.ok(Math.abs(a.resultado.valor() - l / (2 * Math.tan(Math.PI / n))) <= 0.005 + 1e-9, `${n} ${l}`);
    assert.ok(G.apotemaCoherente(n, l, a.resultado));
  }
  const r = G.areaRegular({ n: 6, lado: 4, apotema: '3,46', unidad: 'cm' });
  assert.equal(T(r.resultado), '41,52 cm²');
  assert.equal(T(r.perimetro), '24 cm');
  assert.deepEqual(r.pasos.map(p => p.es), ['P = 6 · 4 = 24 cm', 'A = P · a : 2 = 24 · 3,46 : 2 = 41,52 cm²']);
  assert.throws(() => G.areaRegular({ n: 6, lado: 4, apotema: 4 }), /apotema/);
});

test('geometría 2: ¿se puede construir el triángulo?', () => {
  assert.equal(G.trio(3, 4, 5).tipo, 'triangulo');
  assert.equal(G.trio(3, 4, 7).tipo, 'degenerado');
  assert.equal(G.trio(2, 3, 9).tipo, 'imposible');
  assert.equal(G.trio(3, 4, 7).pasos[0].es, '3 + 4 = 7 = 7');
  const rng = crearRng(404);
  for (let k = 0; k < VECES; k++) {
    const l = [rng.entero(1, 20), rng.entero(1, 20), rng.entero(1, 20)], m = Math.max(...l), s = l[0] + l[1] + l[2] - m;
    assert.equal(G.trio(...l).tipo, s > m ? 'triangulo' : s === m ? 'degenerado' : 'imposible');
    assert.equal(G.trio(...l).tipo === 'triangulo', Geo.existeTriangulo(...l));
  }
});

test('geometría 2: qué datos determinan un triángulo', () => {
  const d = x => G.determinaTriangulo(x);
  assert.deepEqual([d({ a: 3, b: 4, c: 5 }).determina, d({ a: 3, b: 4, c: 5 }).criterio], [true, 'LLL']);
  assert.equal(d({ a: 1, b: 2, c: 3 }).determina, false);
  assert.equal(d({ b: 4, c: 5, A: 40 }).criterio, 'LAL');
  assert.equal(d({ c: 5, A: 40, B: 60 }).criterio, 'ALA');
  assert.deepEqual([d({ a: 5, A: 40, B: 60 }).determina, d({ a: 5, A: 40, B: 60 }).criterio], [true, 'AAL']);
  assert.deepEqual([d({ A: 50, B: 60, C: 70 }).determina, d({ A: 50, B: 60, C: 70 }).criterio], [false, 'AAA']);
  assert.equal(d({ A: 50, B: 60, C: 80 }).existe, false);
  assert.equal(d({ A: 100, B: 90, c: 3 }).existe, false);
  assert.equal(d({ a: 5, b: 7, A: 40 }).motivo, 'lla-dos-triangulos');
  assert.equal(d({ a: 7, b: 5, A: 40 }).determina, true);           // el lado opuesto al ángulo es el mayor
  assert.equal(d({ a: 3, b: 7, A: 40 }).motivo, 'lla-ninguno');
  assert.equal(d({ a: 4, b: 3, A: 120 }).determina, true);
  assert.equal(d({ a: 3, b: 4, A: 120 }).existe, false);
  assert.equal(d({ a: 3, b: 4 }).motivo, 'faltan-datos');
  // LLA por fuerza bruta: cuántos triángulos salen con a enfrente de A y b al lado (ley del seno, en coma flotante).
  const rng = crearRng(505);
  for (let k = 0; k < VECES; k++) {
    const a = rng.entero(1, 20), b = rng.entero(1, 20), A = rng.entero(5, 175);
    const r = d({ a, b, A });
    const sinB = (b * Math.sin(A * Math.PI / 180)) / a;
    let n = 0;
    if (sinB <= 1 + 1e-12) {
      const B1 = Math.asin(Math.min(1, sinB)) * 180 / Math.PI;
      for (const B of new Set([B1, 180 - B1].map(x => Math.round(x * 1e6) / 1e6))) if (A + B < 180 - 1e-9) n++;
    }
    if (!r.dudoso) assert.equal(r.determina, n === 1, `a=${a} b=${b} A=${A}: ${n} triángulos, ${r.motivo}`);
  }
  assert.ok(G.sonIguales([3, 4, 5], [5, 3, 4]));
  assert.ok(!G.sonIguales([3, 4, 5], [6, 8, 10]));
});

// ─── Círculo ───────────────────────────────────────────────────────────────────

test('geometría 2: círculo, arco, sector y corona, con π ≈ 3,14', () => {
  assert.equal(T(G.areaCirculo(10, 'cm').resultado), '314 cm²');
  assert.equal(T(G.longitudCirc(5, 'm').resultado), '31,4 m');
  assert.equal(T(G.longitudArco(4, 90, 'cm').resultado), '6,28 cm');
  assert.equal(T(G.areaSector(4, 90, 'cm').resultado), '12,56 cm²');
  assert.equal(T(G.perimetroSector(4, 90, 'cm').resultado), '14,28 cm');
  assert.equal(T(G.areaCorona(5, 3, 'm').resultado), '50,24 m²');
  assert.equal(T(G.areaSemicirculo(2, 'm').resultado), '6,28 m²');
  assert.equal(G.areaSector(6, 60).pasos[0].es, 'A = π · r² · 60 : 360 = 3,14 · 6² · 60 : 360 = 18,84');
  assert.throws(() => G.areaSector(4, 360), /grados/);
  assert.throws(() => G.areaCorona(3, 5), /radio/);
  const rng = crearRng(606);
  for (let k = 0; k < VECES; k++) {
    const r = rng.entero(1, 50), g = rng.entero(1, 359), R = r + rng.entero(1, 20);
    assert.ok(Math.abs(G.areaSector(r, g).resultado.valor.valor() - 3.14 * r * r * g / 360) < 1e-9);
    assert.ok(Math.abs(G.longitudArco(r, g).resultado.valor.valor() - 2 * 3.14 * r * g / 360) < 1e-9);
    assert.ok(Math.abs(G.areaCorona(R, r).resultado.valor.valor() - 3.14 * (R * R - r * r)) < 1e-9);
  }
});

// ─── Figuras compuestas ────────────────────────────────────────────────────────

const PARAMS = {
  L: rng => { const W = rng.entero(4, 60), H = rng.entero(4, 60); return { W, H, w: rng.entero(1, W - 1), h: rng.entero(1, H - 1) }; },
  U: rng => { const W = rng.entero(4, 60), H = rng.entero(4, 60); return { W, H, a: rng.entero(1, W - 1), b: rng.entero(1, H - 1) }; },
  casa: rng => { const [a, b, c] = rng.elegir(Geo.TERNAS.slice(0, 60)); return { W: b.multiplicar(2), H: rng.entero(2, 20), t: a, s: c }; },
  ventana: rng => ({ W: rng.entero(2, 60), H: rng.entero(2, 60) }),
  pista: rng => ({ L: rng.entero(2, 100), D: rng.entero(2, 80) }),
  marco: rng => { const W = rng.entero(4, 60), H = rng.entero(4, 60); return { W, H, w: rng.entero(1, W - 1), h: rng.entero(1, H - 1) }; },
  agujero: rng => { const W = rng.entero(6, 60), H = rng.entero(6, 60); return { W, H, r: rng.entero(1, Math.floor((Math.min(W, H) - 1) / 2)) }; },
  bocado: rng => { const W = rng.entero(4, 60), H = rng.entero(4, 60); return { W, H, r: rng.entero(1, Math.min(W, H) - 1) }; },
  flecha: rng => { const [a, b, c] = rng.elegir(Geo.TERNAS.slice(0, 60)); const B = a.multiplicar(2).simplificar(); return { L: rng.entero(2, 80), h: fr(rng.entero(1, Math.max(1, Math.floor(B.valor() * 10) - 1)), 10), B, t: b, s: c }; },
};
/** Área (fórmula del lazo, en coma flotante, π de verdad) de un recorrido de puntos. */
const lazo = pts => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
const puntos = aristas => { const out = []; for (const e of aristas) { if (e.t === 'seg') out.push([e.de[0].valor(), e.de[1].valor()]); else { const n = 720; for (let i = 0; i < n; i++) { const a = (e.a1 + ((e.a2 - e.a1) * i) / n) * Math.PI / 180; out.push([e.c[0].valor() + e.r.valor() * Math.cos(a), e.c[1].valor() + e.r.valor() * Math.sin(a)]); } } } return out; };
const longitud = aristas => aristas.reduce((s, e) => s + (e.t === 'seg' ? Math.hypot(e.a[0].valor() - e.de[0].valor(), e.a[1].valor() - e.de[1].valor()) : e.r.valor() * Math.abs(e.a2 - e.a1) * Math.PI / 180), 0);

test('geometría 2: figuras compuestas, 3000 por plantilla: piezas, fórmula y contorno', () => {
  const rng = crearRng(707);
  for (const id of Object.keys(G.PLANTILLAS)) {
    for (let k = 0; k < VECES; k++) {
      const p = PARAMS[id](rng);
      const c = G.compuesta(id, p, { unidad: 'm' });
      const f = G.FORMULAS[id](c.params);
      assert.ok(c.area.valor.equals(f.area), `${id}: área por piezas frente a la fórmula`);
      if (G.PLANTILLAS[id].perimetro) assert.ok(c.perimetro.valor.equals(f.perimetro), `${id}: perímetro`);
      else assert.equal(c.perimetro, null);
      // El contorno, en coma flotante y con el π de verdad: el área y el perímetro, a menos de un 0,1 %.
      const area = lazo(puntos(c.contorno)) - (c.huecos.length ? lazo(puntos(c.huecos)) : 0);
      // π ≈ 3,14 frente al π de verdad: un 0,05 % de cada pieza redonda; se deja un 0,1 % de la suma de las piezas.
      const tol = 1e-3 * (c.piezas.sumar ?? c.piezas.restar).reduce((t, x) => t + x.area.valor(), 0);
      assert.ok(Math.abs(area - c.area.valor.valor()) <= tol, `${id}: área del contorno ${area} frente a ${c.area.valor.valor()}`);
      if (c.perimetro) assert.ok(Math.abs(longitud(c.contorno) / c.perimetro.valor.valor() - 1) < 1e-3, `${id}: perímetro del contorno`);
      // Las dos descomposiciones, si las hay, dan lo mismo (compuesta lo exige; aquí se mira que haya al menos una).
      assert.ok(c.piezas.sumar || c.piezas.restar);
    }
  }
});

test('geometría 2: figuras compuestas, a mano, pasos y lo que no forma la figura', () => {
  const c = G.compuesta('L', { W: 10, H: 8, w: 4, h: 3 }, { unidad: 'm' });
  assert.equal(T(c.area), '68 m²');
  assert.equal(T(c.perimetro), '36 m');
  assert.deepEqual(c.pasos.sumar.map(p => p.es), ['Rectángulo: 6 · 8 = 48 m²', 'Rectángulo: 4 · 5 = 20 m²', 'Total: 48 + 20 = 68 m²']);
  assert.deepEqual(c.pasos.restar.map(p => p.es), ['Rectángulo: 10 · 8 = 80 m²', 'Rectángulo: 4 · 3 = 12 m²', 'Total: 80 − 12 = 68 m²']);
  assert.equal(c.pasos.perimetro[0].es, 'P = 10 + 5 + 4 + 3 + 6 + 8 = 36 m');
  assert.equal(T(G.compuesta('ventana', { W: 60, H: 100 }, { unidad: 'cm' }).area), '7413 cm²');
  assert.equal(T(G.compuesta('pista', { L: 84, D: 64 }, { unidad: 'm' }).perimetro), '368,96 m');
  assert.equal(T(G.compuesta('agujero', { W: 10, H: 8, r: 2 }, { unidad: 'm' }).area), '67,44 m²');
  assert.equal(T(G.compuesta('bocado', { W: 20, H: 30, r: 10 }, { unidad: 'cm' }).perimetro), '95,7 cm');
  assert.throws(() => G.compuesta('L', { W: 10, H: 8, w: 10, h: 3 }), /forman/);
  assert.throws(() => G.compuesta('casa', { W: 8, H: 5, t: 3, s: 6 }), /forman/);
  assert.throws(() => G.compuesta('agujero', { W: 10, H: 8, r: 4 }), /forman/);
  assert.throws(() => G.compuesta('L', { W: 10, H: 8, w: 4 }), /falta/);
  assert.throws(() => G.compuesta('estrella', {}), /plantilla/);
});

// ─── Semejanza y Tales ─────────────────────────────────────────────────────────

test('geometría 2: semejanza y Tales, a mano', () => {
  assert.equal(G.razonSemejanza([4, 6, 8], [6, 9, 12]).toString(), '3/2');
  assert.equal(G.razonSemejanza([4, 6, 8], [6, 9, 13]), null);
  assert.ok(G.sonSemejantes([3, 4, 5], [10, 6, 8], { enOrden: false }));
  assert.ok(!G.sonSemejantes([3, 4, 5], [10, 6, 8]));
  const l = G.ladoQueFalta([4, 10], [6, null], { unidad: 'cm' });
  assert.equal(T(l.resultado), '15 cm');
  assert.deepEqual(l.pasos.map(p => p.es), ['k = 6 : 4 = 1,5', 'x = 10 · 1,5 = 15 cm']);
  assert.equal(G.ladoQueFalta([4, null], [6, 15]).resultado.valor.toString(), '10');
  assert.throws(() => G.ladoQueFalta([4, 6, 8], [6, 9, null].map((x, i) => (i === 1 ? 10 : x))), /proporcionales/);
  assert.equal(G.tales(2, 3, 4, null).resultado.valor.toString(), '6');
  assert.equal(G.tales(null, 3, 4, 6).resultado.valor.toString(), '2');
  assert.equal(G.tales(2, 3, 4, null).pasos[0].es, '2 / 3 = 4 / x');
  const t = G.talesTriangulo({ ladoPeq: 4, tramo: 2, otroGrande: 9 });
  assert.equal(t.resultado.valor.toString(), '6');
  assert.equal(t.pasos[0].es, 'lado grande = 4 + 2 = 6');
  assert.equal(T(G.perimetroSemejante(10, 3, 'cm').resultado), '30 cm');
  assert.equal(T(G.areaSemejante(10, 3, 'cm').resultado), '90 cm²');
  assert.equal(T(G.escalaPlano('3,5', 100).resultado), '3,5 m');
  assert.equal(T(G.escalaPlano(8, 50000, { unidad: 'km' }).resultado), '4 km');
  assert.equal(T(G.escalaPlano(7, 200, { sentido: 'a-plano', de: 'm', unidad: 'cm' }).resultado), '3,5 cm');
});

test('geometría 2: semejanza y Tales, 3000 al azar por el producto cruzado', () => {
  const rng = crearRng(808);
  for (let k = 0; k < VECES; k++) {
    const o = [rng.entero(1, 30), rng.entero(1, 30), rng.entero(1, 30)], kk = fr(rng.entero(1, 40), rng.elegir([1, 2, 4, 5, 10]));
    const c = o.map(x => F(x).multiplicar(kk).simplificar());
    assert.ok(G.razonSemejanza(o, c).equals(kk));
    const j = rng.entero(0, 2), enCopia = rng.entero(0, 1) === 1;
    const oo = [...o], cc = [...c];
    if (enCopia) cc[j] = null; else oo[j] = null;
    const r = G.ladoQueFalta(oo, cc);
    assert.ok(r.resultado.valor.equals(enCopia ? c[j] : F(o[j])));
    const v = [rng.entero(1, 30), rng.entero(1, 30), rng.entero(1, 30)];
    const m = rng.entero(0, 3), t = [...v.slice(0, m), null, ...v.slice(m)];
    const x = G.tales(...t).resultado.valor, full = t.map(y => (y === null ? x : F(y)));
    assert.ok(full[0].multiplicar(full[3]).simplificar().equals(full[1].multiplicar(full[2]).simplificar()), 'a1·b2 = a2·b1');
  }
});

// ─── Mapa ──────────────────────────────────────────────────────────────────────

test('geometría 2: casillas y recorridos del mapa', () => {
  assert.equal(G.nombreCasilla(1, 4), 'B4');
  assert.deepEqual(G.leerCasilla(' b 4'), { col: 1, fila: 4 });
  for (const t of ['4B', 'B', '', 'BB4', null]) assert.equal(G.leerCasilla(t), null, `«${t}»`);
  assert.equal(G.recorridoATexto(G.recorrido({ col: 1, fila: 4 }, { col: 4, fila: 2 })), '3 casillas al este y 2 al norte');
  assert.equal(G.recorridoATexto(G.recorrido({ col: 3, fila: 1 }, { col: 2, fila: 2 }), 'en'), '1 square west and 1 south');
  const rng = crearRng(909);
  for (let k = 0; k < VECES; k++) {
    const a = { col: rng.entero(0, 6), fila: rng.entero(1, 7) }, b = { col: rng.entero(0, 6), fila: rng.entero(1, 7) };
    assert.deepEqual(G.aplicarRecorrido(a, G.recorrido(a, b)), b);
    assert.deepEqual(G.leerCasilla(G.nombreCasilla(b.col, b.fila)), b);
  }
});

// ─── Figuras (SVG) ─────────────────────────────────────────────────────────────

test('geometría 2: figuras de Pitágoras, 3000 al azar, legibles y sin la respuesta', () => {
  const rng = crearRng(1001);
  for (let k = 0; k < VECES; k++) {
    const a = rng.entero(2, 40), b = rng.entero(Math.ceil(a / 6), Math.min(40, a * 6)), idioma = rng.elegir(['es', 'en']);
    const r = G.trianguloPitagoras({ a, b, incognita: 'c', idioma });
    svgBien(r, `triángulo ${a}-${b}`);
    const x = G.pitagoras({ a, b }).resultado.valor;
    altSin(r, G.medidaTexto(x, 'cm', 'es'), G.medidaTexto(x, 'cm', 'en'));
  }
  for (let k = 0; k < 600; k++) {
    const tipo = rng.elegir(G.TIPOS_FIGURA_PITAGORAS.filter(t => t !== 'apotema-regular'));
    const n = () => rng.entero(4, 30);
    const datos = {
      'diagonal-rectangulo': () => { const b = n(); return { base: b, altura: rng.entero(Math.ceil(b / 5), Math.min(30, b * 5)) }; },
      'altura-rectangulo': () => { const b = n(); return { base: b, diagonal: b + rng.entero(Math.ceil(b / 4), 20) }; },
      'diagonal-cuadrado': () => ({ lado: n() }),
      'altura-isosceles': () => { const b = n(); return { base: b, lado: Math.ceil(b / 2) + rng.entero(1, 20) }; },
      'lado-isosceles': () => { const b = n(); return { base: b, altura: rng.entero(Math.ceil(b / 8), b * 3) }; },
      'altura-equilatero': () => ({ lado: n() }),
      'lado-rombo': () => { const D = n(); return { D, d: rng.entero(Math.ceil(D / 5), Math.min(30, D * 5)) }; },
      'diagonal-rombo': () => { const D = n(); return { D, lado: Math.ceil(D / 2) + rng.entero(1, 10) }; },
      'apotema-hexagono': () => ({ lado: n() }),
      'altura-trapecio': () => { const b = n(), B = b + 2 * rng.entero(1, 6); return { B, b, lado: (B - b) / 2 + rng.entero(1, 10) }; },
    }[tipo]();
    let r;
    try { r = G.figuraPitagoras({ tipo, ...datos, idioma: rng.elegir(['es', 'en']) }); } catch (e) { if (e.codigo === 'proporcion') continue; throw e; }
    svgBien(r, `${tipo} ${JSON.stringify(datos)}`);
    const x = G.pitagorasEnFigura(tipo, datos).resultado.valor;
    altSin(r, G.medidaTexto(x, 'cm', 'es'), G.medidaTexto(x, 'cm', 'en'));
  }
  svgBien(G.figuraPitagoras({ tipo: 'apotema-regular', radio: '5,1', lado: 6, n: 5 }), 'apotema-regular');
  assert.throws(() => G.figuraPitagoras({ tipo: 'apotema-regular', radio: 9, lado: 6, n: 5 }), /radio/);
  assert.throws(() => G.trianguloPitagoras({ a: 3, b: 4, c: 6 }), /rectángulo/);
  assert.throws(() => G.trianguloPitagoras({ a: 1, b: 10, incognita: 'c' }), /proporción/);
  assert.throws(() => G.trianguloPitagoras({ a: 3, b: 4, incognita: 'c', oculto: ['3 cm'] }), /alternativo/);
});

test('geometría 2: figuras compuestas, circulares, de semejanza, sombras, datos y mapa', () => {
  const rng = crearRng(1002);
  for (const ctx of G.contextosDe('compuesta')) {
    for (let k = 0; k < 150; k++) {
      const caso = G.generarCaso(ctx, rng);
      for (const descomposicion of [null, 'sumar', 'restar']) {
        if (descomposicion && !caso.figura.cortes[descomposicion]) continue;
        const r = G.figuraCompuesta({ plantilla: ctx.plantilla, ...caso.params, unidad: ctx.unidad, descomposicion, idioma: rng.elegir(['es', 'en']) });
        svgBien(r, `${ctx.id} ${descomposicion}`);
        altSin(r, G.medidaTexto(caso.resultado.valor, caso.resultado.unidad, 'es'));
      }
    }
  }
  assert.throws(() => G.figuraCompuesta({ plantilla: 'ventana', W: 10, H: 80 }), /proporción/);
  assert.throws(() => G.figuraCompuesta({ plantilla: 'ventana', W: 60, H: 80, descomposicion: 'restar' }), /descompone/);
  for (let k = 0; k < 400; k++) {
    const g = rng.entero(20, 340), r0 = rng.entero(1, 30), R = r0 + rng.entero(1, 30);
    svgBien(G.circular({ tipo: rng.elegir(['sector', 'arco']), radio: r0, grados: g }), `sector ${g}`);
    if (r0 / R >= 0.25 && r0 / R <= 0.85) svgBien(G.circular({ tipo: 'corona', R, r: r0 }), 'corona');
  }
  svgBien(G.circular({ tipo: 'semicirculo', radio: 3 }), 'semicírculo');
  assert.throws(() => G.circular({ tipo: 'corona', R: 10, r: 1 }), /radio/);
  for (let k = 0; k < 600; k++) {
    const kk = rng.elegir(['1,5', 2, '2,5', 3, '0,5', '1/3', 4]);
    const lados = [rng.entero(3, 9), rng.entero(3, 9), rng.entero(3, 9)];
    if (!Geo.existeTriangulo(...lados)) continue;
    const ang = (() => { const [a, b, c] = lados; return Math.min(...[[a, b, c], [b, c, a], [c, a, b]].map(([x, y, z]) => Math.acos((y * y + z * z - x * x) / (2 * y * z)) * 180 / Math.PI)); })();
    if (ang < 15) continue;
    const r = G.semejantes({ forma: 'triangulo', lados, k: kk, giro: rng.elegir([0, 0, 90, 180]), reflejo: rng.entero(0, 3) === 0, rotulos: { original: [true, true, null], copia: [true, null, 'x'] } });
    svgBien(r, `semejantes ${lados} k=${kk}`);
    const b = rng.entero(2, 12), h = rng.entero(Math.ceil(b / 4), Math.min(12, b * 4));
    svgBien(G.semejantes({ forma: 'rectangulo', base: b, altura: h, k: kk, rotulos: { original: [true, true], copia: ['x', true] } }), 'semejantes rect');
  }
  assert.throws(() => G.semejantes({ forma: 'rectangulo', base: 3, altura: 2, k: 1 }), /razón/);
  for (let k = 0; k < 400; k++) {
    const a1 = rng.entero(2, 12), a2 = rng.entero(Math.ceil(a1 / 4), a1 * 4), kk = rng.elegir([fr(1, 2), fr(3, 2), F(2), fr(4, 5)]);
    const b1 = F(a1).multiplicar(kk).simplificar();
    svgBien(G.talesRectas({ a1, a2, b1, b2: null }), `Tales rectas ${a1} ${a2}`);
    const LG = rng.entero(4, 20), OG = rng.entero(4, 20), BG = rng.entero(4, 20);
    if (Geo.existeTriangulo(LG, OG, BG) && Math.max(LG, OG, BG) < 2.2 * Math.min(LG, OG, BG)) {
      svgBien(G.talesTriangulos({ ladoGrande: LG, otroGrande: OG, baseGrande: BG, k: rng.elegir(['0,5', '0,4', '0,6', '3/4']), rotulos: { ladoPeq: true, tramo: true, basePeq: 'x', baseGrande: true } }), 'Tales triángulos');
    }
    const h1 = rng.entero(1, 3), f = rng.elegir([fr(1, 2), F(1), fr(3, 2), F(2), F(3)]), h2 = rng.entero(4, 30);
    svgBien(G.sombras({ h1, s1: F(h1).multiplicar(f).simplificar(), h2: null, s2: F(h2).multiplicar(f).simplificar() }), 'sombras');
  }
  assert.throws(() => G.talesRectas({ a1: 2, a2: 3, b1: 4, b2: 5 }), /proporcionales/);
  assert.throws(() => G.sombras({ h1: 2, s1: 3, h2: 4, s2: 5 }), /proporcionales/);
  assert.throws(() => G.talesTriangulos({ ladoGrande: 10, otroGrande: 8, baseGrande: 6, k: '0,9' }), /pequeño/);
  for (let k = 0; k < 400; k++) {
    const l = [rng.entero(3, 12), rng.entero(3, 12), rng.entero(3, 12)];
    if (!Geo.existeTriangulo(...l) || Math.max(...l) > 4 * Math.min(...l)) continue;
    const marcar = rng.barajar(['a', 'b', 'c', 'A', 'B', 'C']).slice(0, 3);
    svgBien(G.trianguloDatos({ a: l[0], b: l[1], c: l[2], marcar }), `datos ${l} ${marcar}`);
  }
  assert.throws(() => G.trianguloDatos({ a: 3, b: 4, c: 5, marcar: ['C'], grados: { C: 80 } }), /ángulo/);
  const m = G.mapa({ columnas: 6, filas: 7, lugares: [{ nombre: { es: 'la biblioteca', en: 'the library' }, letra: 'B', col: 1, fila: 3 }, { letra: 'P', nombre: { es: 'el parque', en: 'the park' }, col: 5, fila: 1 }], camino: [{ col: 1, fila: 3 }, { col: 5, fila: 3 }, { col: 5, fila: 1 }], oculto: ['B3', 'F1'] });
  svgBien(m, 'mapa');
  assert.ok(G.casillaPx(m) >= 44, `casilla de ${G.casillaPx(m).toFixed(1)} px`);
  assert.equal(Object.keys(m.casillas).length, 42);
  assert.throws(() => G.mapa({ columnas: 7 }), /casillas/);
  assert.throws(() => G.mapa({ lugares: [{ letra: 'A', col: 1, fila: 1 }, { letra: 'B', col: 1, fila: 1 }] }), /dos lugares/);
  assert.throws(() => G.mapa({ lugares: [{ letra: 'A', col: 1, fila: 1, nombre: { es: 'A1', en: 'A1' } }], oculto: ['A1'] }), /alternativo/);
});

// ─── Errores típicos, distractores y huella ────────────────────────────────────

/** Cada error con unos datos en los que se aplica y la respuesta buena. */
const CASOS_ERROR = {
  'cateto-sumando': [[10, 6], 8], 'hipotenusa-restando': [[6, 8], 10], 'sin-raiz': [[6, 8], 10], 'sumar-lados': [[6, 8], 10],
  'doble-en-vez-de-cuadrado': [[6, 8], 10], truncar: [[27], fr(26, 10)], 'mitad-olvidada': [[13, 10], 12], 'diagonales-enteras': [[12, 16], 10],
  'area-por-perimetro': [[20, 24], 24], 'perimetro-por-area': [[24, 20], 20], 'triangulo-sin-mitad': [[8, 5], 20], 'trapecio-sin-mitad': [[10, 6, 4], 32],
  'rombo-sin-mitad': [[10, 6], 30], 'lado-por-altura': [[8, 5, 4], 32], 'regular-sin-mitad': [[6, 4, '3,5'], 42], 'apotema-por-lado': [[6, 4, '3,5'], 42],
  'radio-por-diametro': [[10], '78,5'], 'diametro-por-radio': [[10, 'longitud'], '62,8'], 'longitud-por-area': [[3], '28,26'], 'area-por-longitud': [[3], '18,84'],
  'sin-fraccion-de-giro': [[4, 90], '12,56'], 'grados-entre-cien': [[4, 90], '12,56'], 'sector-sin-radios': [[4, 90], '14,28'], 'corona-restando-radios': [[5, 3], '50,24'],
  'semicirculo-entero': [[2], '6,28'],
  'suma-con-n': [[5], 540], 'suma-siempre-360': [[5], 540], 'suma-por-interior': [[6], 120], 'central-por-interior': [[6], 120],
  'degenerado-es-triangulo': [[3, 4, 7], 'no'], 'compara-uno-cualquiera': [[2, 3, 9], 'no'],
  'tres-angulos-determinan': [[{ A: 50, B: 60, C: 70 }], 'no-determina'], 'lla-como-lal': [[{ a: 5, b: 7, A: 40 }], 'no-determina'],
  'razon-al-reves': [[4, 6], fr(3, 2)], 'proporcion-al-reves': [[3, 2, 18], 12], 'sumar-la-diferencia': [[4, 6, 10], 15], 'razon-k-en-areas': [[10, 3], 90],
  'razon-k2-en-perimetros': [[10, 3], 30], 'tramo-por-lado': [[4, 2, 9], 6], 'tales-cruzado': [[2, 3, 4], 6], 'escala-al-reves': [[3, 100], 300],
  'escala-sin-cambiar-unidad': [[3, 100, 'm'], null],
};

test('geometría 2: cada error típico da otra cosa que la buena, y null cuando no se aplica', () => {
  const L = G.compuesta('L', { W: 10, H: 8, w: 4, h: 3 }), casa = G.compuesta('casa', { W: 8, H: 5, t: 3, s: 5 }), U = G.compuesta('U', { W: 10, H: 8, a: 4, b: 3 }), v = G.compuesta('ventana', { W: 60, H: 100 });
  const compuestas = { 'sumar-en-vez-de-restar': [[L], 68], 'restar-en-vez-de-sumar': [[casa], 52], 'olvida-pieza': [[v], 7413], 'perimetro-con-cortes': [[casa], 28], 'perimetro-de-la-caja': [[U], 42] };
  for (const [id, e] of Object.entries(G.ERRORES_TIPICOS)) {
    assert.ok(e.nombre.es && e.nombre.en && e.ejemplo, `${id}: nombre y ejemplo`);
    const caso = compuestas[id] ?? CASOS_ERROR[id];
    assert.ok(caso !== undefined, `${id}: sin caso de prueba`);
    const [args, bien] = caso;
    const mal = e.fn(...args);
    assert.ok(mal !== null && mal !== undefined, `${id}: no da nada con ${JSON.stringify(args)}`);
    if (bien !== null) assert.ok(!mismoValor(mal, typeof bien === 'string' && !/^\d/.test(bien) ? bien : F(bien)), `${id}: da lo mismo que la buena`);
  }
  assert.equal(G.ERRORES_TIPICOS.truncar.fn(34, 1), null);                 // 5,83 → 5,8 redondeando y cortando: no es error
  assert.equal(G.ERRORES_TIPICOS['degenerado-es-triangulo'].fn(3, 4, 5), null);
  assert.equal(G.ERRORES_TIPICOS['compara-uno-cualquiera'].fn(9, 3, 2), null);  // si el primero es el mayor, comparar ese está bien
  assert.equal(G.ERRORES_TIPICOS['lla-como-lal'].fn({ a: 7, b: 5, A: 40 }), null);
  assert.equal(G.ERRORES_TIPICOS['sumar-en-vez-de-restar'].fn(casa), null);  // la casa no tiene piezas que restar
  assert.equal(G.ERRORES_TIPICOS['area-por-perimetro'].fn(16, 16), null);    // cuadrado de lado 4: el mismo número
  assert.equal(G.ERRORES_TIPICOS['perimetro-de-la-caja'].fn(L), null);       // la L mide lo mismo que su caja
  assert.equal(G.ERRORES_TIPICOS['sumar-lados'].fn(6, 8).toString(), '14');
  assert.equal(G.ERRORES_TIPICOS['tramo-por-lado'].fn(4, 2, 9).toString(), '18');
  assert.equal(T(G.ERRORES_TIPICOS['escala-sin-cambiar-unidad'].fn(3, 100, 'm')), '300 m');
  assert.ok(G.NO_ES_ERROR['raiz-exacta'].es && G.NO_ES_ERROR['lla-que-determina'].en);
});

test('geometría 2: distractores sin la buena, sin repetidos y en orden', () => {
  const d = G.distractores([['sumar-lados', 6, 8], ['sin-raiz', 6, 8], ['doble-en-vez-de-cuadrado', 6, 8], ['sumar-lados', 6, 8], ['hipotenusa-restando', 6, 8]], F(10));
  // La hipotenusa restando (√28 ≈ 5,3) da lo mismo que multiplicar por 2 (√28): se queda solo la primera.
  assert.deepEqual(d.map(x => x.error), ['sumar-lados', 'sin-raiz', 'doble-en-vez-de-cuadrado']);
  assert.deepEqual(d.map(x => x.valor.toString()).slice(0, 3), ['14', '100', '53/10']);
  assert.ok(!d.some(x => mismoValor(x.valor, F(10))));
  for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) assert.ok(!mismoValor(d[i].valor, d[j].valor), 'dos distractores iguales');
  assert.throws(() => G.distractores([['no-existe']], F(1)), /desconocido/);
});

test('geometría 2: huella de un caso', () => {
  const h = G.huellaCaso;
  assert.equal(h('pitagoras', { a: 6, b: 8, incognita: 'c' }), h('pitagoras', { a: 8, b: 6, incognita: 'c' }));
  assert.notEqual(h('pitagoras', { a: 6, b: 8, incognita: 'c' }), h('pitagoras', { a: 6, b: 8, incognita: 'c', cifras: 2 }));
  assert.notEqual(h('pitagoras', { a: 6, b: 8, incognita: 'c' }), h('pitagoras', { c: 10, b: 8, incognita: 'a' }));
  assert.equal(h('compuesta', { plantilla: 'marco', W: 30, H: 20, w: 24, h: 14 }), h('compuesta', { plantilla: 'marco', W: 20, H: 30, w: 14, h: 24 }));
  assert.notEqual(h('compuesta', { plantilla: 'L', W: 10, H: 8, w: 4, h: 3 }), h('compuesta', { plantilla: 'L', W: 8, H: 10, w: 3, h: 4 }));
  assert.equal(h('lado-rombo', { D: 12, d: 16 }), h('lado-rombo', { D: 16, d: 12 }));
  assert.equal(h('x', { a: '2,5' }), h('x', { a: fr(5, 2) }));
});

// ─── Contextos ─────────────────────────────────────────────────────────────────

test('geometría 2: contextos, 3000 casos por contexto dentro de su cota, variados y con su enunciado', () => {
  const rng = crearRng(1003);
  assert.ok(G.contextosDe('pitagoras').length >= 7 && G.contextosDe('semejanza').length >= 7 && G.contextosDe('compuesta').length >= 9);
  for (const ctx of G.CONTEXTOS) {
    const cuenta = new Map();
    let anterior = null, repetidos = 0;
    for (let k = 0; k < VECES; k++) {
      const caso = G.generarCaso(ctx, rng);
      assert.ok(G.dentroDeCota(ctx, caso), `${ctx.id}: fuera de su cota`);
      const clave = JSON.stringify([caso.pregunta, caso.escala, Object.entries(caso.datos).map(([key, v]) => [key, v.toString()])]);
      cuenta.set(clave, (cuenta.get(clave) ?? 0) + 1);
      if (clave === anterior) repetidos++;
      anterior = clave;
      if (k < 40) for (const idioma of ['es', 'en']) {
        const t = G.enunciado(ctx, caso, idioma);
        assert.ok(!/[{}]|undefined|NaN|null/.test(t), `${ctx.id}: ${t}`);
        if (idioma === 'en') assert.ok(!/\b[aA] (8|11|18)\d*\b/.test(t), `${ctx.id}: «a 8…» en inglés: ${t}`);
      }
      // Romper el caso: otro resultado ya no está en la cota.
      if (k < 20) assert.ok(!G.dentroDeCota(ctx, { ...caso, resultado: { ...caso.resultado, valor: caso.resultado.valor.sumar(F(1)).simplificar(), unidad: caso.resultado.unidad } }), `${ctx.id}: dentroDeCota no mira el resultado`);
    }
    const max = Math.max(...cuenta.values());
    assert.ok(max <= VECES * 0.1, `${ctx.id}: un caso sale ${max} veces de ${VECES}`);
    assert.ok(cuenta.size >= 12, `${ctx.id}: solo ${cuenta.size} casos distintos`);
    assert.ok(repetidos <= VECES * 0.1, `${ctx.id}: ${repetidos} veces el mismo caso dos veces seguidas`);
  }
  assert.throws(() => G.contexto('nave'), /contexto/);
  assert.throws(() => G.generarCaso(G.contexto('pantalla'), rng, { pregunta: 'ancho' }), /pregunta/);
});

test('geometría 2: las cotas, mirando los extremos de cada contexto', () => {
  const rng = crearRng(1004);
  const visto = {};
  for (const ctx of G.CONTEXTOS) {
    for (let k = 0; k < 1500; k++) {
      const c = G.generarCaso(ctx, rng);
      if (ctx.familia === 'pitagoras') {
        const todo = { ...Object.fromEntries(Object.entries(c.datos).map(([key, v]) => [key, v.valor.valor()])), [c.pregunta]: c.resultado.valor.valor() };
        for (const [key, [a, b]] of Object.entries(ctx.rangos)) assert.ok(todo[key] >= F(a).valor() - 0.05 && todo[key] <= F(b).valor() + 0.05, `${ctx.id}: ${key} = ${todo[key]}`);
        if (ctx.id === 'escalera') assert.ok(todo.altura / todo.pie >= 2.5 - 0.05, `escalera tumbada: ${JSON.stringify(todo)}`);
        if (ctx.id === 'pantalla') assert.ok(Math.abs(todo.alto / todo.ancho - 9 / 16) < 0.02, 'pantalla 16 : 9');
        if (ctx.id === 'rampa') assert.ok(todo.altura / todo.horizontal <= 0.2 + 1e-9, 'rampa demasiado empinada');
      }
      if (ctx.tipo === 'sombra') {
        const h1 = c.datos.h1.valor.valor(), s1 = c.datos.s1.valor.valor(), r = s1 / h1;
        assert.ok(r >= 0.5 - 1e-9 && r <= 3 + 1e-9, `${ctx.id}: sombra ${r} veces la altura`);
        const h2 = c.pregunta === 'altura' ? c.resultado.valor.valor() : c.datos.h2.valor.valor();
        if (ctx.id === 'sombra-arbol') assert.ok(h2 >= 3 && h2 <= 30, `árbol de ${h2} m`);
        if (ctx.id === 'sombra-edificio') assert.ok(h2 >= 6 && h2 <= 60, `edificio de ${h2} m`);
      }
      if (ctx.id === 'maqueta-coche') assert.ok(c.resultado.valor.valor() >= 3.5 && c.resultado.valor.valor() <= 5, `coche de ${c.resultado}`);
      if (ctx.id === 'pista') { const P = G.FORMULAS.pista(c.params).perimetro.valor(); assert.ok(P >= 340 && P <= 440, `pista de ${P} m`); }
      if (ctx.id === 'ventana') assert.ok(c.params.W.valor() >= 60 && c.params.W.valor() <= 160);
      if (ctx.id === 'fachada') { const pend = c.params.t.valor() / (c.params.W.valor() / 2); assert.ok(pend >= 0.4 && pend <= 1, `tejado con pendiente ${pend}`); }
      visto[ctx.id] = true;
    }
  }
  assert.equal(Object.keys(visto).length, G.CONTEXTOS.length);
});
