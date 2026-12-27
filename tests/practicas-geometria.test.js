// Geometría de la unidad 8 (practicas/_comun/geometria.js, tarea 257): una tabla de casos hechos a mano,
// las ternas del acta, la clasificación inclusiva y exclusiva, los movimientos de ida y vuelta, los ejes de
// simetría contra la tabla de la ficha 268, 500 juegos de datos al azar por figura (SVG bien formado, a escala
// y con los rótulos dentro y sin pisarse), las figuras imposibles, los errores típicos, la huella y los
// contextos con sus cotas.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../practicas/_comun/geometria.js';
import * as P from '../practicas/_comun/proporcion.js';
import { crearRng } from '../practicas/_comun/rng.js';

const F = x => G.exacto(x);
const T = s => s.split('-');
const ang = (V, A, B) => {
  const u = [A[0] - V[0], A[1] - V[1]], v = [B[0] - V[0], B[1] - V[1]];
  return Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v))))) * 180 / Math.PI;
};
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const cerca = (x, y, tol, msg) => assert.ok(Math.abs(x - y) <= tol, `${msg}: ${x} frente a ${y}`);
const proporcional = (l1, l2, v1, v2, msg) => cerca(l1 / l2, v1 / v2, 0.01 * (v1 / v2), msg);

/** XML bien formado (etiquetas equilibradas), sin NaN ni undefined, con viewBox y aria-label; rótulos dentro y sin pisarse. */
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
    assert.ok(t.x - t.w / 2 >= x0 + 2 && t.x + t.w / 2 <= x0 + W - 2 && t.y - t.h / 2 >= y0 + 2 && t.y + t.h / 2 <= y0 + H - 2, `${que}: «${t.texto}» se sale del lienzo`);
  }
  for (let i = 0; i < r.rotulos.length; i++) for (let j = i + 1; j < r.rotulos.length; j++) {
    const a = r.rotulos[i], b = r.rotulos[j];
    const pisan = Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2;
    assert.ok(!pisan, `${que}: «${a.texto}» y «${b.texto}» se pisan`);
  }
  assert.ok(r.alt.length > 5 && r.alts.es && r.alts.en, `${que}: texto alternativo`);
}

// ─── Comprobaciones exactas ────────────────────────────────────────────────────

test('geometría: números exactos, raíces, triángulos que existen y ángulos válidos', () => {
  assert.ok(F('2,5').equals(F('5/2')) && F(2.5).equals(F('2.5')) && F(7).equals(F('7')));
  assert.throws(() => F(Math.PI), /no es un número exacto/);
  assert.equal(G.raizExacta(225).toString(), '15');
  assert.ok(G.raizExacta('2,25').equals(F('1,5')));
  assert.equal(G.raizExacta(194), null);
  assert.equal(G.raizExacta(63), null);
  assert.ok(G.existeTriangulo(3, 4, 5) && G.existeTriangulo('2,5', 3, 5));
  assert.ok(!G.existeTriangulo(2, 3, 7) && !G.existeTriangulo(2, 3, 5), 'la suma igual al tercero no vale');
  assert.ok(G.sumanAngulos([50, 75, 55], 180) && !G.sumanAngulos([50, 75, 56], 180));
  for (const g of [5, 85, 90, 95, 175]) assert.ok(G.anguloValido(g), `${g}`);
  for (const g of [4, 86, 89, 91, 94, 176, 180, 360, 45.5]) assert.ok(!G.anguloValido(g), `${g}`);
  assert.ok(G.anguloValido(180, { extremos: true }) && G.anguloValido(360, { extremos: true }));
  assert.ok(G.esRectangulo(5, 3, 4) && G.esRectangulo('0,7', '2,4', '2,5') && !G.esRectangulo(4, 5, 7));
  assert.deepEqual([35, 90, 125, 180, 360, 200, 0].map(G.claseAngulo), ['agudo', 'recto', 'obtuso', 'llano', 'completo', null, null]);
  assert.equal(G.rotuloAngulo('A'), 'Â');
  assert.equal(G.rotuloAngulo('ABC'), 'AB̂C');
  assert.equal(G.medidaTexto('3,5', 'cm', 'es'), '3,5\u00a0cm');
  assert.equal(G.medidaTexto(20000, 'm²', 'en'), '20\u202f000\u00a0m²');
  assert.equal(G.medidaTexto(12, 'cm', 'es', { cuadrado: true }), '12\u00a0cm²');
});

test('geometría: las ternas del acta, contra una lista escrita a mano', () => {
  const si = ['3-4-5', '4-3-5', '6-8-10', '0,3-0,4-0,5', '1,5-2-2,5', '0,7-2,4-2,5', '5-12-13', '2,5-6-6,5', '8-15-17', '7-24-25', '9-12-15',
    '12-16-20', '15-20-25', '18-24-30', '24-32-40', '30-40-50', '14-48-50', '60-80-100', '28-96-100', '1,2-1,6-2', '1,4-4,8-5'];
  const no = ['20-21-29', '9-40-41', '10-24-26', '16-30-34', '12-35-37', '3-4-6', '21-28-35', '6,6-8,8-12', '0,03-0,04-0,05', '1,6-3-3,4'];
  for (const t of si) assert.ok(G.esTerna(...T(t)), `${t} es del acta`);
  for (const t of no) assert.ok(!G.esTerna(...T(t)), `${t} no es del acta`);
  assert.ok(G.TERNAS.length > 40);
  for (const [a, b, c] of G.TERNAS) {
    assert.ok(G.esTerna(a, b, c) && a.multiplicar(a).sumar(b.multiplicar(b)).equals(c.multiplicar(c)), `${a}-${b}-${c}`);
    assert.ok(a.multiplicar(10).simplificar().esEntera() && b.multiplicar(10).simplificar().esEntera(), 'un decimal como mucho');
  }
  const clave = t => t.map(x => x.toString()).join('-');
  assert.ok(G.TERNAS.some(t => clave(t) === '60-80-100') && !G.TERNAS.some(t => clave(t) === '10-24-26'));
  // Tarea 287 (antes, las cinco escaleras del papel de figuras_u8.py, tres de ellas a 53°, que resbalan): lo alto,
  // al menos 2,5 veces el pie. Con las ternas del acta quedan tres, de 2,5, 5 y 7,5 m.
  assert.deepEqual(G.ternasDe(G.contexto('escalera')).map(clave).sort(), ['7/10-12/5-5/2', '7/5-24/5-5', '21/10-36/5-15/2'].sort());
});

