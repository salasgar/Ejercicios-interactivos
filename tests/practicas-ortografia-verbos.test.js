// Ortografía: los verbos (tarea 246). Los bancos, las reglas, las explicaciones y los generadores
// (todo puro). Los `montar` se prueban con clics en el navegador (docs/practicas-ortografia.md, §3).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BIR, FORMAS_BV, FORMAS_GJ, LETRA, TILDE, FORMA, ESCRIBE, BANCOS, LISTA_NEGRA, VERBOS_BIR_VIR, REGLAS_FORMAS,
  REGLAS_LETRA, CLASES_TILDE, FUERZAS, SIGNIFICADO, VERBO_DIACRITICO, RAZONES, MARCADORES, LIMITES, SIN_LIMITE, EXISTEN_FORMAS,
  generadorDe, partesForma, partesFrase, rellenar, llevaTilde,
  explicacionBir, idErrorBir, ayudaBir, explicacionForma, idErrorForma, ayudaForma,
  explicacionLetra, idErrorMala, ayudaLetra, explicacionTilde, idErrorTilde, ayudaTilde,
  explicacionFormaCuatro, ayudaFormaCuatro, explicacionEscribe, idErrorEscribe, ayudaEscribe,
} from '../practicas/ortografia-verbos/logica.js';
import { TX } from '../practicas/ortografia-verbos/textos.js';
import { ERRORES } from '../practicas/ortografia-ampliacion/logica.js';
import { compararEscrito } from '../practicas/_comun/ortografia.js';
import { nivelDe } from '../practicas/_comun/nivel.js';
import { crearRng } from '../practicas/_comun/rng.js';
import { CATALOGO } from '../practicas/_comun/catalogo.js';
import { declaracionDe } from '../practicas/_comun/base.js';

// Los otros bloques de ortografía: ninguna palabra suelta ni frase de este bloque puede estar ya en ellos.
const OTROS = await Promise.all(['ortografia-letras/logica.js', 'ortografia-tildes/logica.js', 'ortografia-palabras/logica.js',
  'ortografia-ampliacion/logica.js', 'ortografia-puntuacion/logica.js', 'ortografia/logica.js', 'ortografia/tildes.js',
  'ortografia/signos.js', 'ortografia/sujeto.js', 'ortografia/comas.js'].map(f => import(`../practicas/${f}`)));

const PATRON_ID = /^[a-z0-9-]{1,40}$/;
const EJERCICIOS = ['bir', 'formasBV', 'formasGJ', 'letra', 'tilde', 'forma', 'escribe'];
const AYUDAS = { bir: ayudaBir, formasBV: ayudaForma, formasGJ: ayudaForma, letra: ayudaLetra, tilde: ayudaTilde, forma: ayudaFormaCuatro, escribe: ayudaEscribe };
const EXPLICACIONES = { bir: explicacionBir, formasBV: explicacionForma, formasGJ: explicacionForma, letra: explicacionLetra, tilde: explicacionTilde, forma: explicacionFormaCuatro, escribe: explicacionEscribe };
const MINIMO = { bir: 16, formasBV: 16, formasGJ: 16, letra: 16, tilde: 16, forma: 12, escribe: 16 };
const porNivel = (banco, n) => banco.filter(it => it.nivel === n);
const sinTildes = t => t.normalize('NFD').replace(/[́]/g, '').normalize('NFC');
const plano = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

// --- Catálogo y textos -------------------------------------------------------------------

test('ortografía-verbos: está en el catálogo con sus 7 ejercicios, sin publicar, y carga sin navegador', async () => {
  const ficha = CATALOGO.find(p => p.slug === 'ortografia-verbos');
  assert.ok(ficha);
  assert.equal(ficha.id, 99);
  assert.equal(ficha.nEjercicios, 7);
  const practica = await declaracionDe(ficha);
  assert.equal(practica.ejercicios.length, 7);
  for (const def of practica.ejercicios) {
    assert.equal(typeof def.explicacion, 'function', def.nombre.es);
    assert.equal(def.sinAyuda, undefined, `${def.nombre.es}: ya no es un esqueleto`);
  }
});

