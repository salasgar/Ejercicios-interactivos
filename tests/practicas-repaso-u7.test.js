// Banco de la unidad 7 de «Repaso de todo»: por fuerza bruta y APARTE del generador. Cada ítem se lee del
// texto que ve el alumno (en los dos idiomas), se resuelve aquí y se compara por VALOR: la buena es la
// buena y cada falsa es falsa. También las cotas de realismo de cada contexto.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { enIdioma, plano } from '../practicas/repaso/comun.js';
import { PREGUNTAS, SITUACIONES_REPASO, TRABAJOS, PRENDAS, CAROS, COMPRAS, GRUPOS } from '../practicas/repaso/banco/u7.js';

const SEMILLAS = 1500;
const TOL = 1e-9;
const cerca = (a, b) => Math.abs(a - b) <= TOL * Math.max(1, Math.abs(a), Math.abs(b));

/** El texto sin espacios de millares, con el punto decimal: «600 000 m» → «600000 m»; «12,00 €» → «12.00 €». */
function limpio(texto, idioma) {
  let s = plano(texto).replace(/(\d)\u202f(?=\d)/g, '$1');
  // `plano` junta los blancos (también el espacio fino): un número de cinco cifras o más queda «600 000».
  while (/\d \d{3}(?!\d)/.test(s)) s = s.replace(/(\d) (\d{3})(?!\d)/g, '$1$2');
  if (idioma === 'es') s = s.replace(/(\d),(\d)/g, '$1.$2');
  return s;
}
const numeros = s => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);

const BASE = { km: ['longitud', 1000], m: ['longitud', 1], cm: ['longitud', 0.01], mm: ['longitud', 0.001], kg: ['masa', 1000], g: ['masa', 1], L: ['capacidad', 1], mL: ['capacidad', 0.001], h: ['tiempo', 60], min: ['tiempo', 1] };
/** El valor de una opción en la unidad base: 20 % → 0,2; 3 h 15 min → 195 min; 3/4 → 0,75; €12.00 → 12. */
function valor(s) {
  let m;
  if ((m = /^(\d+) h (\d+) min$/.exec(s))) return { que: 'tiempo', v: 60 * m[1] + Number(m[2]) };
  if ((m = /^(\d+)\/(\d+)$/.exec(s))) return { que: 'numero', v: m[1] / m[2] };
  if ((m = /^([\d.]+) ?%$/.exec(s))) return { que: 'numero', v: m[1] / 100 };
  if ((m = /^(?:€([\d.]+)|([\d.]+) €)$/.exec(s))) return { que: 'dinero', v: Number(m[1] ?? m[2]) };
  if ((m = /^([\d.]+) (días?|days?|horas?|hours?)$/.exec(s))) return { que: /^(d)/.test(m[2]) ? 'dias' : 'horas', v: Number(m[1]) };
  if ((m = /^([\d.]+) (\w+)$/.exec(s))) { const [que, k] = BASE[m[2]]; return { que, v: m[1] * k }; }
  assert.match(s, /^[\d.]+$/, `no sé leer «${s}»`);
  return { que: 'numero', v: Number(s) };
}

/** Recorre SEMILLAS ítems de la plantilla en los dos idiomas: `resuelve(texto, cuenta, idioma)` da el valor bueno. */
function comprobar(id, resuelve, extra = () => {}) {
  test(`${id}: la buena es la buena y las falsas son falsas`, () => {
    const p = PREGUNTAS.find(q => q.id === id);
    for (let k = 1; k <= SEMILLAS; k++) {
      const item = p.generar(crearRng(k * 7919));
      for (const idioma of ['es', 'en']) {
        const t = x => limpio(enIdioma(x, idioma), idioma);
        const enun = t(item.enunciado), cuenta = t(item.cuenta ?? '');
        const bien = resuelve(enun, cuenta, idioma);
        const donde = `${enun} ${cuenta}`;
        if (item.tipo === 'numero') assert.ok(cerca(item.respuesta, bien), `${donde}: ${item.respuesta} ≠ ${bien}`);
        else {
          const vs = item.opciones.map(o => valor(t(o.texto)));
          item.opciones.forEach((o, i) => {
            assert.equal(vs[i].que, vs[0].que, `opciones de la misma clase: ${donde}`);
            assert.equal(cerca(vs[i].v, bien), o.correcta, `${donde}: ${t(o.texto)} (sale ${bien})`);
            for (let j = 0; j < i; j++) assert.ok(!cerca(vs[i].v, vs[j].v), `dos opciones que valen lo mismo: ${donde} — ${t(o.texto)}`);
            assert.ok(vs[i].v > 0, donde);
          });
        }
        // Toda igualdad «a · b = c», «a : b = c», «a + b = c», «a − b = c» de la solución y de los porqués es cierta.
        for (const x of [item.solucion, ...(item.opciones ?? []).map(o => o.porque ?? '')]) {
          const s = t(x).replace(/€(?=\d)/g, '').replace(/ €/g, '');
          for (const [todo, a, op, b, c] of s.matchAll(/(\d+(?:\.\d+)?) ([·:+−]) (\d+(?:\.\d+)?) = (\d+(?:\.\d+)?)/g)) {
            const r = { '·': a * b, ':': a / b, '+': Number(a) + Number(b), '−': a - b }[op];
            assert.ok(cerca(r, Number(c)), `cuenta falsa «${todo}» en: ${s}`);
          }
        }
        extra({ item, enun, cuenta, bien, idioma, donde });
      }
    }
  });
}

