// Práctica de 2.º «Léelo en inglés» (enteros, potencias y raíces) (ficha 66 del reparto P2E): la lógica se prueba por fuerza bruta
// (3000 ítems por ejercicio, semillas fijas) con segundos caminos independientes (un analizador de las lecturas en inglés, no
// la lógica de la práctica).

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { errorValido } from '../practicas/_comun/registro.js';
import { HUELLAS_EXAMEN, CASOS_HOJA } from '../practicas/2e-leelo-ent/reserva.js';
import * as L from '../practicas/2e-leelo-ent/logica.js';
import { TX, enunciadoDe, htmlOpcion, textoOpcion, pistaDe, nombreError, feedback, explicaciones } from '../practicas/2e-leelo-ent/textos.js';

const N = 3000;
const generarN = (fn, semilla, n = N, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, () => fn(rng, sesion)); };
const limpio = t => !/undefined|NaN|\[object|×|null|Infinity/.test(t);
const ctx = idioma => ({ idioma, tt: o => o[idioma], esc: x => x });
const correcta = it => it.opciones.filter(o => o.correcta);
const sinHtml = t => t.replace(/<sup>/g, '^').replace(/<[^>]+>/g, '');

function variedad(items, clave, minimo, maxSeguidos = 0.05) {
  const veces = new Map();
  for (const it of items) veces.set(clave(it), (veces.get(clave(it)) ?? 0) + 1);
  assert.ok(Math.max(...veces.values()) / items.length <= 0.1, `un ítem sale ${Math.max(...veces.values())} veces de ${items.length}`);
  assert.ok(veces.size >= minimo, `solo ${veces.size} ítems distintos`);
  let seguidos = 0;
  for (let i = 1; i < items.length; i++) if (clave(items[i]) === clave(items[i - 1])) seguidos++;
  assert.ok(seguidos < items.length * maxSeguidos, `${seguidos} ítems repetidos seguidos`);
}

// --- Analizador independiente de las lecturas en inglés -------------------------------------------------------------------

const UN = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19 };
const DE = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const palabraANum = w => w.split('-').reduce((s, p) => s + (p in UN ? UN[p] : p in DE ? DE[p] : NaN), 0);
const entero = s => Number(s.replace('−', '-'));

/** Tupla de la notación (lo escrito), en texto plano con «^». */
function deNotacion(forma, t) {
  let m;
  if (forma === 'potencia') {
    if ((m = /^(\d+)\^(\d+)$/.exec(t))) return [Number(m[1]), Number(m[2]), 0];
    if ((m = /^(\d+) · (\d+)$/.exec(t))) return [Number(m[1]), Number(m[2]), 1];
  }
  if (forma === 'raiz') {
    if ((m = /^√(\d+)$/.exec(t))) return [Number(m[1]), 0];
    if ((m = /^(\d+)\^2$/.exec(t))) return [Number(m[1]), 1];
  }
  if (forma === 'cientifica' && (m = /^(\d)[,.](\d) · 10\^(−?\d+)$/.exec(t))) return [Number(m[1]) * 10 + Number(m[2]), entero(m[3])];
  return null;
}
/** Tupla de la lectura (lo dicho). */
function deLectura(forma, t) {
  let m;
  if (forma === 'potencia') {
    if ((m = /^([a-z-]+) to the power of ([a-z-]+)$/.exec(t))) return [palabraANum(m[1]), palabraANum(m[2]), 0];
    if ((m = /^([a-z-]+) times ([a-z-]+)$/.exec(t))) return [palabraANum(m[1]), palabraANum(m[2]), 1];
  }
  if (forma === 'raiz') {
    if ((m = /^the square root of ([a-z-]+)$/.exec(t))) return [palabraANum(m[1]), 0];
    if ((m = /^([a-z-]+) squared$/.exec(t))) return [palabraANum(m[1]), 1];
  }
  if (forma === 'cientifica' && (m = /^([a-z]+) point ([a-z]+) times ten to the power of (minus )?([a-z]+)$/.exec(t))) {
    return [palabraANum(m[1]) * 10 + palabraANum(m[2]), (m[3] ? -1 : 1) * palabraANum(m[4])];
  }
  return null;
}
const igual = (a, b) => a && b && a.length === b.length && a.every((v, i) => v === b[i]);