test('ortografía-verbos: nombre, detalle e introducción de cada ejercicio, en { es, en }; el inglés empieza por «Spanish spelling»', () => {
  for (const clave of EJERCICIOS) {
    const t = TX[clave];
    for (const campo of ['nombre', 'detalle', 'introduccion']) {
      assert.equal(typeof t[campo].es, 'string', `${clave}.${campo}.es`);
      assert.equal(typeof t[campo].en, 'string', `${clave}.${campo}.en`);
    }
    assert.match(t.nombre.en, /^Spanish spelling: /, clave);
  }
});

// --- Niveles, equilibrio y generadores ---------------------------------------------------

test('ortografía-verbos: cada ejercicio tiene ítems suficientes en cada nivel (16, o 12 con cuatro opciones)', () => {
  for (const clave of EJERCICIOS) {
    for (const n of [1, 2, 3]) {
      const cuantos = porNivel(BANCOS[clave], n).length;
      assert.ok(cuantos >= MINIMO[clave], `${clave}, nivel ${n}: ${cuantos} ítems`);
    }
    for (const it of BANCOS[clave]) assert.ok([1, 2, 3].includes(it.nivel), `${clave}: nivel ${it.nivel}`);
  }
});

test('ortografía-verbos: en los ejercicios de letra (1-3) ningún botón acierta más del 60 % en su nivel', () => {
  for (const clave of ['bir', 'formasBV', 'formasGJ']) {
    for (const n of [1, 2, 3]) {
      const items = porNivel(BANCOS[clave], n);
      const cuenta = {};
      for (const it of items) cuenta[it.buena] = (cuenta[it.buena] ?? 0) + 1;
      for (const [letra, c] of Object.entries(cuenta)) assert.ok(c / items.length <= 0.6, `${clave}, nivel ${n}: «${letra}» acierta ${c} de ${items.length}`);
    }
  }
});

test('ortografía-verbos: en la tilde (5), la forma con tilde es la buena entre el 40 y el 60 % de cada nivel', () => {
  for (const n of [1, 2, 3]) {
    const items = porNivel(TILDE, n);
    const con = items.filter(it => llevaTilde(it.buena)).length;
    const parte = con / items.length;
    assert.ok(parte >= 0.4 && parte <= 0.6, `nivel ${n}: ${con} de ${items.length} con tilde`);
  }
});

test('ortografía-verbos: el generador nunca da un ítem de nivel superior (3000 por ejercicio y nivel)', () => {
  for (const clave of EJERCICIOS) {
    const banco = BANCOS[clave];
    for (const forzado of [1, 2, 3]) {
      const generar = generadorDe(banco, () => forzado);
      const rng = crearRng(246000 + forzado * 10 + EJERCICIOS.indexOf(clave));
      const vistos = new Set();
      for (let k = 0; k < 3000; k++) {
        const item = generar(rng, {});
        assert.ok(banco[item.i].nivel <= forzado, `${clave}: ítem de nivel ${banco[item.i].nivel} con el nivel ${forzado}`);
        assert.equal(item.nivel, forzado);
        if (banco[item.i].opciones) assert.deepEqual([...item.orden].sort(), [...banco[item.i].opciones].sort());
        vistos.add(item.i);
      }
      assert.equal(vistos.size, banco.filter(it => it.nivel <= forzado).length, `${clave}, nivel ${forzado}: no salen todos`);
    }
    // Sin forzar: según los puntos y las vidas.
    const generar = generadorDe(banco, () => null);
    const rng = crearRng(246100 + EJERCICIOS.indexOf(clave));
    for (let k = 0; k < 3000; k++) {
      const sesion = { puntos: k % 11, vidas: 5 - (k % 4) };
      const item = generar(rng, sesion);
      assert.ok(banco[item.i].nivel <= nivelDe(sesion), `${clave}: por encima del nivel`);
    }
  }
});

// --- Ejercicio 1: ¿-bir o -vir? ----------------------------------------------------------

const esqueleto = t => sinTildes(t).toLowerCase().replace(/[aeiouü]/g, '');

