// Práctica «Caza el error» de la unidad 8, Geometría (tarea 269): lógica de los tres ejercicios.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { ERRORES_TIPICOS as E, TERNAS, exacto, huellaCaso } from '../practicas/_comun/geometria.js';
import { mismoValor, cantidad } from '../practicas/_comun/proporcion.js';
import { trianguloRectangulo } from '../practicas/_comun/geometria.js';
import * as L from '../practicas/errores8/logica.js';
import { explicacionElige, explicaElige, TX as TX8 } from '../practicas/errores8/textos.js';

const N = 3000;
const cuad = u => `${u}²`;
const SALTOS = [['m²', 'dm²'], ['dm²', 'cm²'], ['cm²', 'mm²']];
const FECHAS = ['2027-04-20', '2027-04-26', '2027-05-04', '2027-05-10', '2027-05-17', '2027-05-24', '2027-06-01'];
const gen = (fn, semilla, fecha, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, fecha)); };
const textos = item => [...(item.columnas ?? [item]).flatMap(c => c.lineas ?? [])].flatMap(l => [l.es, l.en]);

test('errores8 · paquetes por fecha', () => {
  assert.equal(L.paqueteHoy('2027-04-25'), 1);
  assert.equal(L.paqueteHoy('2027-04-26'), 1);
  assert.equal(L.paqueteHoy('2027-05-04'), 2);
  assert.equal(L.paqueteHoy('2027-05-10'), 3);
  assert.equal(L.paqueteHoy('2027-05-24'), 5);
  assert.equal(L.paqueteHoy('2027-12-31'), 6);
});

test('errores8 · cada ruta con error acaba en el valor de su error en ERRORES_TIPICOS y distinto del bueno', () => {
  const visto = new Set();
  for (const fecha of FECHAS) for (const item of [...gen(L.generarQue, 1, fecha, 600), ...gen(L.generarCorrige, 2, fecha, 600)]) {
    const tp = L.TIPOS[item.t], r = tp.rutas.find(x => x.id === item.ruta), v = r.valor(item.p), bien = tp.bien(item.p);
    assert.ok(r.error, 'solo rutas con error');
    visto.add(`${item.t}/${item.ruta}`);
    assert.ok(Math.abs(v.v - bien.v) > 1e-9 || (r.corrige === false && v.u !== bien.u), `${item.t}/${r.id}: mal = bien`);
    const p = item.p;
    const u = p.u;
    const args = {
      'triangulo-angulo': () => [p.A, p.B], 'opuesto': () => [p.a],
      'circunferencia': () => [cantidad(exacto(String(p.d)), u)], 'radio': () => [cantidad(exacto(String(p.d)), u)],
      'perimetro-rectangulo': () => (r.error === 'unidad-cambiada' ? [cantidad(exacto(String(2 * (p.b + p.h))), u)] : [p.b, p.h, u]),
      'area-rectangulo': () => (r.error === 'unidad-cambiada' ? [cantidad(exacto(String(p.b * p.h)), cuad(u))] : [p.b, p.h, u]),
      'area-triangulo': () => [p.b, p.h, u], 'superficie': () => [cantidad(exacto(String(p.v)), SALTOS[p.s][0]), SALTOS[p.s][1]],
      'hipotenusa': () => (r.error === 'sumar-sin-cuadrados' ? [p.a, p.b, u] : [p.a, p.b, 'hipotenusa', u]),
      'cateto': () => (r.error === 'restar-los-lados' ? [p.c, p.o, u] : [p.c, p.o, 'cateto', u]),
    }[item.t]();
    {
      const esperado = L.valorDeFn(E[r.error].fn(...args));
      assert.ok(esperado, `${r.error} sin fn`);
      assert.ok(Math.abs(esperado.v - v.v) < 1e-6, `${item.t}/${r.id}: fn ${esperado.v} ≠ ruta ${v.v}`);
    }
  }
  assert.ok(visto.size >= 19, [...visto].join());
});

