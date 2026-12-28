// Ortografía: corrige el texto (practicas/ortografia-textos, tarea 247). Lo que se puede comprobar
// sin el navegador: la forma de los cuatro bancos, los niveles y cuántos ítems tiene cada uno, la
// parte de frases sin falta (o sin signos), que el generador nunca sube de nivel, la lista negra
// en todas las palabras de todas las frases, que cada mala que es palabra de verdad lleva su
// `fuerza`, que ninguna frase repite las de los otros bloques, que la tilde explicada es la de las
// sílabas, y las explicaciones y la ayuda del «No lo sé». El significado se revisa a mano.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';
import { nivelDe } from '../practicas/_comun/nivel.js';
import { validarSignos, compararSignos, compararEscrito, conjuntoIgual } from '../practicas/_comun/ortografia.js';
import {
  LISTA_NEGRA, PERMITIDAS, SILABAS, claseTilde, leerTexto, leerPuntuado, trasDosPuntos,
  CAZA, generarCaza, explicacionCaza, idErrorCaza, ayudaCaza,
  ESCRIBE, generarEscribe, explicacionEscribe, idErrorEscribe, ayudaEscribe, fraseEscribe,
  USOS, PUNTUA, generarPuntua, explicacionPuntua, idErrorPuntua, ayudaPuntua, textoPuntuado,
  MENSAJES, generarMensaje, explicacionMensaje, idErrorMensaje, ayudaMensaje, mensajeBien,
} from '../practicas/ortografia-textos/logica.js';

const PATRON_ERROR = /^[a-z0-9-]{1,40}$/;
const plano = html => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
/** Una pieza sin los signos de alrededor, en minúscula: «¿Ay» → «ay». */
const limpia = p => p.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '').toLocaleLowerCase('es');
/** La regla nombra la buena en negrita (en minúscula si solo la lleva por empezar la frase). */
const nombraLaBuena = (regla, buena) => regla.includes(`<b>${buena}</b>`) || regla.includes(`<b>${buena.replace(/^\p{Lu}/u, c => c.toLocaleLowerCase('es'))}</b>`);
const porNivel = banco => [1, 2, 3].map(n => banco.filter(it => it.nivel === n));
const sesionDe = nivel => ({ puntos: [0, 4, 8][nivel - 1], vidas: 5, aciertos: 0, fallos: 0, anterior: null, idioma: 'es' });

// --- Lo que hay en los otros bloques -------------------------------------------------------------

const OTROS = ['ortografia', 'ortografia-tildes', 'ortografia-letras', 'ortografia-puntuacion', 'ortografia-palabras', 'ortografia-ampliacion'];
const modulos = await Promise.all(OTROS.map(slug => import(`../practicas/${slug}/logica.js`)));

/** Las frases bien escritas de los otros bloques (con el hueco relleno) y sus palabras buenas. */
function deLosOtros() {
  const frases = new Set(), palabras = new Set();
  const anotarFrase = f => {
    frases.add(normal(f));
    for (const p of f.split(/\s+/)) if (limpia(p)) palabras.add(limpia(p));
  };
  const visitar = (x, prof = 0) => {
    if (prof > 4 || !x || typeof x !== 'object') return;
    if (Array.isArray(x)) {
      // Las frases de la 45: [frase con _, buena, nivel].
      if (typeof x[0] === 'string' && x[0].includes('_') && typeof x[1] === 'string') anotarFrase(x[0].replace('_', x[1]));
      for (const y of x) visitar(y, prof + 1);
      return;
    }
    for (const y of Object.values(x)) visitar(y, prof + 1);
    // Solo los ítems de los bancos (llevan `nivel`): los textos de las reglas citan formas malas («llo»).
    if (x.nivel === undefined) return;
    const buena = typeof x.buena === 'string' && x.buena.length > 1 ? x.buena : null;
    for (const campo of ['frase', 'texto']) {
      const f = x[campo];
      // En mayúsculas (ortografia-puntuacion), `texto` es la mal escrita y `correcto`, la buena.
      if (typeof f !== 'string' || x.correcto) continue;
      if (f.includes('_') && buena) anotarFrase(f.replace('_', buena));
      else if (f.includes('{}') && x.palabra) anotarFrase(f.replace('{}', x.palabra));
      else if (!f.includes('_')) anotarFrase(f);
    }
    for (const campo of ['bien', 'correcto']) if (typeof x[campo] === 'string') x[campo].split('\n').forEach(anotarFrase);
    // `escrita` (tildes) es siempre la forma buena; `palabra`, solo en los de letras (los que tienen `hueco`).
    if (typeof x.escrita === 'string') palabras.add(limpia(x.escrita));
    if (typeof x.palabra === 'string' && x.hueco) palabras.add(limpia(x.palabra));
    if (buena) palabras.add(limpia(buena));
  };
  for (const m of modulos) for (const v of Object.values(m)) visitar(v);
  // Las que ya dicen los otros bloques que existen (homófonos, «tubo / tuvo»…).
  for (const m of modulos) for (const nombre of ['EXISTEN', 'SIGNIFICADOS']) for (const k of Object.keys(m[nombre] ?? {})) palabras.add(limpia(k));
  return { frases, palabras };
}
function normal(frase) {
  return frase.normalize('NFC').toLocaleLowerCase('es').replace(/[^\p{L}\d ]+/gu, ' ').replace(/\s+/g, ' ').trim();
}
const { frases: FRASES_OTROS, palabras: BUENAS_OTROS } = deLosOtros();