test('ortografía-verbos, 1: la letra sale de la terminación del verbo, y el hueco es la b/v de su raíz', () => {
  for (const [verbo, { letra, de }] of Object.entries(VERBOS_BIR_VIR)) {
    assert.match(verbo, /[bv]ir(se)?$/, verbo);
    assert.equal(letra, /vir(se)?$/.test(verbo) ? 'v' : 'b', verbo);
    // Las únicas con v: hervir, servir, vivir y sus compuestos.
    if (letra === 'v') assert.ok(['hervir', 'servir', 'vivir'].includes(verbo) || ['hervir', 'servir', 'vivir'].includes(de), verbo);
  }
  for (const it of BIR) {
    const id = `${it.verbo}: ${it.hueco}`;
    assert.equal((it.hueco.match(/_/g) ?? []).length, 1, id);
    assert.ok(VERBOS_BIR_VIR[it.verbo], id);
    assert.equal(it.buena, /vir(se)?$/.test(it.verbo) ? 'v' : 'b', id);
    assert.deepEqual(it.opciones, ['b', 'v']);
    // Lo de antes del hueco acaba como la raíz del verbo (sin vocales: sirve/servir, hierve/hervir).
    const raiz = it.verbo.replace(/[bv]ir(se)?$/, '');
    assert.ok(esqueleto(it.hueco.split('_')[0]).endsWith(esqueleto(raiz).slice(-3)), `${id}: el hueco no es el de la raíz «${raiz}»`);
    // En vivir, convivir… el hueco es el de la terminación: la otra v está a la vista.
    if (/vivir/.test(it.verbo) || it.verbo === 'vivir') assert.match(it.hueco, /v/, id);
  }
});

test('ortografía-verbos, 1: equilibrio con muchas formas de vivir, servir y hervir, y ningún infinitivo de «Las letras»', () => {
  const deLetras = new Set(OTROS[0].BV.map(it => it.palabra));
  for (const it of BIR) assert.ok(!deLetras.has(it.palabra), `${it.palabra} ya está en «Las letras»`);
});

// --- Ejercicios 2 y 3: la letra de una forma verbal ---------------------------------------

const REGLAS_DE = { formasBV: ['aba', 'iba', 'haber', 'uve', 'ir'], formasGJ: ['ger-gir', 'ante-a-o', 'jar', 'pret-j', 'exc'] };
const COMPRUEBA_REGLA = {
  aba: it => /(aba|abas|ábamos|abais|aban)$/.test(it.palabra) && /ar$/.test(it.verbo),
  iba: it => /^(iba|ibas|íbamos|ibais|iban)$/.test(it.palabra),
  haber: it => ['haber', 'deber', 'beber', 'saber', 'caber'].includes(it.verbo),
  uve: it => /uv/.test(it.palabra) && /(tener|estar|andar)$/.test(it.verbo),
  ir: it => it.verbo === 'ir' && /^v/.test(it.palabra),
  'ger-gir': it => /(ger|gir)$/.test(it.verbo) && /_[eiéí]/.test(it.hueco),
  'ante-a-o': it => /(ger|gir)$/.test(it.verbo) && /_[aoáó]/.test(it.hueco),
  jar: it => /(jar|jear)$/.test(it.verbo),
  'pret-j': it => /(decir|traer|ducir)$/.test(it.verbo),
  exc: it => ['tejer', 'crujir'].includes(it.verbo),
};

test('ortografía-verbos, 2 y 3: cada ítem cumple su regla, con un hueco y la frase con un sitio para la palabra', () => {
  for (const clave of ['formasBV', 'formasGJ']) {
    for (const it of BANCOS[clave]) {
      const id = `${clave}: ${it.hueco} (${it.frase})`;
      assert.ok(REGLAS_DE[clave].includes(it.regla), id);
      assert.equal(it.buena, REGLAS_FORMAS[it.regla].letra, id);
      assert.ok(COMPRUEBA_REGLA[it.regla](it), `${id}: no cumple la regla «${it.regla}»`);
      assert.equal((it.hueco.match(/_/g) ?? []).length, 1, id);
      if (it.frase) {
        assert.equal(it.frase.split('{}').length, 2, id);
        assert.ok(!it.frase.startsWith('{}'), `${id}: el hueco no va al principio`);
      }
      const { antes, despues } = partesForma(it);
      assert.equal(antes + it.buena + despues, it.frase ? it.frase.replace('{}', it.palabra) : it.palabra);
    }
  }
});

test('ortografía-verbos, 3: al menos la mitad de los ítems de cada nivel van en frase', () => {
  for (const n of [1, 2, 3]) {
    const items = porNivel(FORMAS_GJ, n);
    assert.ok(items.filter(it => it.frase).length * 2 >= items.length, `nivel ${n}`);
  }
});

