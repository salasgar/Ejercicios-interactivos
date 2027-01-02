import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, exists,
  overflowCheck, tapSizeCheck, textArtifacts, enInglesSinEspanol, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-combinadas-fracciones';
const resultados = [];

async function rellenarFraccion(s, { n, d }) {
  if (n < 0 && (await exists(s, '.campo-fr__signo'))) await clickSel(s, '.campo-fr__signo');
  await s.ev(`document.querySelectorAll('.fila-campo input')[0].focus()`);
  await s.cmd('Input.insertText', { text: String(Math.abs(n)) });
  await s.ev(`document.querySelectorAll('.fila-campo input')[1].focus()`);
  await s.cmd('Input.insertText', { text: String(d) });
}

async function rellenarEntero(s, valor) {
  if (valor < 0 && (await exists(s, '.campo-entero__signo'))) await clickSel(s, '.campo-entero__signo');
  await s.ev(`document.querySelector('.fila-campo input').focus()`);
  await s.cmd('Input.insertText', { text: String(Math.abs(valor)) });
}

async function comprobar(s) {
  await clickSel(s, '.comprobar');
  await esperaFeedback(s);
}

// ─── Ejercicio 1: fracción (conSigno) ──────────────────────────────────────────

async function correctaEj1(s) {
  return s.ev(`(() => { const r = window.__m.respuestaEj1(window.__item); return { n: r.num, d: r.den }; })()`);
}

async function probarEj1(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 1, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 1, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde enunciado: ' + JSON.stringify(of.offenders));

  const c1 = await correctaEj1(s);
  const mala = { n: c1.n + c1.d, d: c1.d };
  await rellenarFraccion(s, mala);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const c2 = await correctaEj1(s);
  await rellenarFraccion(s, c2);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos de texto: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin botón «No lo sé»');
  return r;
}

// ─── Ejercicio 2: fracción o entero (exponente) ────────────────────────────────

async function probarEj2(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 2, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'a-enunciado'));

  const datos1 = await s.ev(`(() => {
    const it = window.__item; const frac = window.__m.pideBaseEj2(it);
    const v = window.__m.respuestaEj2(it);
    return frac ? { frac: true, n: v.num, d: v.den } : { frac: false, v };
  })()`);
  if (datos1.frac) await rellenarFraccion(s, { n: datos1.n + datos1.d, d: datos1.d });
  else await rellenarEntero(s, datos1.v + 1);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const datos2 = await s.ev(`(() => {
    const it = window.__item; const frac = window.__m.pideBaseEj2(it);
    const v = window.__m.respuestaEj2(it);
    return frac ? { frac: true, n: v.num, d: v.den } : { frac: false, v };
  })()`);
  if (datos2.frac) await rellenarFraccion(s, { n: datos2.n, d: datos2.d });
  else await rellenarEntero(s, datos2.v);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin botón «No lo sé»');
  return r;
}

// ─── Ejercicios 3 y 4: paso a paso ──────────────────────────────────────────────

async function primerPasoValido(s) {
  return s.ev(`(() => {
    const arbol = window.__m.arbolDe(window.__item.texto);
    const nodos = [...document.querySelectorAll('.frac-op')].map(e => e.dataset.ruta);
    for (const ruta of nodos) {
      const c = window.__m.clasificarToque(arbol, ruta);
      if (c.valido) return { ruta, valido: true };
    }
    return { valido: false };
  })()`);
}

async function probarPasos(s, ej, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde enunciado: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  // --- Un paso MAL (valor incorrecto en el primer operador que toca) ---
  const pasoInfo = await primerPasoValido(s);
  if (pasoInfo.valido) {
    await clickSel(s, `.frac-op[data-ruta="${pasoInfo.ruta}"]`);
    await s.dormir(350);
    const idxMalo = await s.ev(`(() => {
      const arbol = window.__m.arbolDe(window.__item.texto);
      const c = window.__m.clasificarToque(arbol, '${pasoInfo.ruta}');
      const ops = window.__m.opcionesOrdenadas(window.__m.opcionesDePasoX(arbol, c.paso));
      return ops.findIndex(o => o.error);
    })()`);
    if (idxMalo >= 0) {
      await clickSel(s, `.cf-pregunta .eleccion[data-i="${idxMalo}"]`);
      await s.dormir(400);
      r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-paso-mal'));
      r.paso_mal_marcado = await s.ev(`!!document.querySelector('.eleccion--mal') && !!document.querySelector('.eleccion--correcta')`);
      if (!r.paso_mal_marcado) r.problemas.push('el paso mal no se marcó en rojo/verde');
    } else r.problemas.push('no se encontró una opción de valor incorrecta para probar el fallo');
  } else {
    r.problemas.push('no se encontró ningún operador tocable (.frac-op) al empezar');
  }

  // --- Ítem nuevo: un paso BIEN ---
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  if (await exists(s, '#empezar')) await clickEmpezarSiHay(s);
  await s.dormir(200);
  const pasoInfo2 = await primerPasoValido(s);
  if (pasoInfo2.valido) {
    await clickSel(s, `.frac-op[data-ruta="${pasoInfo2.ruta}"]`);
    await s.dormir(350);
    const idxBueno = await s.ev(`(() => {
      const arbol = window.__m.arbolDe(window.__item.texto);
      const c = window.__m.clasificarToque(arbol, '${pasoInfo2.ruta}');
      const ops = window.__m.opcionesOrdenadas(window.__m.opcionesDePasoX(arbol, c.paso));
      return ops.findIndex(o => !o.error);
    })()`);
    if (idxBueno >= 0) {
      await clickSel(s, `.cf-pregunta .eleccion[data-i="${idxBueno}"]`);
      await s.dormir(400);
      r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'c-paso-bien'));
      r.paso_bien_ok = await s.ev(`!document.querySelector('.frac-op--mal')`);
      if (!r.paso_bien_ok) r.problemas.push('un paso bien se marcó como mal');
    }
  }
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos de texto: ' + art.join(','));

  // --- Ítem nuevo: «No lo sé» ---
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  if (await exists(s, '#empezar')) await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin botón «No lo sé»');

  return r;
}

// ─── Ejecutar ───────────────────────────────────────────────────────────────────

const s = await abrir(9379);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

const combos = [];
for (const ancho of [375, 1200]) for (const idioma of ['es', 'en']) { combos.push([ancho, idioma]); }

for (const [ancho, idioma] of combos) {
  for (const [ej, fn] of [[1, probarEj1], [2, probarEj2], [3, (s,a,i) => probarPasos(s,3,a,i)], [4, (s,a,i) => probarPasos(s,4,a,i)]]) {
    try {
      const r = await fn(s, ancho, idioma);
      resultados.push(r);
      console.log(`OK ${SLUG} ej${ej} ${ancho} ${idioma}: problemas=${r.problemas.length}`);
      if (r.problemas.length) console.log('  -> ' + r.problemas.join(' | '));
    } catch (e) {
      console.log(`ERROR ${SLUG} ej${ej} ${ancho} ${idioma}: ${e.message}`);
      resultados.push({ slug: SLUG, ej, ancho, idioma, error: e.message });
    }
  }
}

s.cerrar();
fs.writeFileSync('/tmp/p2e76/resultados-combinadas.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
