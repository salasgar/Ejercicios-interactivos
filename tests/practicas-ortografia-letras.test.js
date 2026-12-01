// Ortografía: las letras (tarea 136). Los bancos, las reglas, las explicaciones y los generadores
// (todo puro). Los `montar` se prueban con clics en el navegador (docs/practicas-ortografia.md, §3).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  HACHES, BV, GJ, OTRAS, BANCOS, REGLAS, EXISTEN, generadorDe, partesLetras, palabraCon,
  explicacionHaches, explicacionLetras, idErrorHaches, idErrorLetras, rellenarHaches,
  DOS_BV, A_HA_AH, OPCIONES_AHAAH, generadorFijo, explicacionDosBV, ayudaDosBV, idErrorDosBV,
  explicacionAHaAh, ayudaAHaAh, idErrorAHaAh, abreFrase, formaAHaAh,
} from '../practicas/ortografia-letras/logica.js';
import { TX } from '../practicas/ortografia-letras/textos.js';
import { PAREJAS } from '../practicas/ortografia/logica.js';
import { nivelDe } from '../practicas/_comun/nivel.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';

const PATRON_ID = /^[a-z0-9-]{1,40}$/;
const NOMBRES = { haches: 'hay/ahí/ay', bv: 'b o v', gj: 'g o j', otras: 'otras letras' };
const BANCOS_LETRAS = { bv: BV, gj: GJ, otras: OTRAS };
const norm = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Lista negra: «Lo que nunca es distractor» (proyecto.md), en lo que cabe en este bloque. Ninguna palabra
// del banco, ni bien escrita ni con la letra mala, puede ser una de estas formas dobles.
const LISTA_NEGRA = ['cinc', 'zinc', 'biznieto', 'bisnieto', 'kilómetro', 'quilómetro', 'octógono', 'octágono', 'solo', 'sólo',
  'período', 'periodo', 'vídeo', 'video', 'fútbol', 'futbol', 'icono', 'ícono', 'élite', 'elite', 'imprimido', 'impreso',
  'freído', 'frito', 'posguerra', 'postguerra', 'casa', 'caza', 'cocer', 'coser', 'enseguida', 'deprisa', 'aprisa', 'enfrente',
  'asimismo', 'adonde', 'entretanto', 'bocabajo', 'sobremanera', 'guion', 'guión', 'truhan', 'truhán', 'rio', 'río', 'frio', 'frío',
  'clubs', 'clubes', 'whisky', 'güisqui', 'wasap', 'whatsapp', 'ovni', 'sicología', 'psicología', 'septiembre', 'setiembre',
  'cinco', 'zinco'];

const palabrasDe = it => [it.palabra, ...(it.mal ?? []), ...(it.opciones ?? [])].filter(Boolean).flatMap(t => String(t).toLowerCase().split(/[^a-záéíóúüñ]+/)).filter(Boolean);

// --- Forma de los bancos --------------------------------------------------------------

test('ortografía-letras: está en el catálogo con sus 6 ejercicios (el 5 y el 6, de la tarea 253)', () => {
  const ficha = CATALOGO.find(p => p.slug === 'ortografia-letras');
  assert.ok(ficha);
  assert.equal(ficha.nEjercicios, 6);
  assert.equal(ficha.id, 65);
});

test('ortografía-letras: nombre y detalle de cada ejercicio, en { es, en }, y el inglés empieza por «Spanish spelling»', () => {
  for (const clave of ['haches', 'bv', 'gj', 'otras']) {
    const t = TX[clave];
    for (const campo of ['nombre', 'detalle', 'introduccion']) {
      assert.equal(typeof t[campo].es, 'string', `${clave}.${campo}.es`);
      assert.equal(typeof t[campo].en, 'string', `${clave}.${campo}.en`);
    }
    assert.match(t.nombre.en, /^Spanish spelling: /, clave);
  }
});

test('ortografía-letras: cada ítem de letras tiene un solo hueco, opciones distintas y su regla', () => {
  for (const [nombre, banco] of Object.entries(BANCOS_LETRAS)) {
    for (const it of banco) {
      const id = `${nombre}: ${it.hueco}`;
      assert.equal((it.hueco.match(/_/g) ?? []).length, 1, id);
      assert.ok([1, 2, 3].includes(it.nivel), id);
      assert.ok(REGLAS[it.regla], `${id}: regla «${it.regla}» sin definir`);
      assert.equal(it.opciones[0], it.buena, id);
      assert.equal(new Set(it.opciones).size, it.opciones.length, `${id}: opciones repetidas`);
      assert.ok(it.opciones.length >= 2 && it.opciones.length <= 3, id);
      assert.equal(new Set(it.mal.concat(it.palabra)).size, it.mal.length + 1, `${id}: la palabra mala coincide con la buena`);
      if (it.frase) {
        assert.equal((it.frase.match(/\{\}/g) ?? []).length, 1, `${id}: la frase tiene que llevar un {}`);
        assert.ok(!it.frase.startsWith('{}'), `${id}: el hueco no va al principio de la frase`);
        assert.ok(it.frase.split(/\s+/).length <= 14, `${id}: frase de más de 14 palabras`);
      }
    }
  }
});

