// «Cuenta los ejes» (PU2 tarea 268): el número de ejes sale de una tabla escrita a mano e independiente de
// `logica.js`; opciones sin ambigüedad, rectas de la figura, ejercicio 3 con respuestas verificadas, variedad y reservas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';
import * as L from '../practicas/cuenta-ejes/logica.js';
import * as X from '../practicas/cuenta-ejes/textos.js';
import { CASOS_HOJA, HUELLAS_EXAMEN } from '../practicas/cuenta-ejes/reserva.js';

const N = 3000;
const practica = await declaracionDe(CATALOGO.find(f => f.slug === 'cuenta-ejes'));
const [ej1, ej2, ej3] = practica.ejercicios;
const items = (def, semilla) => {
  const rng = crearRng(semilla);
  return Array.from({ length: N }, (_, i) => def.generar(rng, { aciertos: i % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: i % 2 ? 'en' : 'es' }));
};

const EJES_A_MANO = { rectangulo: 2, cuadrado: 4, rombo: 2, romboide: 0, equilatero: 3, isosceles: 1, 'isosceles-tumbado': 1, escaleno: 0,
  trapecio: 1, 'trapecio-tumbado': 1, 'trapecio-rectangulo': 0, 'trapecio-escaleno': 0, circulo: 'inf' };
const LETRAS_A_MANO = { A: 1, M: 1, T: 1, U: 1, V: 1, W: 1, Y: 1, B: 1, C: 1, D: 1, E: 1, K: 1, H: 2, I: 2, O: 2, X: 2,
  F: 0, G: 0, J: 0, L: 0, N: 0, P: 0, Q: 0, R: 0, S: 0, Z: 0 };
const aMano = f => (f.tipo === 'regular' ? f.n : f.tipo === 'letra' ? LETRAS_A_MANO[f.le] : EJES_A_MANO[f.tipo]);
const VERTICAL_A_MANO = new Set(['A', 'M', 'T', 'U', 'V', 'W', 'Y', 'H', 'I', 'O', 'X']);

test('cuenta-ejes · la práctica declara tres ejercicios y sin sinAyuda', () => {
  assert.equal(practica.ejercicios.length, 3);
  for (const e of practica.ejercicios) { assert.equal(typeof e.explicacion, 'function'); assert.equal(e.sinAyuda, undefined); }
});

test('cuenta-ejes · ej. 1: la respuesta coincide con la tabla a mano; opciones distintas y con error con nombre', () => {
  const vistos = new Set();
  for (const it of items(ej1, 1)) {
    vistos.add(it.fig.tipo === 'regular' ? `regular${it.fig.n}` : it.fig.tipo === 'letra' ? 'letra' : it.fig.tipo);
    assert.equal(it.n, aMano(it.fig), JSON.stringify(it.fig));
    assert.equal(it.opciones.length, 4);
    assert.equal(new Set(it.opciones).size, 4);
    assert.equal(it.opciones[it.correcta], it.n);
    it.errores.forEach((e, i) => assert.equal(e === null, i === it.correcta));
    it.errores.forEach(e => assert.ok(e === null || L.ERRORES.some(x => x.id === e || x === e) || typeof e === 'string'));
    if (it.opciones.includes('inf')) {
      const ok = it.fig.tipo === 'circulo' || (it.fig.tipo === 'regular' && it.fig.n === 8 && it.errores[it.opciones.indexOf('inf')] === 'infinitos-por-muchos-lados');
      assert.ok(ok, JSON.stringify(it.fig));
    }
    if (it.fig.tipo === 'circulo') assert.equal(it.n, 'inf');
    const num = it.opciones.filter(o => o !== 'inf');
    assert.deepEqual(num, [...num].sort((a, b) => a - b));
    if (it.fig.tipo === 'rectangulo') assert.ok(it.fig.base / it.fig.altura >= 1.3 || it.fig.altura / it.fig.base >= 1.3);
    if (it.fig.tipo === 'letra') assert.equal(it.giro, 0);
  }
  for (const k of ['rectangulo', 'cuadrado', 'rombo', 'romboide', 'equilatero', 'isosceles', 'escaleno', 'regular5', 'regular6', 'regular8', 'circulo', 'letra']) assert.ok(vistos.has(k), k);
});

test('cuenta-ejes · ej. 1: reparto de clases y figuras sin NaN', () => {
  const its = items(ej1, 2);
  const cuad = its.filter(i => ['rectangulo', 'cuadrado', 'rombo', 'romboide', 'trapecio'].includes(i.fig.tipo)).length / N;
  const letras = its.filter(i => i.fig.tipo === 'letra').length / N;
  assert.ok(cuad > 0.33 && cuad < 0.47, `cuadriláteros ${cuad}`);
  assert.ok(letras > 0.14 && letras < 0.26, `letras ${letras}`);
  for (const it of its.slice(0, 300)) for (const idioma of ['es', 'en']) {
    const svg = X.dibujar(it.fig, idioma, { giro: it.giro });
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined/.test(svg));
    const html = X.enunciadoUno(it, idioma).replace(/<svg[\s\S]*?<\/svg>/, '').toLowerCase();
    assert.ok(!html.includes(String(it.n)) || it.n === 'inf');
  }
});