test('geometría: clasificar (cuadriláteros, inclusiva; triángulos por sus lados, exclusiva; polígonos)', () => {
  const tabla = {
    cuadrado: ['cuadrado', 'rectangulo', 'rombo', 'paralelogramo', 'cuadrilatero'],
    rectangulo: ['rectangulo', 'paralelogramo', 'cuadrilatero'],
    rombo: ['rombo', 'paralelogramo', 'cuadrilatero'],
    romboide: ['romboide', 'paralelogramo', 'cuadrilatero'],
    trapecio_rectangulo: ['trapecio_rectangulo', 'trapecio', 'cuadrilatero'],
    trapecio_isosceles: ['trapecio_isosceles', 'trapecio', 'cuadrilatero'],
    trapecio_escaleno: ['trapecio_escaleno', 'trapecio', 'cuadrilatero'],
    cometa: ['cometa', 'trapezoide', 'cuadrilatero'],
    trapezoide: ['trapezoide', 'cuadrilatero'],
  };
  for (const [tipo, validos] of Object.entries(tabla)) {
    const c = G.clasesCuadrilatero({ tipo });
    assert.equal(c.nombreMasPreciso, tipo);
    assert.deepEqual(c.validos, validos, tipo);
  }
  // Un cuadrado girado 45° (apoyado en un vértice) sigue siendo un cuadrado.
  assert.equal(G.clasificarCuadrilatero([[0, 0], [2, 2], [0, 4], [-2, 2]]), 'cuadrado');
  assert.equal(G.clasificarCuadrilatero([[0, 0], [3, 1], [2, 4], [-1, 3]]), 'cuadrado');
  assert.deepEqual(G.nombresQueValen('cuadrado'), ['paralelogramo', 'rectangulo', 'rombo', 'cuadrado']);
  assert.deepEqual(G.nombresQueValen('romboide'), ['paralelogramo']);
  assert.equal(G.NOMBRES_CUADRILATERO.trapecio_isosceles.en, 'isosceles trapezium');
  assert.ok(!Object.values(G.NOMBRES_CUADRILATERO).some(n => n.en.includes('trapezoid')), 'nunca trapezoid');
  assert.equal(G.claseTrianguloPorLados(5, 5, 5), 'equilatero');
  assert.equal(G.claseTrianguloPorLados(5, 5, 6), 'isosceles');
  assert.equal(G.claseTrianguloPorLados(4, 5, 6), 'escaleno');
  assert.equal(G.claseTrianguloPorAngulos(3, 4, 5), 'rectangulo');
  assert.equal(G.claseTrianguloPorAngulos(4, 5, 6), 'acutangulo');
  assert.equal(G.claseTrianguloPorAngulos(3, 4, 6), 'obtusangulo');
  assert.equal(G.nombrePoligono(6), 'hexágono');
  assert.equal(G.nombrePoligono(8, 'en'), 'octagon');
  assert.deepEqual(G.NOMBRES_VALIDOS[8].es, ['octógono', 'octágono']);
  assert.equal(G.elementoCirculo({ centro: [0, 0], radio: 5, p: [0, 0], q: [3, 4] }), 'radio');
  assert.equal(G.elementoCirculo({ centro: [0, 0], radio: 5, p: [-3, -4], q: [3, 4] }), 'diametro');
  assert.equal(G.elementoCirculo({ centro: [0, 0], radio: 5, p: [-3, 4], q: [3, 4] }), 'cuerda');
  assert.equal(G.elementoCirculo({ centro: [0, 0], radio: 5, p: [0, 0], q: [1, 1] }), 'senuelo');
});

test('geometría: perímetros y áreas exactos, por un segundo camino', () => {
  const t = x => P.aTexto(x, 'es').replace(/\u00a0/g, ' ');
  assert.equal(t(G.perimetro({ tipo: 'rectangulo', base: 12, altura: 8, unidad: 'm' })), '40 m');
  assert.equal(t(G.area({ tipo: 'rectangulo', base: 12, altura: 8, unidad: 'm' })), '96 m²');
  assert.equal(t(G.area({ tipo: 'triangulo', base: 10, altura: 6, unidad: 'cm' })), '30 cm²');
  assert.equal(t(G.area({ tipo: 'rombo', D: 16, d: 14, unidad: 'cm' })), '112 cm²');
  assert.equal(t(G.area({ tipo: 'trapecio', B: 10, b: 6, altura: 4, unidad: 'cm' })), '32 cm²');
  assert.equal(t(G.longitudCircunferencia(4, 'm')), '25,12 m');
  assert.equal(t(G.area({ tipo: 'circulo', radio: 10, unidad: 'cm' })), '314 cm²');
  assert.equal(t(G.perimetro({ tipo: 'triangulo', a: 3, b: 4, c: 5, unidad: 'cm' })), '12 cm');
  assert.equal(t(G.perimetro({ tipo: 'poligono', vertices: [[0, 0], [3, 0], [3, 4]], unidad: 'cm' })), '12 cm');
  // Segundo camino: el área del polígono por el lazo frente a base por altura, 200 rectángulos al azar.
  const rng = crearRng(1);
  for (let i = 0; i < 200; i++) {
    const b = rng.entero(1, 40), h = rng.entero(1, 40), x = rng.entero(-5, 5), y = rng.entero(-5, 5);
    assert.ok(G.areaPoligono([[x, y], [x + b, y], [x + b, y + h], [x, y + h]]).equals(b * h));
    assert.ok(G.areaPoligono([[x, y], [x + b, y], [x + rng.entero(-5, 5), y + h]]).equals(F(b * h).dividir(2)));
  }
  assert.ok(P.mismoValor(G.area({ tipo: 'rectangulo', base: 2, altura: 1, unidad: 'm' }), P.cantidad(20000, 'cm²')));
});

// ─── Movimientos y simetría ────────────────────────────────────────────────────

test('geometría: los movimientos, con el sentido horario fijado a mano y de ida y vuelta', () => {
  const k = v => v.map(p => p.map(x => x.toString()).join(',')).join(' ');
  // «Horario» es el de las agujas del reloj en la pantalla (el eje y del dibujo va hacia abajo).
  assert.equal(k(G.girar([[1, 0]], [0, 0], 90, 'horario')), '0,−1');
  assert.equal(k(G.girar([[1, 0]], [0, 0], 90, 'antihorario')), '0,1');
  // La L con el palo arriba, girada 90° en sentido horario alrededor de su esquina: el palo queda a la derecha.
  const L = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]];
  assert.equal(k(G.girar(L, [0, 0], 90, 'horario')), '0,0 0,−2 1,−2 1,−1 3,−1 3,0');
  const rng = crearRng(2);
  for (let i = 0; i < 300; i++) {
    const f = rng.elegir(G.FIGURAS_ASIMETRICAS).vertices;
    const c = [rng.entero(-3, 3), rng.entero(-3, 3)];
    let g = f;
    for (let j = 0; j < 4; j++) g = G.girar(g, c, 90, 'horario');
    assert.equal(k(g), k(f.map(p => p.map(F))), 'cuatro giros de 90°');
    const eje = [rng.elegir(['vertical', 'horizontal']), rng.entero(-4, 8)];
    assert.equal(k(G.reflejar(G.reflejar(f, eje), eje)), k(f.map(p => p.map(F))), 'reflejar dos veces');
    const [dx, dy] = [rng.entero(-6, 6), rng.entero(-6, 6)];
    assert.equal(k(G.trasladar(G.trasladar(f, dx, dy), -dx, -dy)), k(f.map(p => p.map(F))), 'trasladar y deshacer');
    if (dx || dy) assert.deepEqual(G.tipoDeMovimiento(f, G.trasladar(f, dx, dy)).tipo, 'traslacion');
    const s = rng.elegir(['horario', 'antihorario']);
    const m = G.tipoDeMovimiento(f, G.girar(f, c, 90, s));
    assert.equal(m.tipo, 'giro'); assert.equal(m.angulo, 90); assert.equal(m.sentido, s);
    assert.equal(m.centro.map(String).join(','), c.join(',').replace(/-/g, '−'));
    assert.equal(G.tipoDeMovimiento(f, G.girar(f, c, 180)).angulo, 180);
    const r = G.tipoDeMovimiento(f, G.reflejar(f, eje));
    assert.equal(r.tipo, 'simetria'); assert.equal(r.eje[0], eje[0]); assert.ok(r.eje[1].equals(eje[1]));
  }
  assert.equal(G.tipoDeMovimiento(L, G.trasladar(G.reflejar(L, ['vertical', 0]), 0, 3)), null, 'una simetría con deslizamiento no es de la unidad');
});

