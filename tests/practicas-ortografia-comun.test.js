// Piezas comunes de la ortografía (practicas/_comun/ortografia.js, tarea 134): lo puro
// (textos, slug, barajar, conjuntos y, desde la 245, la corrección de las piezas de teclear, de
// puntuar y de varios huecos) y los esqueletos de los nueve bloques. Los `montar` necesitan el
// navegador y se prueban con clics (docs/practicas-ortografia.md, §3).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TXO, slug, barajarOpciones, conjuntoIgual, enConstruccion, ESTILOS, montarHueco, montarElegir, montarTocar, montarDosPasos, montarEscribir, montarPuntuar, montarHuecos, normalizarEscrito, compararEscrito, conMayuscula, validarSignos, compararSignos, palabraConHuecos, compararHuecos, agruparHuecos } from '../practicas/_comun/ortografia.js';
import { slug as slugDeLa45 } from '../practicas/ortografia/logica.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { validarPractica } from '../practicas/_comun/base.js';
import { crearRng } from '../practicas/_comun/rng.js';

const BLOQUES = {
  'ortografia-tildes': 135, 'ortografia-letras': 136, 'ortografia-puntuacion': 137, 'ortografia-palabras': 138, 'ortografia-ampliacion': 139,
  // La segunda ampliación (tarea 245).
  'ortografia-verbos': 246, 'ortografia-textos': 247, 'gramatica-concordancia': 248, 'gramatica-usos': 249,
};

test('ortografía común: los textos, en español y sin huecos', () => {
  for (const clave of ['hueco', 'escrita', 'significado', 'tocar', 'tocar_varias', 'comprobar', 'ninguna', 'bien', 'mal']) {
    assert.equal(typeof TXO[clave], 'string', clave);
    assert.ok(TXO[clave].trim().length > 0, clave);
  }
  assert.equal(TXO.hueco, '¿Qué palabra va en el hueco?');
  assert.equal(TXO.escrita, '¿Cuál está bien escrita?');
  for (const clave of ['escribir', 'escribir_hueco', 'puntuar_coma', 'puntuar_punto', 'puntuar_coma_nota', 'puntuar_punto_nota', 'huecos']) {
    assert.ok(TXO[clave]?.trim().length > 0, clave);
  }
  assert.equal(TXO.coma_tras('pan'), 'Coma después de «pan»');
  assert.equal(TXO.punto_tras('pan'), 'Punto después de «pan»');
  assert.equal(TXO.hueco_n(2), 'Hueco 2');
  for (const f of [montarHueco, montarElegir, montarTocar, montarDosPasos, montarEscribir, montarPuntuar, montarHuecos]) assert.equal(typeof f, 'function');
  assert.match(ESTILOS, /\.oracion/);
});

test('ortografía común: slug sin tildes, en minúsculas y con guiones, como el de la 45', () => {
  assert.equal(slug('Haber'), 'haber');
  assert.equal(slug('por qué'), 'por-que');
  assert.equal(slug('Sí, él'), 'si-el');
  assert.equal(slug('aún/aun'), 'aun-aun');
  assert.equal(slug('pingüino'), 'pinguino');
  assert.equal(slug(12), '12');
  for (const t of ['¿Por qué?', 'Ésta es la prueba', 'más vale', 'echo de menos', 'ñandú']) {
    assert.equal(slug(t), slugDeLa45(t), t);
    assert.match(slug(t), /^[a-z0-9-]*$/, t);
  }
});

test('ortografía común: barajarOpciones guarda la posición de cada texto en `k` y no pierde ninguno', () => {
  const rng = crearRng(134);
  const textos = ['ha', 'a', 'ah'];
  const vistas = new Set();
  for (let i = 0; i < 300; i++) {
    const o = barajarOpciones(rng, textos);
    assert.equal(o.length, 3);
    for (const { k, texto } of o) assert.equal(textos[k], texto);
    assert.deepEqual(o.map(x => x.k).sort(), [0, 1, 2]);
    vistas.add(o.map(x => x.k).join(''));
  }
  assert.equal(vistas.size, 6, 'salen los seis órdenes');
  assert.deepEqual(textos, ['ha', 'a', 'ah'], 'no toca la lista original');
});

test('ortografía común: conjuntoIgual no mira el orden ni las repeticiones, y compara como texto', () => {
  assert.equal(conjuntoIgual([1, 3], [3, 1]), true);
  assert.equal(conjuntoIgual([], []), true);
  assert.equal(conjuntoIgual([2, 2], [2]), true);
  assert.equal(conjuntoIgual(['1'], [1]), true);
  assert.equal(conjuntoIgual([1], []), false);
  assert.equal(conjuntoIgual([], [0]), false);
  assert.equal(conjuntoIgual([1, 2], [1, 3]), false);
  assert.equal(conjuntoIgual([1, 2, 3], [1, 2]), false);
});