test('cuenta-ejes · ej. 2: la recta es un eje si y solo si lo dice el cálculo; mitad y mitad; la recta pasa por dentro', () => {
  const its = items(ej2, 3);
  const si = its.filter(i => i.esEje).length / N;
  assert.ok(si >= 0.45 && si <= 0.55, `sí ${si}`);
  const idsNo = new Set();
  for (const it of its) {
    assert.equal(it.esEje, L.esEjeExacto(it.fig, it.recta));
    assert.equal(L.respuestaDos(it), it.esEje ? 'si' : 'no');
    assert.ok(aMano(it.fig) !== undefined);
    if (!it.esEje) idsNo.add(it.recta.id);
    assert.equal(L.errorDosElegida(it, L.respuestaDos(it)), null);
    assert.ok(typeof L.errorDosElegida(it, it.esEje ? 'no' : 'si') === 'string');
    if (it.fig.tipo === 'romboide') assert.equal(it.esEje, false);
    if (it.fig.tipo === 'escaleno') assert.equal(it.esEje, false);
    if (it.fig.tipo === 'rectangulo') assert.ok(it.fig.base / it.fig.altura >= 1.3 || it.fig.altura / it.fig.base >= 1.3);
    assert.equal(it.giro ?? 0, 0);
  }
  for (const id of ['diagonal-rectangulo', 'paralela-desplazada', 'puntos-medios-rombo', 'diagonal-romboide', 'puntos-medios-romboide', 'mediana-escaleno']) assert.ok(idsNo.has(id), id);
  for (const it of its.slice(0, 300)) for (const idioma of ['es', 'en']) {
    const svg = X.figuraDos(it, idioma);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined/.test(svg));
  }
});

test('cuenta-ejes · ej. 3: entre 1 y 3 cumplen, verificadas con la tabla a mano', () => {
  const its = items(ej3, 4);
  for (const it of its) {
    assert.equal(it.figuras.length, 4);
    assert.equal(new Set(it.figuras.map(L.grupoFig)).size, 4);
    const buenas = it.figuras.map(f => (it.pregunta === 'vertical'
      ? (f.tipo === 'letra' ? VERTICAL_A_MANO.has(f.le) : ['cuadrado', 'rombo', 'rectangulo', 'equilatero', 'isosceles', 'trapecio', 'circulo', 'regular'].includes(f.tipo) && (f.tipo !== 'regular' || true) && L.tieneVertical(f))
      : aMano(f) !== 0));
    assert.deepEqual(L.buenasTres(it), buenas);
    const n = buenas.filter(Boolean).length;
    assert.ok(n >= 1 && n <= 3, `${n}`);
    if (it.pregunta === 'vertical') assert.ok(it.giros.every(g => g === 0));
    if (it.tipo === 'letras') { assert.ok(it.figuras.every(f => f.tipo === 'letra')); assert.ok(it.giros.every(g => g === 0)); }
    else assert.ok(it.figuras.every(f => f.tipo !== 'letra'));
  }
  assert.ok(its.filter(i => i.pregunta === 'vertical').length > N * 0.25 && its.filter(i => i.pregunta === 'vertical').length < N * 0.42);
  assert.ok(its.filter(i => i.tipo === 'letras').length > N * 0.2);
  for (const it of its.slice(0, 300)) for (const idioma of ['es', 'en']) for (let i = 0; i < 4; i++) {
    const svg = X.tarjetaTres(it, i, idioma);
    assert.ok(svg.startsWith('<svg') && !/NaN|undefined/.test(svg));
  }
});

test('cuenta-ejes · variedad: ningún ítem en más del 10 % por clave', () => {
  for (const [def, s] of [[ej1, 10], [ej2, 11], [ej3, 12]]) {
    const cuenta = new Map();
    for (const it of items(def, s)) cuenta.set(def.clave(it), (cuenta.get(def.clave(it)) ?? 0) + 1);
    assert.ok(Math.max(...cuenta.values()) <= N * 0.1, `${def.nombre.es}: ${Math.max(...cuenta.values())}`);
  }
});