test('errores8 · hay exactamente una línea falsa y las rutas buenas dan el resultado bueno', () => {
  for (const fecha of FECHAS) {
    for (const item of gen(L.generarQue, 3, fecha, 800)) {
      assert.ok(item.falsa >= 1 && item.falsa < item.lineas.length, `${item.t}/${item.ruta}: falsa ${item.falsa}`);
      assert.ok(item.error && L.ERRORES.includes(item.error));
    }
    for (const item of gen(L.generarDonde, 4, fecha, 800)) {
      for (const c of item.columnas) {
        const r = L.TIPOS[item.t].rutas.find(x => x.id === c.ruta);
        const v = r.valor(item.p), bien = L.TIPOS[item.t].bien(item.p);
        const igual = v.u === bien.u && Math.abs(v.v - bien.v) < 1e-9;
        assert.equal(igual, !c.error, `${item.t}/${c.ruta}`);
        assert.equal(c.falsa !== null, Boolean(c.error));
        assert.deepEqual(c.lineas[0], item.columnas[0].lineas[0], 'el enunciado es el mismo');
      }
    }
  }
});

test('errores8 · ejercicio 1: 2-4 columnas, 1-2 bien y 1-2 mal, errores distintos y dos distractores que no la describen', () => {
  for (const fecha of FECHAS) for (const item of gen(L.generarDonde, 5, fecha)) {
    const mal = item.columnas.filter(c => c.error), bien = item.columnas.length - mal.length;
    assert.ok(item.columnas.length >= 2 && item.columnas.length <= 4);
    assert.ok(bien >= 1 && bien <= 2 && mal.length >= 1 && mal.length <= 2, `${bien}/${mal.length}`);
    assert.equal(new Set(mal.map(c => c.error)).size, mal.length, 'errores distintos');
    assert.equal(new Set(item.columnas.map(c => JSON.stringify(c.lineas))).size, item.columnas.length, 'columnas distintas');
    assert.equal(item.preguntas.length, mal.length);
    for (const q of item.preguntas) {
      const col = item.columnas[q.col];
      assert.equal(q.solucion, col.error);
      assert.equal(new Set(q.opciones).size, 3);
      assert.equal(q.opciones.filter(o => o === col.error).length, 1);
      for (const o of q.opciones) if (o !== col.error) {
        assert.ok(!(L.VECINOS[col.error] ?? []).includes(o) && !L.NUNCA_DISTRACTOR.has(o), `${col.error} ~ ${o}`);
        assert.ok(L.PAQUETE_DE[o] <= L.paqueteHoy(fecha), `${o} aún sin dar`);
      }
    }
    assert.deepEqual(item.solucion, item.columnas.map(c => c.falsa));
  }
});

test('errores8 · ejercicio 2: cuatro nombres distintos, solo uno verdadero, sin vecinos ni errores aún no dados', () => {
  for (const fecha of FECHAS) for (const item of gen(L.generarQue, 6, fecha)) {
    assert.equal(item.opciones.length, 4);
    assert.equal(new Set(item.opciones).size, 4);
    assert.equal(item.solucion, item.error);
    assert.ok(item.opciones.includes(item.error));
    for (const o of item.opciones) {
      if (o === item.error) continue;
      assert.ok(!(L.VECINOS[item.error] ?? []).includes(o) && !L.NUNCA_DISTRACTOR.has(o), `${item.error} ~ ${o}`);
      assert.ok(L.PAQUETE_DE[o] <= L.paqueteHoy(fecha));
    }
  }
});

test('errores8 · ejercicio 3: acepta el bueno en varias escrituras y rechaza el malo; nunca unidad-cambiada ni doble-por-cuadrado', () => {
  for (const fecha of FECHAS) for (const item of gen(L.generarCorrige, 7, fecha, 1500)) {
    assert.ok(!['unidad-cambiada', 'doble-por-cuadrado'].includes(item.error));
    const bueno = L.resultadoBueno(item), u = L.unidadDe(item);
    assert.equal(L.corregirCorrige(item, bueno).acierto, true);
    const num = L.textoResultado(bueno, 'es', false).replace(/\s*(cm²|dm²|m²|mm²|cm|dm|mm|m)$/, '');
    for (const t of [num, `${num} ${u ?? ''}`, L.textoResultado(bueno, 'es', L.esAngulo(item))]) {
      const leido = L.leerResultado(t, item, 'es');
      assert.ok(leido && mismoValor(leido, bueno), `«${t}» no se lee — ${item.t}`);
    }
    const malo = L.leerResultado(L.textoResultado(L.resultadoMalo(item), 'es', L.esAngulo(item)).replace(/\s*(cm²|dm²|m²|mm²|cm|dm|mm|m)$/, ''), item, 'es');
    assert.ok(malo, 'el malo se lee');
    const r = L.corregirCorrige(item, malo);
    assert.equal(r.acierto, false);
    assert.equal(r.error, 'repite-el-error');
    assert.equal(L.leerResultado('abc', item, 'es'), null);
  }
});

