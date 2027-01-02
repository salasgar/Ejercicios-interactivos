// Práctica de 2.º «Medir y localizar» (ficha 63 del reparto P2E): lógica por fuerza bruta (3000 ítems por ejercicio,
// semillas fijas) con un segundo camino independiente (números de JavaScript y la tabla de factores a metros).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import * as G from '../practicas/_comun/geometria2.js';
import * as L from '../practicas/2e-medir-y-localizar/logica.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-medir-y-localizar/reserva.js';
import {
  TX, pistaDe, ERRORES_CON_PISTA, enunciado1, enunciado2, enunciado3, enunciado4, enunciado5, etiquetaOpcion, mapaDe,
} from '../practicas/2e-medir-y-localizar/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng)); };
const limpio = t => !/undefined|NaN|\[object|null|Infinity|×/.test(t);
const cerca = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

function variedad(items, clave, minimo) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
}

// Por otro camino: todo a metros (o m²) y de ahí a la unidad pedida.
const A_METROS = { km: 1000, m: 1, dm: 0.1, cm: 0.01, mm: 0.001 };
const A_M2 = { 'km²': 1e6, ha: 1e4, 'm²': 1, 'dm²': 0.01, 'cm²': 1e-4, 'mm²': 1e-6 };

test('decimales exactos: dec y leerValor', () => {
  assert.equal(L.dec(173, 1), '17.3');
  assert.equal(L.dec(5, -3), '5000');
  assert.equal(L.dec(120, 2), '1.2');
  assert.equal(L.dec(5, 3), '0.005');
  assert.equal(L.leerValor('17,3'), '17.3');
  assert.equal(L.leerValor('17.30 cm'), '17.3');
  assert.equal(L.leerValor('20 000'), '20000');
  assert.equal(L.leerValor('5 m²'), '5');
  assert.equal(L.leerValor('0,050'), '0.05');
  assert.equal(L.leerValor('abc'), null);
  assert.equal(L.leerValor(''), null);
  assert.equal(L.leerValor('1,2,3'), null);
});

test('ej. 1: la solución sale de la tabla a metros, los errores con nombre dan otro valor y el resultado es creíble', () => {
  const items = generarN(L.generar1, 11);
  const mags = new Set();
  for (const it of items) {
    mags.add(it.mag);
    const tabla = it.mag === 'long' ? A_METROS : A_M2;
    const ok = (Number(L.valor1(it)) * tabla[it.de]) / tabla[it.a];
    assert.ok(cerca(Number(L.solucion1(it)), ok), `${it.ctx}: ${L.solucion1(it)} frente a ${ok}`);
    assert.ok(ok >= L.RESULTADO_MIN && ok <= L.RESULTADO_MAX, `${it.ctx}: resultado ${ok}`);
    assert.equal(L.error1(it, L.solucion1(it)), null);
    const valores = [L.solucion1(it)];
    const cands = L.cands1(it);
    assert.ok(cands.length >= 3);
    for (const c of cands) {
      assert.ok(!valores.includes(c.valor), `valor repetido ${c.valor}`);
      valores.push(c.valor);
      assert.equal(L.error1(it, c.valor), c.error);
    }
    assert.equal(L.error1(it, '123456789'), 'otro-error');
    if (it.mag === 'sup' && (it.de === 'ha' || it.a === 'ha')) {
      const alt = { ...L.EXP_SUP, ha: 2 };
      assert.ok(cands.some(c => c.valor === L.dec(it.m, it.s - (alt[it.de] - alt[it.a]))), 'falta el error de la hectárea de 100 m²');
    }
    assert.ok(L.contexto1(it.ctx).destinos.includes(it.a));
  }
  assert.equal(mags.size, 2);
  variedad(items, L.clave1, 150);
});

test('ej. 1: el valor de cada contexto está en su rango creíble', () => {
  for (const c of L.CONTEXTOS1) {
    assert.ok(c.min <= c.max && c.paso >= 1);
    const [menor, mayor] = [c.min / 10 ** c.s, c.max / 10 ** c.s];
    assert.ok(menor > 0 && mayor > menor || menor === mayor);
  }
  const lapiz = L.contexto1('lapiz'), tableta = L.contexto1('tableta'), instituto = L.contexto1('instituto');
  assert.ok(lapiz.max / 10 <= 25 && lapiz.min / 10 >= 10);
  assert.ok(tableta.max <= 800 && tableta.min >= 100);
  assert.ok(instituto.max <= 2000 && instituto.min >= 50);
});