test('ortografía-verbos, 2: cuando la otra letra da otra palabra (vaya / baya), la frase la descarta y la explicación lo dice', () => {
  for (const it of FORMAS_BV) {
    const otra = it.hueco.replace('_', it.buena === 'b' ? 'v' : 'b');
    if (EXISTEN_FORMAS[otra]) {
      assert.ok(it.frase, otra);
      assert.ok(explicacionForma(it).includes(`«${otra}»`), otra);
    }
  }
});

// --- Ejercicio 4: la letra que cambia --------------------------------------------------

test('ortografía-verbos, 4: dos o tres formas distintas, la mala con su idError y su regla', () => {
  for (const it of LETRA) {
    const id = it.frase;
    assert.equal((it.frase.match(/_/g) ?? []).length, 1, id);
    assert.ok(!it.frase.startsWith('_'), id);
    assert.ok(it.opciones.length === 2 || it.opciones.length === 3, id);
    assert.equal(new Set(it.opciones).size, it.opciones.length, id);
    for (const [mala, idError] of it.malas) {
      assert.ok(REGLAS_LETRA[idError] || idError === 'i-por-y', `${id}: ${idError}`);
      assert.match(idError, PATRON_ID);
      assert.notEqual(mala, it.buena);
      assert.equal(idErrorMala(it, mala), idError);
    }
    assert.equal(idErrorMala(it, it.buena), null);
  }
});

// --- Ejercicio 5: la tilde de los verbos -----------------------------------------------

const CON_TILDE = ['pret', 'ia', 'fut', 'hiato', 'aguda', 'diac-verbo'];

test('ortografía-verbos, 5: la buena y la mala solo se distinguen por la tilde, y cada ítem dice qué descarta la otra', () => {
  for (const it of TILDE) {
    const id = it.frase;
    assert.ok(CLASES_TILDE[it.clase], `${id}: clase ${it.clase}`);
    assert.ok(FUERZAS[it.fuerza], `${id}: fuerza ${it.fuerza}`);
    assert.equal(sinTildes(it.buena), sinTildes(it.mala), id);
    assert.notEqual(it.buena, it.mala, id);
    assert.equal(llevaTilde(it.buena), CON_TILDE.includes(it.clase), `${id}: la clase «${it.clase}» no casa con «${it.buena}»`);
    assert.equal(llevaTilde(it.mala), !CON_TILDE.includes(it.clase), id);
    if (it.fuerza === 'sintaxis' && !it.clase.startsWith('diac')) assert.ok(SIGNIFICADO[it.mala], `${id}: falta qué es «${it.mala}»`);
    if (it.clase === 'diac-verbo') assert.ok(VERBO_DIACRITICO[it.buena] && SIGNIFICADO[it.mala], id);
    if (it.clase === 'diac-no') assert.ok(SIGNIFICADO[it.buena] && VERBO_DIACRITICO[it.mala], id);
    assert.equal((it.frase.match(/_/g) ?? []).length, 1, id);
    assert.ok(!it.frase.startsWith('_'), id);
    // Voseo (decisión del 9-11): ningún imperativo con pronombre pegado.
    for (const f of it.opciones) assert.doesNotMatch(f, /[áéíóú][a-zñ]*(me|te|lo|la|le|nos|los|las|les)$/, `${id}: ${f}`);
    // Monosílabos sin tilde desde 2010: no son ítem.
    for (const f of it.opciones) assert.ok(!['guie', 'guié', 'crie', 'crié', 'lio', 'lió', 'rio', 'rió', 'fio', 'fió', 'hui', 'huí', 'fie', 'fié'].includes(f), f);
  }
});

// --- Ejercicio 6: ¿cuál es la forma? ---------------------------------------------------

const IDS_FORMA = ['s-de-mas-en-preterito', 'letra-en-forma-verbal', 'forma-regularizada', 'dos-errores', 'ieron-tras-j', 'haber-en-plural'];

