// Práctica «¿Qué movimiento es?» (PU2, tarea 267): 3000 ítems por ejercicio con semillas fijas. La imagen se
// recalcula a mano (fórmulas en coordenadas, sin geometria.js) y el tipo de movimiento se comprueba por dos
// caminos más (`tipoDeMovimiento` y la orientación por el área con signo). Ningún caso reservado sale; la
// variedad no pasa del 10 % por clave; ningún texto lleva coordenadas, «×», «∠», «270°» ni un giro sin sentido.

import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import {
  girar, tipoDeMovimiento, ejesDeSimetria, tieneSimetriaDeGiro, relacion, movimiento, FIGURAS_ASIMETRICAS,
} from '../practicas/_comun/geometria.js';
import {
  generarQue, generarElige, generarDescribe, claveItem, erroresQue, erroresElige, errorTraslacion, erroresTraslacion,
  errorGiro, erroresGiro, buenaGiro, OPCIONES_GIRO, TIPOS, huellaDe, esReservado, sinReservados, caja, aNumeros,
  construir, variante,
} from '../practicas/que-movimiento/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/que-movimiento/reserva.js';
import * as X from '../practicas/que-movimiento/textos.js';

const N = 3000;
const lote = (gen, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => gen(rng)); };
const QUE = lote(generarQue, 31), ELIGE = lote(generarElige, 32), DESC = lote(generarDescribe, 33);
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const area2 = v => v.reduce((s, p, i) => { const q = v[(i + 1) % v.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const mismos = (a, b) => a.length === b.length && a.every((p, i) => p[0] === b[i][0] && p[1] === b[i][1]);
const clavePuntos = v => JSON.stringify(v);
const num = f => f.num / f.den;
const aNum = v => v.map(([x, y]) => [num(x), num(y)]);

/** La imagen a mano: fórmulas en coordenadas, con el eje y hacia arriba. */
function imagenAMano(it) {
  const f = it.original;
  if (it.tipo === 'traslacion') return f.map(([x, y]) => [x + it.dx, y + it.dy]);
  if (it.tipo === 'giro') {
    const [cx, cy] = it.centro;
    if (it.angulo === 180) return f.map(([x, y]) => [2 * cx - x, 2 * cy - y]);
    if (it.sentido === 'horario') return f.map(([x, y]) => [cx + (y - cy), cy - (x - cx)]);
    return f.map(([x, y]) => [cx - (y - cy), cy + (x - cx)]);
  }
  const k = it.eje[1];
  return f.map(([x, y]) => (it.eje[0] === 'vertical' ? [2 * k - x, y] : [x, 2 * k - y]));
}
const solapan = (a, b) => {
  const [ax0, ax1, ay0, ay1] = [Math.min(...a.map(p => p[0])), Math.max(...a.map(p => p[0])), Math.min(...a.map(p => p[1])), Math.max(...a.map(p => p[1]))];
  const [bx0, bx1, by0, by1] = [Math.min(...b.map(p => p[0])), Math.max(...b.map(p => p[0])), Math.min(...b.map(p => p[1])), Math.max(...b.map(p => p[1]))];
  return ax0 < bx1 && bx0 < ax1 && ay0 < by1 && by0 < ay1;
};
const dentro = (v, ancho, alto) => v.every(([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x <= ancho && y >= 0 && y <= alto);

test('horario es el de las agujas del reloj en pantalla: la L con el palo hacia arriba, girada 90° horario por su esquina, lo deja hacia la derecha', () => {
  const L = [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]];
  // (x, y) → (y, −x) alrededor de (0, 0): el palo, que subía, apunta ahora a la derecha.
  const esperado = [[0, 0], [0, -2], [1, -2], [1, -1], [3, -1], [3, 0]];
  assert.deepEqual(aNum(girar(L, [0, 0], 90, 'horario')), esperado);
  const antes = aNum(girar(L, [0, 0], 90, 'antihorario'));
  assert.deepEqual(antes, [[0, 0], [0, 2], [-1, 2], [-1, 1], [-3, 1], [-3, 0]]);
});

test('las figuras no tienen ejes ni simetría de giro (calculado), en las ocho orientaciones', () => {
  for (const base of FIGURAS_ASIMETRICAS) {
    for (const k of [0, 1, 2, 3]) for (const e of [false, true]) {
      const v = variante(base.vertices, k, e);
      assert.equal(ejesDeSimetria(v).numero, 0, base.id);
      assert.ok(!tieneSimetriaDeGiro(v), base.id);
    }
  }
});

test('ejercicio 1: la imagen sale del movimiento, con enteros, cabe en 12 × 8 y no se monta (salvo el giro)', () => {
  for (const it of QUE) {
    assert.ok(dentro(it.original, 12, 8) && dentro(it.imagen, 12, 8), JSON.stringify(it));
    assert.equal(clavePuntos(it.imagen), clavePuntos(imagenAMano(it)), it.clave);
    if (it.tipo !== 'giro') assert.ok(!solapan(it.original, it.imagen), it.clave);
    assert.ok(ejesDeSimetria(it.original).numero === 0 && !tieneSimetriaDeGiro(it.original), it.clave);
    if (it.tipo === 'giro') {
      assert.ok([90, 180].includes(it.angulo));
      assert.equal(it.sentido, it.angulo === 180 ? null : it.sentido);
      if (it.angulo === 90) assert.ok(['horario', 'antihorario'].includes(it.sentido));
      const d2 = Math.min(...it.original.map(([x, y]) => (x - it.centro[0]) ** 2 + (y - it.centro[1]) ** 2));
      assert.ok(d2 <= 8, `centro lejos (${d2}): ${it.clave}`);
    }
  }
});

test('ejercicio 1: el tipo se confirma por dos caminos más (tipoDeMovimiento y orientación)', () => {
  for (const it of QUE) {
    const m = tipoDeMovimiento(it.original, it.imagen);
    assert.equal(m?.tipo, it.tipo, it.clave);
    const misma = Math.sign(area2(it.original)) === Math.sign(area2(it.imagen));
    assert.equal(misma, it.tipo !== 'simetria', it.clave);
    if (it.tipo === 'giro') assert.equal(m.angulo, it.angulo);
  }
});

test('ejercicio 1: un tercio de cada movimiento, un tercio de los giros de 180° y la simetría deja a menudo la imagen al lado', () => {
  for (const t of TIPOS) {
    const p = QUE.filter(it => it.tipo === t).length / N;
    assert.ok(p > 0.28 && p < 0.39, `${t}: ${p}`);
  }
  const giros = QUE.filter(it => it.tipo === 'giro');
  const p180 = giros.filter(it => it.angulo === 180).length / giros.length;
  assert.ok(p180 > 0.27 && p180 < 0.4, `180°: ${p180}`);
  assert.ok(giros.some(it => it.sentido === 'horario') && giros.some(it => it.sentido === 'antihorario'));
  const sim = QUE.filter(it => it.tipo === 'simetria');
  assert.ok(sim.filter(it => it.hueco <= 1).length / sim.length >= 1 / 3);
  assert.ok(sim.some(it => it.eje[0] === 'vertical') && sim.some(it => it.eje[0] === 'horizontal'));
});

test('ejercicio 1: cada error cae en un solo botón y el bueno no tiene error', () => {
  for (const it of QUE) {
    const e = erroresQue(it);
    assert.equal(e[TIPOS.indexOf(it.tipo)], null);
    const malos = e.filter(Boolean);
    assert.equal(malos.length, 2);
    assert.equal(new Set(malos).size, 2, it.clave);
  }
});

test('ejercicio 2: una traslación, un giro, una simetría y una figura que no es igual, todas distintas y en 6 × 6', () => {
  for (const it of ELIGE) {
    assert.deepEqual(it.candidatos.map(c => c.rol).sort(), ['giro', 'otra', 'simetria', 'traslacion']);
    assert.equal(it.candidatos[it.buena].rol, it.pedido);
    assert.ok(dentro(it.original, 6, 6), it.clave);
    for (const c of it.candidatos) {
      assert.ok(dentro(c.vertices, 6, 6), it.clave);
      const m = tipoDeMovimiento(it.original, c.vertices);
      if (c.rol === 'otra') {
        assert.equal(relacion(it.original, c.vertices) === 'congruentes', false, it.clave);
      } else {
        assert.equal(m?.tipo, c.rol === 'traslacion' ? 'traslacion' : c.rol === 'giro' ? 'giro' : 'simetria', `${it.clave} ${c.rol}`);
      }
      if (c.rol !== 'otra') assert.equal(Math.sign(area2(c.vertices)) === Math.sign(area2(it.original)), c.rol !== 'simetria', it.clave);
    }
    const formas = it.candidatos.map(c => {
      const mx = Math.min(...c.vertices.map(p => p[0])), my = Math.min(...c.vertices.map(p => p[1]));
      return clavePuntos(c.vertices.map(([x, y]) => [x - mx, y - my]));
    });
    assert.equal(new Set(formas).size, 4, `candidatas repetidas: ${it.clave}`);
  }
});

test('ejercicio 2: la pregunta nombra el tipo (sin ángulo ni eje) y cada error cae en una sola figura', () => {
  for (const it of ELIGE) {
    const e = erroresElige(it);
    assert.equal(e[it.buena], null);
    const malos = e.filter(Boolean);
    assert.equal(malos.length, 3);
    assert.equal(new Set(malos).size, 3, it.clave);
    assert.ok(malos.includes('no-congruente'));
    for (const idioma of ['es', 'en']) {
      const p = plano(X.enunciadoElige(it, idioma));
      assert.ok(p.includes(X.nombreMov(it.pedido, idioma)), p);
      assert.ok(!/\d+°|horario|clockwise|eje|axis/i.test(p), p);
    }
  }
});

test('ejercicio 3: (a) la traslación escrita da la imagen; (b) las tres opciones dan tres imágenes distintas', () => {
  const a = DESC.filter(it => it.sub === 'a'), b = DESC.filter(it => it.sub === 'b');
  assert.ok(a.length > N * 0.42 && b.length > N * 0.42);
  for (const it of a) {
    assert.ok(it.dx !== 0 || it.dy !== 0);
    assert.equal(clavePuntos(it.original.map(([x, y]) => [x + it.dx, y + it.dy])), clavePuntos(it.imagen), it.clave);
    assert.ok(dentro(it.imagen, 12, 8) && !solapan(it.original, it.imagen), it.clave);
    assert.equal(errorTraslacion(it, it.dx, it.dy), null);
    assert.equal(tipoDeMovimiento(it.original, it.imagen)?.tipo, 'traslacion');
  }
  assert.ok(a.some(it => it.dx === 0) && a.some(it => it.dy === 0));
  assert.ok(a.filter(it => it.dx === 0).length / a.length < 0.3);
  for (const it of b) {
    const imgs = OPCIONES_GIRO.map(op => {
      const [ang, sent] = op === '180' ? [180, null] : [90, op.split('-')[1]];
      return clavePuntos(aNum(girar(it.original, it.centro, ang, sent)));
    });
    assert.equal(new Set(imgs).size, 3, it.clave);
    assert.equal(imgs[OPCIONES_GIRO.indexOf(buenaGiro(it))], clavePuntos(it.imagen), it.clave);
    assert.equal(clavePuntos(it.imagen), clavePuntos(imagenAMano(it)));
    assert.ok(dentro(it.imagen, 12, 8));
  }
  assert.ok(b.some(it => it.angulo === 180) && b.some(it => it.sentido === 'horario') && b.some(it => it.sentido === 'antihorario'));
});

test('ejercicio 3: los errores se reconocen y cada opción del giro tiene un error distinto', () => {
  for (const it of DESC) {
    if (it.sub === 'a') {
      for (const e of erroresTraslacion(it)) assert.equal(errorTraslacion(it, e.dxa, e.dya), e.id, `${it.clave} ${e.id}`);
      assert.ok(erroresTraslacion(it).length >= 2);
      assert.notEqual(errorTraslacion(it, it.dx + 17, it.dy), null);
    } else {
      const e = erroresGiro(it);
      assert.equal(e[OPCIONES_GIRO.indexOf(buenaGiro(it))], null);
      const malos = e.filter(Boolean);
      assert.equal(new Set(malos).size, 2, it.clave);
      assert.equal(errorGiro(it, buenaGiro(it)), null);
    }
  }
});

test('ningún caso reservado sale y ninguna clave pasa del 10 %', () => {
  for (const items of [QUE, ELIGE, DESC]) {
    assert.ok(items.every(it => !esReservado(it)));
    const cuenta = new Map();
    for (const it of items) cuenta.set(claveItem(it), (cuenta.get(claveItem(it)) ?? 0) + 1);
    assert.ok(Math.max(...cuenta.values()) / N <= 0.1);
    assert.ok(cuenta.size >= 100);
  }
});

test('el centro de todo giro es un vértice de F', () => {
  for (const it of [...QUE, ...DESC].filter(i => i.tipo === 'giro')) {
    assert.ok(it.original.some(([x, y]) => x === it.centro[0] && y === it.centro[1]));
  }
});

test('un caso reservado (hoja o examen) no sale nunca', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const rng = crearRng(77);
  const probe = generarQue(rng);
  const huella = huellaDe(probe);
  const antes = HUELLAS_EXAMEN.size;
  HUELLAS_EXAMEN.add(huella);
  try {
    assert.ok(esReservado(probe));
    const g = sinReservados(r => (r.azar() < 0.5 ? probe : construir(r, 'traslacion')));
    const r2 = crearRng(78);
    for (let i = 0; i < 300; i++) assert.notEqual(g(r2).clave, probe.clave);
  } finally { HUELLAS_EXAMEN.delete(huella); }
  assert.equal(HUELLAS_EXAMEN.size, antes);
});

test('los textos: sin coordenadas, ×, ∠, trapezoid, 270°, NaN ni undefined, y todo giro de 90° dice su sentido', () => {
  const malo = /×|∠|trapezoid|270|NaN|undefined|\[object|\(\s*-?\d+\s*[,;]\s*-?\d+\s*\)/;
  const sana = (html, ctx) => {
    const p = plano(html);
    assert.ok(!malo.test(p), `${ctx}: ${p}`);
    for (const m of p.matchAll(/90\s?[°º]/g)) {
      assert.ok(/horario|clockwise|anticlockwise/i.test(p.slice(m.index, m.index + 60)), `${ctx}: «90°» sin sentido en ${p}`);
    }
    assert.ok(!/\bº\b/.test(p.replace(/90º|180º/g, '')));
  };
  const cada = (items, n) => items.filter((_, i) => i % n === 0);
  for (const idioma of ['es', 'en']) {
    for (const it of cada(QUE, 15)) {
      sana(X.enunciadoQue(it, idioma), 'enunciado 1');
      sana(X.explicaQue(it, idioma), 'explica 1');
      erroresQue(it).forEach((e, i) => { if (e) sana(X.feedbackQue(it, TIPOS[i], e, idioma), `fb 1 ${e}`); });
    }
    for (const it of cada(ELIGE, 15)) {
      sana(X.enunciadoElige(it, idioma), 'enunciado 2');
      sana(X.explicaElige(it, idioma), 'explica 2');
      erroresElige(it).forEach((e, i) => { if (e) sana(X.feedbackElige(it, i, idioma), `fb 2 ${e}`); });
    }
    for (const it of cada(DESC, 15)) {
      sana(X.enunciadoDescribe(it, idioma), 'enunciado 3');
      sana(X.explicaDescribe(it, idioma), 'explica 3');
      if (it.sub === 'a') for (const e of erroresTraslacion(it)) sana(X.feedbackTraslacion(it, e.dxa, e.dya, e.id, idioma), `fb 3a ${e.id}`);
      else OPCIONES_GIRO.forEach(op => { const e = errorGiro(it, op); if (e) sana(X.feedbackGiro(it, op, e, idioma), `fb 3b ${e}`); });
    }
    for (const k of ['que', 'elige', 'describe']) sana(X.INTRO[k][idioma], `intro ${k} ${idioma}`);
  }
});

test('los textos alternativos de las figuras no dan el movimiento ni su sentido', () => {
  const dicen = /traslaci|giro|simetr|rotation|translation|reflection|horario|clockwise|180|90|vector|eje|axis|centro|centre/i;
  for (const it of [...QUE.slice(0, 200), ...DESC.filter(d => d.sub === 'a').slice(0, 100)]) {
    const r = movimiento({
      tipo: it.tipo, vertices: it.original, mostrarAyuda: false,
      ...(it.tipo === 'traslacion' ? { dx: it.dx, dy: it.dy } : it.tipo === 'giro' ? { centro: it.centro, angulo: it.angulo, sentido: it.sentido } : { eje: it.eje }),
    });
    const alts = [r.alt, ...Object.values(r.alts ?? {})].flat().map(a => (typeof a === 'string' ? a : JSON.stringify(a)));
    for (const a of alts) assert.ok(!dicen.test(a), a);
  }
  const svgs = [X.enunciadoQue(QUE[0], 'es'), X.enunciadoElige(ELIGE[0], 'es'), X.enunciadoDescribe(DESC.find(d => d.sub === 'b'), 'es')];
  for (const s of svgs) for (const m of s.matchAll(/aria-label="([^"]*)"/g)) assert.ok(!dicen.test(m[1].replace(/Cuadrícula/, '')), m[1]);
});

test('detalles: variantes y figuras son enteros, la imagen original no se toca y los nombres de los movimientos no cambian', () => {
  assert.deepEqual(aNumeros([[{ num: 3, den: 1 }, { num: 4, den: 2 }]]), [[3, 2]]);
  assert.deepEqual(caja([[0, 0], [3, 5]]), [3, 5]);
  assert.equal(X.nombreMov('giro', 'en'), 'rotation');
  assert.equal(X.nombreMov('simetria', 'en'), 'reflection');
  assert.equal(X.GIRO['90-antihorario'].en, '90° anticlockwise');
});

test('feedback de los ej. 1 y 3b: tras los dos puntos no va una frase con mayúscula (revisión de la app, 23-12)', () => {
  const plano = h => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  for (const idioma of ['es', 'en']) {
    for (const it of lote(generarQue, 61, 400)) erroresQue(it).forEach((e, i) => {
      if (e) { const t = plano(X.feedbackQue(it, TIPOS[i], e, idioma)); assert.doesNotMatch(t, /^[^.]*: (Aquí|Un |Here|A |In )/, t); }
    });
    for (const it of lote(generarDescribe, 62, 400).filter(x => x.sub !== 'a')) OPCIONES_GIRO.forEach(op => {
      const e = errorGiro(it, op);
      if (e) { const t = plano(X.feedbackGiro(it, op, e, idioma)); assert.doesNotMatch(t, /^[^.]*: (Media|Es un|Un cuarto|A half|It is|A quarter)/, t); }
    });
  }
});

test('que-movimiento · index.html carga su estilos.css (no lo cargaba: revisión de la app, 23-12)', () => {
  const html = readFileSync(new URL('../practicas/que-movimiento/index.html', import.meta.url), 'utf8');
  assert.match(html, /<link rel="stylesheet" href="\.\/estilos\.css">/);
});

test('la pareja del ejercicio B2 del banco de la U8 no sale (giro de 180° del triángulo escaleno; publicación, 297)', () => {
  // Sin apartarla salía en el 0,4 % de los ítems del ej. 1 y en el 0,6 % de los del 3 (cotejo de la 297, por la pareja
  // F → F′ normalizada). Las claves de CASOS_HOJA tienen que ser claves que la práctica puede generar.
  assert.equal(CASOS_HOJA.length, 16);
  const rng = crearRng(2971);
  const vistas = new Set();
  for (let i = 0; i < 60000 && vistas.size < 16; i++) {
    const it = construir(rng, 'giro', { angulo: 180 });
    for (const c of CASOS_HOJA) { if (c.clave === it.clave) vistas.add(c.clave); if (c.clave === `b|${it.clave}`) vistas.add(c.clave); }
  }
  assert.equal(vistas.size, 16, 'alguna clave apartada no es de las que genera la práctica');
  for (const it of [...QUE, ...DESC]) assert.ok(!CASOS_HOJA.some(c => c.clave === it.clave), it.clave);
});