/**
 * PALABRAS_QUE_EXISTEN: las buenas de los otros bloques, las palabras bien escritas de este y las
 * formas que el DLE recoge y que se escriben como una mala de aquí (otro tiempo del verbo, otra
 * palabra), cotejadas una a una el 1-12-2026.
 */
const EXISTEN_TAMBIEN = ['a', 'e', 'i', 'se', 'tu', 'mas', 'que', 'cual', 'donde', 'cuando', 'cuanto', 'esta', 'este',
  'echo', 'hecho', 'ay', 'halla', 'asta', 'ora', 'bienes', 'bale', 'sino', 'porque', 'sobretodo', 'aveces', 'haber',
  'tenia', 'decima', 'ultimo', 'numero', 'ultima', 'apunte', 'deje', 'medico', 'podre', 'mandara', 'convocara',
  'llevare', 'enseñare', 'paginas', 'navidad', 'lunes', 'marzo', 'junio', 'enero', 'sábado', 'viernes', 'jueves', 'trimestre',
  // Reabierta del 1-12 (251): «musica», de musicar, y «compas», plural de «compa».
  'musica', 'compas'];
const PALABRAS_QUE_EXISTEN = new Set([...BUENAS_OTROS, ...EXISTEN_TAMBIEN]);
for (const it of [...CAZA, ...MENSAJES]) for (const p of it.bien) if (limpia(p)) PALABRAS_QUE_EXISTEN.add(limpia(p));
for (const it of ESCRIBE) for (const p of fraseEscribe(it).split(' ')) if (limpia(p)) PALABRAS_QUE_EXISTEN.add(limpia(p));

// --- Las frases de este bloque ------------------------------------------------------------------

/** Todos los textos de un ítem, bien y mal escritos, para la lista negra y las repetidas. */
function textosDe(it, ej) {
  if (ej === 'escribe') return [fraseEscribe(it), fraseEscribe(it, it.mala)];
  if (ej === 'puntua') return [it.texto];
  return [it.bien.join(' '), it.palabras.join(' ')];
}
const TODOS = [
  ...CAZA.map(it => ['caza', it]), ...ESCRIBE.map(it => ['escribe', it]),
  ...PUNTUA.map(it => ['puntua', it]), ...MENSAJES.map(it => ['mensaje', it]),
];
/** Las frases de un texto (se parte por . ? ! y por los saltos de un mensaje). */
const frasesDe = texto => texto.split(/(?<=[.?!:])\s+(?=[¿¡]?\p{Lu})/u).map(f => f.trim()).filter(Boolean);

// --- Forma ------------------------------------------------------------------------------------------