test('montarEscribir: lo tecleado se compara exacto, salvo los espacios de sobra y la forma Unicode', () => {
  assert.equal(normalizarEscrito('  a   ver '), 'a ver');
  assert.equal(normalizarEscrito(null), '');
  const item = { buena: 'también', mala: 'tanbién' };
  assert.deepEqual(compararEscrito('también', item), { acierto: true, error: null });
  assert.deepEqual(compararEscrito('  también ', item), { acierto: true, error: null });
  assert.deepEqual(compararEscrito('también', item), { acierto: true, error: null }, 'la é en dos caracteres (NFD)');
  assert.deepEqual(compararEscrito('a  ver', { buena: 'a ver' }), { acierto: true, error: null });
  assert.deepEqual(compararEscrito('cantase', { buena: 'cantara', validas: ['cantase'] }), { acierto: true, error: null });
  assert.equal(compararEscrito('aver', { buena: 'a ver' }).acierto, false, 'un espacio de menos sí cuenta');
});

test('montarEscribir: el tipo de error automático', () => {
  const error = (escrito, item) => {
    const r = compararEscrito(escrito, item);
    assert.equal(r.acierto, false, escrito);
    return r.error;
  };
  assert.equal(error('tanbién', { buena: 'también', mala: 'tanbién' }), 'sin-cambiar');
  // Dejar la mala manda aunque la mala solo falle en la tilde.
  assert.equal(error('exámen', { buena: 'examen', mala: 'exámen' }), 'sin-cambiar');
  assert.equal(error('matematicas', { buena: 'matemáticas', mala: 'matemáticaz' }), 'solo-falta-tilde');
  assert.equal(error('exámen', { buena: 'examen' }), 'tilde-de-mas');
  assert.equal(error('matématicas', { buena: 'matemáticas' }), 'tilde-de-mas', 'la tilde en otra letra');
  assert.equal(error('Haber', { buena: 'haber' }), 'solo-mayuscula');
  assert.equal(error('lunes', { buena: 'Lunes' }), 'solo-mayuscula');
  assert.equal(error('tambien', { buena: 'asimismo', validas: ['también'] }), 'solo-falta-tilde', 'mira también las válidas');
  // La ñ y la diéresis no son tildes; dos faltas a la vez no son «solo» una.
  assert.equal(error('ano', { buena: 'año' }), null);
  assert.equal(error('pinguino', { buena: 'pingüino' }), null);
  assert.equal(error('Matematicas', { buena: 'matemáticas' }), null);
  assert.equal(error('andé', { buena: 'anduve' }), null);
  for (const e of ['sin-cambiar', 'solo-falta-tilde', 'tilde-de-mas', 'solo-mayuscula']) assert.match(e, /^[a-z0-9-]{1,40}$/);
});

test('montarPuntuar: acierta solo con los huecos exactos y dice si faltan o sobran', () => {
  const signos = { 1: ',', 4: ',' };
  assert.deepEqual(compararSignos([4, 1], signos), { acierto: true, faltan: [], sobran: [], error: null });
  assert.deepEqual(compararSignos(['1', '4'], signos).acierto, true, 'los índices pueden venir como texto');
  assert.deepEqual(compararSignos([1], signos), { acierto: false, faltan: [4], sobran: [], error: 'falta-coma' });
  assert.deepEqual(compararSignos([1, 2, 4], signos), { acierto: false, faltan: [], sobran: [2], error: 'sobra-coma' });
  assert.deepEqual(compararSignos([1, 2], signos), { acierto: false, faltan: [4], sobran: [2], error: 'falta-y-sobra-coma' });
  assert.equal(compararSignos([], { 10: '.', 2: '.' }).error, 'falta-punto');
  assert.deepEqual(compararSignos([], { 10: '.', 2: '.' }).faltan, [2, 10], 'en orden de número, no de texto');
  assert.equal(compararSignos([3], { 2: '.' }).error, 'falta-y-sobra-punto');
  // Un texto al que no le falta nada.
  assert.deepEqual(compararSignos([], {}, ','), { acierto: true, faltan: [], sobran: [], error: null });
  assert.equal(compararSignos([0], {}, '.').error, 'sobra-punto');
  assert.equal(compararSignos([0], {}).error, 'sobra-coma');
});