for (const idioma of ['es', 'en']) {
  test(`ej. 2 (${idioma}): la buena dice lo mismo que la notación; las tres falsas dicen otra cosa y tienen error con nombre`, () => {
    const errores = new Set();
    const posiciones = [0, 0, 0, 0];
    const formas = new Set();
    for (const it of generarN(L.generar2, 22, N, { idioma })) {
      formas.add(`${it.forma}-${it.sentido}`);
      const visto = enunciadoDe[2](it, idioma).replace(/^<p class="problema">.*?<\/p>/, '');
      const vista = it.sentido === 'lee' ? deNotacion(it.forma, sinHtml(visto)) : deLectura(it.forma, sinHtml(visto));
      assert.ok(vista, visto);
      assert.deepEqual(vista, it.tupla);
      assert.equal(it.opciones.length, 4);
      assert.equal(correcta(it).length, 1);
      const analiza = o => (it.sentido === 'lee' ? deLectura(it.forma, textoOpcion(it, o, idioma)) : deNotacion(it.forma, textoOpcion(it, o, idioma)));
      for (const o of it.opciones) {
        const t = analiza(o);
        assert.ok(t, `no se puede analizar: ${textoOpcion(it, o, idioma)}`);
        assert.deepEqual(t, o.tupla);
        if (o.correcta) assert.ok(igual(t, vista), `la buena no coincide: ${textoOpcion(it, o, idioma)}`);
        else {
          assert.ok(!igual(t, vista), `la falsa dice lo mismo: ${textoOpcion(it, o, idioma)}`);
          assert.ok(o.error && nombreError(o.error) && errorValido(o.error) === o.error, o.error);
          errores.add(o.error);
        }
      }
      assert.equal(new Set(it.opciones.map(o => textoOpcion(it, o, idioma))).size, 4);
      assert.equal(new Set(it.opciones.map(o => o.tupla.join(','))).size, 4);
      posiciones[it.opciones.findIndex(o => o.correcta)]++;
      // cotas: base 2-99, exponente 2-12; raíces de 2 a 99; mantisa 1,1-9,9 y exponente de 2 a 9 en valor absoluto
      for (const o of it.opciones) {
        const [a, b] = o.tupla;
        if (it.forma === 'potencia') assert.ok(a >= 2 && a <= 99 && b >= 2 && b <= 12, `${o.tupla}`);
        if (it.forma === 'raiz') assert.ok(a >= 2 && a <= 99, `${o.tupla}`);
        if (it.forma === 'cientifica') assert.ok(a >= 11 && a <= 99 && a % 10 !== 0 && Math.abs(b) >= 2 && Math.abs(b) <= 9, `${o.tupla}`);
      }
    }
    assert.equal(formas.size, 6);
    for (const e of ['teen-ty', 'base-e-indice', 'potencia-como-producto', 'raiz-como-cuadrado', 'signo-del-exponente', 'cifras-cambiadas', 'numero-delante-e-indice', 'otro-numero']) assert.ok(errores.has(e), `falta ${e}`);
    assert.ok(posiciones.every(p => p > N * 0.2), posiciones.join());
  });
}

test('ej. 2: la coma decimal es coma en español y punto en inglés; el inglés usa el mismo estilo en todas las opciones', () => {
  for (const it of generarN(L.generar2, 23, 1500)) {
    if (it.forma === 'cientifica' && it.sentido === 'escribir') {
      assert.ok(/\d,\d/.test(textoOpcion(it, it.opciones[0], 'es')) && /\d\.\d/.test(textoOpcion(it, it.opciones[0], 'en')));
    }
    if (it.sentido !== 'lee') continue;
    for (const o of it.opciones) {
      const t = textoOpcion(it, o, 'en');
      assert.ok(!/[−+=\d×^]/.test(t) && !/twenty one|thirty two|\bnegative\b|exponent|cubed/.test(t), t);
      if (it.forma === 'raiz' && o.error !== 'raiz-como-cuadrado') assert.ok(t.startsWith('the square root of '), t);
      if (it.forma === 'potencia' && o.error !== 'potencia-como-producto') assert.ok(t.includes(' to the power of '), t);
    }
  }
});

// --- Ej. 1 -------------------------------------------------------------------------------------------------------------------