test('ortografia-textos: caza la falta, cada frase con nivel, sus piezas y una falta como mucho', () => {
  for (const it of CAZA) {
    assert.ok([1, 2, 3].includes(it.nivel), it.bien.join(' '));
    assert.equal(it.palabras.length, it.bien.length);
    assert.ok(it.faltas.length <= 1, `una sola falta por frase: «${it.bien.join(' ')}»`);
    for (const f of it.faltas) {
      assert.notEqual(it.palabras[f.i], it.bien[f.i]);
      assert.ok(nombraLaBuena(f.regla, f.buena), `la regla da la buena en negrita: ${f.regla}`);
    }
    // Solo cambia la pieza de la falta.
    it.palabras.forEach((p, i) => { if (!it.faltas.some(f => f.i === i)) assert.equal(p, it.bien[i]); });
  }
});

test('ortografia-textos: ≥ 16 frases por nivel en «Caza la falta», y entre el 20 % y el 30 % sin falta', () => {
  porNivel(CAZA).forEach((lista, k) => {
    assert.ok(lista.length >= 16, `nivel ${k + 1}: ${lista.length}`);
    const sin = lista.filter(it => !it.faltas.length).length / lista.length;
    assert.ok(sin >= 0.2 && sin <= 0.3, `nivel ${k + 1}: ${(sin * 100).toFixed(0)} % sin falta`);
  });
});

test('ortografia-textos: escríbela bien, ≥ 16 por nivel, la marcada nunca al principio ni igual a la buena', () => {
  porNivel(ESCRIBE).forEach((lista, k) => assert.ok(lista.length >= 16, `nivel ${k + 1}: ${lista.length}`));
  for (const it of ESCRIBE) {
    assert.match(it.antes, /\p{L}/u, `la marcada no va al principio: «${fraseEscribe(it)}»`);
    assert.notEqual(it.mala, it.buena);
    assert.ok(!it.validas.includes(it.mala), it.mala);
    assert.ok(nombraLaBuena(it.regla, it.buena), it.regla);
    assert.equal(compararEscrito(it.buena, it).acierto, true);
    assert.equal(compararEscrito(it.mala, it).acierto, false);
    assert.equal(compararEscrito(it.mala, it).error, 'sin-cambiar');
    for (const v of it.validas) assert.equal(compararEscrito(v, it).acierto, true);
  }
});

test('ortografia-textos: pon las comas y los puntos, ≥ 12 por nivel, todos se pueden acertar, y ≥ 20 % sin signos en los niveles 2 y 3', () => {
  porNivel(PUNTUA).forEach((lista, k) => {
    assert.ok(lista.length >= 12, `nivel ${k + 1}: ${lista.length}`);
    if (k > 0) {
      const sin = lista.filter(it => !Object.keys(it.signos).length).length / lista.length;
      assert.ok(sin >= 0.2, `nivel ${k + 1}: ${(sin * 100).toFixed(0)} % sin signos`);
    }
  });
  for (const it of PUNTUA) {
    assert.equal(validarSignos(it), it.tipo, it.texto);
    assert.equal(it.usos.length, Object.keys(it.signos).length, it.texto);
    for (const u of it.usos) assert.ok(USOS[u], `${u} en «${it.texto}»`);
    // Sin los signos, las piezas son las del texto: al ponerlos, sale el texto bien puntuado.
    assert.equal(plano(textoPuntuado(it)), it.texto);
    // Lo que no se pregunta no puede ir pegado: un ítem de comas no lleva puntos en medio, ni al revés.
    for (const p of it.palabras.slice(0, -1)) assert.doesNotMatch(p, it.tipo === ',' ? /[,.;]$/ : /[.;]$/, `«${p}» en «${it.texto}»`);
    if (!Object.keys(it.signos).length) assert.deepEqual(it.usos, []);
  }
  // El nivel 1: comas de enumeración y de vocativo; el 3, puntos y comas de varios tipos.
  for (const it of PUNTUA.filter(x => x.nivel === 1)) for (const u of it.usos) assert.ok(['vocativo', 'enumeracion'].includes(u), it.texto);
  assert.ok(PUNTUA.some(it => it.nivel === 3 && it.tipo === '.' && Object.keys(it.signos).length));
  assert.ok(PUNTUA.some(it => it.nivel === 3 && new Set(it.usos).size > 1));
});