test('geometría: los ejes de simetría, calculados, contra la tabla de la ficha 268', () => {
  const ejes = v => G.ejesDeSimetria(v).numero;
  assert.equal(ejes(G.verticesDe('rectangulo', { base: 6, altura: 4 })), 2, 'rectángulo: 2, no sus diagonales');
  assert.equal(ejes(G.verticesDe('cuadrado')), 4);
  assert.equal(ejes(G.verticesDe('rombo', { D: 6, d: 4 })), 2);
  assert.equal(ejes(G.verticesDe('romboide')), 0);
  assert.equal(ejes([[0, 0], [6, 0], [3, 5]]), 1, 'isósceles');
  assert.equal(ejes([[0, 0], [6, 0], [1, 4]]), 0, 'escaleno');
  assert.equal(ejes(G.verticesDe('trapecio_isosceles')), 1);
  assert.equal(ejes(G.verticesDe('trapecio_rectangulo')), 0);
  for (let n = 3; n <= 12; n++) assert.equal(G.ejesDeSimetria({ regular: n }).numero, n);
  assert.equal(G.ejesDeSimetria({ circulo: true }).numero, Infinity);
  assert.deepEqual(G.ejesDeSimetria(G.verticesDe('rectangulo')).ejes.map(e => e.orientacion).sort(), ['horizontal', 'vertical']);
  assert.deepEqual(G.ejesDeSimetria(G.verticesDe('cuadrado')).ejes.map(e => e.orientacion).sort(), ['horizontal', 'oblicuo', 'oblicuo', 'vertical']);
  const letras = { A: [1, 'v'], M: [1, 'v'], T: [1, 'v'], U: [1, 'v'], V: [1, 'v'], W: [1, 'v'], Y: [1, 'v'],
    B: [1, 'h'], C: [1, 'h'], D: [1, 'h'], E: [1, 'h'], K: [1, 'h'], H: [2, 'vh'], I: [2, 'vh'], O: [2, 'vh'], X: [2, 'vh'],
    F: [0, ''], G: [0, ''], J: [0, ''], L: [0, ''], N: [0, ''], P: [0, ''], Q: [0, ''], R: [0, ''], S: [0, ''], Z: [0, ''] };
  for (const [l, [n, o]] of Object.entries(letras)) {
    const e = G.ejesDeSimetria({ letra: l });
    assert.equal(e.numero, n, l);
    assert.equal(e.ejes.map(x => x.orientacion[0]).sort().join(''), o.split('').sort().join(''), l);
  }
  for (const f of G.FIGURAS_ASIMETRICAS) {
    assert.equal(G.ejesDeSimetria(f.vertices).numero, 0, `${f.id}: sin ejes`);
    assert.ok(!G.tieneSimetriaDeGiro(f.vertices) && !G.ejesDeSimetria(f.vertices).centro, `${f.id}: sin simetría de giro`);
  }
  assert.ok(G.tieneSimetriaDeGiro(G.verticesDe('romboide')));
});

test('geometría: congruentes, semejantes y la figura que no es congruente', () => {
  assert.equal(G.relacion([[0, 0], [2, 0], [0, 1]], [[5, 5], [5, 7], [4, 5]]), 'congruentes');
  assert.equal(G.relacion([[0, 0], [2, 0], [0, 1]], [[0, 0], [4, 0], [0, 2]]), 'semejantes');
  assert.equal(G.relacion([[0, 0], [2, 0], [0, 1]], [[0, 0], [3, 0], [0, 1]]), 'ninguna');
  const L = G.FIGURAS_ASIMETRICAS[0].vertices;
  assert.equal(G.relacion(L, G.reflejar(L, ['vertical', 5])), 'congruentes', 'dada la vuelta');
  const rng = crearRng(3);
  for (let i = 0; i < 100; i++) {
    const f = rng.elegir(G.FIGURAS_ASIMETRICAS).vertices;
    assert.notEqual(G.relacion(f, G.figuraNoCongruente(f, rng)), 'congruentes');
  }
});

// ─── Las figuras ───────────────────────────────────────────────────────────────

const N = 500;
const azar = (rng, lista) => rng.elegir(lista);
const anguloAzar = rng => { let g; do g = rng.entero(5, 175); while (!G.anguloValido(g)); return g; };

test('figuras: el ángulo, a su valor (±1°), con 500 juegos de datos', () => {
  const rng = crearRng(10);
  for (let i = 0; i < N; i++) {
    const amplitud = rng.entero(0, 9) === 0 ? azar(rng, [90, 180, 360]) : anguloAzar(rng);
    const o = { amplitud, giro: rng.entero(0, 359), reflejo: rng.entero(0, 1) === 1, idioma: azar(rng, ['es', 'en']), rotulo: azar(rng, [true, 'x', null]),
      letras: rng.entero(0, 2) === 0 ? ['A', 'B', 'C'] : null, brazos: [rng.entero(2, 4), rng.entero(2, 4)] };
    const r = G.angulo(o);
    svgBien(r, `ángulo ${amplitud}`);
    if (amplitud < 180) cerca(ang(r.puntos.V, r.puntos.P1, r.puntos.P2), amplitud, 1, 'amplitud dibujada');
    if (amplitud === 90) assert.ok(!/arco/.test(r.alt) && /recto|right/.test(r.alt));
  }
  assert.throws(() => G.angulo({ amplitud: 88 }), /a 5° o más de 90°/);
  assert.throws(() => G.angulo({ amplitud: 200 }), ErrorGeometriaRe());
});
function ErrorGeometriaRe() { return e => e instanceof G.ErrorGeometria; }