test('cuenta-ejes · casos reservados: hoja y examen no salen nunca (con listas de prueba)', () => {
  assert.equal(CASOS_HOJA.length, 3);
  assert.equal(HUELLAS_EXAMEN.size, 25);
  for (const [def, ej, s] of [[ej1, 1, 20], [ej2, 2, 21], [ej3, 3, 22]]) {
    const caso = ej === 1 ? L.casoUno : ej === 2 ? L.casoDos : L.casoTres;
    assert.ok(items(def, s).every(it => !L.esReservado(ej, caso(it))), `ej. ${ej}`);
  }
  const its = items(ej1, 13);
  const caso = L.casoUno(its.find(i => i.fig.tipo === 'letra'));
  CASOS_HOJA.push([1, caso]);
  try {
    assert.ok(L.esReservado(1, caso));
    assert.ok(items(ej1, 14).every(it => L.casoUno(it) !== caso));
  } finally { CASOS_HOJA.pop(); }
  const h = L.huellaDe(1, 'circulo');
  HUELLAS_EXAMEN.add(h);
  try {
    assert.ok(items(ej1, 15).every(it => L.casoUno(it) !== 'circulo'));
  } finally { HUELLAS_EXAMEN.delete(h); }
});

test('cuenta-ejes · textos sin signos prohibidos', () => {
  for (const idioma of ['es', 'en']) for (const it of items(ej1, 16).slice(0, 200)) {
    const html = X.enunciadoUno(it, idioma).replace(/<svg[\s\S]*?<\/svg>/g, '');
    assert.doesNotMatch(html, /×|∠|trapezoid|NaN|undefined/);
  }
});

test('ejercicio 3: las figuras van con su artículo en el feedback y en la explicación (revisión de la app, 21-12)', () => {
  // Antes: «Has marcado círculo, pero…», «Te has dejado triángulo isósceles», «scalene trapezium has no lines…».
  const rng = crearRng(21);
  const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  let vistos = 0;
  for (let i = 0; i < 1500; i++) {
    const it = L.generarTres(rng);
    if (it.tipo !== 'figuras') continue;
    vistos++;
    for (const idioma of ['es', 'en']) {
      const art = idioma === 'es' ? 'el' : 'the';
      const t = plano(X.feedbackTres(it, [0, 1, 2, 3], idioma) + ' ' + X.feedbackTres(it, [], idioma));
      assert.doesNotMatch(t, /(Has marcado|Te has dejado|You marked|You missed) (?!el |the )/, `${idioma}: ${t.slice(0, 200)}`);
      assert.doesNotMatch(plano(X.explicaTres(it, idioma)), /; (?!el |the )/, idioma);
      assert.match(plano(X.explicaTres(it, idioma)), idioma === 'es' ? /coinciden\. El / : /match\. The /);
    }
  }
  assert.ok(vistos > 300, `solo ${vistos} ítems de figuras`);
});

test('ejercicio 3: las letras también van con su artículo («la Q», «the letter Q»; publicación de la U8, 297)', () => {
  // Antes: «Has marcado Q, pero no tiene ningún eje», «Q no tiene ningún eje; H tiene 2 ejes».
  const rng = crearRng(297);
  const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  let vistos = 0;
  for (let i = 0; i < 400; i++) {
    const it = L.generarTres(rng);
    if (it.tipo !== 'letras') continue;
    vistos++;
    for (const idioma of ['es', 'en']) {
      const t = plano(X.feedbackTres(it, [0, 1, 2, 3], idioma) + ' ' + X.feedbackTres(it, [], idioma));
      assert.doesNotMatch(t, /(Has marcado|Te has dejado|You marked|You missed) (?!la |the letter )/, `${idioma}: ${t.slice(0, 200)}`);
      const ex = plano(X.explicaTres(it, idioma));
      assert.doesNotMatch(ex, /; (?!la |the letter )/, `${idioma}: ${ex}`);
      assert.match(ex, idioma === 'es' ? /coinciden\. La [A-Z] / : /match\. The letter [A-Z] /, ex);
    }
  }
  assert.ok(vistos > 80, `solo ${vistos} ítems de letras`);
});

test('ejercicio 3: la explicación dibuja los ejes de toda figura que tenga alguno, también si no vale (297)', () => {
  // Con «eje vertical», el trapecio isósceles tumbado salía sin ningún eje mientras el texto decía «solo tiene un eje horizontal».
  const rng = crearRng(2970);
  let vistos = 0;
  for (let i = 0; i < 300; i++) {
    const it = L.generarTres(rng);
    const tarjetas = X.explicaTres(it, 'es').split('tarjeta--explica').slice(1);
    assert.equal(tarjetas.length, 4);
    it.figuras.forEach((f, j) => {
      const conEjes = tarjetas[j].includes(X.dibujar(f, 'es', { giro: it.giros[j], ejes: true }));
      assert.equal(conEjes, L.numeroEjes(f) !== 0, `${f.tipo} ${f.le ?? ''}`);
      if (L.numeroEjes(f) !== 0 && !L.buenasTres(it)[j]) vistos++;
    });
  }
  assert.ok(vistos > 10, `solo ${vistos} figuras con ejes que no valen`);
});