const DIM = u => (['cm', 'm', 'km', 'mm', 'dm'].includes(u) ? 'long' : ['°'].includes(u) ? 'ang' : 'sup');

test('ej. 2: una sola opción correcta, los tres modos, y cada distractor es falso', () => {
  const items = generarN(L.generar2, 22);
  const modos = new Set();
  for (const it of items) {
    modos.add(it.modo);
    assert.equal(it.opciones.length, it.modo === 'magnitud' ? 3 : 4);
    assert.equal(L.error2(it, it.correcta), null);
    const vistos = new Set(it.opciones.map(o => o.es));
    assert.equal(vistos.size, it.opciones.length);
    it.opciones.forEach((_, i) => { if (i !== it.correcta) assert.ok(errorValido(L.error2(it, i)) && L.nombreError(L.error2(it, i)), L.error2(it, i)); });
    if (it.modo === 'magnitud') {
      const c = L.MAGNITUD_BANCO.find(x => x.id === it.id);
      assert.equal(it.opciones[it.correcta].mag, c.mag);
      assert.equal(new Set(it.opciones.map(o => o.mag)).size, 3);
    }
    if (it.modo === 'unidad') {
      const c = L.UNIDAD_BANCO.find(x => x.id === it.id);
      assert.equal(it.opciones[it.correcta].u, c.u);
      assert.ok(c.v >= L.UNIDAD_V_MIN && c.v < L.UNIDAD_V_MAX);
      it.opciones.forEach((o, i) => {
        if (i === it.correcta) return;
        if (DIM(o.u) === c.mag) {
          assert.equal(o.error, 'unidad-escala-absurda');
          const v = L.valorEn(c, o.u);
          assert.ok(v < L.LEJOS_MIN || v >= L.LEJOS_MAX, `${c.id}: ${o.u} da ${v}`);
        } else assert.equal(o.error, 'unidad-otra-magnitud');
      });
    }
    if (it.modo === 'estimacion') {
      const c = L.ESTIMACION_BANCO.find(x => x.id === it.id);
      assert.ok(c.lo <= Number(L.dec(c.m, c.s)) && Number(L.dec(c.m, c.s)) <= c.hi);
      it.opciones.forEach((o, i) => {
        const v = Number(o.valor);
        if (i === it.correcta) return assert.ok(v >= c.lo && v <= c.hi);
        assert.ok(v < c.lo / L.FUERA_DE_RANGO || v > c.hi * L.FUERA_DE_RANGO, `${c.id}: ${v} parece creíble`);
      });
    }
  }
  assert.equal(modos.size, 3);
  variedad(items, L.clave2, 100);
});

test('ej. 3: el grado sale de la razón numérica, una sola opción correcta, cada distractor es falso', () => {
  const items = generarN(L.generar3, 33);
  for (const it of items) {
    const q = L.cantidad3(it.q);
    const razon = q.f(it.k) / q.f(1);
    assert.ok(cerca(razon, it.k ** it.d), `${it.q}: ${razon}`);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones.map(o => o.deg)).size, 4);
    assert.equal(it.opciones[it.correcta].deg, it.d);
    assert.equal(L.error3(it, it.correcta), null);
    it.opciones.forEach((o, i) => { if (i !== it.correcta) assert.ok(cerca(it.k ** o.deg, razon) === false && L.nombreError(L.error3(it, i))); });
    assert.equal(L.afirmacionCierta(it), it.dc === it.d);
    assert.equal(it.opciones.filter(o => o.deg === it.dc).length, 1);
  }
  variedad(items, L.clave3, 48);
});