test('ej. 1: una sola buena, cuatro términos distintos de familias disjuntas, y el significado coincide con el término', () => {
  for (const it of generarN(L.generar1, 21)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    const ts = it.opciones.map(o => L.terminoDe(o.id));
    assert.equal(new Set(ts.map(t => t.id)).size, 4);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!ts[i].fam.some(f => ts[j].fam.includes(f)), `${ts[i].id} y ${ts[j].id} comparten familia`);
    assert.equal(correcta(it)[0].id, it.termino);
    const buena = L.terminoDe(it.termino);
    for (const o of it.opciones) assert.equal(o.texto, it.sentido === 'en_es' ? L.terminoDe(o.id).es : L.terminoDe(o.id).en);
    assert.ok(it.notacion.includes(it.sentido === 'en_es' ? buena.en : buena.es));
    for (const o of it.opciones) if (!o.correcta) assert.ok(nombreError(o.error));
  }
});

test('ej. 1: no hay dos términos con el mismo significado y familias distintas, ni «exponent» ni dos inglesas iguales', () => {
  const porEs = new Map();
  const ingles = new Set();
  for (const t of L.VOCABULARIO) {
    for (const o of porEs.get(t.es) ?? []) assert.ok(o.fam.some(f => t.fam.includes(f)), `${o.id} y ${t.id} significan lo mismo y no comparten familia`);
    porEs.set(t.es, [...(porEs.get(t.es) ?? []), t]);
    assert.ok(!ingles.has(t.en), t.en);
    ingles.add(t.en);
    assert.ok(!/exponent|indices/.test(t.en), t.en);
  }
});

// --- Ej. 3 -------------------------------------------------------------------------------------------------------------------

const DETECTOR = {
  calcula: /^Work out \d+<sup>\d+<\/sup>\.$/, 'una-potencia': /as a single power/, raiz: /^Find the square root of/, soluciones: /^Find the two solutions/,
  estima: /^Estimate the square root/, cientifica: /in standard form/, ordinario: /as an ordinary number/, combinada: /Do the brackets first/, ordena: /^Put these numbers in order/,
};
const DETECTOR_ES = {
  calcula: /^Calcula \d+<sup>\d+<\/sup>\.$/, 'una-potencia': /como una sola potencia/, raiz: /^Halla la raíz cuadrada/, soluciones: /^Halla las dos soluciones/,
  estima: /^Estima la raíz cuadrada/, cientifica: /en notación científica/, ordinario: /como un número normal/, combinada: /Haz primero los paréntesis/, ordena: /^Ordena estos números/,
};
const quien = (mapa, t) => Object.keys(mapa).filter(k => mapa[k].test(t));

test('ej. 3: solo la acción que dice la consigna la traduce; las otras tres son otras tareas; los datos son creíbles', () => {
  const vistas = new Set();
  for (const it of generarN(L.generar3, 31)) {
    const ingles = it.notacion.replace(/^<p[^>]*>|<\/p>$/g, '');
    assert.deepEqual(quien(DETECTOR, ingles), [it.consigna], ingles);
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    for (const o of it.opciones) {
      assert.deepEqual(quien(DETECTOR_ES, o.texto), [o.id], o.texto);
      assert.equal(o.correcta, o.id === it.consigna);
      if (!o.correcta) assert.ok(nombreError(o.error));
    }
    assert.equal(new Set(it.opciones.map(o => o.id)).size, 4);
    vistas.add(it.consigna);
    const d = it.d;
    assert.ok(d.a >= 2 && d.a <= 9 && d.n >= 2 && d.n <= 6 && d.m >= 2 && d.m <= 6 && d.n !== d.m);
    assert.ok(Number.isInteger(Math.sqrt(d.N2)) && d.N2 >= 4 && d.N2 <= 225);
    assert.ok(!Number.isInteger(Math.sqrt(d.M)) && d.M >= 10 && d.M <= 150 && d.M !== d.N2);
    assert.ok(d.grande >= 2100 && d.grande < 10 ** 9);
    assert.ok(d.c1[0] >= 11 && d.c1[0] <= 99 && d.c1[0] % 10 !== 0 && d.c1[1] >= 3 && d.c1[1] <= 7);
    assert.equal(new Set(d.orden.map(c => c[1])).size, 3);
    assert.ok(d.orden.every(c => c[0] >= 11 && c[0] <= 99 && c[0] % 10 !== 0 && Math.abs(c[1]) >= 2 && Math.abs(c[1]) <= 9));
  }
  assert.equal(vistas.size, L.CONSIGNAS.length);
});