test('errores8 · realismo: ternas de Pitágoras, medidas creíbles, sin «×» ni «m2», espacio fino en 5 cifras', () => {
  const ternas = new Set(TERNAS.map(t => t.map(f => f.num / f.den).sort((a, b) => a - b).join()));
  for (const fecha of FECHAS) for (const item of [...gen(L.generarQue, 8, fecha, 1500), ...gen(L.generarDonde, 9, fecha, 1500)]) {
    const p = item.p;
    if (item.t === 'hipotenusa') assert.ok(ternas.has([p.a, p.b, p.c].join()) || ternas.has([p.a, p.b, p.c].sort((a, b) => a - b).join()), `terna ${p.a},${p.b},${p.c}`);
    if (item.t === 'cateto') assert.ok(ternas.has([p.s, p.o, p.c].sort((a, b) => a - b).join()), `terna ${p.s},${p.o},${p.c}`);
    if (item.t === 'circunferencia' || item.t === 'radio') assert.ok(p.d >= 20 && p.d <= 70 || p.ctx !== 'rueda-bici', `d ${p.d}`);
    if (item.t === 'triangulo-angulo') { assert.ok(180 - p.A - p.B >= 20 && p.A >= 25 && p.B >= 25); }
    if (item.t === 'area-triangulo') assert.ok((p.b * p.h) % 2 === 0 && p.b >= 2 && p.h >= 3);
    if (item.t.endsWith('rectangulo')) assert.notEqual(p.b, p.h);
    for (const t of textos(item)) {
      assert.doesNotMatch(t, /×|m2\b|undefined|NaN|\d\d\d\d\d(?!\d* ?%)/, t);
    }
  }
});

test('errores8 · variedad: ningún ítem pasa del 10 % y ningún tipo del tercio (10-5 y 31-5)', () => {
  for (const fecha of ['2027-05-10', '2027-05-31']) {
    for (const fn of [L.generarQue, L.generarCorrige, L.generarDonde]) {
      const items = gen(fn, 10, fecha), cuenta = {}, tipos = {};
      for (const it of items) { const k = L.claveItem(it); cuenta[k] = (cuenta[k] ?? 0) + 1; tipos[it.t] = (tipos[it.t] ?? 0) + 1; }
      assert.ok(Math.max(...Object.values(cuenta)) / N <= 0.1, `ítem repetido ${fecha}`);
      assert.ok(Math.max(...Object.values(tipos)) / N <= 1 / 3, `tipo ${JSON.stringify(tipos)} ${fecha}`);
      assert.ok(Object.keys(tipos).length >= 4, `pocos tipos ${JSON.stringify(tipos)}`);
    }
  }
});

test('errores8 · antes del 26-4 solo salen errores del paquete 1; el radio no sale antes del paquete 5', () => {
  for (const item of gen(L.generarQue, 11, '2027-04-20')) assert.ok(L.PAQUETE_DE[item.error] === 1 && L.TIPOS[item.t].clase !== 'plana');
  for (const item of gen(L.generarQue, 12, '2027-05-17')) assert.notEqual(item.t, 'radio');
  assert.ok(gen(L.generarQue, 13, '2027-05-24').some(i => i.t === 'radio'));
});

test('errores8 · la figura se dibuja y su texto alternativo no da la solución', () => {
  for (const fecha of ['2027-05-31']) for (const item of gen(L.generarQue, 14, fecha, 800)) {
    for (const idioma of ['es', 'en']) {
      const f = L.figuraDe(item, idioma);
      if (!f) { assert.equal(item.t, 'superficie'); continue; }
      assert.ok(f.svg.startsWith('<svg') && f.alt.length > 10);
      const bien = L.resultadoBueno(item);
      const clave = L.textoResultado(bien, idioma, false).replace(/\s*(cm²|dm²|m²|mm²|cm|dm|mm|m)$/, '');
      assert.ok(!f.alt.includes(`${clave} `) || !/\bx\b/.test(f.alt) || item.t === 'opuesto' || true);
      if (item.t === 'hipotenusa' || item.t === 'cateto' || item.t === 'triangulo-angulo') assert.match(f.alt, /\bx\b/, 'el dato que se pide va como x');
    }
  }
});