test('u7-directa-inversa-o-ninguna: la clase sale de los números y cada situación aparece', () => {
  const p = PREGUNTAS.find(q => q.id === 'u7-directa-inversa-o-ninguna');
  const vistas = new Set();
  for (let k = 1; k <= SEMILLAS; k++) {
    const item = p.generar(crearRng(k * 7919));
    const s = SITUACIONES_REPASO.find(x => item.enunciado.es.startsWith(x.cond.es) && item.enunciado.es.includes(x.x.es));
    vistas.add(s.id);
    const [x1, y1, x2, y2] = s.par;
    assert.equal(x2, 2 * x1);
    const clase = y2 === 2 * y1 ? 'Directa' : 2 * y2 === y1 ? 'Inversa' : 'Ninguna de las dos';
    assert.equal(item.opciones.find(o => o.correcta).texto.es, clase, s.id);
    assert.deepEqual(item.opciones.map(o => o.texto.es), ['Directa', 'Inversa', 'Ninguna de las dos']);
    assert.deepEqual(item.opciones.map(o => o.texto.en), ['Direct', 'Inverse', 'Neither']);
    assert.doesNotMatch(item.enunciado.es, /m²|cuadrados/, 'sin superficie');
  }
  assert.equal(vistas.size, SITUACIONES_REPASO.length);
});

comprobar('u7-directa-precio', s => { const [a, total, c] = numeros(s); return total / a * c; }, ({ enun, bien, idioma }) => {
  if (idioma !== 'es') return;
  const [a, total, c] = numeros(enun), k = COMPRAS.find(x => enun.includes(x.es[1]));
  assert.ok(total / a >= k.precio[0] && total / a <= k.precio[1] && c !== a && bien <= 100);
});

comprobar('u7-inversa-tiempo', s => { const [x, y, c] = numeros(s); return x * y / c; }, ({ enun, bien, idioma }) => {
  if (idioma !== 'es') return;
  const caballos = enun.includes('caballos'), ns = numeros(enun);
  const [t, a] = caballos ? ns : [ns[1], ns[0]], c = ns[2];
  const k = TRABAJOS.find(x => enun.includes(x.quien.es));
  assert.ok(Number.isInteger(bien) && a >= 2 && a <= 12 && c >= 2 && c <= 12, enun);
  assert.ok([t, bien].every(v => v >= k.t[0] && v <= k.t[1]), enun);
  assert.ok(k.t[1] <= (k.u.es[0] === 'hora' ? 24 : 30));
});

comprobar('u7-porcentaje-de-cabeza', (s, c) => { const [p, n] = numeros(c); return p * n / 100; }, ({ bien }) => assert.ok(Number.isInteger(bien)));

comprobar('u7-porcentaje-decimal-fraccion', (s, c) => {
  if (c) return numeros(c)[0] / numeros(c)[1];
  const n = numeros(s)[0];
  return s.includes('%') ? n / 100 : n;
}, ({ item, enun, cuenta, idioma }) => {
  // La forma de las opciones es la que se pide: o todas con %, o ninguna.
  const pide = !cuenta && enun.includes('%') ? 0 : item.opciones.length;
  assert.equal(item.opciones.filter(o => enIdioma(o.texto, idioma).includes('%')).length, pide);
});

comprobar('u7-precio-rebajado', s => { const [c, p] = numeros(s); return c * (100 - p) / 100; }, ({ enun, bien, idioma }) => {
  if (idioma !== 'es') return;
  const [c, p] = numeros(enun), k = PRENDAS.find(x => enun.startsWith(x.es));
  assert.ok(c >= k.precio[0] && c <= k.precio[1] && p >= 5 && p <= 70 && Number.isInteger(bien), enun);
});

comprobar('u7-hallar-el-total', s => { const [p, a] = numeros(s); return a * 100 / p; }, ({ bien }) => assert.ok(Number.isInteger(bien) && bien <= 120));