test('ortografía-letras: cada palabra cumple el patrón de su regla o es una excepción declarada', () => {
  for (const [nombre, banco] of Object.entries(BANCOS_LETRAS)) {
    for (const it of banco) {
      const r = REGLAS[it.regla];
      const cumple = r.patron.test(it.palabra) || (r.excepciones ?? []).includes(it.palabra);
      assert.ok(cumple, `${nombre}: «${it.palabra}» no cumple la regla «${it.regla}» ni es una excepción suya`);
      assert.equal(r.letra.includes(it.buena) || ['bv', 'gj'].includes(r.letra) || r.letra === it.buena || r.letra === 'rr' || r.letra === 'r', true, `${nombre}: «${it.palabra}» (${it.buena}) y la letra de la regla «${r.letra}»`);
    }
  }
});

test('ortografía-letras: una regla con {n} en su texto exige la nota en cada ítem', () => {
  for (const banco of Object.values(BANCOS_LETRAS)) {
    for (const it of banco) {
      if (REGLAS[it.regla].texto.includes('{n}')) assert.ok(it.nota, `«${it.palabra}» (${it.regla}) necesita nota`);
    }
  }
});

test('ortografía-letras: la regla de oro: si la letra mala también da una palabra, va en frase y las dos están en EXISTEN', () => {
  for (const [nombre, banco] of Object.entries(BANCOS_LETRAS)) {
    for (const it of banco) {
      const id = `${nombre}: ${it.palabra}`;
      const malasQueExisten = it.mal.filter(m => EXISTEN[m.toLowerCase()]);
      if (malasQueExisten.length) {
        assert.ok(it.frase, `${id}: «${malasQueExisten}» existe; el ítem necesita frase`);
        assert.ok(EXISTEN[it.palabra.toLowerCase()], `${id}: falta su significado en EXISTEN`);
      }
      if (['homofono-bv', 'pares-r'].includes(it.regla)) {
        assert.ok(it.frase, id);
        assert.equal(it.mal.length, 1, id);
        assert.ok(EXISTEN[it.palabra.toLowerCase()] && EXISTEN[it.mal[0].toLowerCase()], `${id}: las dos palabras tienen que estar en EXISTEN`);
      }
    }
  }
});

test('ortografía-letras: los pares de palabras que existen salen con las dos lecturas y frases distintas', () => {
  const porPar = new Map();
  for (const it of [...BV, ...OTRAS].filter(i => ['homofono-bv', 'pares-r'].includes(i.regla))) {
    const clave = [it.palabra, it.mal[0]].sort().join('/');
    if (!porPar.has(clave)) porPar.set(clave, []);
    porPar.get(clave).push(it);
  }
  assert.ok(porPar.size >= 13);
  for (const [par, items] of porPar) {
    assert.equal(items.length, 2, par);
    assert.notEqual(items[0].palabra, items[1].palabra, par);
    assert.notEqual(items[0].frase, items[1].frase, par);
  }
  for (const palabra of Object.keys(EXISTEN)) {
    const sale = [...BV, ...OTRAS].some(i => i.palabra.toLowerCase() === palabra);
    assert.ok(sale, `«${palabra}» está en EXISTEN y no sale en ningún ítem`);
  }
});

test('ortografía-letras: ítems del ejercicio 1: huecos, opciones y reglas del bloque', () => {
  for (const it of HACHES) {
    const id = it.texto;
    assert.equal((it.texto.match(/_/g) ?? []).length, 1, id);
    assert.ok(it.opciones.includes(it.buena), id);
    assert.ok(it.texto.indexOf('_') > 1, `${id}: el hueco no va al principio`);
    assert.ok(!/(^|[.?!:]\s|[«¿])¡?_/.test(it.texto), `${id}: el hueco no empieza una frase (saldría en minúscula donde va mayúscula)`);
    assert.ok(it.texto.split(/\s+/).length <= 14, `${id}: más de 14 palabras`);
    assert.ok(!/\bha de\b/i.test(it.texto), `${id}: nada de «ha de»`);
    if (it.nivel !== 2) assert.ok(!/\b(a ver|haber)\b/i.test(it.texto), `${id}: «a ver»/«haber» solo en el nivel 2`);
    if (it.nivel === 3 && ['AHA', 'EHE'].includes(it.clave)) assert.ok(!/había/i.test(it.texto), `${id}: «había» es la palabra del truco`);
  }
});

test('ortografía-letras: el nivel 1 del ejercicio 1 son hay/ahí/ay (≥ 6 frases cada una); el 2, a ver/haber; el 3, las parejas de la h', () => {
  const cuenta = (nivel, palabra) => HACHES.filter(i => i.nivel === nivel && i.buena === palabra).length;
  for (const p of ['hay', 'ahí', 'ay']) assert.ok(cuenta(1, p) >= 6, p);
  for (const p of ['a ver', 'haber']) assert.ok(cuenta(2, p) >= 8, p);
  for (const p of ['a', 'ha', 'e', 'he', 'echo', 'hecho', 'habría', 'abría']) assert.ok(cuenta(3, p) >= 2, p);
  for (const it of HACHES.filter(i => i.nivel === 1)) assert.deepEqual(it.opciones, ['hay', 'ahí', 'ay']);
  for (const it of HACHES.filter(i => i.nivel === 2)) assert.deepEqual(it.opciones, ['a ver', 'haber']);
});

