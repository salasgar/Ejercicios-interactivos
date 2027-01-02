// Revisión de las prácticas de 2.º del tema CUE (tarea 82 del reparto P2E): un test por arreglo, con semillas fijas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { crearRng } from '../practicas/_comun/rng.js';

const plano = html => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const textos = idioma => ({ idioma, tt: o => o[idioma], t: {}, esc: x => String(x) });
const generarN = (fn, semilla, n, sesion = {}) => { const rng = crearRng(semilla); return Array.from({ length: n }, (_, i) => fn(rng, { idioma: i % 2 ? 'en' : 'es', ...sesion })); };

// --- 2e-capacidad ---------------------------------------------------------------------------------------------------------

test('2e-capacidad ej. 4: «del depósito», «del aire», «del interior»: nunca «de el»', async () => {
  const L = await import('../practicas/2e-capacidad/logica.js');
  const T = await import('../practicas/2e-capacidad/textos.js');
  const vistos = new Set();
  for (const it of generarN(L.generar4, 8204, 2000)) {
    const e = plano(T.enunciado4(it, 'es'));
    assert.doesNotMatch(e, /\bde el\b/, e);
    if (/^el /.test(L.objeto4(it, 'es'))) { assert.match(e, /\bdel /, e); vistos.add(it.objeto); }
  }
  assert.ok(vistos.size >= 3, `solo ${[...vistos]}`);
});

// --- 2e-desarrollos-y-vistas ------------------------------------------------------------------------------------------------

test('2e-desarrollos-y-vistas ej. 1: «alrededor del lado perpendicular», nunca «alrededor de el»', async () => {
  const L = await import('../practicas/2e-desarrollos-y-vistas/logica.js');
  const T = await import('../practicas/2e-desarrollos-y-vistas/textos.js');
  let trapecios = 0;
  for (const it of generarN(L.generar1, 8205, 2000)) {
    const e = plano(T.explica1(it, textos('es')));
    assert.doesNotMatch(e, /\bde el\b/, e);
    if (it.spec.figura === 'trapecio-rectangulo') { trapecios++; assert.match(e, /alrededor del lado perpendicular/, e); }
  }
  assert.ok(trapecios > 50);
});

test('2e-desarrollos-y-vistas ej. 3: en los policubos se dice cuál es el frente, y el «No lo sé» da las alturas de ESE cuerpo', async () => {
  const L = await import('../practicas/2e-desarrollos-y-vistas/logica.js');
  const T = await import('../practicas/2e-desarrollos-y-vistas/textos.js');
  const C = await import('../practicas/_comun/cuerpos.js');
  const vistos = new Set();
  for (const it of generarN(L.generar3, 8206, 1500)) {
    const es = plano(T.enunciado3(it, 'es')), en = plano(T.enunciado3(it, 'en'));
    const nlsEs = plano(T.explica3(it, textos('es'))), nlsEn = plano(T.explica3(it, textos('en')));
    assert.doesNotMatch(nlsEs, /a lo fondo|espejo, o /, nlsEs);
    if (!it.ent.alturas) { assert.doesNotMatch(es, /caras blancas/); continue; }
    assert.match(es, /las caras blancas son las de delante/, es);
    assert.match(en, /the white faces are at the front/, en);
    // Segundo camino: las alturas que se ven, contadas en las celdas de la vista de la pieza común.
    const v = C.vistas({ alturas: it.ent.alturas })[it.cual].celdas;
    if (it.cual === 'planta') {
      assert.match(nlsEs, new RegExp(`: ${v.length} cuadrados, con la fila de delante abajo`), nlsEs);
    } else {
      const cols = Math.max(...v.map(c => c[0])) + 1;
      const h = Array.from({ length: cols }, (_, u) => v.filter(c => c[0] === u).length);
      const lista = (xs, y) => xs.join(', ').replace(/, (\d+)$/, ` ${y} $1`);
      assert.ok(nlsEs.includes(`llegan a ${lista(h, 'y')} cubos de alto`), `${JSON.stringify(it.ent.alturas)} ${it.cual}: ${nlsEs}`);
      assert.ok(nlsEn.includes(`are ${lista(h, 'and')} cubes high`), nlsEn);
    }
    vistos.add(it.cual);
  }
  assert.equal(vistos.size, 3);
});

// --- 2e-leelo-cue -----------------------------------------------------------------------------------------------------------

test('2e-leelo-cue ej. 2: la respuesta del «No lo sé» se escribe en el idioma de la explicación (también al traducirla)', async () => {
  const L = await import('../practicas/2e-leelo-cue/logica.js');
  const T = await import('../practicas/2e-leelo-cue/textos.js');
  let decimales = 0;
  for (const it of generarN(L.generar2, 8207, 3000)) {
    if (it.tipo !== 'medida' || it.sentido !== 'escribe' || !it.buena.q.dec) continue;
    decimales++;
    const en = plano(T.explica2(it, textos('en'))), es = plano(T.explica2(it, textos('es')));
    assert.match(en, /The answer is \d+\.\d /, en);
    assert.match(es, /La respuesta es \d+,\d /, es);
  }
  assert.ok(decimales > 100, `${decimales}`);
});