test('figuras: rectas que se cortan, ángulos sobre una recta y paralelas con una secante', () => {
  const rng = crearRng(11);
  for (let i = 0; i < N; i++) {
    const a = anguloAzar(rng);
    if (a === 90) continue;
    const giro = rng.entero(0, 359), idioma = azar(rng, ['es', 'en']);
    const r1 = G.rectasQueSeCortan({ angulo: a, giro, idioma, rotulos: azar(rng, [{ a: true, c: 'x' }, { a: true, b: 'x' }, { b: true, d: 'x' }]) });
    svgBien(r1, `rectas ${a}`);
    cerca(ang(r1.puntos.O, r1.puntos.A, r1.puntos.B), a, 1, 'ángulo a');
    assert.equal(r1.datos.valores.a + r1.datos.valores.b, 180);
    const p = rng.entero(20, 160 - 20), q = rng.entero(20, 180 - p - 20);
    const partes = rng.entero(0, 1) ? [p, 180 - p] : [p, q, 180 - p - q];
    if (partes.every(x => G.anguloValido(x))) svgBien(G.llanoPartido({ angulos: partes, giro, idioma }), `llano ${partes}`);
    const s = G.paralelasYSecante({ angulo: a, giro, idioma, rotulos: { S_ar_der: true, [azar(rng, ['I_ar_der', 'I_ab_izq', 'I_ar_izq'])]: 'x' } });
    svgBien(s, `paralelas ${a}`);
    const u = [s.puntos.r2[0] - s.puntos.r1[0], s.puntos.r2[1] - s.puntos.r1[1]], v = [s.puntos.s2[0] - s.puntos.s1[0], s.puntos.s2[1] - s.puntos.s1[1]];
    assert.ok(Math.abs(u[0] * v[1] - u[1] * v[0]) / (Math.hypot(...u) * Math.hypot(...v)) < 1e-9, 'las dos paralelas, con la misma inclinación');
    cerca(ang(s.puntos.S, s.puntos.r2, s.puntos.I) , 180 - a, 1, 'el ángulo de la secante');
  }
  assert.throws(() => G.llanoPartido({ angulos: [50, 70, 50] }), /suman 180°/);
  assert.throws(() => G.paralelasYSecante({ angulo: 90 }), /rectos/);
});

test('figuras: triángulos por ángulos, por lados, con altura y rectángulos, a escala', () => {
  const rng = crearRng(12);
  for (let i = 0; i < N; i++) {
    const giro = rng.entero(0, 359), reflejo = rng.entero(0, 1) === 1, idioma = azar(rng, ['es', 'en']);
    let A, B;
    do { A = rng.entero(20, 130); B = rng.entero(20, 160 - A); } while (![A, B, 180 - A - B].every(x => G.anguloValido(x) && x >= 20));
    const C = 180 - A - B;
    const t = G.triangulo({ angulos: [A, B, C], giro, reflejo, idioma, rotulos: { A: true, B: true, C: 'x' } });
    svgBien(t, `triángulo ${A}-${B}-${C}`);
    cerca(ang(t.puntos.A, t.puntos.B, t.puntos.C), A, 1, 'A'); cerca(ang(t.puntos.B, t.puntos.C, t.puntos.A), B, 1, 'B'); cerca(ang(t.puntos.C, t.puntos.A, t.puntos.B), C, 1, 'C');
    let a, b, c, ok = false;
    while (!ok) {
      [a, b, c] = [rng.entero(3, 20), rng.entero(3, 20), rng.entero(3, 20)];
      try { G.trianguloLados({ a, b, c }); ok = true; } catch (e) { if (!(e instanceof G.ErrorGeometria)) throw e; }
    }
    const tl = G.trianguloLados({ a, b, c, giro, reflejo, idioma, marcasIguales: true });
    svgBien(tl, `triángulo ${a}-${b}-${c}`);
    proporcional(dist(tl.puntos.B, tl.puntos.C), dist(tl.puntos.C, tl.puntos.A), a, b, 'a/b');
    proporcional(dist(tl.puntos.A, tl.puntos.B), dist(tl.puntos.C, tl.puntos.A), c, b, 'c/b');
    const [ca, cb, cc] = azar(rng, G.TERNAS.filter(x => x[1].dividir(x[0]).valor() <= 6));
    const tr = G.trianguloRectangulo({ a: ca, b: cb, c: cc, giro, reflejo, idioma, incognita: azar(rng, ['a', 'b', 'c', null]) });
    svgBien(tr, `rectángulo ${ca}-${cb}-${cc}`);
    cerca(ang(tr.puntos.C, tr.puntos.A, tr.puntos.B), 90, 1, 'el recto');
    proporcional(dist(tr.puntos.C, tr.puntos.B), dist(tr.puntos.C, tr.puntos.A), ca.valor(), cb.valor(), 'catetos');
    const base = rng.entero(4, 20), altura = rng.entero(2, 14), pie = rng.entero(-4, base + 4);
    try {
      const tb = G.trianguloBaseAltura({ base, altura, pie, giro, idioma });
      svgBien(tb, `base ${base} altura ${altura} pie ${pie}`);
      cerca(ang(tb.puntos.H, tb.puntos.C, tb.puntos.A === tb.puntos.H ? tb.puntos.B : (pie === 0 ? tb.puntos.B : tb.puntos.A)), 90, 1, 'la altura, perpendicular');
      proporcional(dist(tb.puntos.A, tb.puntos.B), dist(tb.puntos.C, tb.puntos.H), base, altura, 'base/altura');
    } catch (e) { if (!(e instanceof G.ErrorGeometria)) throw e; }
    let rb = rng.entero(2, 30), rh = rng.entero(2, 30);
    if (Math.max(rb, rh) / Math.min(rb, rh) > 6 || rb === rh) continue;
    const re = G.rectangulo({ base: rb, altura: rh, giro, idioma, marcas: rng.entero(0, 1) === 1, diagonal: rng.entero(0, 1) === 1 });
    svgBien(re, `rectángulo ${rb}×${rh}`);
    proporcional(dist(re.puntos.A, re.puntos.B), dist(re.puntos.B, re.puntos.C), rb, rh, 'lados');
    cerca(ang(re.puntos.B, re.puntos.A, re.puntos.C), 90, 1, 'el recto');
  }
});