test('ortografia-textos: sin las comas dudosas de la reabierta del 1-12 (conectores que el DPD solo recomienda; Navidad)', () => {
  // «Sin embargo», «no obstante» y «por ejemplo»: el DPD recomienda la coma, no la exige. «Es decir» sí la lleva.
  for (const it of PUNTUA) assert.doesNotMatch(it.texto, /sin embargo|no obstante|por ejemplo/i, it.texto);
  // Un vocativo con un verbo que valga también para «él» deja leer el nombre como sujeto: «Lucía cierra la ventana».
  for (const t of ['Lucía, cierra la ventana.', 'Carlos, trae los platos, los vasos y las servilletas.', 'Sube ya, Pablo, que llegamos tarde.', 'Escribe tu nombre, Irene.']) {
    assert.ok(!PUNTUA.some(it => it.texto === t), t);
  }
  // «Navidad» como temporada admite la minúscula (DPD): no puede ser falta.
  for (const f of [...CAZA, ...MENSAJES].flatMap(it => it.faltas)) assert.notEqual(limpia(f.buena), 'navidad', f.mala);
});

test('ortografia-textos: el mensaje, ≥ 12 por nivel, con 3, 4 y 5 faltas, y en el nivel 3 una palabra que parece falta', () => {
  porNivel(MENSAJES).forEach((lista, k) => {
    assert.ok(lista.length >= 12, `nivel ${k + 1}: ${lista.length}`);
    for (const it of lista) {
      assert.equal(it.faltas.length, k + 3, `nivel ${k + 1}: «${it.bien.join(' ')}»`);
      assert.ok(it.lineas >= 2 && it.lineas <= 4, it.bien.join(' '));
      assert.equal(new Set(it.faltas.map(f => f.i)).size, it.faltas.length);
      if (k === 2) assert.ok(it.trampas.length >= 1, `nivel 3 sin trampa: «${it.bien.join(' ')}»`);
    }
  });
  for (const it of MENSAJES) {
    // Los saltos parten el mensaje en sus líneas, y cada línea empieza con mayúscula (o ¿ ¡).
    const lineas = mensajeBien(it).split('<br>').map(plano);
    assert.equal(lineas.length, it.lineas);
    for (const l of lineas) assert.match(l, /^[¿¡]?\p{Lu}/u, l);
    for (const f of it.faltas) assert.ok(nombraLaBuena(f.regla, f.buena), f.regla);
  }
});

// --- Niveles ----------------------------------------------------------------------------------------

test('ortografia-textos: el generador nunca da un ítem por encima del nivel (3000 por ejercicio y nivel)', () => {
  const ejercicios = [['caza', CAZA, generarCaza], ['escribe', ESCRIBE, generarEscribe], ['puntua', PUNTUA, generarPuntua], ['mensaje', MENSAJES, generarMensaje]];
  for (const [nombre, banco, generar] of ejercicios) {
    for (const nivel of [1, 2, 3]) {
      const rng = crearRng(24700 + nivel);
      const sesion = sesionDe(nivel);
      assert.equal(nivelDe(sesion), nivel);
      const vistos = new Set();
      for (let n = 0; n < 3000; n++) {
        const item = generar(rng, sesion);
        assert.ok(banco[item.i], `${nombre}: índice ${item.i}`);
        assert.ok(banco[item.i].nivel <= nivel, `${nombre}: ítem de nivel ${banco[item.i].nivel} con el alumno en el ${nivel}`);
        assert.equal(item.nivel, nivel);
        vistos.add(item.i);
      }
      // Con 3000, sale todo el banco de ese nivel.
      assert.equal(vistos.size, banco.filter(it => it.nivel <= nivel).length, `${nombre}, nivel ${nivel}`);
      // `?nivel=N` fuerza el nivel aunque la sesión diga otro.
      const forzado = generar(crearRng(1), sesionDe(1), { forzado: nivel });
      assert.equal(forzado.nivel, nivel);
    }
  }
});

test('ortografia-textos: equilibrio de «Caza la falta»: ni «Ninguna» ni ninguna posición acierta más del 60 %', () => {
  for (const lista of porNivel(CAZA)) {
    const cuenta = new Map();
    for (const it of lista) {
      const clave = it.faltas.length ? `pieza ${it.faltas[0].i}` : 'ninguna';
      cuenta.set(clave, (cuenta.get(clave) ?? 0) + 1);
    }
    for (const [clave, n] of cuenta) assert.ok(n / lista.length <= 0.6, `${clave}: ${n} de ${lista.length}`);
  }
});

