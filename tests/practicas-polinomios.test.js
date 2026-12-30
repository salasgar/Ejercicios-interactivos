// Polinomios, ecuaciones y sistemas de 2.º (practicas/_comun/polinomios.js, reparto P2E, tarea 08): el lector
// (lo que acepta y lo que rechaza, con su motivo), la escritura, las operaciones contra la evaluación en
// puntos (otro camino), 3000 casos al azar por generador (la solución elegida es la que sale, por
// sustitución, y dentro de las cotas), los errores típicos (dan otra cosa o null), los distractores, el
// término general, las identidades notables, las dos figuras (SVG bien formado, rótulos dentro y sin
// pisarse, alt sin la respuesta) y la huella.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../practicas/_comun/polinomios.js';
import { Fraccion } from '../practicas/_comun/fracciones.js';
import { crearRng } from '../practicas/_comun/rng.js';

const pol = P.polinomio;
const F = (n, d = 1) => new Fraccion(n, d);
const N = 3000;
const textoSol = r => (r.tipo === 'infinitas' ? '∞' : r.soluciones.map(String).join(', ') || '∅');

/** Un polinomio al azar: de 1 a 4 términos, una o dos letras, exponentes de 0 a 3, coeficientes enteros o fracciones. */
function polAzar(rng, { letras = ['x'], fracciones = true } = {}) {
  const ts = [];
  for (let i = rng.entero(1, 4); i > 0; i--) {
    const exps = {};
    for (const l of letras) exps[l] = rng.entero(0, 3);
    let c = rng.entero(-9, 9) || 1;
    ts.push({ coef: fracciones && rng.azar() < 0.2 ? F(c, rng.entero(2, 5)) : c, exps });
  }
  return new P.Polinomio(ts);
}
const valoresAzar = (rng, letras) => Object.fromEntries(letras.map(l => [l, rng.azar() < 0.2 ? F(rng.entero(-6, 6), rng.entero(2, 4)) : F(rng.entero(-6, 6))]));

// ─── El lector ─────────────────────────────────────────────────────────────────

test('el lector acepta las formas de escribir lo mismo', () => {
  const casos = [
    ['3x^2 - 2x + 1', '3x² − 2x + 1'], ['3x²−2x+1', '3x² − 2x + 1'], ['  3 x ^ 2 – 2 x + 1 ', '3x² − 2x + 1'],
    ['2(x+3)', '2x + 6'], ['2·(x + 3)', '2x + 6'], ['2*(x+3)', '2x + 6'], ['(x+3)·2', '2x + 6'],
    ['(x+1)(x-1)', 'x² − 1'], ['(x + 3)²', 'x² + 6x + 9'], ['(x+3)^2', 'x² + 6x + 9'], ['(x+3)^(2)', 'x² + 6x + 9'],
    ['x·x', 'x²'], ['x*x*x', 'x³'], ['X^2', 'x²'], ['x/2', 'x/2'], ['3x/4', '3x/4'], ['(x + 1)/3', 'x/3 + 1/3'],
    ['x : 2', 'x/2'], ['x ÷ 2', 'x/2'], ['−x', '−x'], ['-x', '−x'], ['–x', '−x'], ['0,5x', 'x/2'], ['0.5x', 'x/2'],
    ['[2(x − 1) + 3]', '2x + 1'], ['{x}', 'x'], ['2x + 3y − x', 'x + 3y'], ['x² + 2xy + y²', 'x² + 2xy + y²'],
    ['(1/2)x', 'x/2'], ['3 − x + 2x²', '2x² − x + 3'], ['5', '5'], ['−3/4', '−3/4'], ['2 · 3x', '6x'], ['x⋅3', '3x'],
    ['2x × 3', '6x'], ['-(x - 2)', '−x + 2'], ['x − (−3)', 'x + 3'], ['2x²y · 3xy', '6x³y²'], ['0', '0'], ['x - x', '0'],
  ];
  for (const [entrada, esperado] of casos) {
    const r = P.leerExpresion(entrada);
    assert.ok(r.ok, `«${entrada}» no se lee: ${r.motivo}`);
    assert.equal(r.valor.aTexto(), esperado, `«${entrada}»`);
  }
});

test('el lector rechaza con un motivo y un mensaje en los dos idiomas', () => {
  const casos = [
    ['', 'vacio'], ['   ', 'vacio'], ['x2', 'letra-numero'], ['(x+1)2', 'numeros-seguidos'], ['2 3', 'numeros-seguidos'],
    ['1/2x', 'fraccion-ambigua'], ['x/2(x+1)', 'fraccion-ambigua'], ['x^-1', 'exponente-negativo'], ['x⁻¹', 'exponente-negativo'],
    ['x^y', 'exponente-letra'], ['x^1.5', 'exponente'], ['x^2^3', 'exponente'], ['x^13', 'exponente-grande'], ['(x+1', 'parentesis'],
    ['x+1)', 'parentesis'], ['()', 'parentesis-vacio'], ['3x +', 'incompleta'], ['* 3', 'incompleta'], ['x = 3', 'igual'],
    ['3/x', 'letra-en-denominador'], ['x/0', 'division-entre-0'], ['1,2,3', 'dos-comas'], ['x$', 'basura'], ['x, 2', 'basura'],
    ['1234567890123', 'numero-largo'],
  ];
  for (const [entrada, motivo] of casos) {
    const r = P.leerExpresion(entrada);
    assert.equal(r.ok, false, `«${entrada}» se ha leído`);
    assert.equal(r.motivo, motivo, `«${entrada}»`);
    assert.ok(r.mensaje.es && r.mensaje.en, `«${entrada}»: sin mensaje`);
  }
  assert.equal(P.leerExpresion('2x + y', { letras: ['x'] }).motivo, 'otra-letra');
  assert.equal(P.leerExpresion('x^3 + 1', { maxGrado: 2 }).motivo, 'grado-alto');
  assert.equal(P.leerEcuacion('2x + 3').motivo, 'sin-igual');
  assert.equal(P.leerEcuacion('x = 2 = 3').motivo, 'dos-iguales');
  assert.equal(P.leerEcuacion('= 3').motivo, 'incompleta');
  for (const m of Object.values(P.MENSAJES)) assert.ok(m.es && m.en);
});