test('ortografía-verbos, 6: cuatro formas distintas, una buena, cada mala con su idError, y los dos porqués', () => {
  for (const it of FORMA) {
    const id = it.frase;
    assert.equal(it.opciones.length, 4, id);
    assert.equal(new Set(it.opciones).size, 4, id);
    assert.equal(it.malas.length, 3, id);
    for (const [mala, idError] of it.malas) {
      assert.ok(IDS_FORMA.includes(idError), `${id}: ${idError}`);
      assert.equal(idErrorMala(it, mala), idError);
    }
    assert.equal(it.razones.length, 2, id);
    for (const r of it.razones) assert.ok(RAZONES[r], `${id}: razón ${r}`);
    assert.equal((it.frase.match(/_/g) ?? []).length, 1, id);
    assert.ok(!it.frase.startsWith('_'), id);
    // En los niveles 1 y 2, las malas con -stes van con «tú» delante (DPD «voseo»); la frase de Juan Luis lo deja claro con «ayer».
    if (it.nivel < 3 && it.frase !== '¿Ayer _ el autobús n.º 33?') assert.match(it.frase, /(^|[\s¿¡])[Tt]ú(\s|,)/, id);
    if (it.nivel < 3) assert.ok(it.malas.some(([m]) => m === `${it.buena}s`), `${id}: falta la de la -s de más`);
  }
});

// --- Ejercicio 7: escribe el verbo -------------------------------------------------------

const SUBJUNTIVO_RA_SE = /(ara|aras|áramos|arais|aran|ase|ases|ásemos|aseis|asen|iera|ieras|iéramos|ierais|ieran|iese|ieses|iésemos|ieseis|iesen|jera|jeras|jeran|jese|jesen|yera|yeran|yese)$/;
const MALAS_AMPLIACION = new Set(Object.values(ERRORES).map(e => e.mala));

test('ortografía-verbos, 7: una sola forma posible, con marcador de tiempo, infinitivo y sin -ra / -se', () => {
  for (const it of ESCRIBE) {
    const id = it.frase;
    assert.equal((it.frase.match(/_/g) ?? []).length, 1, id);
    assert.ok(!it.frase.startsWith('_'), id);
    assert.ok(it.buena.trim(), id);
    assert.match(it.pista, /(ar|er|ir|ír)$/, `${id}: la pista es el infinitivo`);
    assert.ok(MARCADORES.some(m => new RegExp(`(^|[^a-zñáéíóú])${m}([^a-zñáéíóú]|$)`, 'i').test(it.frase)), `${id}: sin marcador de tiempo`);
    for (const forma of [it.buena, ...it.validas]) {
      assert.ok(forma.trim(), id);
      assert.ok(!MALAS_AMPLIACION.has(forma), `${id}: «${forma}» es una mala de la ampliación`);
      assert.doesNotMatch(forma, SUBJUNTIVO_RA_SE, `${id}: «${forma}» es -ra / -se`);
      assert.ok(compararEscrito(forma, it).acierto, id);
    }
    for (const [mala, idError] of it.malas) {
      assert.match(idError, PATRON_ID);
      assert.ok(![it.buena, ...it.validas].includes(mala), `${id}: «${mala}» es buena y mala`);
      assert.equal(idErrorEscribe(it, mala), idError);
      assert.equal(compararEscrito(mala, it).acierto, false, mala);
    }
    assert.equal(idErrorEscribe(it, 'xyz'), null);
  }
});

// Reabierta del 1-12 (hechos/reabiertas/246--s-20261201T184434-7b7e1cad.md): un día de la semana sin
// «pasado» vale también para el que viene (caben el presente y el futuro), y un hecho sin límite admite
// el imperfecto. Estas eran respuestas válidas que el corrector daba por malas.
const DIAS = /\b(el|este) (lunes|martes|miércoles|jueves|viernes|sábado|domingo|fin de semana|verano|invierno|mes|año)\b(?! pasado)/i;
const conLimite = frase => LIMITES.some(re => re.test(frase));
const ALTERNATIVAS_REABIERTA = [
  // [pista, buena, alternativa que no puede caber, 'futuro' | 'imperfecto']
  ['venir', 'vine', 'vendré', 'futuro'], ['venir', 'vine', 'vengo', 'futuro'],
  ['leer', 'leyó', 'leerá', 'futuro'], ['leer', 'leyó', 'lee', 'futuro'],
  ['andar', 'anduvieron', 'andarán', 'futuro'], ['andar', 'anduvieron', 'andan', 'futuro'],
  ['tener', 'tuve', 'tendré', 'futuro'],
  ['cruzar', 'crucé', 'cruzaba', 'imperfecto'], ['conducir', 'conduje', 'conducía', 'imperfecto'], ['ir', 'fui', 'iba', 'imperfecto'],
  ['saber', 'supe', 'sabía', 'imperfecto'], ['venir', 'vino', 'venía', 'imperfecto'],
  ['traer', 'traje', 'traía', 'imperfecto'], ['traer', 'trajo', 'traía', 'imperfecto'], ['traer', 'trajeron', 'traían', 'imperfecto'],
  ['traducir', 'traduje', 'traducía', 'imperfecto'], ['hacer', 'hizo', 'hacía', 'imperfecto'],
];