// --- 2e-poliedros -----------------------------------------------------------------------------------------------------------

test('2e-poliedros ej. 2: sin medidas a la vista, «cubo» no sale de distractor ante un ortoedro o un prisma cuadrangular recto', async () => {
  const L = await import('../practicas/2e-poliedros/logica.js');
  let cajas = 0;
  for (const it of generarN(L.generar2, 8208, 3000)) {
    const s = it.cuerpo;
    if (!(s.tipo === 'ortoedro' || (s.tipo === 'prisma' && s.n === 4 && !s.oblicuo))) continue;
    cajas++;
    assert.ok(!it.opciones.includes('cubo'), `${JSON.stringify(s)}: ${it.opciones.join(', ')}`);
  }
  assert.ok(cajas > 200, `${cajas}`);
});

// --- 2e-areas-cuerpos -------------------------------------------------------------------------------------------------------

test('2e-areas-cuerpos: el «No lo sé» halla antes lo que la figura no da (la apotema con Pitágoras, el radio del diámetro)', async () => {
  const L = await import('../practicas/2e-areas-cuerpos/logica.js');
  const T = await import('../practicas/2e-areas-cuerpos/textos.js');
  const cuenta = { altura: 0, diametro: 0 };
  for (const [gen, semilla] of [[L.generar2, 8209], [L.generar3, 8210], [L.generar4, 8211]]) {
    for (const it of generarN(gen, semilla, 1500)) {
      for (const idioma of ['es', 'en']) {
        const e = plano(T.explica(it, textos(idioma)));
        const s = it.spec, n = x => (idioma === 'es' ? String(x).replace('.', ',') : String(x));
        if (it.ej === 3 && it.dato === 'altura') {
          cuenta.altura++;
          assert.ok(e.includes(`a² = ${n(s.altura)}² + ${n(s.lado / 2)}²`) && e.includes(`a = √${n(s.apotema ** 2)} = ${n(s.apotema)} cm`), e);
        } else assert.doesNotMatch(e, /a² = /, e);
        if (it.dato === 'diametro') {
          cuenta.diametro++;
          assert.ok(e.includes(idioma === 'es' ? `El diámetro es ${n(2 * s.radio)} cm, así que el radio es la mitad: ${n(s.radio)} cm.` : `The diameter is ${n(2 * s.radio)} cm, so the radius is half of it: ${n(s.radio)} cm.`), e);
        }
      }
      assert.doesNotMatch(plano(T[`enunciado${it.ej}`](it, 'en')), /measures are/);
    }
  }
  assert.ok(cuenta.altura > 300 && cuenta.diametro > 300, JSON.stringify(cuenta));
});

// --- 2e-volumenes -----------------------------------------------------------------------------------------------------------

test('2e-volumenes: «π ≈ 3,14», y en el bloque con agujero no se promete que valga el resultado con π', async () => {
  const L = await import('../practicas/2e-volumenes/logica.js');
  const T = await import('../practicas/2e-volumenes/textos.js');
  let cajas = 0;
  for (const [gen, semilla, ej] of [[L.generar2, 8212, 2], [L.generar4, 8213, 4], [L.generar5, 8214, 5]]) {
    for (const it of generarN(gen, semilla, 1000)) {
      for (const idioma of ['es', 'en']) {
        const e = plano(T[`enunciado${ej}`](it, idioma));
        assert.doesNotMatch(e, /π = 3/, e);
        if (it.familia === 'caja-hueca') { cajas++; assert.doesNotMatch(e, /36π/, e); assert.match(e, /π ≈ 3/, e); }
      }
    }
  }
  assert.ok(cajas > 100);
});

// --- 2e-capacidad (inglés) --------------------------------------------------------------------------------------------------

test('2e-capacidad: «inflatable pool» (una «paddling pool» no tiene 1 m de hondo) y comillas inglesas en inglés', async () => {
  const L = await import('../practicas/2e-capacidad/logica.js');
  const T = await import('../practicas/2e-capacidad/textos.js');
  let piscinas = 0;
  for (const it of generarN(L.generar2, 8215, 600)) {
    const e = plano(T.enunciado2(it, 'en'));
    assert.doesNotMatch(e, /paddling/, e);
    if (it.contexto === 'hinchable') { piscinas++; assert.match(e, /inflatable pool/, e); }
  }
  assert.ok(piscinas > 50);
  for (const it of generarN(L.generar3, 8216, 300)) {
    const en = plano(T.enunciado3(it, 'en')) + plano(T.explica(it, textos('en')));
    assert.doesNotMatch(en, /[«»]/, en);
    assert.match(plano(T.enunciado3(it, 'es')), /«/);
  }
});