test('figuras: rombos, cuadriláteros con sus marcas, cuadriláteros por ángulos y polígonos', () => {
  const rng = crearRng(13);
  const tipos = ['cuadrado', 'rectangulo', 'rombo', 'romboide', 'trapecio_rectangulo', 'trapecio_isosceles', 'trapecio_escaleno'];
  for (let i = 0; i < N; i++) {
    const giro = rng.entero(0, 359), idioma = azar(rng, ['es', 'en']);
    const D = rng.entero(5, 20), d = rng.entero(4, 16);
    if (D / d >= 1.25 && D / d <= 4) {
      const r = G.rombo({ D, d, giro, idioma });
      svgBien(r, `rombo ${D} ${d}`);
      proporcional(dist(r.puntos.A, r.puntos.C), dist(r.puntos.B, r.puntos.D), D, d, 'diagonales');
    }
    const tipo = azar(rng, tipos);
    const c = G.paralelogramo({ tipo, giro, idioma, diagonales: rng.entero(0, 3) === 0 });
    svgBien(c, tipo);
    if (tipo.startsWith('trapecio') === false) assert.equal(c.datos.clase, tipo);
    assert.ok(!c.alt.includes(G.NOMBRES_CUADRILATERO[c.datos.clase][idioma]), `${tipo}: el texto alternativo no dice la clase`);
    let q;
    do { q = [rng.entero(50, 130), rng.entero(50, 130), rng.entero(50, 130)]; } while (360 - q[0] - q[1] - q[2] < 50 || 360 - q[0] - q[1] - q[2] > 130 || ![...q, 360 - q[0] - q[1] - q[2]].every(x => G.anguloValido(x)));
    const ca = G.cuadrilateroAngulos({ angulos: [...q, 360 - q[0] - q[1] - q[2]], giro, idioma });
    svgBien(ca, `cuadrilátero ${q}`);
    cerca(ang(ca.puntos.A, ca.puntos.B, ca.puntos.D), q[0], 1, 'A'); cerca(ang(ca.puntos.B, ca.puntos.C, ca.puntos.A), q[1], 1, 'B');
    const n = rng.entero(3, 10), pt = azar(rng, n === 3 ? ['regular', 'irregular'] : ['regular', 'irregular', 'concavo']);
    const p = G.poligono({ n, tipo: pt, semilla: rng.entero(1, 1e6), giro, idioma, numerarLados: rng.entero(0, 1) === 1 });
    svgBien(p, `polígono ${n} ${pt}`);
    assert.equal(p.datos.convexo, pt !== 'concavo');
    assert.ok(!p.alt.includes(G.nombrePoligono(n, idioma)), 'el texto alternativo no dice el nombre');
    svgBien(G.poligonoRegular({ n, giro, marcas: true, ejes: rng.entero(0, 1) === 1, idioma }), `regular ${n}`);
  }
  assert.throws(() => G.poligono({ n: 3, tipo: 'concavo' }), /triángulo no puede ser cóncavo/);
  assert.throws(() => G.poligono({ vertices: [[0, 0], [4, 0], [0, 3], [4, 3]] }), /se cruzan/);
  assert.throws(() => G.cuadrilatero({ vertices: G.verticesDe('rombo'), esperado: 'cuadrado' }), /se esperaba un cuadrado/);
  assert.throws(() => G.cuadrilateroAngulos({ angulos: [90, 90, 90, 80] }), /suman 360°/);
});

test('figuras: la circunferencia con sus elementos, la cuadrícula, los movimientos, los ejes y las letras', () => {
  const rng = crearRng(14);
  const elementos = ['radio', 'diametro', 'cuerda', 'arco', 'senuelo-interior', 'senuelo-centro'];
  for (let i = 0; i < N; i++) {
    const idioma = azar(rng, ['es', 'en']);
    const els = ['centro', ...rng.barajar(elementos).slice(0, rng.entero(1, 4))];
    const base = rng.entero(0, 359);
    const angulos = { radio: base, diametro: base + 60, cuerda: base + 150, arco: [base + 220, base + 220 + rng.entero(60, 110)], 'senuelo-interior': base + 110, 'senuelo-centro': base + 30 };
    const res = azar(rng, els);
    const c = G.circulo({ radio: rng.entero(2, 30), elementos: els, angulos, letras: rng.entero(0, 1) === 1, resaltado: res, idioma, distanciaCuerda: 0.45 + rng.entero(0, 30) / 100 });
    svgBien(c, `círculo ${els}`);
    for (const e of ['radio', 'diámetro', 'cuerda', 'arco', 'radius', 'diameter', 'chord', 'arc']) assert.ok(!c.alt.includes(` ${e}`) || !els.includes(e), `el texto alternativo no nombra el ${e}`);
    const f = azar(rng, G.FIGURAS_ASIMETRICAS).vertices;
    const tipo = azar(rng, ['traslacion', 'giro', 'simetria']);
    const v = G.trasladar(f, rng.entero(0, 4), rng.entero(0, 2));
    try {
      const o = { vertices: v, tipo, mostrarAyuda: rng.entero(0, 1) === 1, idioma };
      if (tipo === 'traslacion') Object.assign(o, { dx: rng.entero(-2, 7), dy: rng.entero(-2, 3) });
      if (tipo === 'giro') Object.assign(o, { centro: azar(rng, v), angulo: azar(rng, [90, 180]), sentido: azar(rng, ['horario', 'antihorario']) });
      if (tipo === 'simetria') Object.assign(o, { eje: ['vertical', rng.entero(4, 9)] });
      const m = G.movimiento(o);
      svgBien(m, `movimiento ${tipo}`);
      assert.equal(G.tipoDeMovimiento(m.datos.original, m.datos.imagen).tipo, tipo, 'segundo camino');
      if (!o.mostrarAyuda) for (const w of ['traslación', 'giro', 'simetría', 'translation', 'rotation', 'reflection', 'eje', 'axis']) assert.ok(!m.alt.includes(w), `sin ayuda, el texto alternativo no dice «${w}»`);
    } catch (e) { if (!(e instanceof G.ErrorGeometria)) throw e; }
    const tipoC = azar(rng, ['cuadrado', 'rectangulo', 'rombo', 'romboide', 'trapecio_isosceles']);
    const fe = G.figuraEjes({ vertices: G.verticesDe(tipoC), ejes: rng.entero(0, 1) === 1, marcas: true, giro: rng.entero(0, 359), idioma });
    svgBien(fe, `ejes ${tipoC}`);
    assert.equal(fe.datos.ejes, { cuadrado: 4, rectangulo: 2, rombo: 2, romboide: 0, trapecio_isosceles: 1 }[tipoC]);
    svgBien(G.letra({ le: azar(rng, Object.keys(G.LETRAS_PALO)), ejes: rng.entero(0, 1) === 1, idioma }), 'letra');
  }
  assert.equal(G.conEje({ vertices: G.verticesDe('rectangulo', { base: 6, altura: 4 }) }, { punto: [0, 0], direccion: [6, 4] }).datos.esEje, false, 'la diagonal del rectángulo no es eje');
  assert.equal(G.conEje({ vertices: G.verticesDe('rectangulo', { base: 6, altura: 4 }) }, { punto: [3, 0], direccion: [0, 1] }).datos.esEje, true);
  assert.equal(G.conEje({ vertices: G.verticesDe('cuadrado', { lado: 4 }) }, { punto: [0, 0], direccion: [1, 1] }).datos.esEje, true, 'la diagonal del cuadrado sí');
  assert.equal(G.conEje({ regular: 6 }, { angulo: 120 }).datos.esEje, true);
  assert.equal(G.conEje({ regular: 5 }, { angulo: 0 }).datos.esEje, false);
  svgBien(G.cuadradoPartido({ rotulos: { lado: '1 m', parte: '1 dm' } }), 'cuadrado partido');
  svgBien(G.cuadricula({ ancho: 12, alto: 8, figuras: [{ vertices: [[1, 1], [4, 1], [4, 3]] }], eje: ['vertical', 6] }), 'cuadrícula');
  assert.throws(() => G.cuadricula({ ancho: 13, alto: 8 }), /12 × 8/);
  assert.throws(() => G.cuadricula({ ancho: 6, alto: 4, figuras: [{ vertices: [[1, 1], ['1,5', 2], [3, 1]] }] }), /cruce/);
  assert.throws(() => G.movimiento({ vertices: G.verticesDe('cuadrado').map(([x, y]) => [x.sumar(1), y.sumar(1)]), tipo: 'traslacion', dx: 5 }), /simetría propia/);
  assert.throws(() => G.movimiento({ vertices: [[1, 1], [3, 1], [3, 2], [2, 2], [2, 4], [1, 4]], tipo: 'giro', centro: [1, 1], angulo: 90 }), /sentido/);
  assert.throws(() => G.movimiento({ vertices: [[1, 1], [3, 1], [3, 2], [2, 2], [2, 4], [1, 4]], tipo: 'simetria', eje: ['vertical', 2] }), /cruzar el eje/);
});