test('montarPuntuar: validarSignos da el tipo y rechaza los ítems que no se podrían acertar', () => {
  const palabras = ['Compra', 'pan', 'leche', 'y', 'huevos.'];
  assert.equal(validarSignos({ palabras, signos: { 1: ',' } }), ',');
  assert.equal(validarSignos({ palabras, signos: { 1: '.', 3: '.' }, tipo: '.' }), '.');
  assert.equal(validarSignos({ palabras, signos: {}, tipo: ',' }), ',');
  assert.throws(() => validarSignos({ palabras, signos: {} }), /tipo/);
  assert.throws(() => validarSignos({ palabras, signos: { 1: ',', 2: '.' } }), /un solo tipo/);
  assert.throws(() => validarSignos({ palabras, signos: { 1: ',' }, tipo: '.' }), /un solo tipo/);
  assert.throws(() => validarSignos({ palabras, signos: { 1: ';' } }), /coma o un punto/);
  assert.throws(() => validarSignos({ palabras, signos: { 4: ',' } }), /no hay hueco/, 'detrás de la última palabra');
  assert.throws(() => validarSignos({ palabras, signos: { x: ',' } }), /no hay hueco/);
});

test('montarPuntuar: tras un punto, la primera letra en mayúscula, aunque lleve un signo delante', () => {
  assert.equal(conMayuscula('mañana'), 'Mañana');
  assert.equal(conMayuscula('él'), 'Él');
  assert.equal(conMayuscula('ñoquis'), 'Ñoquis');
  assert.equal(conMayuscula('¿vienes?'), '¿Vienes?');
  assert.equal(conMayuscula('«hola»'), '«Hola»');
  assert.equal(conMayuscula('Ana'), 'Ana');
  assert.equal(conMayuscula('3.º'), '3.º');
  assert.equal(conMayuscula('12km'), '12km');
});

test('montarHuecos: acierta solo con todos bien, y dice qué hueco falla', () => {
  const huecos = [{ opciones: ['b', 'v'], buena: 'b' }, { opciones: ['b', 'v'], buena: 'v' }, { opciones: ['b', 'v'], buena: 'v' }];
  assert.deepEqual(compararHuecos(['b', 'v', 'v'], huecos), { acierto: true, fallos: [], error: null });
  assert.deepEqual(compararHuecos(['v', 'v', 'v'], huecos), { acierto: false, fallos: [0], error: 'hueco-1' });
  assert.deepEqual(compararHuecos(['b', 'v', 'b'], huecos), { acierto: false, fallos: [2], error: 'hueco-3' });
  assert.deepEqual(compararHuecos(['v', 'b', 'v'], huecos), { acierto: false, fallos: [0, 1], error: 'varios-huecos' });
  assert.equal(palabraConHuecos(['so', 're', 'i', 'ir'], ['b', 'v', 'b']), 'sobrevibir');
  assert.equal(palabraConHuecos(['', 'i', 'ir'], ['v', 'v']), 'vivir');
  assert.equal(palabraConHuecos(['ver', 'o'], ['b']), 'verbo');
});

test('montarHuecos: los huecos de una palabra van juntos, y solo se parte por los espacios', () => {
  assert.deepEqual(agruparHuecos(['', 'i', 'ir']), [[{ hueco: 0 }, 'i', { hueco: 1 }, 'ir']]);
  assert.deepEqual(agruparHuecos(['Voy a ', 'e', 'er agua.']), [['Voy'], ['a'], [{ hueco: 0 }, 'e', { hueco: 1 }, 'er'], ['agua.']]);
  assert.deepEqual(agruparHuecos(['', ' ', '']), [[{ hueco: 0 }], [{ hueco: 1 }]]);
});

test('ortografía común: un ejercicio en construcción vale para la base y dice qué tarea lo escribe', () => {
  const e = enConstruccion(135);
  assert.deepEqual(e.nombre, { es: 'En construcción', en: 'Under construction' });
  assert.match(e.detalle.es, /135/);
  assert.match(e.detalle.en, /135/);
  assert.match(e.sinAyuda, /135/, 'sin «No lo sé» hasta que esté escrito');
  assert.deepEqual(e.generar(), { n: 0 });
  const caja = { innerHTML: '' };
  e.montar(caja);
  assert.match(caja.innerHTML, /todavía no está: lo escribe la tarea 135/);
});