test('2e-areas-cuerpos ej. 1: el «No lo sé» enseña el desarrollo del prisma (la destreza es «a partir de su desarrollo»)', async () => {
  const L = await import('../practicas/2e-areas-cuerpos/logica.js');
  const T = await import('../practicas/2e-areas-cuerpos/textos.js');
  const familias = new Set();
  for (const it of generarN(L.generar1, 8217, 500)) {
    const h = T.explica(it, textos('es'));
    assert.match(h, /<svg[^>]*aria-label="El desarrollo plano/, JSON.stringify(it.spec));
    familias.add(it.spec.tipo + (it.spec.n ?? ''));
  }
  assert.equal(familias.size, 5);
  for (const it of generarN(L.generar2, 8218, 50)) assert.doesNotMatch(T.explica(it, textos('es')), /desarrollo plano/);
});

test('2e-capacidad ej. 4: al dado de parchís no se le ofrece 20 cm³ (un dado real, ≈ 4 cm³, queda entre 2 y 20)', async () => {
  const L = await import('../practicas/2e-capacidad/logica.js');
  let dados = 0;
  for (const it of generarN(L.generar4, 8219, 3000)) {
    if (it.objeto !== 'dado') continue;
    dados++;
    const cm3 = it.opciones.map(o => o.v * { 'cm³': 1, 'dm³': 1000, mL: 1, L: 1000 }[o.u]);
    assert.ok(!cm3.some(v => Math.abs(v - 20) < 1e-9), JSON.stringify(it.opciones));
    assert.equal(it.opciones.length, 4);
  }
  assert.ok(dados > 100, `${dados}`);
});

// --- 2e-errores-cue --------------------------------------------------------------------------------------------------------

test('2e-errores-cue ej. 4: la pista de los ceros dice hacia dónde se equivoca el resultado (ante 0,2 L por 2 L, «10 veces menor»)', async () => {
  const L = await import('../practicas/2e-errores-cue/logica.js');
  const T = await import('../practicas/2e-errores-cue/textos.js');
  const K = await import('../practicas/2e-capacidad/logica.js');
  const esperado = { 'cero-de-mas': [10, 'mayor', 'bigger'], 'cero-de-menos': [10, 'menor', 'smaller'], 'dos-ceros-de-mas': [100, 'mayor', 'bigger'] };
  const vistos = new Set();
  for (const it of generarN(L.generar4, 8285, 600)) {
    const buena = K.aNumero(it.opciones[it.correcta].valor.valor);
    for (const o of it.opciones) {
      if (!esperado[o.error]) continue;
      const [k, es, en] = esperado[o.error];
      const razon = es === 'mayor' ? K.aNumero(o.valor.valor) / buena : buena / K.aNumero(o.valor.valor);
      assert.ok(Math.abs(razon - k) < 1e-9, `${o.error}: razón ${razon}`);
      assert.match(T.pistaDe(4, o.error).es, new RegExp(`${k} veces ${es} que el bueno`));
      assert.match(T.pistaDe(4, o.error).en, new RegExp(`${k} times ${en} than the right one`));
      vistos.add(o.error);
    }
  }
  assert.equal(vistos.size, 3, `solo ${[...vistos]}`);
});

test('CUE: los miles escritos a mano en los textos van con espacio duro (a 375 px «1 000 000 cm³» se partía en «1» / «000 000 cm³»)', async () => {
  const fs = await import('node:fs');
  for (const p of ['2e-poliedros', '2e-areas-cuerpos', '2e-volumenes', '2e-capacidad', '2e-desarrollos-y-vistas', '2e-leelo-cue', '2e-errores-cue']) {
    for (const f of ['textos.js', 'logica.js']) {
      const ruta = new URL(`../practicas/${p}/${f}`, import.meta.url);
      if (!fs.existsSync(ruta)) continue;
      assert.doesNotMatch(fs.readFileSync(ruta, 'utf8'), /\d \d{3}\b/, `${p}/${f}`);
    }
  }
  const K = await import('../practicas/2e-capacidad/textos.js');
  const T = await import('../practicas/2e-errores-cue/textos.js');
  for (const e of ['cero-de-mas', 'cero-de-menos', 'dos-ceros-de-mas']) assert.match(T.pistaDe(4, e).es, /1 000 000 cm³/);
  assert.match(T.TX.ej4.introduccion.en, /1 000 000 cm³/);
  assert.ok(K);
});

test('2e-volumenes: en el «No lo sé» el número y su unidad no se separan (a 375 px «la altura (3 cm)» se partía entre el 3 y el cm)', async () => {
  const fs = await import('node:fs');
  const fuente = fs.readFileSync(new URL('../practicas/2e-volumenes/textos.js', import.meta.url), 'utf8');
  assert.doesNotMatch(fuente, /\} (cm|m|dm|mm|L|mL|min|cm²|cm³|m²|m³|dm³|L\/min)\b/);
});