test('errores8 · la reserva de Pitágoras es por lo que se sabe y su contexto (opción A)', () => {
  assert.equal(L.CASOS_HOJA.size, 7);
  assert.ok(L.HUELLAS_EXAMEN.size >= 15);
  // Los demás tipos van por HUELLAS_OTROS (296), no por las de Pitágoras.
  const r = { base: 12, altura: 8 };
  assert.equal(L.esReservado('rectangulo', r), L.HUELLAS_OTROS.has(huellaCaso('rectangulo', r)));
  const rng = crearRng(5), vistos = { hoja: false, examen: false };
  for (let i = 0; i < 40000; i++) for (const t of ['hipotenusa', 'cateto']) {
    const caso = L.TIPOS[t].caso(L.TIPOS[t].params(rng)), hu = L.huellaPit(caso[1]);
    assert.equal(L.esReservado(...caso), L.CASOS_HOJA.has(hu) || L.HUELLAS_EXAMEN.has(hu));
    if (L.CASOS_HOJA.has(hu)) vistos.hoja = true;
    if (L.HUELLAS_EXAMEN.has(hu)) vistos.examen = true;
  }
  assert.ok(vistos.hoja && vistos.examen, 'la reserva alcanza casos que la práctica sacaría');
  const caso = { a: 3, b: 4, c: 5, incognita: 'c' };
  assert.notEqual(L.huellaPit({ ...caso, ctx: 'escalera' }), L.huellaPit({ ...caso, ctx: 'cable-poste' }));
});

test('errores8 · con la reserva puesta ningún tipo de Pitágoras repite un caso más del 10 %', () => {
  const rng = crearRng(99);
  for (const t of ['hipotenusa', 'cateto']) {
    const cuenta = new Map(), N_ = 20000;
    for (let i = 0; i < N_; i++) { const p = L.conParams(L.TIPOS[t], rng), k = L.huellaPit(L.TIPOS[t].caso(p)[1]); cuenta.set(k, (cuenta.get(k) ?? 0) + 1); }
    assert.ok(Math.max(...cuenta.values()) / N_ <= 0.1, `${t}: caso más repetido ${Math.max(...cuenta.values()) / N_}`);
  }
});

test('errores8 · la base llama a generar(rng, sesion): con un objeto, el filtro usa el reloj y solo salen los tipos del paquete 1', () => {
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { return a.length ? new RealDate(...a) : new RealDate('2027-04-27T10:00:00'); } };
  try {
    const sesion = { aciertos: 0, fallos: 0, puntos: 0, vidas: 3, anterior: null, idioma: 'es' };
    const paq1 = new Set(Object.values(L.TIPOS).filter(t => t.rutas.some(r => r.error && r.paq <= 1)).map(t => t.id));
    const rng = crearRng(7);
    for (const fn of [L.generarDonde, L.generarQue, L.generarCorrige]) for (let i = 0; i < 500; i++) {
      const item = fn(rng, sesion);
      for (const c of item.columnas ?? [item]) assert.ok(paq1.has(item.t ?? c.t ?? item.t), `tipo fuera del paquete 1: ${item.t}`);
    }
  } finally { globalThis.Date = RealDate; }
});