// --- Ej. 4 -------------------------------------------------------------------------------------------------------------------

test('ej. 4: cada frase tiene una buena y tres palabras distintas que no encajan; el hueco es uno', () => {
  const frases = new Set();
  for (const it of generarN(L.generar4, 41)) {
    assert.equal(it.opciones.length, 4);
    assert.equal(correcta(it).length, 1);
    assert.equal(new Set(it.opciones.map(o => o.texto)).size, 4);
    assert.equal((it.textoFrase.match(/___/g) ?? []).length, 1);
    const f = L.frasesDe().find(x => x.id === it.frase);
    assert.equal(correcta(it)[0].texto, f.ok);
    assert.ok(!f.no.includes(f.ok));
    for (const o of it.opciones) if (!o.correcta) { assert.ok(f.no.includes(o.texto)); assert.ok(nombreError(o.error)); }
    assert.ok(L.glosaDe(f.ok), `falta glosa de ${f.ok}`);
    frases.add(it.frase);
  }
  assert.equal(frases.size, L.frasesDe().length);
});

test('ej. 4: «power» nunca es distractor de una frase sobre la base o el exponente (se usa a veces por «exponente»)', () => {
  for (const f of L.frasesDe()) {
    if (['base', 'indice', 'mantisa', 'exp-cient'].includes(f.id)) assert.ok(!f.no.includes('power') && !f.no.includes('exponent'), f.id);
    assert.ok(!f.no.some(p => /exponent|indices/.test(p)), f.id);
  }
});

test('ej. 4: las frases numéricas dicen lo cierto con los números del ítem', () => {
  for (const it of generarN(L.generar4, 42)) {
    const d = it.d;
    const t = sinHtml(it.textoFrase);
    if (it.frase === 'raiz') assert.ok(t.includes(`of ${d.N2} is ${d.r}, because ${d.r} · ${d.r} = ${d.N2}`), t);
    if (it.frase === 'cuadrado-perfecto') assert.ok(t.startsWith(`${d.N2} is a perfect square because its ___ is ${d.r},`) && d.r * d.r === d.N2, t);
    if (it.frase === 'cociente') assert.ok(t.includes(`${d.k * d.p} : ${d.p}`), t);
    if (it.frase === 'cientifica') {
      const m = /We write ([\d,]+) in ___ as (\d)\.(\d) · 10\^(\d+)\./.exec(t);
      assert.ok(m, t);
      assert.equal(Number(m[1].replace(/,/g, '')), (Number(m[2]) * 10 + Number(m[3])) * 10 ** (Number(m[4]) - 1), t);
    }
    if (it.frase === 'lectura') assert.ok(t.startsWith(`We read ${d.a}^${d.n} as “`) && t.includes(`${L.palabras(d.a)} to the ___ of ${L.palabras(d.n)}`), t);
  }
});

// --- Comunes ------------------------------------------------------------------------------------------------------------------

test('variedad en los cuatro ejercicios: ningún ítem en más del 10 %, sin repetidos seguidos', () => {
  variedad(generarN(L.generar1, 51), L.clave1, 150);
  variedad(generarN(L.generar2, 52), L.clave2, 300);
  variedad(generarN(L.generar3, 53), L.clave3, 300);
  variedad(generarN(L.generar4, 54), L.clave4, 300);
});

test('textos de alumno: ni «×», ni NaN, ni undefined, en los dos idiomas; las explicaciones y los por qué están', () => {
  L.generadores.forEach((g, i) => {
    const ej = i + 1;
    for (const idioma of ['es', 'en']) {
      for (const it of generarN(g, 60 + ej, 600, { idioma })) {
        const enunciado = enunciadoDe[ej](it, idioma);
        assert.ok(limpio(enunciado), enunciado);
        for (const o of it.opciones) { assert.ok(limpio(htmlOpcion(it, o, x => x, idioma)), o.texto); assert.ok(limpio(textoOpcion(it, o, idioma))); }
        const html = explicaciones[ej](it, ctx(idioma));
        assert.ok(limpio(html), html);
        assert.ok(html.length > 40);
        for (const o of it.opciones) if (o.error) assert.ok(limpio(feedback('x', html, ctx(idioma), o.error)));
      }
    }
  });
});