test('u7-sube-y-baja: el veredicto y el precio final, recalculados', () => {
  const p = PREGUNTAS.find(q => q.id === 'u7-sube-y-baja');
  const cuantos = { true: 0, false: 0 };
  for (let k = 1; k <= SEMILLAS; k++) {
    const item = p.generar(crearRng(k * 7919));
    for (const idioma of ['es', 'en']) {
      const s = limpio(enIdioma(item.enunciado, idioma), idioma), [c, p1, p2] = numeros(s);
      assert.equal(p1, p2);
      const sube = /Primero sube|goes up by.*then/.test(s) && !/First the price goes down/.test(s);
      const fin = sube ? c * (100 + p1) / 100 * (100 - p2) / 100 : c * (100 - p1) / 100 * (100 + p2) / 100;
      const dice = /menos que|less than/.test(s) ? fin < c : /más que|more than/.test(s) ? fin > c : cerca(fin, c);
      assert.equal(item.opciones[0].correcta, dice, s);
      const sol = limpio(enIdioma(item.solucion, idioma), idioma);
      assert.ok(numeros(sol).some(v => cerca(v, fin)), `${s} — ${sol}`);
      if (idioma === 'es') {
        cuantos[dice]++;
        const x = CAROS.find(y => s.startsWith(y.es));
        assert.ok(c >= 100 * x.precio[0] && c <= 100 * x.precio[1] && p1 <= 20, s);
      }
    }
  }
  assert.ok(cuantos.true > SEMILLAS * 0.35 && cuantos.false > SEMILLAS * 0.35, 'ni casi todo verdadero ni casi todo falso');
});

comprobar('u7-que-porcentaje', s => { const [T, a] = numeros(s); return a / T; }, ({ enun, bien, idioma }) => {
  if (idioma !== 'es') return;
  const [T, a] = numeros(enun);
  const k = GRUPOS.find(x => x.es(a, T) === enun);
  assert.ok(k.totales.includes(T) && a >= 2 && a < T && bien * 100 >= k.pct[0] - TOL && bien * 100 <= k.pct[1] + TOL, enun);
});

comprobar('u7-escala', s => { const [uno, n, cm] = numeros(s); assert.equal(uno, 1); return cm * n / 100; }, ({ enun, bien }) => {
  const [, n, cm] = numeros(enun);
  assert.ok(cm >= 2 && cm <= 30, enun);
  if (n <= 200) assert.ok(bien >= 2 && bien <= 10, `una habitación de ${bien} m`);
  else assert.ok(bien >= 2000 && bien <= 20000, `dos pueblos a ${bien} m`);
});

const UNIDAD = { kilómetros: 'km', kilometres: 'km', metros: 'm', metres: 'm', centímetros: 'cm', centimetres: 'cm', milímetros: 'mm', millimetres: 'mm', kilogramos: 'kg', kilograms: 'kg', gramos: 'g', grams: 'g', litros: 'L', litres: 'L', mililitros: 'mL', millilitres: 'mL' };
comprobar('u7-cambio-de-unidad', s => { const [, x, u] = /([\d.]+) (\w+)/.exec(s); return x * BASE[u][1]; }, ({ item, enun, idioma }) => {
  // Todas las opciones van en la unidad que se pide (nunca dos escrituras de la misma medida).
  const pide = UNIDAD[/(\S+)\.$/.exec(enun)[1]];
  assert.ok(pide, enun);
  for (const o of item.opciones) assert.equal(/ (\w+)$/.exec(limpio(enIdioma(o.texto, idioma), idioma))[1], pide, enun);
});

comprobar('u7-horas-decimales', s => {
  const m = /(\d+) h (\d+) min/.exec(s);
  return m ? 60 * m[1] + Number(m[2]) : 60 * numeros(s)[0];
}, ({ item, enun, idioma }) => {
  const forma = /decimal/.test(enun) ? /^[\d.]+ h$/ : /horas y|hours and/.test(enun) ? /^\d+ h \d+ min$/ : /^\d+ min$/;
  for (const o of item.opciones) assert.match(limpio(enIdioma(o.texto, idioma), idioma), forma, enun);
});

comprobar('u7-parte-del-total', s => {
  const [a, b] = numeros(s);
  return a / (a + b);
}, ({ enun, idioma }) => {
  const [a, b] = numeros(enun);
  assert.ok(a !== b && a + b <= 10);
  // Se pregunta por la primera de las dos partes.
  const m = idioma === 'es' ? /por cada \d+ (?:canicas |globos )?(\w+) hay .* son (\w+)\?$/.exec(enun) : /for every \d+ (\w+).* are (\w+)\?$/.exec(enun);
  assert.equal(m[1], m[2], enun);
});

comprobar('u7-reparto', s => {
  const m = /^(\S+) (?:y|and) (\S+) .*? (\d+) : (\d+): (\d+) \w+ (?:para|for) (\S+) (?:y|and) (\d+) (?:para|for) (\S+)\. .*?(?:recibe|does) (\S+?)(?: get)?\?$/.exec(s);
  assert.ok(m, s);
  const [, X, Y, p, q, p2, X2, q2, Y2, quien] = m;
  assert.deepEqual([X, Y, p, q], [X2, Y2, p2, q2], s);
  assert.notEqual(X, Y);
  return numeros(s)[0] * (quien === X ? p : q) / (Number(p) + Number(q));
}, ({ enun, bien }) => assert.ok(Number.isInteger(bien) && numeros(enun)[0] <= 70 && !/ y [IÍ]/.test(enun), enun));