// --- Contenido ------------------------------------------------------------------------------------------

test('ortografia-textos: lista negra en todas las palabras de todas las frases (bien y mal escritas)', () => {
  const permitidas = new Set(PERMITIDAS);
  const sueltas = new Set(LISTA_NEGRA.flat().filter(f => !f.includes(' ')).map(f => f.toLocaleLowerCase('es')).filter(f => !permitidas.has(f)));
  const juntas = LISTA_NEGRA.flat().filter(f => f.includes(' ')).map(normal);
  for (const [ej, it] of TODOS) {
    for (const texto of textosDe(it, ej)) {
      for (const p of texto.split(/\s+/)) assert.ok(!sueltas.has(limpia(p)), `${ej}: «${limpia(p)}» (lista negra) en «${texto}»`);
      for (const j of juntas) assert.ok(!` ${normal(texto)} `.includes(` ${j} `), `${ej}: «${j}» (lista negra) en «${texto}»`);
    }
  }
  // Ninguna falta enfrenta a las dos formas de una pareja.
  const esPareja = (a, b) => LISTA_NEGRA.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  for (const f of [...CAZA, ...MENSAJES].flatMap(it => it.faltas)) assert.ok(!esPareja(limpia(f.mala), limpia(f.buena)), f.mala);
  for (const it of ESCRIBE) assert.ok(!esPareja(it.mala, it.buena), it.mala);
});

test('ortografia-textos: una mala que también es palabra lleva su `fuerza` (por qué en esta frase no vale)', () => {
  const faltas = [...CAZA.flatMap(it => it.faltas), ...MENSAJES.flatMap(it => it.faltas), ...ESCRIBE];
  for (const f of faltas) {
    const sinSignos = t => t.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, '');
    assert.notEqual(sinSignos(f.mala), sinSignos(f.buena), f.mala);
    if (PALABRAS_QUE_EXISTEN.has(limpia(f.mala))) assert.ok(f.fuerza && f.fuerza.length > 20, `«${f.mala}» existe: falta la fuerza`);
    // Y quien lleva fuerza es porque la mala es palabra de verdad (no se pone por poner).
    if (f.fuerza) assert.ok(PALABRAS_QUE_EXISTEN.has(limpia(f.mala)), `«${f.mala}» lleva fuerza y no está entre las que existen`);
  }
});

test('ortografia-textos: ninguna frase repite las de los otros bloques de ortografía, ni se repite aquí', () => {
  assert.ok(FRASES_OTROS.size > 500, `frases de los otros bloques: ${FRASES_OTROS.size}`);
  const propias = new Map();
  for (const [ej, it] of TODOS) {
    for (const texto of textosDe(it, ej).slice(0, 1)) {
      for (const f of frasesDe(texto)) {
        const n = normal(f);
        if (n.split(' ').length < 4) continue; // «Hola, Marta:», «Profe, …»
        assert.ok(!FRASES_OTROS.has(n), `${ej}: «${f}» ya está en otro bloque`);
        assert.ok(!propias.has(n), `${ej}: «${f}» repetida (también en ${propias.get(n)})`);
        propias.set(n, ej);
      }
    }
  }
});

test('ortografia-textos: frases cortas (≤ 14 palabras cada una)', () => {
  for (const [ej, it] of TODOS) {
    for (const f of frasesDe(textosDe(it, ej)[0])) assert.ok(f.split(/\s+/).length <= 14, `${ej}: «${f}» (${f.split(/\s+/).length})`);
  }
});