test('figuras: las imposibles lanzan su error, y el texto alternativo nunca da la respuesta', () => {
  const es = G.ErrorGeometria;
  assert.throws(() => G.trianguloLados({ a: 2, b: 3, c: 7 }), es);
  assert.throws(() => G.trianguloLados({ a: 4, b: 6, c: 7 }), /parece recto/);
  assert.throws(() => G.trianguloAngulos({ A: 50, B: 60, C: 80 }), /suman 180°/);
  assert.throws(() => G.trianguloRectangulo({ a: 20, b: 21, c: 29 }), /no es una terna del acta/);
  assert.doesNotThrow(() => G.trianguloRectangulo({ a: 20, b: 21, c: 29, terna: 'exacta' }));
  assert.throws(() => G.trianguloRectangulo({ a: 3, b: 4, c: 6 }), /no es un triángulo rectángulo/);
  assert.throws(() => G.rectangulo({ base: 5, altura: 5 }), /cuadrado/);
  assert.throws(() => G.rectangulo({ base: 1, altura: 7 }), /1 : 6/);
  assert.throws(() => G.rectangulo({ base: 6, altura: 4, diagonal: 7 }), /diagonal/);
  assert.throws(() => G.rombo({ D: 6, d: 6 }), /cuadrado/);
  assert.throws(() => G.trianguloBaseAltura({ base: 6, altura: 4, pie: 1, lados: { izq: 5 } }), /no cuadra/);
  assert.doesNotThrow(() => G.trianguloRectangulo({ a: 6, b: 8, c: 10, incognita: 'c', oculto: ['10 cm'] }), 'la hipotenusa va como x');
});

test('figuras: con `oculto`, el texto alternativo no puede llevar el dato que se pide', () => {
  const rng = crearRng(15);
  for (let i = 0; i < N; i++) {
    const [a, b, c] = azar(rng, G.TERNAS.filter(x => x[1].dividir(x[0]).valor() <= 6));
    const idioma = azar(rng, ['es', 'en']);
    const incognita = azar(rng, ['a', 'b', 'c']);
    const pedido = G.medidaTexto({ a, b, c }[incognita], 'cm', idioma);
    const conocidos = ['a', 'b', 'c'].filter(k => k !== incognita).map(k => G.medidaTexto({ a, b, c }[k], 'cm', idioma));
    if (conocidos.some(t => t.includes(pedido))) continue;
    const r = G.trianguloRectangulo({ a, b, c, incognita, idioma, oculto: [pedido] });
    assert.ok(!r.alt.includes(pedido));
  }
  assert.throws(() => G.rectangulo({ base: 6, altura: 4, oculto: [G.medidaTexto(6, 'cm')] }), /el texto alternativo dice/);
  const rect = G.rectangulo({ base: 6, altura: 4, alt: { es: 'Una mesa vista desde arriba.', en: 'A table seen from above.' }, idioma: 'en' });
  assert.equal(rect.alt, 'A table seen from above.');
});

// ─── Errores típicos, distractores y huella ────────────────────────────────────