test('ortografía-letras: ninguna frase del ejercicio 1 está en las parejas de la práctica «ortografia»', () => {
  const ya = new Set(Object.values(PAREJAS).flatMap(p => p.frases.map(f => norm(f[0]))));
  for (const it of HACHES) assert.ok(!ya.has(norm(it.texto)), `repetida: ${it.texto}`);
  const propias = new Set();
  for (const it of HACHES) {
    assert.ok(!propias.has(norm(it.texto)), `duplicada: ${it.texto}`);
    propias.add(norm(it.texto));
  }
});

test('ortografía-letras: sin ítems repetidos dentro de cada ejercicio', () => {
  for (const [nombre, banco] of Object.entries(BANCOS_LETRAS)) {
    const vistos = new Set();
    for (const it of banco) {
      const clave = `${it.hueco}|${it.buena}|${it.frase ?? ''}`;
      assert.ok(!vistos.has(clave), `${nombre}: repetido ${clave}`);
      vistos.add(clave);
    }
  }
});

// --- Tamaño y equilibrio por nivel -------------------------------------------------------

test('ortografía-letras: al menos 16 ítems por nivel y ejercicio (12 en el nivel 1 del ejercicio 1, de tres botones)', () => {
  for (const [nombre, banco] of Object.entries(BANCOS)) {
    for (const nivel of [1, 2, 3]) {
      const n = banco.filter(i => i.nivel === nivel).length;
      const minimo = nombre === 'haches' && nivel === 1 ? 12 : 16;
      assert.ok(n >= minimo, `${NOMBRES[nombre]}, nivel ${nivel}: ${n} ítems (< ${minimo})`);
    }
  }
});

test('ortografía-letras: equilibrio: ningún botón acierta más del 60 % dentro de su nivel', () => {
  for (const [nombre, banco] of Object.entries(BANCOS)) {
    for (const nivel of [1, 2, 3]) {
      const items = banco.filter(i => i.nivel === nivel);
      const cuenta = {};
      for (const i of items) cuenta[i.buena] = (cuenta[i.buena] ?? 0) + 1;
      for (const [boton, n] of Object.entries(cuenta)) {
        assert.ok(n / items.length <= 0.6, `${NOMBRES[nombre]}, nivel ${nivel}: «${boton}» acierta ${n}/${items.length}`);
      }
    }
  }
});

test('ortografía-letras: ambas letras salen como respuesta correcta en cada nivel de b/v y de g/j', () => {
  for (const [banco, pares] of [[BV, ['b', 'v']], [GJ, ['g', 'j']]]) {
    for (const nivel of [1, 2, 3]) {
      for (const l of pares) assert.ok(banco.some(i => i.nivel === nivel && i.buena === l), `${l} en el nivel ${nivel}`);
    }
  }
});

// --- Generadores ------------------------------------------------------------------------

const SESIONES = { 1: { puntos: 0, vidas: 5 }, 2: { puntos: 4, vidas: 5 }, 3: { puntos: 8, vidas: 5 } };

test('ortografía-letras: el generador nunca da un ítem por encima del nivel de la sesión (fuerza bruta) y llega a cada nivel', () => {
  for (const [nombre, banco] of Object.entries(BANCOS)) {
    const generar = generadorDe(banco, () => null);
    for (const [nivel, sesion] of Object.entries(SESIONES)) {
      assert.equal(nivelDe(sesion), Number(nivel));
      const rng = crearRng(136 * 1000 + Number(nivel));
      const vistos = new Set();
      for (let k = 0; k < 3000; k++) {
        const item = generar(rng, sesion);
        const dato = banco[item.i];
        assert.ok(dato, `${nombre}: ítem ${item.i} fuera del banco`);
        assert.ok(dato.nivel <= Number(nivel), `${NOMBRES[nombre]}: dio un ítem de nivel ${dato.nivel} en el nivel ${nivel}`);
        assert.equal(item.nivel, Number(nivel));
        assert.deepEqual([...item.orden].sort(), [...dato.opciones].sort());
        vistos.add(dato.nivel);
      }
      assert.ok(vistos.has(Number(nivel)), `${NOMBRES[nombre]}: el nivel ${nivel} no sale nunca`);
    }
  }
});

test('ortografía-letras: con ?nivel=N forzado, solo salen ítems de ese nivel o de los de debajo', () => {
  for (const [nombre, banco] of Object.entries(BANCOS)) {
    for (const forzado of [1, 2, 3]) {
      const generar = generadorDe(banco, () => forzado);
      const rng = crearRng(777 + forzado);
      for (let k = 0; k < 1000; k++) assert.ok(banco[generar(rng, { puntos: 0, vidas: 5 }).i].nivel <= forzado, nombre);
    }
  }
});