test('ortografía común: las diez prácticas de la sección, y cada esqueleto declara los ejercicios del catálogo', () => {
  const seccion = CATALOGO.filter(p => p.seccion === 'ortografia');
  assert.deepEqual(seccion.map(p => p.slug), ['ortografia', ...Object.keys(BLOQUES)]);
  for (const p of seccion) {
    assert.equal(p.transversal, true, p.slug);
    assert.equal(p.unidad, 3, p.slug);
  }
  // Las cuatro filas de la tarea 245 (ids y número de ejercicios fijados por el reparto).
  assert.deepEqual(seccion.filter(p => p.id >= 99).map(p => [p.id, p.slug, p.nEjercicios]), [
    [99, 'ortografia-verbos', 7], [100, 'ortografia-textos', 4], [101, 'gramatica-concordancia', 4], [102, 'gramatica-usos', 4],
  ]);
  for (const [slugBloque, tarea] of Object.entries(BLOQUES)) {
    const ficha = seccion.find(p => p.slug === slugBloque);
    // Los publicados tras su revisión (140-142); los demás, no hasta entonces.
    const PUBLICADOS = ['ortografia-letras', 'ortografia-puntuacion', // 140 y 141, 9-11-2026
      'ortografia-palabras', 'ortografia-ampliacion', 'ortografia-tildes', // 196, 14-11-2026
      'gramatica-concordancia', 'ortografia-verbos', // 250, 2-12-2026
      'ortografia-textos', 'gramatica-usos']; // 251, 2-12-2026
    assert.equal(ficha.disponible, PUBLICADOS.includes(slugBloque), `${slugBloque}: se publica solo tras su revisión (140-142, 196, 250-251)`);
    assert.equal(ficha.ruta, `${slugBloque}/`);
    const gramatica = slugBloque.startsWith('gramatica-');
    assert.match(ficha.nombre.es, gramatica ? /^Gramática: / : /^Ortografía: /);
    assert.match(ficha.nombre.en, gramatica ? /^Spanish grammar: / : /^Spanish spelling: /);
    // El esqueleto, leído como texto (al importarlo arrancaría la base, que necesita el navegador).
    const fuente = readFileSync(new URL(`../practicas/${slugBloque}/practica.js`, import.meta.url), 'utf8');
    assert.match(fuente, new RegExp(`slug: '${slugBloque}'`));
    assert.match(fuente, /idioma: 'es'/);
    const llamadas = fuente.match(/enConstruccion\((\d+)\)/g) ?? [];
    // Mientras sea esqueleto, tantos «en construcción» como ejercicios; cuando el bloque tenga los suyos, ya no.
    if (llamadas.length) {
      assert.equal(llamadas.length, ficha.nEjercicios, slugBloque);
      assert.ok(llamadas.every(l => l === `enConstruccion(${tarea})`), `${slugBloque}: lo escribe la ${tarea}`);
      const ejercicios = Array.from({ length: ficha.nEjercicios }, () => enConstruccion(tarea));
      assert.equal(validarPractica({ slug: slugBloque, idioma: 'es', ejercicios }), ficha);
    }
    const html = readFileSync(new URL(`../practicas/${slugBloque}/index.html`, import.meta.url), 'utf8');
    assert.match(html, /<html lang="es">/);
    assert.ok(html.includes(`<title>${ficha.nombre.es}</title>`), `${slugBloque}: título`);
  }
});

test('portada: la ortografía sale en su sección, con lo publicado en el orden del catálogo, y no en la de la U3', async () => {
  const { seccionesPropias, seccionesPorUnidad } = await import('../practicas/vista-tareas.js');
  const { seccionSaleAbierta } = await import('../practicas/portada.js');
  const laSuya = lista => lista.filter(s => s.seccion.id === 'ortografia');   // la otra sección propia, «Repaso de todo», va aparte
  const propias = laSuya(seccionesPropias());
  assert.equal(propias.length, 1);
  assert.deepEqual(propias[0].seccion.titulo, { es: 'Ortografía y gramática', en: 'Spanish spelling and grammar' });
  const publicadas = CATALOGO.filter(p => p.seccion === 'ortografia' && p.disponible).map(p => p.slug);
  assert.deepEqual(propias[0].practicas.map(p => p.slug), publicadas);
  assert.equal(publicadas[0], 'ortografia', 'la 45, la primera');
  // Al publicar un bloque, sale detrás de la 45; sin nada publicado, la sección no sale.
  const conTildes = CATALOGO.map(p => (p.slug === 'ortografia-tildes' ? { ...p, disponible: true } : p));
  assert.deepEqual(laSuya(seccionesPropias({ catalogo: conTildes }))[0].practicas.map(p => p.slug).slice(0, 2), ['ortografia', 'ortografia-tildes']);
  assert.deepEqual(seccionesPropias({ catalogo: CATALOGO.map(p => (p.seccion ? { ...p, disponible: false } : p)) }), []);
  // En la U3 (desde el 16-11) ya no sale ninguna práctica con sección.
  for (const s of seccionesPorUnidad('2026-11-20', { tareas: [] })) {
    assert.ok(!s.practicas.some(p => p.seccion), `unidad ${s.unidad.n}`);
  }
  // Plegada salvo que el alumno la abriera.
  assert.equal(seccionSaleAbierta('ortografia', {}), false);
  assert.equal(seccionSaleAbierta('ortografia'), false);
  assert.equal(seccionSaleAbierta('ortografia', { ortografia: false, 3: true }), false);
  assert.equal(seccionSaleAbierta('ortografia', { ortografia: true }), true);
});