const cm = (v, u = 'cm') => P.cantidad(v, u);
const CASOS_ERRORES = [
  ['llano-por-obtuso', [180], 'llano'], ['recto-por-agudo', [90], 'recto'], ['recto-por-obtuso', [90], 'recto'], ['agudo-por-obtuso', [35], 'agudo'],
  ['completo-por-llano', [360], 'completo'], ['lados-largos-por-amplitud', [[{ id: 'A', grados: 40, brazo: 4 }, { id: 'B', grados: 70, brazo: 2 }], 'mayor'], 'B'],
  ['contiguo-por-opuesto', [70], 70], ['opuesto-por-contiguo', [70], 110], ['contiguo-por-correspondiente', [65], 65], ['correspondiente-por-contiguo', [65], 115],
  ['restar-de-360', [50, 75], 55], ['restar-de-90', [40], 140], ['restar-solo-uno', [50, 70], 60], ['sumar-sin-restar', [50, 75], 55], ['copiar-el-dato', [40], 140],
  ['cuadrilatero-180', [80, 50, 40], 190],
  ['superficie-por-diez', [cm(3, 'm²'), 'dm²'], cm(300, 'dm²')], ['un-solo-salto', [cm(4500, 'cm²'), 'm²'], cm('0,45', 'm²')], ['subir-por-bajar', [cm(3, 'm²'), 'dm²'], cm(300, 'dm²')],
  ['hecto-como-cien', [cm('2,5', 'ha'), 'm²'], cm(25000, 'm²')], ['hectarea-por-mil', [cm('2,5', 'ha'), 'm²'], cm(25000, 'm²')],
  ['perimetro-por-area', [12, 8, 'm'], cm(40, 'm')], ['area-por-perimetro', [12, 8, 'm'], cm(96, 'm²')], ['unidad-cambiada', [cm(96, 'm²')], cm(96, 'm²')],
  ['medio-perimetro', [12, 8, 'm'], cm(40, 'm')], ['lado-por-cuatro', [12, 8, 'm'], cm(40, 'm')], ['olvidar-entre-dos', [10, 6, 'cm'], cm(30, 'cm²')],
  ['sumar-sin-cuadrados', [6, 8, 'cm'], cm(10)], ['olvidar-la-raiz', [6, 8, 'hipotenusa', 'cm'], cm(10)], ['doble-por-cuadrado', [6, 8, 'hipotenusa', 'cm'], cm(10)],
  ['sumar-buscando-cateto', [5, 3, 'cm'], cm(4)], ['restar-buscando-hipotenusa', [5, 13, 'cm'], cm(Math.sqrt(194) | 0)], ['restar-los-lados', [13, 5, 'cm'], cm(12)],
  ['sumar-los-lados', [80, 60, 'cm'], cm(100)], ['area-por-diagonal', [40, 50, 'cm'], cm(1200, 'cm²')],
  ['sin-cuadrados', [15, 9, 'cateto', 'es'], 'x² = 15² − 9²'], ['sin-cuadrado-en-la-x', [15, 9, 'cateto', 'es'], 'x² = 15² − 9²'],
  ['el-lado-de-abajo', ['m', 'p'], 'p'], ['el-mas-largo-sin-angulo-recto', [{ m: 5, n: 7, p: 9 }], null],
  ['rombo-por-cuadrado-girado', ['cuadrado'], 'cuadrado'], ['cuadrado-por-rombo', ['rombo'], 'rombo'], ['rectangulo-por-cuadrado', ['cuadrado'], 'cuadrado'],
  ['rectangulo-por-romboide', ['romboide'], 'romboide'], ['exclusiva', ['cuadrado'], ['paralelogramo', 'rectangulo', 'rombo', 'cuadrado']],
  ['olvidar-paralelogramo', ['rectangulo'], ['paralelogramo', 'rectangulo']],
  ['hexagono-por-heptagono', [6], 6], ['heptagono-por-hexagono', [7], 7], ['hexagono-por-octogono', [6], 6], ['octogono-por-hexagono', [8], 8],
  ['eneagono-por-decagono', [9], 9], ['decagono-por-eneagono', [10], 10], ['pentagono-como-cuatro', [5], 5],
  ['diametro-por-cuerda', ['cuerda'], 'cuerda'], ['cuerda-por-arco', ['arco'], 'arco'], ['arco-por-cuerda', ['cuerda'], 'cuerda'],
  ['radio-por-diametro', ['diametro'], 'diametro'], ['diametro-por-radio', ['radio'], 'radio'],
  ['multiplicar-en-vez-de-dividir', [12, 'cm'], cm(6)], ['dividir-en-vez-de-multiplicar', ['3,5', 'cm'], cm(7)], ['diametro-como-radio', [60, 'cm'], cm('188,4')],
  ['simetria-por-giro-180', [{ tipo: 'giro', angulo: 180 }], 'giro'], ['traslacion-por-simetria', [{ tipo: 'simetria' }], 'simetria'],
  ['sentido-contrario', [90, 'horario'], '90-horario'], ['180-por-90', [90, 'horario'], '90-horario'],
  ['izquierda-por-derecha', [3, 2], [3, 2]], ['arriba-por-abajo', [3, 2], [3, 2]], ['contar-las-lineas', [3, 0], [3, 0]],
  ['contar-diagonales-rectangulo', ['rectangulo'], 2], ['olvidar-diagonales-cuadrado', ['cuadrado'], 4], ['ejes-en-el-romboide', ['romboide'], 0],
  ['lados-por-ejes', [3, 1], 1], ['la-mitad', [6], 6],
];

test('errores típicos: cada uno, con su ejemplo y distinto de la respuesta correcta', () => {
  const vistos = new Set();
  for (const [id, args, correcta] of CASOS_ERRORES) {
    const e = G.ERRORES_TIPICOS[id];
    assert.ok(e, `${id} existe`);
    vistos.add(id);
    assert.ok(e.nombre.es && e.nombre.en && e.ejemplo && e.devuelve, `${id}: nombre, ejemplo y lo que devuelve`);
    const v = e.fn(...args);
    if (id === 'sumar-buscando-cateto' || id === 'restar-buscando-hipotenusa') continue;   // casi siempre null: se mira abajo
    assert.notEqual(v, null, `${id} se aplica`);
    if (correcta !== null) assert.ok(!P.mismoValor(v, correcta), `${id}: ${String(v)} no puede ser la correcta`);
    assert.ok(!/×/.test(e.nombre.es + e.nombre.en + e.ejemplo), `${id}: sin ×`);
  }
  assert.deepEqual(Object.keys(G.ERRORES_TIPICOS).filter(id => !vistos.has(id)), [], 'todos probados');
  // Devuelven null cuando no se aplican o cuando coinciden con la correcta.
  const E = G.ERRORES_TIPICOS;
  assert.equal(E['llano-por-obtuso'].fn(120), null);
  assert.equal(E['contiguo-por-opuesto'].fn(90), null, 'con 90°, el de al lado mide lo mismo');
  assert.equal(E['sumar-buscando-cateto'].fn(13, 5, 'cm'), null, '√194 no es exacta');
  assert.ok(P.mismoValor(E['sumar-buscando-cateto'].fn(5, 0, 'cm') ?? cm(5), cm(5)));
  assert.equal(E['restar-buscando-hipotenusa'].fn(12, 9, 'cm'), null, '√63 no es exacta');
  assert.equal(E['un-solo-salto'].fn(cm(3, 'm²'), 'dm²'), null, 'un solo salto: no se aplica');
  assert.equal(E['lado-por-cuatro'].fn(5, 5, 'm'), null, 'en el cuadrado es lo correcto');
  assert.equal(E['el-mas-largo-sin-angulo-recto'].fn({ m: 3, n: 4, p: 5 }), null, 'si es rectángulo, el más largo es la hipotenusa');
  assert.equal(E['el-lado-de-abajo'].fn('p', 'p'), null);
  assert.equal(E['restar-de-90'].fn(100), null, 'sin ángulos negativos');
  assert.equal(E['sentido-contrario'].fn(180), null);
  assert.equal(E['exclusiva'].fn('romboide'), null, 'el romboide solo es paralelogramo');
  assert.equal(E['la-mitad'].fn(5), null);
  assert.ok(P.mismoValor(E['olvidar-la-raiz'].fn(6, 8, 'hipotenusa', 'cm'), cm(100)));
  assert.ok(P.mismoValor(E['olvidar-la-raiz'].fn(13, 5, 'cateto', 'cm'), cm(144)));
  assert.equal(E['sin-cuadrados'].fn(15, 9, 'cateto', 'es'), 'x = 15 − 9');
  assert.deepEqual(E['izquierda-por-derecha'].fn(3, 2), [-3, 2]);
});