test('el lector no usa eval ni Number sobre el texto', async () => {
  const fuente = await import('node:fs').then(fs => fs.readFileSync(new URL('../practicas/_comun/polinomios.js', import.meta.url), 'utf8'));
  assert.ok(!/\beval\s*\(|new Function|Number\(texto|parseFloat\(/.test(fuente));
});

test('leerNumero y leerSoluciones', () => {
  const n = [['−3', F(-3)], ['2,5', F(5, 2)], ['2.5', F(5, 2)], ['3/4', F(3, 4)], ['-3/4', F(-3, 4)], ['(−3)/4', F(-3, 4)], ['6/4', F(3, 2)]];
  for (const [t, v] of n) assert.ok(P.leerNumero(t)?.equals(v), t);
  for (const t of ['x', '', 'abc', '1/0', '2x']) assert.equal(P.leerNumero(t), null, t);
  const s = [['−2, 1', [-2, 1]], ['1, −2', [-2, 1]], ['x = 3 o x = −3', [-3, 3]], ['x₁ = 1; x₂ = −2', [-2, 1]], ['±3', [-3, 3]],
    ['x = ±3', [-3, 3]], ['1,5', [F(3, 2)]], ['1, 5', [1, 5]], ['0 y 7', [0, 7]], ['3 and −1/2', [F(-1, 2), 3]], ['2 or 2', [2]]];
  for (const [t, v] of s) {
    const r = P.leerSoluciones(t);
    assert.ok(r.ok, t);
    assert.ok(P.mismoResultado(r.valor, P.resultado(v)), `${t}: ${textoSol(r.valor)}`);
  }
  for (const t of ['no tiene solución', 'No tiene solucion', 'sin solución', 'no solution', 'None', '∅', 'No real solutions.']) assert.equal(P.leerSoluciones(t).valor?.tipo, 'ninguna', t);
  assert.equal(P.leerSoluciones('dos').ok, false);
  assert.ok(P.mismoResultado(P.resultado([-2, 1]), P.resultado([1, -2])));
  assert.ok(!P.mismoResultado(P.resultado([2]), P.resultado([-2, 2])));
  assert.ok(!P.mismoResultado(P.NINGUNA, P.INFINITAS));
});

// ─── Escritura ─────────────────────────────────────────────────────────────────

test('la escritura: sin 1x, sin + −, sin ×, el menos de verdad, ordenada', () => {
  const casos = [
    [P.desdeCoeficientes([1, -1, 1]), 'x² − x + 1'], [P.desdeCoeficientes([-1, 0, 0]), '−x²'], [P.desdeCoeficientes([3, -2, 1]), '3x² − 2x + 1'],
    [pol('x/2 - 3'), 'x/2 − 3'], [pol('y^2 + x^2 + xy'), 'x² + xy + y²'], [pol('5 - x^3 + x'), '−x³ + x + 5'], [P.P0, '0'], [P.monomio(F(-3, 2), 'x'), '−3x/2'],
  ];
  for (const [p, t] of casos) assert.equal(p.aTexto(), t);
  assert.equal(pol('3x^2 - 2x + 1').aTexto({ orden: 'creciente' }), '1 − 2x + 3x²');
  assert.equal(pol('3x^2 - x/2').aHtml(), '3<i>x</i><sup>2</sup> − <span class="frac"><span><i>x</i></span><span>2</span></span>');
  const q = P.leerEcuacion('(x + 1)/3 - 2(x - 1) = 0,5').valor;
  assert.equal(q.aTexto(), '(x + 1)/3 − 2(x − 1) = 0,5');
  assert.equal(q.aTexto('en'), '(x + 1)/3 − 2(x − 1) = 0.5');
  assert.equal(q.aHtml(), '<span class="frac"><span><i>x</i> + 1</span><span>3</span></span> − 2(<i>x</i> − 1) = 0,5');
  const rng = crearRng(81);
  for (let i = 0; i < N; i++) {
    const p = polAzar(rng, { letras: rng.azar() < 0.5 ? ['x'] : ['x', 'y'] });
    const t = p.aTexto();
    assert.ok(!/(^|[^0-9])1[a-z]|\+ −|− −|×|\*|-/.test(t), `mal escrito: ${t}`);
    assert.ok(P.deTexto(t)?.equals(p), `ida y vuelta: ${t}`);
    assert.ok(P.deTexto(p.aTexto({ orden: 'creciente' }))?.equals(p), `creciente: ${t}`);
    assert.ok(P.astDe(p) && P.polinomio(P.escribir(P.astDe(p))).equals(p));
  }
});

// ─── Operaciones ───────────────────────────────────────────────────────────────

test('las operaciones, contra la evaluación en puntos (3000 casos)', () => {
  const rng = crearRng(2027);
  for (let i = 0; i < N; i++) {
    const letras = rng.azar() < 0.6 ? ['x'] : ['x', 'y'];
    const p = polAzar(rng, { letras }), q = polAzar(rng, { letras });
    const v = valoresAzar(rng, letras), k = F(rng.entero(-6, 6), rng.entero(1, 3));
    const pv = p.evaluar(v), qv = q.evaluar(v);
    assert.ok(p.sumar(q).evaluar(v).equals(pv.sumar(qv)), 'suma');
    assert.ok(p.restar(q).evaluar(v).equals(pv.restar(qv)), 'resta');
    assert.ok(p.multiplicar(q).evaluar(v).equals(pv.multiplicar(qv)), 'producto');
    assert.ok(p.porNumero(k).evaluar(v).equals(pv.multiplicar(k)), 'por un número');
    assert.ok(p.potencia(2).evaluar(v).equals(pv.multiplicar(pv)), 'cuadrado');
    assert.ok(p.opuesto().sumar(p).esCero());
    assert.ok(p.sumar(q).equals(q.sumar(p)) && p.multiplicar(q).equals(q.multiplicar(p)));
    if (!p.esCero() && !q.esCero()) assert.equal(p.multiplicar(q).grado(), p.grado() + q.grado(), 'grado del producto');
    // Factor común: el factor por el cociente da el polinomio, y en el cociente no queda nada común.
    if (p.esCero()) continue;
    const fc = p.factorComun();
    assert.ok(fc.factor.multiplicar(fc.cociente).equals(p), 'factor común');
    assert.ok(fc.cociente.factorComun().trivial, `factor común incompleto: ${p.aTexto()}`);
    assert.ok(P.revisarFactorComun(p, fc.factor, fc.cociente).completo);
    assert.ok(P.revisarFactorComun(p, fc.factor.opuesto(), fc.cociente.opuesto()).completo, 'con el menos, también');
    // Sustituir es evaluar por otro camino.
    if (letras.length === 2) {
      const y = polAzar(rng, { letras: ['x'] });
      assert.ok(p.sustituir('y', y).evaluar({ x: v.x }).equals(p.evaluar({ x: v.x, y: y.evaluar(v.x) })), 'sustituir');
    }
  }
});

test('monomios, grado, coeficientes y división', () => {
  const m = pol('−3x^2y');
  assert.ok(P.coeficienteDe(m).equals(-3));
  assert.equal(P.parteLiteral(m), 'x²y');
  assert.equal(P.gradoDe(m), 3);
  assert.ok(P.sonSemejantes('2x^2y', 'yx^2') && !P.sonSemejantes('2x^2y', '2xy^2'));
  assert.equal(P.dividirMonomios('6x^3y', '2xy').aTexto(), '3x²');
  assert.equal(P.dividirMonomios('6x', '2x^2'), null);
  assert.throws(() => P.dividirMonomios('x + 1', 'x'));
  const p = pol('2x^3 - 5x + 7');
  assert.equal(p.grado(), 3);
  assert.ok(p.terminoIndependiente().equals(7) && p.coeficiente({ x: 1 }).equals(-5) && p.coeficiente({ x: 2 }).equals(0));
  assert.equal(P.P0.grado(), null);
  assert.equal(pol('6x^2 - 4x').factorComun().factor.aTexto(), '2x');
  assert.equal(pol('6x^2 - 4x').factorComun().cociente.aTexto(), '3x − 2');
  assert.deepEqual(P.revisarFactorComun('6x^2 - 4x', 'x', '6x - 4'), { valido: true, completo: false, motivo: 'incompleto' });
  assert.equal(P.revisarFactorComun('6x^2 - 4x', '2x', '3x + 2').valido, false);
  assert.equal(P.revisarFactorComun('6x^2 - 4x', '2x + 1', '3x').motivo, 'factor-no-monomio');
  assert.ok(P.vertice('x^2 - 4x + 1').x.equals(2) && P.vertice('x^2 - 4x + 1').y.equals(-3));
  assert.equal(P.vertice('-x^2 + 2x').maximo, true);
  assert.deepEqual(P.tablaDeValores('x^2', [-2, 0, 3]).map(r => String(r.y)), ['4', '0', '9']);
});

test('identidades notables: se reconocen al revés (3000 casos)', () => {
  const rng = crearRng(13);
  assert.equal(P.identidadNotable('x^2 + 6x + 9').texto, '(x + 3)²');
  assert.equal(P.identidadNotable('4x^2 - 12x + 9').texto, '(2x − 3)²');
  assert.equal(P.identidadNotable('x^2 - 25').texto, '(x + 5)(x − 5)');
  assert.equal(P.identidadNotable('9 - x^2').tipo, 'suma-por-diferencia');
  for (const t of ['x^2 + 9', 'x^2 + 5x + 9', 'x^2 + 6x - 9', 'x^2 - 3', 'x^3 - 1']) assert.equal(P.identidadNotable(t), null, t);
  for (let i = 0; i < N; i++) {
    const u = P.monomio(rng.entero(1, 5), { x: rng.entero(1, 2) }), v = P.monomio(rng.entero(1, 9), rng.azar() < 0.3 ? { y: 1 } : {});
    for (const [p, tipo] of [[u.sumar(v).potencia(2), 'cuadrado-suma'], [u.restar(v).potencia(2), 'cuadrado-diferencia'], [u.sumar(v).multiplicar(u.restar(v)), 'suma-por-diferencia']]) {
      const r = P.identidadNotable(p);
      assert.ok(r, `${p.aTexto()} no se reconoce`);
      assert.equal(r.tipo, tipo);
      const vuelta = tipo === 'suma-por-diferencia' ? r.u.sumar(r.v).multiplicar(r.u.restar(r.v)) : (tipo === 'cuadrado-suma' ? r.u.sumar(r.v) : r.u.restar(r.v)).potencia(2);
      assert.ok(vuelta.equals(p) && pol(r.texto).equals(p), `${p.aTexto()} → ${r.texto}`);
    }
  }
});

test('el término general', () => {
  assert.equal(P.terminoGeneral([3, 5, 7, 9]).aTexto(), '2n + 1');
  assert.equal(P.terminoGeneral([1, 4, 9, 16]).aTexto(), 'n²');
  assert.equal(P.terminoGeneral([5, 5, 5]).aTexto(), '5');
  assert.equal(P.terminoGeneral([1, 2, 4, 8, 16]), null);
  assert.equal(P.terminoGeneral([0, 3, 6], 'n', { desde: 0 }).aTexto(), '3n');
  const rng = crearRng(5);
  for (let i = 0; i < N; i++) {
    const a = rng.entero(-3, 3), b = rng.entero(-9, 9), c = rng.entero(-9, 9);
    const t = [1, 2, 3, 4, 5].map(n => a * n * n + b * n + c);
    const p = P.terminoGeneral(t);
    assert.ok(p.equals(P.desdeCoeficientes([a, b, c], 'n')), `${t} → ${p?.aTexto()}`);
  }
});

// ─── Ecuaciones ────────────────────────────────────────────────────────────────

test('resolver: casos a mano', () => {
  const casos = [
    ['3(x − 2) + 5 = 2x − 4', [-3]], ['x/2 + x/3 = 5', [6]], ['2x + 1 = 2x + 3', 'ninguna'], ['2(x + 1) = 2x + 2', 'infinitas'],
    ['x^2 - 5x + 6 = 0', [2, 3]], ['x^2 = 9', [-3, 3]], ['x^2 + 4 = 0', 'ninguna'], ['x^2 - 6x + 9 = 0', [3]], ['3x^2 = 12x', [0, 4]],
    ['2x^2 - 5x + 2 = 0', [F(1, 2), 2]], ['(x + 1)^2 = 4', [-3, 1]], ['5 = 5', 'infinitas'], ['5 = 6', 'ninguna'],
  ];
  for (const [t, esperado] of casos) {
    const r = P.leerEcuacion(t).valor.resolver();
    if (typeof esperado === 'string') assert.equal(r.tipo, esperado, t);
    else assert.ok(P.mismoResultado(r, P.resultado(esperado)), `${t}: ${textoSol(r)}`);
  }
  const irr = P.leerEcuacion('x^2 - 2 = 0').valor.resolver();
  assert.equal(irr.irracional, true);
  assert.equal(irr.soluciones, null);
  assert.ok(P.leerEcuacion('x^2 - 6x + 9 = 0').valor.resolver().doble);
  assert.throws(() => P.leerEcuacion('x + y = 3').valor.resolver(), /sistema/);
  assert.throws(() => P.leerEcuacion('x^3 = 8').valor.resolver());
  const q = P.leerEcuacion('3x = x^2 - 4').valor;
  assert.deepEqual(q.formasValidas().map(f => [f.a, f.b, f.c].map(String)), [['−1', '3', '4'], ['1', '−3', '−4']]);
  assert.ok(q.esSolucion(4) && q.esSolucion(-1) && !q.esSolucion(1));
  assert.ok(P.leerEcuacion('2(x + 3) = 10').valor.equivalente(P.leerEcuacion('x + 3 = 5').valor));
});

/** Los números escritos en una ecuación (para las cotas). */
const numeros = t => [...t.matchAll(/\d+(?:[.,]\d+)?/g)].map(m => Number(m[0].replace(',', '.')));

test('generarPrimerGrado: la solución elegida, por sustitución y única, con variedad y en sus cotas (3000 por caso)', () => {
  for (const forma of ['simple', 'parentesis', 'denominadores', 'mixta']) {
    for (const [solucion, tipo] of [['entera', 'una'], ['fraccion', 'una'], ['entera', 'ninguna'], ['entera', 'infinitas']]) {
      const rng = crearRng(forma.length * 101 + solucion.length + tipo.length * 7);
      const cuenta = new Map();
      for (let i = 0; i < N; i++) {
        const { ecuacion: q, resultado: r } = P.generarPrimerGrado(rng, { forma, solucion, tipo });
        const t = q.aTexto();
        assert.equal(r.tipo, tipo, t);
        assert.equal(q.grado() <= 1, true);
        if (tipo === 'una') {
          const s = r.soluciones[0];
          assert.ok(q.esSolucion(s), `${t}: ${s} no es solución`);
          assert.ok(!q.esSolucion(s.sumar(1)), `${t}: más de una solución`);
          assert.equal(solucion === 'entera', s.den === 1, t);
          assert.ok(Math.abs(s.num) <= 3 * P.COTAS.primerGrado.denominadorSolucion + 9 && s.den <= P.COTAS.primerGrado.denominadorSolucion, t);
        } else {
          const p = q.reducida();
          assert.ok(p.esConstante() && (tipo === 'infinitas') === p.esCero(), t);
          assert.ok(tipo === 'infinitas' ? q.esSolucion(7) && q.esSolucion(-2) : !q.esSolucion(7), t);
        }
        assert.ok(numeros(t).every(n => n <= P.COTAS.primerGrado.constante), `${t}: números demasiado grandes`);
        if (forma === 'parentesis' || forma === 'mixta') assert.ok(t.includes('('), t);
        if (forma === 'denominadores' || forma === 'mixta') assert.ok(t.includes('/'), t);
        assert.ok(P.leerEcuacion(t).ok, `${t} no se vuelve a leer`);
        cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
      }
      assert.ok(Math.max(...cuenta.values()) <= N / 10, `${forma} ${solucion} ${tipo}: poca variedad`);
    }
  }
});

test('generarSegundoGrado: las soluciones elegidas, por Vieta y por sustitución (3000 por caso)', () => {
  const C = P.COTAS.segundoGrado;
  const casos = [['completa', 'enteras', 'dos'], ['completa', 'fracciones', 'dos'], ['completa', 'enteras', 'una'], ['completa', 'enteras', 'ninguna'],
    ['sin-b', 'enteras', 'dos'], ['sin-b', 'fracciones', 'dos'], ['sin-b', 'enteras', 'ninguna'], ['sin-c', 'enteras', 'dos'], ['sin-c', 'fracciones', 'dos'], ['preparar', 'enteras', 'dos']];
  for (const [forma, soluciones, tipo] of casos) for (const desordenada of [false, true]) {
    if (forma === 'preparar' && desordenada) continue;
    const rng = crearRng(forma.length * 31 + soluciones.length + tipo.length * 3 + (desordenada ? 1 : 0));
    const cuenta = new Map();
    for (let i = 0; i < N; i++) {
      const { ecuacion: q, resultado: r } = P.generarSegundoGrado(rng, { forma, soluciones, tipo, desordenada });
      const t = q.aTexto();
      assert.equal(q.grado(), 2, t);
      assert.equal(r.tipo, tipo, t);
      const { a, b, c } = q.coeficientes();
      if (forma === 'sin-b') assert.ok(b.num === 0 && c.num !== 0, t);
      if (forma === 'sin-c') assert.ok(c.num === 0 && b.num !== 0, t);
      if (forma === 'completa') assert.ok(b.num !== 0 && c.num !== 0, t);
      if (tipo === 'ninguna') assert.ok(b.multiplicar(b).restar(a.multiplicar(c).multiplicar(4)).num < 0, t);
      else {
        for (const s of r.soluciones) { assert.ok(q.esSolucion(s), `${t}: ${s}`); assert.ok(Math.abs(s.valor()) <= C.solucion && s.den <= 4, t); }
        const [s1, s2 = s1] = r.soluciones;
        assert.ok(s1.sumar(s2).equals(b.opuesta().dividir(a)) && s1.multiplicar(s2).equals(c.dividir(a)), `${t}: Vieta`);
        if (desordenada || forma === 'preparar') assert.ok(!q.derP.esCero() || /[(/]/.test(t), `${t}: ya está en la forma general`);
      }
      assert.ok(numeros(t).every(n => n <= C.c), `${t}: números demasiado grandes`);
      assert.ok(P.leerEcuacion(t).ok, t);
      cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
    }
    const tope = forma === 'sin-b' && tipo === 'dos' && !desordenada && soluciones === 'enteras' ? N / 5 : N / 10;
    assert.ok(Math.max(...cuenta.values()) <= tope, `${forma} ${soluciones} ${tipo} ${desordenada}: poca variedad (${Math.max(...cuenta.values())})`);
  }
});

// ─── Sistemas ──────────────────────────────────────────────────────────────────

test('sistemas: casos a mano, clasificación, despejar y el método más cómodo', () => {
  const s = P.sistema('y = 2x + 1', '3x − 2y = −4');
  assert.deepEqual(Object.values(s.resolver().solucion).map(String), ['2', '5']);
  assert.equal(P.sistema('x + y = 3', '2x + 2y = 6').resolver().clase, 'compatible-indeterminado');
  assert.equal(P.sistema('x + y = 3', '2x + 2y = 7').resolver().clase, 'incompatible');
  assert.equal(P.sistema('x/2 + y/3 = 2', 'x − y = −1').resolver().solucion.y.toString(), '3');
  assert.ok(s.esSolucion({ x: 2, y: 5 }) && !s.esSolucion({ x: 5, y: 2 }));
  assert.equal(P.despejar(P.leerEcuacion('2x + y = 5').valor, 'y').aTexto(), '−2x + 5');
  assert.equal(P.despejar(P.leerEcuacion('2x + 3y = 12').valor, 'x').aTexto(), '−3y/2 + 6');
  assert.equal(P.despejar(P.leerEcuacion('2x = 5').valor, 'y'), null);
  assert.equal(P.despejadaEn(P.leerEcuacion('y = 2x + 1').valor), 'y');
  assert.equal(P.despejadaEn(P.leerEcuacion('3 − y = x').valor), 'x');
  assert.equal(P.despejadaEn(P.leerEcuacion('y = 2y + x').valor), null);
  const casos = [
    [['y = 2x + 1', 'y = −x + 4'], 'igualacion'], [['y = 2x + 1', '3x + 2y = 9'], 'sustitucion'], [['3x + 2y = 7', '5x − 2y = 1'], 'reduccion'],
    [['3x + 2y = 7', '3x − 5y = 0'], 'reduccion'], [['3x + y = 7', '5x − y = 1'], null], [['2x + 3y = 7', '5x − 4y = 6'], null], [['y = 2x', 'x = 3y + 1'], null],
  ];
  for (const [[a, b], m] of casos) assert.equal(P.metodoMasComodo(P.sistema(a, b)), m, `${a} ; ${b}`);
  assert.throws(() => P.sistema('x^2 + y = 1', 'x − y = 0'));
  assert.throws(() => P.sistema('x + y + z = 1', 'x − y = 0'));
  assert.match(s.aHtml(), /class="sistema"/);
});

test('generarSistema: la solución elegida, por sustitución (otro camino) y en sus cotas (3000 por forma)', () => {
  const C = P.COTAS.sistema;
  const metodo = { 'una-despejada': 'sustitucion', 'dos-despejadas': 'igualacion', opuestos: 'reduccion', iguales: 'reduccion' };
  for (const forma of ['general', 'una-despejada', 'dos-despejadas', 'opuestos', 'iguales', 'parentesis', 'denominadores']) {
    const rng = crearRng(forma.length * 977);
    const cuenta = new Map();
    for (let i = 0; i < N; i++) {
      const { sistema: s, resultado: r } = P.generarSistema(rng, { forma });
      const t = s.aTexto();
      assert.equal(r.tipo, 'una', t);
      const { x, y } = r.solucion;
      assert.ok(s.esSolucion({ x, y }), t);
      assert.ok(x.den === 1 && y.den === 1 && Math.abs(x.num) <= C.solucion && Math.abs(y.num) <= C.solucion && (x.num || y.num), t);
      // Otro camino: despejar una letra de la primera y sustituir en la segunda.
      const [e1, e2] = s.ecuaciones;
      const l = P.despejar(e1, 'y') ? 'y' : 'x', o = l === 'y' ? 'x' : 'y';
      const d = P.despejar(e1, l);
      const sola = e2.reducida().sustituir(l, d);
      const vo = new P.Ecuacion(sola, 0).resolver().soluciones[0];
      assert.ok(vo.equals(r.solucion[o]) && d.evaluar({ [o]: vo }).equals(r.solucion[l]), `${t}: por sustitución sale otra cosa`);
      assert.ok(numeros(t).every(n => n <= C.constante), `${t}: números demasiado grandes`);
      if (metodo[forma]) assert.equal(P.metodoMasComodo(s), metodo[forma], t);
      if (forma === 'parentesis') assert.ok(t.includes('('), t);
      if (forma === 'denominadores') assert.ok(t.includes('/'), t);
      cuenta.set(t, (cuenta.get(t) ?? 0) + 1);
    }
    assert.ok(Math.max(...cuenta.values()) <= N / 10, `${forma}: poca variedad`);
  }
  for (const tipo of ['ninguna', 'infinitas']) for (const forma of ['general', 'una-despejada']) {
    const rng = crearRng(tipo.length + forma.length);
    for (let i = 0; i < N; i++) {
      const { sistema: s, resultado: r } = P.generarSistema(rng, { tipo, forma });
      assert.equal(r.tipo, tipo, s.aTexto());
      const [g1, g2] = s.formaGeneral();
      assert.equal(g1.a.multiplicar(g2.b).restar(g2.a.multiplicar(g1.b)).num, 0);
      // Sin solución: ningún par entero pequeño cumple las dos; infinitas: todo par de la primera cumple la segunda.
      if (tipo === 'infinitas') { const yy = P.despejar(s.ecuaciones[0], 'y'); assert.ok(s.esSolucion({ x: 3, y: yy.evaluar(3) })); }
      else assert.ok(!s.esSolucion({ x: 1, y: P.despejar(s.ecuaciones[0], 'y').evaluar(1) }));
    }
  }
});

// ─── Errores típicos ───────────────────────────────────────────────────────────

const ver = v => (v === null ? null : v instanceof P.Polinomio ? v.aTexto() : 'tipo' in v ? textoSol(v) : 'factor' in v ? `${v.factor.aTexto()}(${v.cociente.aTexto()})` : `${v.x},${v.y}`);

test('cada error típico, con su ejemplo a mano', () => {
  const E = P.ERRORES_TIPICOS;
  const casos = [
    ['cuadrado-sin-doble-producto', ['x', 3], 'x² + 9'], ['doble-producto-sin-2', ['x', 3], 'x² + 3x + 9'], ['signo-doble-producto', ['x', -3], 'x² + 6x + 9'],
    ['cuadrado-negativo', ['x', -3], 'x² − 6x − 9'], ['cuadrado-negativo', ['x', 3], null], ['coeficiente-sin-elevar', ['3x', 2], '3x² + 12x + 4'], ['coeficiente-sin-elevar', ['x', 2], null],
    ['suma-por-diferencia-mas', ['x', 5], 'x² + 25'], ['suma-por-diferencia-como-cuadrado', ['x', 5], 'x² − 10x + 25'],
    ['sumar-exponentes-al-sumar', ['3x^2', '2x^2'], '5x⁴'], ['sumar-exponentes-al-sumar', ['3x', '-3x'], null], ['juntar-no-semejantes', ['3x^2', '2x'], '5x²'], ['juntar-no-semejantes', ['3x', '2x'], null],
    ['multiplicar-exponentes', ['x^2', 'x^3'], 'x⁶'], ['multiplicar-exponentes', ['x^2', 'x^2'], null], ['sumar-coeficientes-al-multiplicar', ['3x', '2x'], '5x²'], ['dividir-exponentes', ['x^6', 'x^2'], 'x³'],
    ['restar-solo-el-primero', ['3x^2 + 2x', 'x^2 - 5x'], '2x² − 3x'], ['restar-sumando', ['3x^2 + 2x', 'x^2 - 5x'], '4x² − 3x'], ['distributiva-solo-primero', [3, 'x + 2'], '3x + 2'],
    ['distributiva-signo', [-2, 'x - 3'], '−2x − 6'], ['distributiva-signo', [2, 'x - 3'], null], ['producto-sin-cruzados', ['x + 2', 'x + 3'], 'x² + 6'],
    ['factor-comun-incompleto', ['6x^2 - 4x'], 'x(6x − 4)'], ['factor-comun-sin-dividir-letras', ['6x^2 - 4x'], '2x(3x² − 2x)'], ['factor-comun-sin-el-uno', ['x^2 + x'], 'x(x)'], ['factor-comun-sin-el-uno', ['6x^2 - 4x'], null],
    ['transponer-numero-sin-signo', ['x + 3 = 10'], '13'], ['transponer-letra-sin-signo', ['5x = 2x + 9'], '9/7'], ['despejar-al-reves', ['3x = 12'], '1/4'], ['despejar-restando', ['3x = 12'], '9'],
    ['despejar-signo', ['-3x = 12'], '4'], ['despejar-signo', ['3x = 12'], null], ['parentesis-solo-primero', ['3(x + 2) = 12'], '10/3'], ['menos-parentesis-solo-primero', ['5 − (x − 2) = 1'], '2'],
    ['mcm-solo-al-primero', ['(x + 1)/2 = x/3 + 1'], '5'], ['sin-multiplicar-enteros', ['x/2 + 3 = x/3'], '−3'], ['menos-delante-de-fraccion', ['x/2 − (x − 3)/4 = 3'], '15'],
    ['mcm-solo-al-primero', ['x + 1 = 5'], null], ['parentesis-solo-primero', ['3x + 2 = 5'], null],
    ['raiz-solo-positiva', ['x^2 = 9'], '3'], ['raiz-sin-dividir-entre-a', ['4x^2 = 36'], '−6, 6'], ['perder-la-solucion-cero', ['x^2 - 5x = 0'], '5'], ['factor-comun-signo', ['x^2 - 5x = 0'], '−5, 0'],
    ['formula-sin-menos-b', ['x^2 - 5x + 6 = 0'], '−3, −2'], ['formula-entre-a', ['2x^2 - 5x + 2 = 0'], '1, 4'], ['discriminante-mas-4ac', ['x^2 + x - 6 = 0'], '∅'], ['discriminante-mas-4ac', ['x^2 + 5x + 1 = 0'], null], ['discriminante-mas-4ac', ['x^2 - 5x + 6 = 0'], '−1, 6'],
    ['raiz-solo-positiva', ['x^2 + 4 = 0'], null], ['perder-la-solucion-cero', ['x^2 - 4 = 0'], null],
  ];
  for (const [id, args, esperado] of casos) {
    const a = args.map(x => (typeof x === 'string' && x.includes('=') ? P.leerEcuacion(x).valor : x));
    assert.equal(ver(E[id].fn(...a)), esperado, `${id}(${args.join(', ')})`);
  }
  const s = P.sistema('y = 2x + 1', '3x − 2y = −4');
  assert.equal(ver(E['sustitucion-sin-parentesis'].fn(s)), '5,11');
  assert.equal(ver(E['despejar-signo-sistema'].fn(s)), '−2/7,11/7');
  const s2 = P.sistema('2x + 3y = 12', '3x − 2y = 5');
  assert.equal(ver(E['despejar-sin-dividir'].fn(s2)), '29/7,26/7');
  assert.equal(ver(E['reduccion-sumar-constantes'].fn(s2)), '9/13,46/13');
  assert.equal(ver(E['sustitucion-sin-parentesis'].fn(s2)), null);
  for (const [id, e] of Object.entries(E)) {
    assert.ok(e.nombre.es && e.nombre.en && e.ejemplo && e.devuelve, id);
    assert.ok(/^[a-z0-9-]+$/.test(id), id);
  }
});

test('los errores típicos nunca dan la respuesta buena (3000 ítems generados)', () => {
  const E = P.ERRORES_TIPICOS;
  const porDevuelve = d => Object.entries(E).filter(([, e]) => e.devuelve === d).map(([id]) => id);
  const rng = crearRng(99);
  let aplicados = 0;
  for (let i = 0; i < N; i++) {
    // Ecuaciones de primer y segundo grado.
    const q1 = P.generarPrimerGrado(rng, { forma: rng.elegir(['simple', 'parentesis', 'denominadores', 'mixta']), solucion: rng.elegir(['entera', 'fraccion']) }).ecuacion;
    const q2 = P.generarSegundoGrado(rng, { forma: rng.elegir(['completa', 'sin-b', 'sin-c']), soluciones: rng.elegir(['enteras', 'fracciones']) }).ecuacion;
    for (const q of [q1, q2]) for (const id of porDevuelve('resultado')) {
      const v = E[id].fn(q);
      if (v === null) continue;
      aplicados++;
      assert.ok(!P.mismoResultado(v, q.resolver()), `${id} da lo bueno en ${q.aTexto()}`);
    }
    // Sistemas.
    const s = P.generarSistema(rng, { forma: rng.elegir(['general', 'una-despejada', 'opuestos', 'parentesis']) }).sistema;
    for (const id of porDevuelve('par')) {
      const v = E[id].fn(s);
      if (v === null) continue;
      aplicados++;
      assert.ok(!s.esSolucion(v), `${id} da lo bueno en ${s.aTexto()}`);
    }
    // Polinomios: (u + v)², restas, distributiva, monomios, factor común.
    const u = P.monomio(rng.entero(1, 5), { x: rng.entero(1, 2) }), w = P.monomio(rng.entero(-9, 9) || 1, rng.azar() < 0.3 ? { x: 1 } : {});
    const p = polAzar(rng, { fracciones: false }), qq = polAzar(rng, { fracciones: false });
    const llamadas = [
      ['cuadrado-sin-doble-producto', u, w], ['doble-producto-sin-2', u, w], ['signo-doble-producto', u, w], ['cuadrado-negativo', u, w], ['coeficiente-sin-elevar', u, w],
      ['restar-solo-el-primero', p, qq], ['restar-sumando', p, qq], ['distributiva-solo-primero', w, qq], ['distributiva-signo', w, qq], ['producto-sin-cruzados', p, qq],
    ];
    const buenas = {
      'cuadrado-sin-doble-producto': () => u.sumar(w).potencia(2), 'doble-producto-sin-2': () => u.sumar(w).potencia(2), 'signo-doble-producto': () => u.sumar(w).potencia(2),
      'cuadrado-negativo': () => u.sumar(w).potencia(2), 'coeficiente-sin-elevar': () => u.sumar(w).potencia(2), 'restar-solo-el-primero': () => p.restar(qq), 'restar-sumando': () => p.restar(qq),
      'distributiva-solo-primero': () => qq.multiplicar(w), 'distributiva-signo': () => qq.multiplicar(w), 'producto-sin-cruzados': () => p.multiplicar(qq),
    };
    for (const [id, ...args] of llamadas) {
      const v = E[id].fn(...args);
      if (v === null) continue;
      aplicados++;
      assert.ok(!v.equals(buenas[id]()), `${id} da lo bueno`);
    }
    const fc = p.factorComun();
    for (const id of porDevuelve('factorizacion')) {
      const v = E[id].fn(p);
      if (v === null) continue;
      aplicados++;
      assert.ok(!P.mismaRespuesta(v, fc), `${id} da lo bueno en ${p.aTexto()}`);
      assert.ok(!P.revisarFactorComun(p, v.factor, v.cociente).completo, `${id} pasa por completo`);
    }
  }
  assert.ok(aplicados > 10 * N, `pocos errores aplicables: ${aplicados}`);
});

test('distractores: sin la buena, sin las válidas, sin dos iguales', () => {
  const bien = pol('x^2 - 6x + 9');
  const d = P.distractores([['cuadrado-sin-doble-producto', 'x', -3], ['signo-doble-producto', 'x', -3], ['cuadrado-negativo', 'x', -3], ['doble-producto-sin-2', 'x', -3], ['cuadrado-sin-doble-producto', 'x', 3]], bien);
  assert.deepEqual(d.map(x => x.valor.aTexto()), ['x² + 9', 'x² + 6x + 9', 'x² − 6x − 9', 'x² − 3x + 9']);
  assert.equal(d[0].error, 'cuadrado-sin-doble-producto');
  assert.ok(!P.hayEquivalentes([bien, ...d.map(x => x.valor)]));
  const q = P.leerEcuacion('2x^2 - 5x + 2 = 0').valor;
  const d2 = P.distractores([['formula-entre-a', q], ['formula-entre-2', q], ['formula-sin-menos-b', q]], q.resolver());
  assert.equal(d2.length, 2, 'entre a y entre 2 son lo mismo si a = 2');
  const d3 = P.distractores([['restar-sumando', 'x', 'x']], P.P0, { validas: [pol('2x')] });
  assert.equal(d3.length, 0);
  assert.throws(() => P.distractores([['no-existe']], bien));
  assert.ok(P.mismaRespuesta({ factor: pol('2x'), cociente: pol('3x - 2') }, { factor: pol('-2x'), cociente: pol('-3x + 2') }));
  assert.ok(!P.mismaRespuesta({ factor: pol('x'), cociente: pol('6x - 4') }, { factor: pol('2x'), cociente: pol('3x - 2') }));
  assert.ok(P.mismaRespuesta('2(x + 3)', '2x + 6') && P.mismaRespuesta(F(6, 4), F(3, 2)) && P.mismaRespuesta({ x: 1, y: F(2) }, { y: 2, x: 1 }));
  assert.ok(Object.keys(P.NO_ES_ERROR).length >= 5);
});

// ─── Figuras ───────────────────────────────────────────────────────────────────

function svgBien(r, que) {
  const s = r.svg;
  assert.ok(/^<svg [^>]*viewBox="0 0 360 \d+"[^>]*role="img"[^>]*aria-label="[^"]+"/.test(s), `${que}: cabecera`);
  assert.ok(!/NaN|undefined|Infinity|null/.test(s), `${que}: NaN o undefined en el SVG`);
  const pila = [];
  for (const m of s.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
    if (m[3]) continue;
    if (m[1]) assert.equal(pila.pop(), m[2], `${que}: etiquetas sin cerrar`);
    else pila.push(m[2]);
  }
  assert.equal(pila.length, 0, `${que}: etiquetas sin cerrar`);
  const H = Number(r.viewBox.split(' ')[3]);
  for (const t of r.rotulos) assert.ok(t.x >= 0 && t.x + t.ancho <= 360 && t.y >= 0 && t.y + t.alto <= H, `${que}: «${t.texto}» se sale`);
  for (let i = 0; i < r.rotulos.length; i++) for (let j = i + 1; j < r.rotulos.length; j++) {
    const a = r.rotulos[i], b = r.rotulos[j];
    const pisa = a.x < b.x + b.ancho && b.x < a.x + a.ancho && a.y < b.y + b.alto && b.y < a.y + a.alto;
    assert.ok(!pisa, `${que}: «${a.texto}» pisa a «${b.texto}»`);
  }
  // A 375 px de ancho, los rótulos miden 12 px o más.
  for (const m of s.matchAll(/font-size="(\d+)"/g)) assert.ok(Number(m[1]) * 375 / 360 >= 12, `${que}: letra pequeña`);
}

test('modeloDeAreas: casos a mano', () => {
  const m = P.modeloDeAreas({ filas: 'x + 3', columnas: 'x + 3' });
  svgBien(m, '(x + 3)²');
  assert.equal(m.datos.aEscala, true);
  assert.equal(m.datos.producto.aTexto(), 'x² + 6x + 9');
  assert.deepEqual(m.celdas.map(c => c.texto), ['x²', '3x', '3x', '9']);
  assert.match(m.alt, /^Un cuadrado partido en 4 partes/);
  // A escala: el lado de 3 mide 3/2,5 del de x.
  const [c00, c01] = m.celdas;
  assert.ok(m.datos.longitudLetra > 3 && Math.abs(c01.ancho / c00.ancho - 3 / m.datos.longitudLetra) < 1e-9, 'x más largo que 3, y a escala');
  assert.equal(P.modeloDeAreas({ filas: 'x + 1', columnas: 'x + 9' }).datos.aEscala, false, 'no cabe a escala: tabla');
  assert.ok(Math.abs(P.modeloDeAreas({ filas: 'x + 1', columnas: 'x + 2', longitudLetra: 4 }).celdas[1].ancho / P.modeloDeAreas({ filas: 'x + 1', columnas: 'x + 2', longitudLetra: 4 }).celdas[0].ancho - 2 / 4) < 1e-9);
  const t = P.modeloDeAreas({ filas: '2x - 1', columnas: 'x^2 + 3x - 4', ocultar: [[0, 1]] });
  svgBien(t, 'tabla');
  assert.equal(t.datos.aEscala, false);
  assert.match(t.alt, /^Una tabla partida en 6 partes/);
  assert.ok(t.celdas.find(c => c.i === 0 && c.j === 1).texto === '?' && !t.svg.includes('>6x²<'));
  assert.ok(t.datos.celdas[0][1].equals(pol('6x^2')));
  assert.throws(() => P.modeloDeAreas({ filas: 'x - 1', columnas: 'x', aEscala: true }), e => e.codigo === 'no-a-escala');
  assert.throws(() => P.modeloDeAreas({ filas: 'x', columnas: 'x', ocultar: [[1, 0]] }), e => e.codigo === 'ocultar');
  assert.throws(() => P.modeloDeAreas({ filas: 'x + 1 + x^2 + x^3 + x^4', columnas: 'x' }), e => e.codigo === 'terminos');
  assert.throws(() => P.modeloDeAreas({ filas: 'x + 3', columnas: 'x + 3', oculto: ['x + 3'] }), e => e.codigo === 'alt-da-respuesta');
  assert.ok(P.modeloDeAreas({ filas: 'x + 3', columnas: 'x + 3', alt: { es: 'Otro', en: 'Other' } }).alt === 'Otro');
  assert.match(P.modeloDeAreas({ filas: 'x + 3', columnas: 'x + 3', idioma: 'en' }).alt, /^A square split into 4 parts/);
});

test('modeloDeAreas: 3000 productos al azar caben, a escala cuando se puede, y el alt no da el producto', () => {
  const rng = crearRng(375);
  let aEscala = 0;
  for (let i = 0; i < N; i++) {
    const factor = () => {
      const ts = [];
      for (let k = rng.entero(1, 3); k > 0; k--) ts.push(P.monomio(rng.azar() < 0.7 ? rng.entero(1, 9) : rng.entero(-9, -1), rng.azar() < 0.5 ? { x: rng.entero(1, 2) } : {}));
      const p = ts.reduce((a, b) => a.sumar(b), P.P0);
      return p.esCero() ? P.variable('x').sumar(P.polinomio(2)) : p;
    };
    const filas = factor(), columnas = factor();
    const r = P.modeloDeAreas({ filas, columnas, idioma: rng.elegir(['es', 'en']) });
    svgBien(r, `${filas.aTexto()} por ${columnas.aTexto()}`);
    assert.ok(r.datos.producto.equals(filas.multiplicar(columnas)));
    for (const c of r.celdas) {
      assert.ok(c.valor.equals(r.datos.filas[c.i].multiplicar(r.datos.columnas[c.j])), 'celda');
      if (c.texto) assert.ok(P.anchoTexto(c.texto) + 6 <= c.ancho + 1e-9, `«${c.texto}» no cabe en su celda`);
    }
    if (r.datos.aEscala) aEscala++;
    if (r.datos.producto.numeroDeTerminos() > 1 && !filas.equals(1) && !columnas.equals(1)) assert.ok(!r.alt.includes(r.datos.producto.aTexto()), `el alt da el producto: ${r.alt}`);
  }
  assert.ok(aEscala > N / 20, `pocas a escala: ${aEscala}`);
});

test('patron: los cuadrados son a·n + b, caben y se cuentan', () => {
  for (let a = 1; a <= 4; a++) for (let b = 0; b <= 5; b++) for (const figuras of [[1, 2, 3], [1, 2, 3, 4], [2, 3, 4, 5], [1, 3, 5, 7]]) {
    if ((a + b) * 10 > 220) continue;
    let r;
    try { r = P.patron({ a, b, figuras }); } catch (e) { assert.equal(e.codigo, 'no-cabe'); continue; }
    svgBien(r, `patrón ${a}n + ${b}`);
    const grupos = [...r.svg.matchAll(/<g class="figura" data-n="(\d+)">(.*?)<\/g>/g)];
    assert.equal(grupos.length, figuras.length);
    for (const g of grupos) assert.equal([...g[2].matchAll(/class="cuadro"/g)].length, a * Number(g[1]) + b);
    assert.ok(r.datos.terminoGeneral.equals(P.desdeCoeficientes([a, b], 'n')));
    assert.ok(r.lado >= 10);
  }
  assert.throws(() => P.patron({ a: 0, b: 1 }));
  assert.throws(() => P.patron({ a: 2, b: 1, figuras: [1, 2, 3, 4, 5, 6] }));
  assert.throws(() => P.patron({ a: 2, b: 1, oculto: ['5 cuadrados'] }), e => e.codigo === 'alt-da-respuesta');
  assert.ok(!P.patron({ a: 2, b: 1 }).alt.includes('2n'));
  assert.ok(!P.patron({ a: 2, b: 1, resaltar: false }).svg.includes('#f2c36b'));
});

// ─── Huella ────────────────────────────────────────────────────────────────────

test('huellaCaso: lo mismo por valor da la misma; lo distinto, otra', () => {
  const h = P.huellaCaso, e = t => P.leerEcuacion(t).valor;
  assert.equal(h('ec', e('2(x + 3) = 10')), h('ec', e('2x + 6 = 10')));
  assert.equal(h('ec', e('x + 3 = 5')), h('ec', e('5 = x + 3')));
  assert.equal(h('ec', e('x/2 = 3')), h('ec', e('x = 6')));
  assert.notEqual(h('ec', e('x + 3 = 5')), h('ec', e('x + 3 = 6')));
  assert.equal(h('s', P.sistema('x + y = 3', 'x − y = 1')), h('s', P.sistema('x − y = 1', 'y + x = 3')));
  assert.equal(h('p', pol('(x + 1)^2')), h('p', pol('x^2 + 2x + 1')));
  assert.equal(h('sol', [F(1), F(-2)]), h('sol', [F(-2), F(1)]));
  assert.equal(h('r', P.resultado([1, -2])), h('r', P.resultado([-2, 1])));
  assert.notEqual(h('p', pol('x + 1')), h('q', pol('x + 1')));
  assert.match(h('p', pol('x')), /^[0-9a-z]+$/);
});