test('ortografia-textos: la tilde que se explica es la de las sílabas (aguda, llana, esdrújula o hiato)', () => {
  const faltas = [...CAZA.flatMap(it => it.faltas), ...MENSAJES.flatMap(it => it.faltas), ...ESCRIBE];
  for (const f of faltas.filter(x => /^sin-tilde-(aguda|llana|esdrujula|hiato)$/.test(x.error))) {
    const silabas = SILABAS[limpia(f.buena)];
    assert.ok(silabas, `sílabas de «${f.buena}»`);
    assert.equal(silabas.replaceAll('-', '').toLocaleLowerCase('es'), limpia(f.buena));
    assert.equal(`sin-tilde-${claseTilde(silabas)}`, f.error, `«${f.buena}» (${silabas})`);
  }
  assert.equal(claseTilde('úl-ti-mo'), 'esdrujula');
  assert.equal(claseTilde('ra-íz'), 'hiato');
  assert.equal(claseTilde('au-to-bús'), 'aguda');
  assert.equal(claseTilde('ál-bum'), 'llana');
});

/**
 * ¿La mala es la forma de voseo de la buena? Un imperativo de tú regular (avisa, come) con pronombres
 * detrás lleva tilde (avísame); el de vos carga el acento al final (avisá + me) y se escribe sin ella:
 * «avisame» es la misma palabra con otra tónica (criterio estricto del voseo, proyecto.md, 9-11).
 * Por la forma no se distingue la -e de comer de la de escribir (escribime), así que también salta con
 * esta: mejor de más que de menos. Lo que no es verbo y acaba igual va en NO_SON_IMPERATIVOS. Los
 * imperativos irregulares (di, haz, pon, ten, ven, sal, ve) no valen: con vos son otra palabra
 * («dímelo», «decímelo»).
 */
const NO_SON_IMPERATIVOS = ['isósceles'];
const PRONOMBRES = '(?:me|te|se|nos|os|le|les|lo|la|los|las)+';
const IRREGULAR = new RegExp(`^(?:di|haz|pon|ten|ven|sal|ve)${PRONOMBRES}$`);
const sinTildes = p => p.normalize('NFD').replace(/́/g, '').normalize('NFC');
function esVoseo(buena, mala) {
  const b = buena.toLocaleLowerCase('es');
  if (NO_SON_IMPERATIVOS.includes(b) || sinTildes(b) !== mala.toLocaleLowerCase('es') || IRREGULAR.test(mala.toLocaleLowerCase('es'))) return false;
  // Algún corte deja detrás solo pronombres y delante el imperativo de tú: tilde en la penúltima
  // sílaba y acaba en a o e (avísa·me, cóme·te·lo; en «cómetelo» también corta có·me·te·lo, que no vale).
  return [...b].some((_, k) => k > 0 && new RegExp(`^${PRONOMBRES}$`).test(b.slice(k))
    && /[áéíóú][^aeiouáéíóú]*[ae]$/.test(b.slice(0, k)));
}

test('ortografia-textos: ninguna falta de tilde es una forma de voseo (avisame por avísame)', () => {
  for (const [buena, mala] of [['avísame', 'avisame'], ['Cuídate', 'Cuidate'], ['cómetelo', 'cometelo'], ['explícaselo', 'explicaselo']]) {
    assert.ok(esVoseo(buena, mala), `«${mala}» es voseo`);
  }
  for (const [buena, mala] of [['dímelo', 'dimelo'], ['házmelo', 'hazmelo'], ['isósceles', 'isosceles'], ['miércoles', 'miercoles'], ['páginas', 'paginas'], ['ángulo', 'angulo']]) {
    assert.ok(!esVoseo(buena, mala), `«${mala}» no es voseo`);
  }
  const faltas = [...CAZA.flatMap(it => it.faltas), ...MENSAJES.flatMap(it => it.faltas), ...ESCRIBE];
  for (const f of faltas.filter(x => x.error.startsWith('sin-tilde'))) {
    assert.ok(!esVoseo(limpia(f.buena), limpia(f.mala)), `«${f.mala}» por «${f.buena}» es una forma de voseo`);
  }
});