test('ej. 4: la medida correcta sale de los decimales del instrumento y los distractores son falsos', () => {
  const items = generarN(L.generar4, 44);
  const modos = new Set();
  for (const it of items) {
    modos.add(it.modo);
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones.map(o => o.valor)).size, 4);
    assert.equal(L.error4(it, it.correcta), null);
    const ok = it.opciones[it.correcta].valor;
    const decimales = v => (v.split('.')[1] ?? '').length;
    if (it.modo === 'instrumento') {
      const c = L.instrumento4(it);
      assert.equal(decimales(ok), c.dec);
      assert.ok(it.m % 10 !== 0 && it.m >= c.min && it.m <= c.max);
      assert.ok(cerca(Number(ok), it.m / 10 ** c.dec));
      it.opciones.forEach((o, i) => { if (i !== it.correcta) assert.ok(decimales(o.valor) !== c.dec || (c.dec === 0 && o.valor !== ok)); });
    } else {
      const d = it.dm / 10;
      assert.ok(d >= 3 && d <= 12);
      const bruto = 3.14 * d;
      assert.equal(ok, (Math.round(bruto * 10 + 1e-9) / 10).toString());
      assert.equal(decimales(ok), 1);
      assert.equal(decimales(it.opciones.find(o => o.error === 'todas-las-cifras').valor), 3);
    }
  }
  assert.equal(modos.size, 2);
  variedad(items, L.clave4, 100);
});

test('ej. 5: casillas y recorridos', () => {
  const items = generarN(L.generar5, 55);
  const modos = new Set();
  for (const it of items) {
    modos.add(it.modo);
    assert.ok(it.columnas >= L.TAMANO_MIN && it.columnas <= L.TAMANO_MAX && it.filas >= L.TAMANO_MIN && it.filas <= L.TAMANO_MAX);
    assert.equal(new Set(it.lugares.map(l => G.nombreCasilla(l.col, l.fila))).size, it.lugares.length);
    assert.equal(new Set(it.lugares.map(l => l.letra)).size, it.lugares.length);
    if (it.modo.startsWith('tocar')) {
      const o = it.objetivo;
      assert.ok(o.col >= 0 && o.col < it.columnas && o.fila >= 1 && o.fila <= it.filas);
      assert.equal(L.error5Tocar(it, L.casillaCorrecta(it)), null);
      assert.equal(L.error5Tocar(it, 'Z99'), 'otro-error');
      for (let col = 0; col < it.columnas; col++) for (let fila = 1; fila <= it.filas; fila++) {
        const e = L.error5Tocar(it, G.nombreCasilla(col, fila));
        assert.ok(e === null ? (col === o.col && fila === o.fila) : errorValido(e), e);
        if (e === 'fila-mal') assert.equal(col, o.col);
        if (e === 'columna-mal') assert.equal(fila, o.fila);
      }
      if (it.modo === 'tocar-coord') assert.ok(!it.lugares.some(l => l.col === o.col && l.fila === o.fila));
      else assert.ok(it.lugares.some(l => l.id === it.lugarObjetivo && l.col === o.col && l.fila === o.fila));
    } else {
      const d = L.celdaDe(it, it.desde), h = L.celdaDe(it, it.hasta);
      assert.ok(d.col !== h.col && d.fila !== h.fila);
      assert.equal(it.opciones.length, 4);
      assert.equal(L.error5(it, it.correcta), null);
      const destinos = it.opciones.map((_, i) => JSON.stringify(L.destinoOpcion(it, i)));
      assert.equal(new Set(destinos).size, 4, 'dos opciones llevan al mismo sitio');
      assert.equal(destinos[it.correcta], JSON.stringify(h));
      assert.equal(new Set(it.opciones.map((_, i) => G.recorridoATexto(it.opciones[i].r, 'es'))).size, 4);
      const [a, b] = G.recorrido(d, h);
      const ok = it.opciones[it.correcta].r;
      assert.equal(ok[0].dir, h.col > d.col ? 'este' : 'oeste');
      assert.equal(ok[1].dir, h.fila > d.fila ? 'sur' : 'norte');
      assert.equal(ok[0].casillas, Math.abs(h.col - d.col));
      assert.equal(ok[1].casillas, Math.abs(h.fila - d.fila));
      assert.deepEqual([a, b], ok);
    }
    for (const idioma of ['es', 'en']) {
      const r = mapaDe(it, idioma, { conCamino: it.modo === 'leer-camino' });
      assert.ok(G.casillaPx(r) >= 44, `casilla de ${G.casillaPx(r)} px`);
      assert.ok(limpio(r.alt));
    }
  }
  assert.equal(modos.size, 4);
  variedad(items, L.clave5, 500);
});

test('los errores con nombre son ids válidos, tienen nombre y pista en los dos idiomas', () => {
  for (const id of L.ERRORES_USADOS) {
    assert.ok(errorValido(id) === id, id);
    assert.ok(L.nombreError(id), id);
    assert.ok(ERRORES_CON_PISTA.includes(id));
    const p = pistaDe(id);
    assert.ok(p?.es && p?.en && limpio(p.es) && limpio(p.en), id);
  }
});