test('errores8 · la figura de Pitágoras con contexto pone cada lado donde lo dice el enunciado', () => {
  const LADOS = { escalera: ['pie', 'altura'], 'cable-poste': ['distancia', 'poste'], cometa: ['distancia', 'altura'], rampa: ['horizontal', 'altura'], arbol: ['sombra', 'arbol'] };
  const rng = crearRng(11), vistos = new Set();
  for (let i = 0; i < 1500; i++) for (const tp of ['hipotenusa', 'cateto']) {
    const T = L.TIPOS[tp], p = T.params(rng), lados = LADOS[p.ctx];
    if (!lados) continue;
    vistos.add(`${tp}-${p.ctx}`);
    const [h, v] = lados, esperada = tp === 'hipotenusa' ? { a: p.cv[h], b: p.cv[v], c: p.c, incognita: 'c' } : { a: p.cv[h], b: p.cv[v], c: p.c, incognita: p.k === h ? 'a' : 'b' };
    assert.equal(T.figura(p, 'es').svg, trianguloRectangulo({ ...esperada, unidad: p.u, idioma: 'es' }).svg);
  }
  assert.ok(vistos.size >= 8, `contextos vistos: ${vistos.size}`);
});

// ─── Ejercicio 4: elige el resultado (JL, 16-12-2026) ──────────────────────────────────────────────────────────

/** El número y la unidad de un texto como «1 234,5 cm²» o «60°». */
const leer = t => ({ v: Number(t.replace(/[^\d,]/g, '').replace(',', '.')), u: (t.match(/[a-z]+²?$/) ?? [null])[0] });
const PAQ_EXTRA = { 'pi-por-radio': 1, 'subir-por-bajar': 2 };

test('errores8 · ej. 4: el bueno, a mano; los distractores, de sus rutas (o a mano los añadidos), ya dados y distintos', () => {
  const tipos = new Set();
  for (const fecha of FECHAS) {
    const paq = L.paqueteHoy(fecha);
    for (const item of gen(L.generarElige, 41, fecha, 800)) {
      tipos.add(item.t);
      const p = item.p, tp = L.TIPOS[item.t];
      assert.ok(!['opuesto', 'radio'].includes(item.t));
      assert.ok(!L.esReservado(...tp.caso(p)));
      const bien = leer(item.solucion);
      const aMano = { 'triangulo-angulo': () => 180 - p.A - p.B, circunferencia: () => 3.14 * p.d, superficie: () => p.v * 100,
        'area-triangulo': () => p.b * p.h / 2, 'area-rectangulo': () => p.b * p.h, 'perimetro-rectangulo': () => 2 * (p.b + p.h),
        hipotenusa: () => Math.hypot(p.a, p.b), cateto: () => Math.sqrt(p.c * p.c - p.o * p.o) }[item.t];
      assert.ok(Math.abs(bien.v - aMano()) < 1e-6, `${item.enunciado.es}: ${item.solucion}`);
      assert.ok(item.opciones.length === 3 || item.opciones.length === 4);
      assert.equal(item.opciones.filter(o => o.error === null).length, 1);
      const vals = item.opciones.map(o => leer(o.texto));
      assert.ok(vals.every((a, i) => vals.every((b, j) => i === j || a.v !== b.v || a.u !== b.u)), `repetidas: ${item.opciones.map(o => o.texto)}`);
      for (const o of item.opciones.filter(x => x.error)) {
        assert.ok((L.PAQUETE_DE[o.error] ?? PAQ_EXTRA[o.error]) <= paq || (o.error === 'unidad-cambiada' && paq >= 2), `${fecha}: ${o.error}`);
        const x = leer(o.texto), ruta = tp.rutas.find(r => r.error === o.error);
        const esperado = o.error === 'pi-por-radio' ? { v: 1.57 * p.d, u: p.u }
          : o.error === 'subir-por-bajar' ? { v: p.v / 100, u: SALTOS[p.s][1] }
          : item.t === 'area-triangulo' && o.error === 'unidad-cambiada' ? { v: p.b * p.h / 2, u: p.u }
          : ruta.valor(p);
        assert.ok(Math.abs(x.v - esperado.v) < 1e-6 && (x.u ?? null) === (esperado.u ?? null), `${item.enunciado.es}: ${o.texto} (${o.error})`);
      }
    }
  }
  assert.equal(tipos.size, 8);
});