test('ortografía-verbos, 7: el marcador de tiempo solo es pasado (ayer, anoche, «… pasado»), nunca un día a secas', () => {
  for (const m of ['hoy', 'mañana', 'ahora', 'el martes', 'el sábado', 'el domingo']) assert.ok(!MARCADORES.includes(m), m);
  for (const it of ESCRIBE) {
    assert.match(it.frase, /\b(ayer|anoche|pasado)\b/i, `${it.frase}: sin «ayer», «anoche» ni «pasado»`);
    assert.doesNotMatch(it.frase, DIAS, `${it.frase}: un día sin «pasado» vale también para el que viene`);
  }
});

test('ortografía-verbos, 7: las respuestas válidas de la reabierta del 1-12, o la frase ya no las admite o se aceptan', () => {
  for (const [pista, buena, alternativa, tipo] of ALTERNATIVAS_REABIERTA) {
    const items = ESCRIBE.filter(it => it.pista === pista && it.buena === buena);
    assert.ok(items.length, `${pista} / ${buena}`);
    for (const it of items) {
      if (compararEscrito(alternativa, it).acierto) continue;
      assert.ok(!it.validas.includes(alternativa), it.frase);
      if (tipo === 'imperfecto') assert.ok(conLimite(it.frase) || it.buena in SIN_LIMITE, `${it.frase}: «${alternativa}» cabe si el hecho no tiene límite`);
      else assert.match(it.frase, /\b(ayer|anoche|pasado)\b/i, `${it.frase}: «${alternativa}» cabe sin «pasado»`);
    }
  }
  assert.ok(!ESCRIBE.some(it => it.pista === 'querer'), '«quise» / «quería»: quitado, el imperfecto cabe casi siempre');
});

// Segunda reabierta (hechos/reabiertas/246--s-20261201T225608-c9188a09.md, 2-12): una segunda acción
// («y acertó», «y fallé el penalti»), «por fin» y «por primera vez» no impiden el imperfecto. Cada ítem del 7
// lleva un límite de LIMITES, o el imperfecto en `validas`, o está en SIN_LIMITE con su motivo.
const IMPERFECTOS_DE_LA_REABIERTA = [
  ['previó', 'preveía'], ['distrajo', 'distraía'], ['trajeron', 'traían'], ['predijo', 'predecía'], ['traje', 'traía'],
  ['llegué', 'llegaba'], ['pude', 'podía'], ['toqué', 'tocaba'], ['conduje', 'conducía'], ['trajo', 'traía'],
  ['propuso', 'proponía'], ['contradijo', 'contradecía'], ['obtuvo', 'obtenía'],
];

test('ortografía-verbos, 7: cada ítem tiene un límite, o el imperfecto en `validas`, o su motivo en SIN_LIMITE', () => {
  for (const it of ESCRIBE) {
    const casos = [conLimite(it.frase), it.validas.length > 0, it.buena in SIN_LIMITE].filter(Boolean).length;
    assert.equal(casos, 1, `${it.frase}: ${casos ? 'más de un motivo (sobra uno)' : 'sin límite, sin imperfecto en validas y sin motivo'}`);
    if (it.validas.length) assert.match(it.explica, /también vale aquí/, `${it.frase}: la explicación no dice que «${it.validas[0]}» vale`);
  }
  for (const [buena, motivo] of Object.entries(SIN_LIMITE)) {
    assert.equal(ESCRIBE.filter(it => it.buena === buena).length, 1, `SIN_LIMITE: «${buena}» tiene que ser un solo ítem`);
    assert.ok(motivo.length > 20, buena);
  }
  assert.ok(Object.keys(SIN_LIMITE).length <= 6, 'la lista de excepciones es corta: si crece, busca un límite');
  for (const re of LIMITES) for (const no of ['por fin', 'por primera vez', 'y luego', 'y acertó', 'tras probarse']) assert.doesNotMatch(no, re, no);
});