test('ortografia-textos: los idError, con el patrón y estables por confusión', () => {
  const errores = new Set([
    ...CAZA.flatMap(it => it.faltas.map(f => f.error)), ...ESCRIBE.map(it => it.error),
    ...MENSAJES.flatMap(it => it.faltas.map(f => f.error)),
    ...Object.values(USOS).map(u => u.error).filter(Boolean), 'marca-palabra-bien', 'coma-de-mas', 'punto-de-mas',
  ]);
  for (const e of errores) assert.match(e, PATRON_ERROR);
  // Caza: sin ver la falta (o marcando otra), su error; en una frase bien, haber marcado una buena.
  for (const it of CAZA) assert.equal(idErrorCaza(it), it.faltas[0]?.error ?? 'marca-palabra-bien');
  // Mensaje: la primera falta que no se ha visto; vistas todas, que sobra una.
  for (const it of MENSAJES) {
    const todas = it.faltas.map(f => f.i);
    assert.equal(idErrorMensaje(it, todas.slice(1)), it.faltas[0].error);
    assert.equal(idErrorMensaje(it, [...todas.slice(0, -1)]), it.faltas.at(-1).error);
    const buena = it.palabras.findIndex((_, i) => !todas.includes(i));
    assert.equal(idErrorMensaje(it, [...todas, buena]), 'marca-palabra-bien');
  }
  // Puntuar: el uso del signo que falta; si no falta ninguno, que sobra.
  for (const it of PUNTUA) {
    const indices = Object.keys(it.signos).map(Number);
    assert.equal(compararSignos(indices, it.signos, it.tipo).acierto, true);
    indices.forEach((i, k) => assert.equal(idErrorPuntua(it, indices.filter(x => x !== i)), USOS[it.usos[k]].error, it.texto));
    const libre = it.palabras.slice(0, -1).findIndex((_, i) => !indices.includes(i));
    assert.equal(idErrorPuntua(it, [...indices, libre]), it.tipo === '.' ? 'punto-de-mas' : 'coma-de-mas');
  }
  for (const it of ESCRIBE) assert.equal(idErrorEscribe(it), it.error);
});

// --- Explicaciones y «No lo sé» ----------------------------------------------------------------------------