test('distractores: sin null, sin la correcta, sin los nombres verdaderos y sin dos que valgan lo mismo', () => {
  const p = G.perimetro({ tipo: 'rectangulo', base: 12, altura: 8, unidad: 'm' });
  const d = G.distractores([['perimetro-por-area', 12, 8, 'm'], ['medio-perimetro', 12, 8, 'm'], ['lado-por-cuatro', 12, 8, 'm'], ['unidad-cambiada', p], ['sumar-buscando-cateto', 13, 5, 'm']], p);
  assert.deepEqual(d.map(x => x.error), ['perimetro-por-area', 'medio-perimetro', 'lado-por-cuatro', 'unidad-cambiada']);
  assert.ok(!G.hayEquivalentes([p, ...d.map(x => x.valor)]));
  assert.ok(G.hayEquivalentes([P.cantidad(2, 'm²'), P.cantidad(20000, 'cm²')]), '2 m² y 20 000 cm² son la misma');
  assert.ok(G.hayEquivalentes([P.cantidad(1, 'ha'), P.cantidad(10000, 'm²')]));
  assert.ok(!G.hayEquivalentes([P.cantidad(12, 'cm'), P.cantidad(12, 'cm²')]), '12 cm y 12 cm² son distintas');
  // En «el nombre más preciso» de un cuadrado: rombo y rectángulo son distractores; si no se pide el más preciso, no.
  const cuad = G.distractores([['rombo-por-cuadrado-girado', 'cuadrado'], ['rectangulo-por-cuadrado', 'cuadrado']], 'cuadrado');
  assert.deepEqual(cuad.map(x => x.valor), ['rombo', 'rectangulo']);
  assert.deepEqual(G.distractores([['rombo-por-cuadrado-girado', 'cuadrado']], 'cuadrado', { validas: G.clasesCuadrilatero({ tipo: 'cuadrado' }).validos }), []);
  // Con 45°, el opuesto y «restar de 90» coinciden: solo queda uno.
  assert.deepEqual(G.distractores([['restar-de-90', 45], ['copiar-el-dato', 45]], 135).map(x => x.error), ['restar-de-90']);
  assert.throws(() => G.distractores([['no-existe', 1]], 1), /desconocido/);
  const pl = G.planteamientoPitagoras(15, 9, 'cateto');
  assert.ok(pl.equivalentes.includes('x² + 9² = 15²') && pl.equivalentes.includes(pl.correcto));
  assert.ok(!pl.equivalentes.includes(G.ERRORES_TIPICOS['sin-cuadrado-en-la-x'].fn(15, 9, 'cateto')));
});

test('huella: FNV-1a de siempre, normalizada por valor y por figura', () => {
  assert.equal(G.huella('abc'), P.huella('abc'));
  const L = G.FIGURAS_ASIMETRICAS[0].vertices;
  const misma = [
    [['rectangulo', { base: 6, altura: 4 }], ['rectangulo', { base: 4, altura: 6 }]],
    [['rectangulo', { base: P.cantidad(6, 'm'), altura: P.cantidad(4, 'm') }], ['rectangulo', { base: P.cantidad(600, 'cm'), altura: P.cantidad(400, 'cm') }]],
    [['escalera', { largo: 5, pie: 3, incognita: 'altura' }], ['triangulo-rectangulo', { c: 5, a: 3, incognita: 'b' }]],
    [['pitagoras', { a: 6, b: 8, incognita: 'c' }], ['pitagoras', { a: 8, b: 6, incognita: 'c' }]],
    [['poligono', { vertices: L }], ['poligono', { vertices: G.reflejar(G.girar(L, [0, 0], 90, 'horario'), ['vertical', 3]) }]],
    [['poligono', { vertices: L }], ['poligono', { vertices: G.trasladar([...L.slice(2), ...L.slice(0, 2)], 5, 1) }]],
    [['angulos-triangulo', [50, 75]], ['angulos-triangulo', [75, 50]]],
  ];
  for (const [[t1, d1], [t2, d2]] of misma) assert.equal(G.huellaCaso(t1, d1), G.huellaCaso(t2, d2), `${t1} y ${t2}`);
  const distinta = [
    [['pitagoras', { a: 3, b: 4, incognita: 'c' }], ['pitagoras', { a: 6, b: 8, incognita: 'c' }]],
    [['pitagoras', { a: 3, b: 4, incognita: 'c' }], ['pitagoras', { a: 3, c: 5, incognita: 'b' }]],
    [['rectangulo', { base: 6, altura: 4 }], ['rectangulo', { base: 6, altura: 5 }]],
    [['poligono', { vertices: L }], ['poligono', { vertices: G.FIGURAS_ASIMETRICAS[1].vertices }]],
  ];
  for (const [[t1, d1], [t2, d2]] of distinta) assert.notEqual(G.huellaCaso(t1, d1), G.huellaCaso(t2, d2));
});

// ─── Contextos ─────────────────────────────────────────────────────────────────

test('contextos: todos con su cota, los dos idiomas completos, sin ×, y 500 juegos de datos dentro de su cota', () => {
  assert.ok(G.CONTEXTOS.length >= 15);
  assert.equal(new Set(G.CONTEXTOS.map(c => c.id)).size, G.CONTEXTOS.length);
  for (const ctx of G.CONTEXTOS) {
    assert.deepEqual(Object.keys(ctx.es), Object.keys(ctx.en), `${ctx.id}: las mismas preguntas en los dos idiomas`);
    if (ctx.figura === 'pitagoras') {
      assert.ok(ctx.cota && ctx.cota.c, `${ctx.id}: cota`);
      assert.ok(G.ternasDe(ctx).length >= 3, `${ctx.id}: tres ternas o más en su cota`);
    } else for (const [k, s] of Object.entries(ctx.datos)) assert.ok(s.rango || s.lista, `${ctx.id}.${k}: cota`);
    const rng = crearRng(ctx.id.length * 97);
    for (let i = 0; i < N; i++) {
      const d = G.generarDatos(ctx, rng);
      assert.ok(G.dentroDeCota(ctx, d), ctx.id);
      for (const idioma of ['es', 'en']) for (const p of Object.keys(ctx[idioma])) {
        const t = G.enunciado(ctx, d, idioma, p);
        assert.ok(!/[{}×]|undefined|NaN/.test(t), `${ctx.id} ${p}: ${t}`);
        if (idioma === 'en') assert.ok(!/\d,\d/.test(t), `${ctx.id}: punto decimal en inglés`);
      }
      if (d.nombres) assert.ok(d.nombres.every(n => G.NOMBRES.includes(n)));
    }
  }
  // Las cotas aprobadas, a mano.
  const esc = G.contexto('escalera');
  assert.ok(G.dentroDeCota(esc, { largo: P.cantidad('2,5', 'm'), pie: P.cantidad('0,7', 'm'), altura: P.cantidad('2,4', 'm') }));
  assert.ok(!G.dentroDeCota(esc, { largo: P.cantidad(5, 'm'), pie: P.cantidad(3, 'm'), altura: P.cantidad(4, 'm') }), 'el pie a 3 m: fuera');
  assert.ok(!G.dentroDeCota(esc, { largo: P.cantidad(5, 'm'), pie: P.cantidad('4,8', 'm'), altura: P.cantidad('1,4', 'm') }), 'el pie más lejos que alta');
  assert.ok(!G.dentroDeCota(G.contexto('habitacion'), { base: P.cantidad(12, 'm'), altura: P.cantidad(4, 'm') }), 'una habitación de 12 m');
  assert.ok(!G.dentroDeCota(G.contexto('huerto'), { base: P.cantidad(90, 'm'), altura: P.cantidad(10, 'm'), precio: P.cantidad(5, '€') }), 'de 1 : 4 como mucho');
  assert.throws(() => G.contexto('puerta'), /No hay contexto/);
});