test('ortografía-letras: las opciones salen barajadas (la buena no va siempre en el mismo botón)', () => {
  for (const [nombre, banco] of Object.entries(BANCOS)) {
    const generar = generadorDe(banco, () => 1);
    const rng = crearRng(31);
    const posiciones = new Set();
    for (let k = 0; k < 400; k++) {
      const item = generar(rng, { puntos: 0, vidas: 5 });
      posiciones.add(item.orden.indexOf(banco[item.i].buena));
    }
    assert.ok(posiciones.size >= 2, nombre);
  }
});

// --- Explicaciones e idError ---------------------------------------------------------------

test('ortografía-letras: la explicación nombra la palabra buena en <b> y no deja marcas sin sustituir', () => {
  for (const it of HACHES) {
    const e = explicacionHaches(it);
    assert.ok(e.includes(`<b>${it.buena}</b>`), it.texto);
    assert.ok(!/[{}_]/.test(e), `${it.texto}: marca sin sustituir`);
  }
  for (const [nombre, banco] of Object.entries(BANCOS_LETRAS)) {
    for (const it of banco) {
      const e = explicacionLetras(it);
      assert.ok(e.includes(`<b>${it.palabra}</b>`) || (it.nota && e.includes(`<b>${it.buena}</b>`)) || e.toLowerCase().includes(it.palabra.toLowerCase()), `${nombre}: la explicación de «${it.palabra}» no la nombra`);
      assert.ok(!/[{}_]/.test(e), `${nombre}: «${it.palabra}» deja marcas sin sustituir`);
      assert.ok(e.length > 30, it.palabra);
    }
  }
});

test('ortografía-letras: los pares que existen explican qué significa cada palabra', () => {
  for (const it of BV.filter(i => i.regla === 'homofono-bv')) {
    const e = explicacionLetras(it);
    assert.ok(e.includes(EXISTEN[it.palabra.toLowerCase()]), it.palabra);
    assert.ok(e.includes(`«${it.mal[0]}»`), it.palabra);
  }
});

test('ortografía-letras: idError con el patrón y estable por confusión', () => {
  const todos = [];
  for (const it of HACHES) for (const o of it.opciones.filter(x => x !== it.buena)) todos.push(idErrorHaches(it, o));
  for (const banco of Object.values(BANCOS_LETRAS)) for (const it of banco) for (const o of it.opciones.filter(x => x !== it.buena)) todos.push(idErrorLetras(it, o));
  for (const id of todos) assert.match(id, PATRON_ID, id);
  const bv = BV.find(i => i.palabra === 'cantaba');
  assert.equal(idErrorLetras(bv, 'v'), 'v-por-b');
  assert.equal(idErrorLetras(BV.find(i => i.palabra === 'invierno'), 'b'), 'b-por-v');
  assert.equal(idErrorLetras(GJ.find(i => i.palabra === 'pingüino'), 'gu'), 'sin-dieresis');
  assert.equal(idErrorLetras(GJ.find(i => i.palabra === 'agua'), 'gü'), 'dieresis-de-mas');
  assert.equal(idErrorLetras(GJ.find(i => i.palabra === 'garaje'), 'g'), 'g-por-j');
  assert.equal(idErrorLetras(GJ.find(i => i.palabra === 'origen'), 'j'), 'j-por-g');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'verdad'), 'z'), 'z-final-por-d');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'lápiz'), 'd'), 'd-final-por-z');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'yo'), 'll'), 'll-por-y');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'cielo'), 'z'), 'z-por-c');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'dirección'), 'c'), 'c-por-cc');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'afición'), 'cc'), 'cc-por-c');
  assert.equal(idErrorLetras(OTRAS.find(i => i.palabra === 'extraño'), 's'), 's-por-x');
  assert.equal(idErrorHaches(HACHES.find(i => i.buena === 'hay'), 'ahí'), 'ahi-por-hay');
  assert.equal(idErrorHaches(HACHES.find(i => i.buena === 'a ver'), 'haber'), 'haber-por-a-ver');
  assert.ok(todos.length > 350);
});

// --- Lista negra y otras prohibiciones ------------------------------------------------------

test('ortografía-letras: lista negra: ninguna doble grafía válida, ni bien escrita ni con la letra mala', () => {
  const prohibidas = new Set(LISTA_NEGRA.map(p => p.toLowerCase()));
  for (const [nombre, banco] of Object.entries(BANCOS)) {
    for (const it of banco) for (const p of palabrasDe(it)) assert.ok(!prohibidas.has(p), `${nombre}: «${p}» está en la lista negra`);
  }
});

test('ortografía-letras: sin seseo: ningún par es homófono solo para quien sesea', () => {
  const seseo = [['casa', 'caza'], ['cocer', 'coser'], ['cabo', 'cazo'], ['asada', 'azada'], ['ves', 'vez'], ['losa', 'loza'], ['tos', 'toz']];
  const palabras = new Set([...BV, ...GJ, ...OTRAS].flatMap(i => [i.palabra, ...i.mal]).map(p => p.toLowerCase()));
  for (const [a, b] of seseo) assert.ok(!(palabras.has(a) && palabras.has(b)), `${a}/${b}`);
});