const sinRestos = html => {
  assert.doesNotMatch(html, /undefined|NaN|\[object|null|×|\{b\}|\[|\]|\{|\}/, plano(html));
  assert.doesNotMatch(plano(html), /\.»\./, `punto dentro y fuera de las comillas: ${plano(html)}`);
  // Detrás de los dos puntos de «está mal escrita:» o de ««mala»:», la regla sigue en minúscula.
  // (Salvo los nombres propios y las fiestas, que la llevan siempre.)
  for (const [, , palabra] of plano(html).matchAll(/(escrita|»): (\p{Lu}\p{Ll}+)/gu)) {
    assert.ok(['Héctor', 'Iván', 'Navidad'].includes(palabra), `mayúscula detrás de dos puntos («${palabra}»): ${plano(html)}`);
  }
};

test('ortografia-textos: las explicaciones dicen la buena y la frase bien escrita', () => {
  for (const it of CAZA) {
    const html = explicacionCaza(it);
    sinRestos(html);
    if (it.faltas.length) {
      const [f] = it.faltas;
      assert.ok(html.includes(`«${f.mala}»`) && nombraLaBuena(html, f.buena), plano(html));
      assert.ok(plano(html).includes(it.bien.join(' ').replace(/\.$/, '')), plano(html));
    } else assert.match(plano(html), /no tiene ninguna falta/);
  }
  for (const it of ESCRIBE) {
    const html = explicacionEscribe(it);
    sinRestos(html);
    assert.ok(nombraLaBuena(html, it.buena), html);
  }
  for (const it of PUNTUA) {
    const html = explicacionPuntua(it);
    sinRestos(html);
    assert.ok(plano(html).includes(it.texto.replace(/\.$/, '')), plano(html));
  }
  for (const it of MENSAJES) {
    const todas = it.faltas.map(f => f.i);
    for (const tocadas of [todas, [], [...todas, ...it.trampas.map(t => t.i)]]) {
      const html = explicacionMensaje(it, tocadas);
      sinRestos(html);
      for (const f of it.faltas) assert.ok(nombraLaBuena(html, f.buena), f.buena);
    }
    // Si se marca una palabra-trampa, la explicación dice por qué está bien.
    for (const t of it.trampas) assert.ok(explicacionMensaje(it, [t.i]).includes(t.nota), t.nota);
  }
});

test('ortografia-textos: «No lo sé» da qué mirar y la solución del ítem', () => {
  const recorrer = (generar, banco, ayuda, final) => {
    const rng = crearRng(247247);
    for (let n = 0; n < 1000; n++) {
      const it = banco[generar(rng, sesionDe(1 + (n % 3))).i];
      const html = ayuda(it);
      sinRestos(html);
      assert.ok(final(it, plano(html)), plano(html));
    }
  };
  recorrer(generarCaza, CAZA, ayudaCaza, (it, p) => p.includes(it.faltas.length ? `La respuesta es ${it.faltas[0].mala}, que se escribe ${it.faltas[0].buena}.` : 'La respuesta es Ninguna.'));
  recorrer(generarEscribe, ESCRIBE, ayudaEscribe, (it, p) => p.endsWith(`La respuesta es ${it.buena}.`));
  recorrer(generarPuntua, PUNTUA, ayudaPuntua, (it, p) => p.endsWith(`La respuesta es: «${it.texto.replace(/\.$/, '')}».`));
  recorrer(generarMensaje, MENSAJES, ayudaMensaje, (it, p) => it.faltas.every(f => p.includes(f.mala) && p.includes(f.buena)) && p.includes(`Tiene ${it.faltas.length} faltas.`));
});

// --- Las piezas de leer -------------------------------------------------------------------------------------

test('ortografia-textos: leerTexto y leerPuntuado parten bien (signos pegados, faltas de dos palabras, mayúsculas)', () => {
  const t = leerTexto('¿[Ay|Hay|ay-por-hay|Aquí pregunta si hay.] pan, {Juan|es un nombre.} y [aveces|a veces|junto-por-separado]?');
  assert.deepEqual(t.palabras, ['¿Ay', 'pan,', 'Juan', 'y', 'aveces?']);
  assert.deepEqual(t.bien, ['¿Hay', 'pan,', 'Juan', 'y', 'a veces?']);
  assert.deepEqual(t.faltas.map(f => [f.i, f.mala, f.buena, f.error, f.antes, f.despues]), [[0, 'Ay', 'Hay', 'ay-por-hay', '¿', ''], [4, 'aveces', 'a veces', 'junto-por-separado', '', '?']]);
  assert.equal(t.faltas[0].fuerza, 'Aquí pregunta si hay.');
  assert.deepEqual(t.trampas, [{ i: 2, palabra: 'Juan', nota: 'es un nombre.' }]);
  const p = leerPuntuado('Llueve mucho. Mañana, sol.', 'punto');
  assert.deepEqual([p.palabras, p.signos, p.tipo], [['Llueve', 'mucho', 'mañana,', 'sol.'], { 1: '.' }, '.']);
  const c = leerPuntuado('Ana, ven, que es tarde.', ['vocativo', 'vocativo']);
  assert.deepEqual([c.palabras, c.signos, c.tipo, c.usos], [['Ana', 'ven', 'que', 'es', 'tarde.'], { 0: ',', 1: ',' }, ',', ['vocativo', 'vocativo']]);
  assert.throws(() => leerPuntuado('Ana, ven.', ['vocativo', 'inciso']), /1 signos y 2 usos/);
  assert.equal(trasDosPuntos('Los días'), 'los días');
  assert.equal(trasDosPuntos('<b>tú</b> lleva'), '<b>tú</b> lleva');
  assert.ok(conjuntoIgual([1, 2], [2, 1]));
});

// Línea F de la mejora (24-12-2026): en un ejercicio de puntuación, «van dos puntos» se lee como el signo «:».
test('ortografia-textos: ninguna explicación de la puntuación dice «dos puntos» por «dos signos de punto»', async () => {
  const { PUNTUA, explicacionPuntua } = await import('../practicas/ortografia-textos/logica.js');
  for (const it of PUNTUA) assert.doesNotMatch(explicacionPuntua(it), /van dos puntos/, it.texto);
});

// Tarea 290: «olvidarse de»: «No te olvides del carné» (antes, «No te olvides el carné», que la norma no prefiere).
test('ej. 4: el mensaje del carné dice «No te olvides del carné»', () => {
  const textos = MENSAJES.map(m => plano(mensajeBien(m)));
  assert.ok(textos.some(t => t.includes('No te olvides del carné.')));
  assert.ok(!textos.some(t => /olvides el\b/.test(t)), 'ningún «olvides el»');
});