test('cada error tiene nombre y pista en los dos idiomas, y es un id válido para el registro', () => {
  for (const id of Object.keys(L.ERRORES_LEELO)) {
    assert.equal(errorValido(id), id);
    for (const idioma of ['es', 'en']) {
      assert.ok(nombreError(id)[idioma]?.length > 5, id);
      assert.ok(pistaDe(id)[idioma]?.length > 5, id);
    }
  }
});

test('el signo menos es «−» y no hay «-» delante de un número en lo que se ve; el producto es «·»', () => {
  for (const g of [L.generar2, L.generar3]) {
    for (const it of generarN(g, 70, 600)) {
      for (const o of it.opciones) {
        const t = textoOpcion(it, o, 'es');
        assert.ok(!/(^|[ (=,^])-\d/.test(t) && !/×/.test(t), t);
      }
    }
  }
});

test('los ejercicios declaran nombre, detalle e introducción en los dos idiomas', () => {
  assert.equal(TX.ejercicios.length, 4);
  for (const [i, e] of TX.ejercicios.entries()) {
    for (const idioma of ['es', 'en']) {
      assert.ok(e.nombre[idioma] && e.detalle[idioma]);
      assert.ok(TX[`ej${i + 1}`].introduccion[idioma].length > 40);
    }
  }
});

test('casos reservados: existen desde el principio, no salen y la huella es estable', () => {
  assert.ok(Array.isArray(CASOS_HOJA) && HUELLAS_EXAMEN instanceof Set);
  const rng = crearRng(99);
  for (const g of L.generadores) {
    const it = g(rng);
    const ej = L.generadores.indexOf(g) + 1;
    assert.equal(typeof L.huellaDe(ej, it), 'string');
    assert.equal(L.esReservado(ej, it), false);
  }
});

// Tarea 75 (revisión de ENT): estilos.css traía «.elecciones--enteros, potencias y raíces { … }», un selector roto (el
// nombre del tema metido en la clase) que no se aplicaba, y tres reglas de casillas que la práctica no usa. Cada clase
// de estilos.css de Léelo y de Caza el error de ENT existe en su práctica o en la base.
test('estilos de ENT: ningún selector roto y ninguna clase que no use nadie', async () => {
  const { readFileSync } = await import('node:fs');
  for (const slug of ['2e-leelo-ent', '2e-errores-ent']) {
    const css = readFileSync(new URL(`../practicas/${slug}/estilos.css`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const js = ['practica.js', 'textos.js', 'logica.js'].map(f => readFileSync(new URL(`../practicas/${slug}/${f}`, import.meta.url), 'utf8')).join('\n')
      + readFileSync(new URL('../practicas/_comun/base.js', import.meta.url), 'utf8') + readFileSync(new URL('../practicas/_comun/piezas.js', import.meta.url), 'utf8');
    for (const m of css.matchAll(/(?:^|})\s*([^{}@]+)\{/g)) {
      for (const sel of m[1].split(',').map(x => x.trim()).filter(Boolean)) {
        assert.match(sel, /^[.#a-z][\w\s.#>:()[\]="'-]*$/i, `${slug}: selector roto «${sel}»`);
        for (const c of sel.match(/\.[a-z][\w-]*/gi) ?? []) assert.ok(js.includes(c.slice(1)), `${slug}: la clase ${c} no la usa nadie`);
      }
    }
  }
});

// Tarea 75 (revisión de ENT): Léelo enseña «index» = exponente y no usa «exponent» (dos respuestas buenas); las prácticas
// del tema decían «exponent» en cinco sitios y «index» en todos los demás. El inglés de ENT usa una sola palabra.
test('vocabulario de ENT: «index», nunca «exponent», en el inglés de las siete prácticas', async () => {
  const { readFileSync } = await import('node:fs');
  for (const slug of ['2e-combinadas-enteros', '2e-potencias', '2e-raices', '2e-exponente-negativo', '2e-notacion-cientifica', '2e-leelo-ent', '2e-errores-ent']) {
    const fuente = readFileSync(new URL(`../practicas/${slug}/textos.js`, import.meta.url), 'utf8');
    const ingles = [...fuente.matchAll(/\ben: *(['`])((?:(?!\1)[\s\S])*)\1/g)].map(m => m[2]).join('\n');
    assert.doesNotMatch(ingles, /\bexponents?\b/i, slug);
  }
});