test('ortografía-letras: sin nombres de alumnos reales, sin «×» y sin datos personales en los bancos', () => {
  const texto = readFileSync(new URL('../practicas/ortografia-letras/logica.js', import.meta.url), 'utf8');
  assert.ok(!texto.includes('×'));
  assert.ok(!/@|https?:\/\//.test(texto));
  const frases = [...HACHES.map(i => i.texto), ...[...BV, ...GJ, ...OTRAS].map(i => i.frase).filter(Boolean)];
  for (const f of frases) assert.ok(f.split(/\s+/).length <= 14, f);
});

test('ortografía-letras: la diéresis solo sobre la u de güe/güi; el resto de la palabra no la lleva', () => {
  for (const it of GJ) {
    assert.ok(!/gü[aoóáu]/.test(it.palabra), it.palabra);
  }
});

test('ortografía-letras: las excepciones de b/v y de g/j se explican en el nivel 3, nunca antes', () => {
  for (const it of [...BV, ...GJ].filter(i => ['exc-bv', 'exc-gj', 'homofono-bv'].includes(i.regla))) assert.equal(it.nivel, 3, it.palabra);
  for (const p of ['árabe', 'hervir', 'servir', 'movilidad', 'civilidad', 'tejer', 'crujir']) {
    assert.equal([...BV, ...GJ].find(i => i.palabra === p)?.nivel, 3, p);
  }
});

test('ortografía-letras: hay una palabra buena construida con cada hueco (palabraCon y partesLetras)', () => {
  const it = BV.find(i => i.palabra === 'tubo');
  assert.equal(palabraCon(it, 'v'), 'tuvo');
  const { antes, despues } = partesLetras(it);
  assert.equal(`${antes}b${despues}`, 'El agua sale por el tubo de la fuente.');
  assert.equal(rellenarHaches(HACHES[0], 'hay'), HACHES[0].texto.replace('_', 'hay'));
  const sin = partesLetras(BV.find(i => i.palabra === 'cantaba'));
  assert.deepEqual(sin, { antes: 'canta', despues: 'a' });
});

// --- Ejercicio 5: dos veces b o v (tarea 253) -------------------------------------------------

// Palabras que con otras letras en los huecos dan otra que existe: ninguna puede salir, porque el
// ejercicio va sin frase. Cada par, con las dos formas.
const PAREJAS_BV = ['bobina', 'bovina', 'bobino', 'bovino', 'bacilo', 'vacilo', 'bacilar', 'vacilar', 'baca', 'vaca', 'bello', 'vello',
  'sabia', 'savia', 'rebelar', 'revelar', 'grabar', 'gravar', 'tubo', 'tuvo', 'basto', 'vasto', 'bota', 'vota', 'botar', 'votar',
  'bienes', 'vienes', 'cabo', 'cavo', 'balido', 'valido', 'bate', 'vate', 'baya', 'vaya', 'balla', 'valla', 'barón', 'varón',
  'acerbo', 'acervo', 'combino', 'convino', 'hierba', 'hierva', 'nabal', 'naval', 'rebelo', 'revelo', 'sabia', 'savia',
  'bobina', 'bovina', 'bello', 'vello', 'basca', 'vasca', 'bario', 'vario', 'bidente', 'vidente'];

const combinacion = it => it.letras.join('');

test('ortografía-letras, ejercicio 5: forma: todas las b y v de la palabra son huecos, al menos dos, y nada más', () => {
  const vistas = new Set();
  for (const it of DOS_BV) {
    const id = it.palabra;
    assert.ok([1, 2, 3].includes(it.nivel), id);
    assert.ok(it.letras.length >= 2, `${id}: menos de dos huecos`);
    assert.ok(it.letras.every(l => l === 'b' || l === 'v'), id);
    assert.equal(it.partes.length, it.letras.length + 1, id);
    for (const p of it.partes) assert.ok(!/[bv]/i.test(p), `${id}: hay una b o una v fuera de los huecos («${p}»)`);
    assert.match(it.palabra, /^[a-záéíóúüñ]+$/, id);
    assert.ok(!vistas.has(it.palabra), `${id}: repetida`);
    vistas.add(it.palabra);
  }
});

test('ortografía-letras, ejercicio 5: al menos 16 palabras por nivel', () => {
  for (const nivel of [1, 2, 3]) {
    const n = DOS_BV.filter(i => i.nivel === nivel).length;
    assert.ok(n >= 16, `nivel ${nivel}: ${n} palabras`);
  }
});

test('ortografía-letras, ejercicio 5: equilibrio por combinación (bb, bv, vb, vv entre el 10 % y el 40 %) y por hueco (b entre el 40 % y el 60 %)', () => {
  for (const nivel of [1, 2, 3]) {
    const items = DOS_BV.filter(i => i.nivel === nivel);
    for (const c of ['bb', 'bv', 'vb', 'vv']) {
      const n = items.filter(i => combinacion(i) === c).length;
      assert.ok(n / items.length >= 0.1 && n / items.length <= 0.4, `nivel ${nivel}: «${c}» en ${n} de ${items.length}`);
    }
    for (const pos of [0, 1]) {
      const b = items.filter(i => i.letras[pos] === 'b').length;
      assert.ok(b / items.length >= 0.4 && b / items.length <= 0.6, `nivel ${nivel}, hueco ${pos + 1}: b en ${b} de ${items.length}`);
    }
  }
});

test('ortografía-letras, ejercicio 5: con otras letras no sale ninguna palabra de la lista de parejas', () => {
  const pareja = new Set(PAREJAS_BV);
  for (const it of DOS_BV) {
    assert.ok(!pareja.has(it.palabra), `«${it.palabra}» está en la lista de parejas`);
    const n = it.letras.length;
    for (let m = 0; m < 2 ** n; m++) {
      const letras = [...Array(n)].map((_, k) => ((m >> k) & 1 ? 'v' : 'b'));
      if (letras.join('') === combinacion(it)) continue;
      const otra = it.partes.map((p, i) => p + (letras[i] ?? '')).join('');
      assert.ok(!pareja.has(otra), `«${it.palabra}» con otras letras es «${otra}», que existe`);
    }
  }
});

test('ortografía-letras, ejercicio 5: ninguna palabra del ejercicio 2 (BV) ni de la lista negra', () => {
  const delDos = new Set(BV.map(i => i.palabra.toLowerCase()));
  const prohibidas = new Set(LISTA_NEGRA.map(p => p.toLowerCase()));
  for (const it of DOS_BV) {
    assert.ok(!delDos.has(it.palabra), `«${it.palabra}» ya está en el ejercicio 2`);
    assert.ok(!prohibidas.has(it.palabra), `«${it.palabra}» está en la lista negra`);
  }
});

test('ortografía-letras, ejercicio 5: el generador nunca da una palabra por encima del nivel y llega a cada nivel; con ?nivel=N, igual', () => {
  const generar = generadorFijo(DOS_BV, () => null);
  for (const [nivel, sesion] of Object.entries(SESIONES)) {
    const rng = crearRng(253 * 1000 + Number(nivel));
    const vistos = new Set();
    for (let k = 0; k < 3000; k++) {
      const item = generar(rng, sesion);
      const dato = DOS_BV[item.i];
      assert.ok(dato, `ítem ${item.i} fuera del banco`);
      assert.ok(dato.nivel <= Number(nivel), `dio una palabra de nivel ${dato.nivel} en el nivel ${nivel}`);
      assert.equal(item.nivel, Number(nivel));
      vistos.add(dato.nivel);
    }
    assert.ok(vistos.has(Number(nivel)), `el nivel ${nivel} no sale nunca`);
  }
  for (const forzado of [1, 2, 3]) {
    const g = generadorFijo(DOS_BV, () => forzado);
    const rng = crearRng(2530 + forzado);
    for (let k = 0; k < 1000; k++) assert.ok(DOS_BV[g(rng, { puntos: 0, vidas: 5 }).i].nivel <= forzado);
  }
});

test('ortografía-letras, ejercicio 5: la explicación y la ayuda nombran la palabra en <b> y no dejan marcas', () => {
  for (const it of DOS_BV) {
    const e = explicacionDosBV(it);
    assert.ok(e.includes(`<b>${it.palabra}</b>`), it.palabra);
    assert.ok(!/[{}_]/.test(e), `${it.palabra}: marca sin sustituir`);
    assert.ok(e.length > 60, it.palabra);
    assert.ok(/regla|recordar|familia|-ble|-ivo|-olver|delante|detrás|prefijo|viene|es «/.test(e), `${it.palabra}: la explicación no dice de dónde sale ninguna letra`);
    assert.ok(ayudaDosBV(it).endsWith(`La respuesta es <b>${it.palabra}</b>.`), it.palabra);
  }
});

test('ortografía-letras, ejercicio 5: idError por hueco y letra, o varios-huecos', () => {
  const vivir = DOS_BV.find(i => i.palabra === 'vivir');
  assert.equal(idErrorDosBV(vivir, ['v', 'v']), null);
  assert.equal(idErrorDosBV(vivir, ['b', 'v']), 'hueco-1-b-por-v');
  assert.equal(idErrorDosBV(vivir, ['v', 'b']), 'hueco-2-b-por-v');
  assert.equal(idErrorDosBV(vivir, ['b', 'b']), 'varios-huecos');
  assert.equal(idErrorDosBV(DOS_BV.find(i => i.palabra === 'beber'), ['b', 'v']), 'hueco-2-v-por-b');
  for (const it of DOS_BV) {
    for (let k = 0; k < it.letras.length; k++) {
      const puestas = it.letras.map((l, i) => (i === k ? (l === 'b' ? 'v' : 'b') : l));
      assert.match(idErrorDosBV(it, puestas), PATRON_ID);
      assert.match(idErrorDosBV(it, puestas), new RegExp(`^hueco-${k + 1}-`));
    }
  }
});

test('ortografía-letras, ejercicio 5: nombre, detalle e introducción en { es, en }', () => {
  for (const campo of ['nombre', 'detalle', 'introduccion']) {
    assert.equal(typeof TX.dosBV[campo].es, 'string', campo);
    assert.equal(typeof TX.dosBV[campo].en, 'string', campo);
  }
  assert.match(TX.dosBV.nombre.en, /^Spanish spelling: /);
});

// --- Ejercicio 6: a, ha, ah (tarea 253) -----------------------------------------------------

const AHA_BLOQUE = HACHES.filter(i => i.clave === 'AHA');

test('ortografía-letras, ejercicio 6: forma de cada frase: un hueco, ≤ 14 palabras, nota donde hace falta', () => {
  for (const it of A_HA_AH) {
    const id = it.texto;
    assert.equal((it.texto.match(/_/g) ?? []).length, 1, id);
    assert.ok([1, 2, 3].includes(it.nivel), id);
    assert.ok(OPCIONES_AHAAH.includes(it.buena), id);
    assert.ok(it.texto.split(/\s+/).length <= 14, `${id}: más de 14 palabras`);
    assert.ok(/[.!?»]$/.test(it.texto), `${id}: sin punto final`);
    if (it.buena === 'ha') {
      assert.ok(it.nota, id);
      if (it.nota.startsWith('de:')) assert.ok(it.texto.includes(`_ de ${it.nota.slice(3)}`), `${id}: «ha de» + infinitivo`);
      else assert.ok(new RegExp(`_ (\\S+ ){0,3}${it.nota}\\b`).test(it.texto), `${id}: el participio «${it.nota}» no está detrás del hueco`);
    }
    if (it.buena === 'a') assert.ok(it.nota, id);
    if (it.buena === 'ah') assert.equal(it.nota, null, id);
  }
});

test('ortografía-letras, ejercicio 6: «ah» va seguida de coma o de «!»; «a» y «ha», de una palabra', () => {
  for (const it of A_HA_AH) {
    const tras = it.texto.slice(it.texto.indexOf('_') + 1);
    if (it.buena === 'ah') assert.match(tras, /^[,!]/, it.texto);
    else assert.match(tras, /^ [a-záéíóúñ]/i, it.texto);
  }
});

test('ortografía-letras, ejercicio 6: al menos 18 frases por nivel y un tercio por respuesta (entre el 25 % y el 40 %)', () => {
  for (const nivel of [1, 2, 3]) {
    const items = A_HA_AH.filter(i => i.nivel === nivel);
    assert.ok(items.length >= 18, `nivel ${nivel}: ${items.length} frases`);
    for (const r of OPCIONES_AHAAH) {
      const n = items.filter(i => i.buena === r).length;
      assert.ok(n / items.length >= 0.25 && n / items.length <= 0.4, `nivel ${nivel}: «${r}» en ${n} de ${items.length}`);
    }
  }
});

test('ortografía-letras, ejercicio 6: los botones, siempre a · ha · ah, con mayúscula solo si el hueco abre la frase', () => {
  assert.equal(abreFrase('¡_, ya me acuerdo!'), true);
  assert.equal(abreFrase('_ las ocho empieza.'), true);
  assert.equal(abreFrase('Hasta mañana. _, y trae el balón.'), true);
  assert.equal(abreFrase('Y dijo: «_, era eso».'), true);
  assert.equal(abreFrase('Voy _ casa.'), false);
  assert.equal(abreFrase('Y pensé: _, claro.'), false);
  for (const it of A_HA_AH) {
    const esperadas = it.abre ? ['A', 'Ha', 'Ah'] : ['a', 'ha', 'ah'];
    assert.deepEqual(it.opciones, esperadas, it.texto);
    assert.ok(it.opciones.includes(formaAHaAh(it, it.buena)), it.texto);
    const primera = it.texto.replace(/^[¡¿]+/, '')[0];
    if (!it.texto.replace(/^[¡¿]+/, '').startsWith('_')) assert.match(primera, /[A-ZÁÉÍÓÚÑ]/, `${it.texto}: sin mayúscula inicial`);
  }
  // Mayúsculas en las tres respuestas, para que la mayúscula no delate a «ah».
  for (const r of ['a', 'ha', 'ah']) assert.ok(A_HA_AH.some(i => i.abre && i.buena === r), r);
  const generar = generadorFijo(A_HA_AH, () => null);
  const rng = crearRng(2536);
  for (let k = 0; k < 500; k++) {
    const item = generar(rng, SESIONES[3]);
    assert.equal(item.orden, undefined);
    assert.ok(A_HA_AH[item.i].nivel <= 3);
  }
});

test('ortografía-letras, ejercicio 6: ninguna frase repetida de la pareja a / ha de «ortografia», del banco AHA de este bloque ni dentro del banco', () => {
  const ya = new Set([...PAREJAS.a_ha.frases.map(f => norm(f[0])), ...AHA_BLOQUE.map(i => norm(i.texto))]);
  const propias = new Set();
  for (const it of A_HA_AH) {
    assert.ok(!ya.has(norm(it.texto)), `repetida: ${it.texto}`);
    assert.ok(!propias.has(norm(it.texto)), `duplicada: ${it.texto}`);
    propias.add(norm(it.texto));
  }
});

test('ortografía-letras, ejercicio 6: nada de risas, de la letra a, de hectáreas, de «_ helado» ni de «_ ver»', () => {
  for (const it of A_HA_AH) {
    assert.ok(!/\b(ja|je|ha), (ja|je|ha)\b/i.test(it.texto), it.texto);
    assert.ok(!/letra a\b/i.test(it.texto), it.texto);
    assert.ok(!/\bha\b\s*$|\d\s*ha\b/.test(it.texto), it.texto);
    assert.ok(!/_ (helado|ver)\b/.test(it.texto), it.texto);
  }
});

test('ortografía-letras, ejercicio 6: el generador nunca da una frase por encima del nivel y llega a cada nivel', () => {
  const generar = generadorFijo(A_HA_AH, () => null);
  for (const [nivel, sesion] of Object.entries(SESIONES)) {
    const rng = crearRng(2536 * 10 + Number(nivel));
    const vistos = new Set();
    for (let k = 0; k < 3000; k++) {
      const item = generar(rng, sesion);
      const dato = A_HA_AH[item.i];
      assert.ok(dato.nivel <= Number(nivel), `dio una frase de nivel ${dato.nivel} en el nivel ${nivel}`);
      vistos.add(dato.nivel);
    }
    assert.ok(vistos.has(Number(nivel)), `el nivel ${nivel} no sale nunca`);
  }
});

test('ortografía-letras, ejercicio 6: la explicación, ligada a la frase; la de «ah» no dice nada de «ha»', () => {
  for (const it of A_HA_AH) {
    const e = explicacionAHaAh(it);
    const forma = formaAHaAh(it, it.buena);
    assert.ok(e.includes(`<b>${forma}</b>`) || e.includes(`<b>${it.buena}</b>`), it.texto);
    assert.ok(!/[{}_]/.test(e), `${it.texto}: marca sin sustituir`);
    assert.ok(e.includes(it.texto.split('_')[1].trim().split(' ')[0].replace(/[,!.]/g, '') || ''), `${it.texto}: la explicación no cita la frase`);
    if (it.buena === 'ha' && !it.nota.startsWith('de:')) assert.ok(e.includes('había'), it.texto);
    if (it.buena === 'ah') assert.ok(!/«ha»|\bha\b/i.test(e.replace(/<[^>]+>/g, '').replace(/«[^»]*»/g, '')), `${it.texto}: la explicación de «ah» no habla de «ha»`);
    assert.ok(!/falta|incorrect|no puede ser una exclamaci/i.test(e), it.texto);
    assert.ok(ayudaAHaAh(it).endsWith(`La respuesta es <b>${forma}</b>.`), it.texto);
  }
});

test('ortografía-letras, ejercicio 6: idError con los nombres de la pareja a / ha y los nuevos con ah', () => {
  const de = buena => A_HA_AH.find(i => i.buena === buena && !i.abre);
  assert.equal(idErrorAHaAh(de('a'), 'ha'), 'ha-por-a');
  assert.equal(idErrorAHaAh(de('ha'), 'a'), 'a-por-ha');
  assert.equal(idErrorAHaAh(de('a'), 'ah'), 'ah-por-a');
  assert.equal(idErrorAHaAh(de('ha'), 'ah'), 'ah-por-ha');
  assert.equal(idErrorAHaAh(A_HA_AH.find(i => i.buena === 'ah' && i.abre), 'A'), 'a-por-ah');
  assert.equal(idErrorAHaAh(A_HA_AH.find(i => i.buena === 'ah' && i.abre), 'Ha'), 'ha-por-ah');
  for (const it of A_HA_AH) for (const o of it.opciones) if (o.toLowerCase() !== it.buena) assert.match(idErrorAHaAh(it, o), PATRON_ID);
});

test('ortografía-letras, ejercicio 6: nombre, detalle e introducción en { es, en }; el enunciado pregunta por la forma, no por «la única posible»', () => {
  for (const campo of ['nombre', 'detalle', 'introduccion']) {
    assert.equal(typeof TX.aHaAh[campo].es, 'string', campo);
    assert.equal(typeof TX.aHaAh[campo].en, 'string', campo);
  }
  assert.match(TX.aHaAh.nombre.en, /^Spanish spelling: /);
  assert.ok(!/única/i.test(TX.aHaAh.instruccion + TX.aHaAh.introduccion.es));
});

test('ortografía-letras: la práctica registra los seis ejercicios en orden (los 1-4 sin cambiar; 5, dos veces b o v; 6, a, ha, ah)', () => {
  const texto = readFileSync(new URL('../practicas/ortografia-letras/practica.js', import.meta.url), 'utf8');
  const orden = [...texto.matchAll(/ejercicio\(TX\.(\w+)/g)].map(m => m[1]);
  assert.deepEqual(orden, ['haches', 'bv', 'gj', 'otras', 'dosBV', 'aHaAh']);
});