test('todos los errores que devuelve cada ejercicio tienen nombre', () => {
  const vistos = new Set();
  const anotar = e => { if (e && e !== 'otro-error') vistos.add(e); };
  for (const it of generarN(L.generar1, 1, 500)) L.cands1(it).forEach(c => anotar(c.error));
  for (const it of generarN(L.generar2, 2, 500)) it.opciones.forEach((_, i) => anotar(L.error2(it, i)));
  for (const it of generarN(L.generar3, 3, 500)) it.opciones.forEach((_, i) => anotar(L.error3(it, i)));
  for (const it of generarN(L.generar4, 4, 500)) it.opciones.forEach((_, i) => anotar(L.error4(it, i)));
  for (const it of generarN(L.generar5, 5, 500)) {
    if (it.opciones) it.opciones.forEach((_, i) => anotar(L.error5(it, i)));
    else for (let c = 0; c < it.columnas; c++) for (let f = 1; f <= it.filas; f++) anotar(L.error5Tocar(it, G.nombreCasilla(c, f)));
  }
  for (const e of vistos) assert.ok(L.ERRORES_USADOS.includes(e), e);
  assert.ok(vistos.size >= 20, `${vistos.size} errores vistos`);
});

test('los enunciados, las opciones y las introducciones salen limpios en es y en', () => {
  const fs = [enunciado1, enunciado2, enunciado3, enunciado4, enunciado5];
  [L.generar1, L.generar2, L.generar3, L.generar4, L.generar5].forEach((g, i) => {
    for (const it of generarN(g, 50 + i, 600)) for (const idioma of ['es', 'en']) {
      const t = fs[i](it, idioma);
      assert.ok(limpio(t), t);
      if (idioma === 'es') assert.ok(!/\d\.\d/.test(t.replace(/<[^>]*>/g, '')), `punto decimal en español: ${t}`);
      if (it.opciones) for (let k = 0; k < it.opciones.length; k++) {
        const e = etiquetaOpcion(i + 1, it, k, idioma);
        assert.ok(limpio(e), e);
        if (idioma === 'es' && i !== 1) assert.ok(!/\d\.\d/.test(e), e);
      }
    }
  });
  for (const k of ['ej1', 'ej2', 'ej3', 'ej4', 'ej5']) assert.ok(TX[k].introduccion.es && TX[k].introduccion.en && limpio(TX[k].introduccion.es));
});

test('reserva: sin casos de hoja ni de examen y el generador no los saca', () => {
  assert.equal(CASOS_HOJA.length, 0);
  assert.equal(HUELLAS_EXAMEN.size, 0);
  assert.equal(L.esReservado(1, { ctx: 'lapiz', m: 150, a: 'mm' }), false);
});

// Tarea 81 (revisión del tema GEO): tres textos.
// - Ej. 2: «cuánto se abre un compás» y «cuánto se separan las patas de una escalera de tijera» son también longitudes (el compás
//   se abre 3 cm; las patas se separan 80 cm): la magnitud «Longitud» era otra respuesta buena. Ahora son giros sin duda.
// - Ej. 3: «también se multiplica por 4» cuando el lado se multiplica por 2 no tiene sentido: «también» solo con el mismo número.
// - Ej. 5: «va de el parque a el teatro» → «va del parque al teatro».
test('ej. 2, 3 y 5: sin situaciones de ángulo que sean también longitudes, «también» solo con el mismo factor y «del», «al»', () => {
  for (const c of L.MAGNITUD_BANCO.filter(x => x.mag === 'ang')) {
    assert.ok(!/se abre un compás|se separan|how far apart|how wide/.test(c.es + c.en), c.id);
  }
  for (const it of generarN(L.generar3, 8105, 2000)) {
    for (const idioma of ['es', 'en']) {
      const t = enunciado3(it, idioma);
      assert.equal(/también|also/.test(t), it.dc === 1, t);
    }
  }
  let rutas = 0;
  for (const it of generarN(L.generar5, 8106, 3000)) {
    const t = enunciado5(it, 'es');
    assert.ok(!/\b(de|a) el\b/.test(t), t);
    if (/ (del|al) /.test(t)) rutas++;
  }
  assert.ok(rutas > 100);
});