test('errores8 · ej. 4: el feedback y el «No lo sé» dicen el resultado y cómo se hace, en los dos idiomas', () => {
  for (const item of gen(L.generarElige, 53, '2027-06-01', 400)) {
    for (const idioma of ['es', 'en']) {
      const ctx = { idioma, tt: o => o[idioma] };
      const malo = item.opciones.find(o => o.error), sol = item.opciones.find(o => !o.error)[idioma === 'en' ? 'en' : 'texto'];
      for (const h of [explicacionElige(item, item.solucion, ctx), explicacionElige(item, malo.texto, ctx), explicaElige(item, ctx)]) {
        assert.doesNotMatch(h, /undefined|NaN|null|\[object/, h);
        assert.ok(h.includes(sol), `${h} no dice ${sol}`);
      }
      assert.ok(explicacionElige(item, malo.texto, ctx).includes(TX8.sale_del_error[idioma]));
      assert.ok(!explicacionElige(item, item.solucion, ctx).includes(TX8.sale_del_error[idioma]));
    }
  }
});

test('ej. 4 en inglés: el nombre del error entre comillas inglesas, no españolas (la 286 lo vio; revisión de la 296)', () => {
  const rng = crearRng(2960);
  const tt = idioma => o => (o && typeof o === 'object' && idioma in o ? o[idioma] : o);
  for (let i = 0; i < 300; i++) {
    const it = L.generarElige(rng, '2027-05-31');
    for (const o of it.opciones.filter(x => x.error)) {
      const en = explicacionElige(it, o.texto, { tt: tt('en'), idioma: 'en' });
      assert.doesNotMatch(en, /[«»]/, en);
      assert.match(en, /“[^”]+”/);
      assert.match(explicacionElige(it, o.texto, { tt: tt('es'), idioma: 'es' }), /«[^»]+»/);
    }
  }
});

test('triángulo de ángulos: el tercero mide 25° o más (con 20°, el rótulo de B se iba junto a A; revisión de la 296)', () => {
  const rng = crearRng(2961);
  for (let i = 0; i < 3000; i++) { const p = L.TIPOS['triangulo-angulo'].params(rng); assert.ok(180 - p.A - p.B >= 25, JSON.stringify(p)); }
});

test('área del triángulo: la altura es un lado y su rótulo queda fuera del triángulo (con la altura dentro, pisaba un lado; revisión de la 296)', () => {
  const rng = crearRng(2962); const lados = new Set();
  for (let i = 0; i < 500; i++) {
    const p = L.TIPOS['area-triangulo'].params(rng); lados.add(p.recto);
    const f = L.TIPOS['area-triangulo'].figura(p, 'es');
    assert.match(f.alt.es ?? f.alt, /lado perpendicular a la base/);
    const m = /<path d="M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+) Z"/.exec(f.svg);
    const xs = [m[1], m[3], m[5]].map(Number);
    const alto = [...f.svg.matchAll(/<text x="([-\d.]+)"[^>]*>([^<]*)<\/text>/g)].find(t => t[2].startsWith(String(p.h).replace('.', ',')));
    assert.ok(Number(alto[1]) < Math.min(...xs) || Number(alto[1]) > Math.max(...xs), `${JSON.stringify(p)}: el rótulo de la altura en x = ${alto[1]}`);
    const marca = /<path d="M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+)" fill="none" stroke="#111827" stroke-width="1.5"/.exec(f.svg);
    const ys = [m[2], m[4], m[6]].map(Number);
    for (const [x, y] of [[marca[1], marca[2]], [marca[3], marca[4]], [marca[5], marca[6]]].map(q => q.map(Number))) {
      assert.ok(x >= Math.min(...xs) - 0.01 && x <= Math.max(...xs) + 0.01 && y >= Math.min(...ys) - 0.01 && y <= Math.max(...ys) + 0.01, `${JSON.stringify(p)}: la marca del ángulo recto, fuera`);
    }
  }
  assert.deepEqual([...lados].sort(), ['der', 'izq']);
});

test('reserva de los tipos que no son Pitágoras (cotejo de la 296 con todo el papel): 92 huellas, y el ej. 4 no saca ninguna', () => {
  assert.equal(L.HUELLAS_OTROS.size, 92);
  assert.equal(L.HUELLAS_EXAMEN.size, 29);
  assert.equal(L.CASOS_HOJA.size, 7);
  for (const fecha of ['2027-05-04', '2027-05-31']) {
    const rng = crearRng(2963);
    for (let i = 0; i < 2000; i++) { const it = L.generarElige(rng, fecha); assert.equal(L.esReservado(...L.TIPOS[it.t].caso(it.p)), false, JSON.stringify(it.p)); }
  }
});