test('ortografía-verbos, 7: los 13 imperfectos de la segunda reabierta, o la frase ya no los admite o se aceptan', () => {
  for (const [buena, imperfecto] of IMPERFECTOS_DE_LA_REABIERTA) {
    const [it] = ESCRIBE.filter(x => x.buena === buena);
    assert.ok(it, buena);
    if (compararEscrito(imperfecto, it).acierto) continue;
    assert.ok(conLimite(it.frase), `${it.frase}: «${imperfecto}» cabe y se da por fallo`);
    assert.doesNotMatch(it.frase, /por fin|por primera vez|acertó|fallé el penalti|pidió perdón/, it.frase);
  }
  assert.ok(!ESCRIBE.some(it => /pidió perdón/.test(it.frase)), 'la madre que contradice al padre y le pide perdón: otra situación');
});

test('ortografía-verbos: ninguna explicación dice una regla falsa de la reabierta del 1-12', () => {
  const FALSAS = [
    [/se queda en todas sus formas/i, 'he, sé, cupe; escrito'], [/la conservan/i, 'escritor, escritura'],
    [/todas las formas de haber/i, 'he, ha, hay; sé, supe'], [/detrás de j, el pasado/i, 'tejieron, crujieron, dibujaron'],
    [/«resolver»[^']*todas sus formas/i, 'resuelto'], [/«escribir»[^']*todas sus formas/i, 'escrito'],
    [/«haber» se escribe con b en todas/i, 'he, ha, hay'], [/Solo el pasado \(iba/i, 'fui'],
  ];
  const textos = [
    ...EJERCICIOS.flatMap(clave => BANCOS[clave].map(it => plano(EXPLICACIONES[clave](it)))),
    ...Object.values(RAZONES), ...Object.values(TX).map(t => t.introduccion?.es ?? ''),
  ];
  for (const t of textos) for (const [mala, por] of FALSAS) assert.doesNotMatch(t, mala, `${t} (falla con ${por})`);
});

test('ortografía-verbos, 7: la explicación empieza en mayúscula aunque empiece por comillas', () => {
  for (const it of ESCRIBE) assert.match(plano(explicacionEscribe(it)), /^[«"]?\p{Lu}/u, it.frase);
  assert.match(plano(explicacionEscribe(ESCRIBE.find(it => it.pista === 'caber'))), /^«Caber»/);
});

test('ortografía-verbos, 4: la explicación habla de la mala que ha elegido el alumno (yendo: «llendo» o «iendo»)', () => {
  const yendo = LETRA.find(it => it.buena === 'yendo');
  assert.match(explicacionLetra(yendo, 'iendo'), /«iendo» no existe/);
  assert.doesNotMatch(explicacionLetra(yendo, 'iendo'), /llendo/);
  assert.doesNotMatch(explicacionLetra(yendo, 'iendo'), /entre dos vocales/i);
  assert.match(explicacionLetra(yendo, 'llendo'), /«llendo» no existe/);
  assert.match(explicacionLetra(yendo, 'yendo'), /<b>yendo<\/b>/);
});

// --- Lista negra, explicaciones, idError y repetidas --------------------------------------

/** Las formas que salen como opción (o se aceptan) en cada ítem: en los ejercicios de letra, la palabra con cada letra. */
function formasDe(clave, it) {
  if (['bir', 'formasBV', 'formasGJ'].includes(clave)) return it.opciones.map(l => it.hueco.replace('_', l));
  if (clave === 'escribe') return [it.buena, ...it.validas];
  return it.opciones;
}

test('ortografía-verbos: ninguna pareja de «Lo que nunca es distractor» se enfrenta en un ítem', () => {
  for (const clave of EJERCICIOS) {
    for (const it of BANCOS[clave]) {
      const formas = formasDe(clave, it).map(f => f.toLowerCase());
      for (const [a, b] of LISTA_NEGRA) {
        if (clave === 'escribe') {
          if (formas.includes(a) || formas.includes(b)) assert.ok(formas.includes(a) && formas.includes(b), `${clave}: ${a} / ${b} valen las dos`);
        } else assert.ok(!(formas.includes(a.toLowerCase()) && formas.includes(b.toLowerCase())), `${clave}: ${a} / ${b}`);
      }
    }
  }
});

test('ortografía-verbos: la explicación lleva la forma buena en <b>, y «No lo sé» acaba en la respuesta', () => {
  for (const clave of EJERCICIOS) {
    for (const it of BANCOS[clave]) {
      const html = EXPLICACIONES[clave](it);
      const ayuda = AYUDAS[clave](it);
      const buena = ['bir', 'formasBV', 'formasGJ'].includes(clave) ? it.palabra : it.buena;
      assert.ok(html.includes(`<b>${buena}</b>`), `${clave}: ${plano(html)}`);
      for (const t of [html, ayuda]) {
        assert.doesNotMatch(t, /undefined|null|NaN|\[object/, `${clave}: ${plano(t)}`);
        assert.ok((t.match(/<b>/g) ?? []).length === (t.match(/<\/b>/g) ?? []).length, t);
      }
      assert.match(ayuda, new RegExp(`La respuesta es <b>${it.buena}</b>(: <b>${it.palabra ?? ''}</b>)?\\.$`), `${clave}: ${plano(ayuda)}`);
      if (it.frase && clave !== 'formasBV' && clave !== 'formasGJ') assert.ok(ayuda.includes(rellenar(it.frase, it.buena).replace(/\.$/, '')), plano(ayuda));
    }
  }
});

test('ortografía-verbos: los idError, con el patrón, y nada al acertar', () => {
  const idDe = { bir: idErrorBir, formasBV: idErrorForma, formasGJ: idErrorForma, letra: idErrorMala, tilde: idErrorTilde, forma: idErrorMala };
  for (const [clave, idError] of Object.entries(idDe)) {
    for (const it of BANCOS[clave]) {
      assert.equal(idError(it, it.buena), null, clave);
      for (const otra of it.opciones.filter(o => o !== it.buena)) assert.match(idError(it, otra), PATRON_ID, `${clave}: ${otra}`);
    }
  }
  assert.equal(idErrorBir(BIR.find(it => it.buena === 'b'), 'v'), 'v-por-b-en-bir');
  assert.equal(idErrorBir(BIR.find(it => it.buena === 'v'), 'b'), 'b-por-v-en-vir');
});

// Las frases de los otros bloques: todas sus cadenas (y los trozos de las que van con «|»).
const textosOtros = (() => {
  const cadenas = new Set();
  const vistos = new Set();
  const recorrer = v => {
    if (typeof v === 'string') { cadenas.add(v); v.split('|').forEach(t => cadenas.add(t)); return; }
    if (v && typeof v === 'object' && !vistos.has(v)) { vistos.add(v); Object.values(v).forEach(recorrer); }
  };
  OTROS.forEach(recorrer);
  return [...cadenas];
})();
const fichas = texto => texto.toLowerCase().replace(/\{\}/g, ' _ ').replace(/[^a-zñáéíóúü_0-9]+/g, ' ').trim().split(' ')
  .map(t => (t.includes('_') ? '_' : t)).filter(Boolean);
/** Distancia de edición entre dos listas de palabras (para «la misma frase con una palabra cambiada»). */
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

test('ortografía-verbos: ninguna palabra suelta ni frase repetida de los otros bloques de ortografía, ni dentro del bloque', () => {
  const sueltas = new Set(textosOtros.filter(t => !/\s/.test(t.trim())).map(t => t.trim().toLowerCase()));
  const largas = textosOtros.map(fichas).filter(f => f.length >= 4);
  for (const clave of EJERCICIOS) {
    const propias = new Set();
    for (const it of BANCOS[clave]) {
      const frase = it.frase ? it.frase.replace('{}', it.hueco) : null;
      const clavePropia = frase ?? it.hueco;
      assert.ok(!propias.has(clavePropia), `${clave}: repetida «${clavePropia}»`);
      propias.add(clavePropia);
      if (!it.frase) {
        assert.ok(!sueltas.has(it.palabra) && !sueltas.has(it.hueco), `${clave}: «${it.palabra}» ya está en otro bloque`);
        continue;
      }
      const mias = fichas(frase);
      for (const otra of largas) {
        if (Math.abs(otra.length - mias.length) > 1) continue;
        assert.ok(distancia(mias, otra) > 1, `${clave}: «${frase}» se parece a «${otra.join(' ')}»`);
      }
    }
  }
});

test('ortografía-verbos: partesFrase y rellenar', () => {
  assert.deepEqual(partesFrase('Ayer _ un montón.'), { antes: 'Ayer ', despues: ' un montón.' });
  assert.equal(rellenar('Ayer _ un montón.', 'anduve'), 'Ayer anduve un montón.');
});
