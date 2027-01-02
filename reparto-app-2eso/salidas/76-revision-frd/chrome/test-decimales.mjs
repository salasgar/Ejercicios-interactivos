import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, clickIdx, exists,
  overflowCheck, tapSizeCheck, textArtifacts, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-decimales';
const resultados = [];

async function comprobar(s) { await clickSel(s, '.comprobar'); await esperaFeedback(s); }

async function escribirDecimal(s, sel, decimalExpr, idioma) {
  const texto = await s.ev(`window.__dec.aTexto(${decimalExpr}, '${idioma}')`);
  await s.ev(`document.querySelector('${sel}').focus()`);
  await s.cmd('Input.insertText', { text: texto });
  return texto;
}

// ej1 y ej4: campo '#campo' con respuestaEj1/respuestaEj4 (Decimal)
async function probarTexto(s, ej, fn, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));

  // FALLO: +1 en la última cifra
  await s.ev(`(() => { const r = window.__m.${fn}(window.__item); window.__wrong = window.__dec.decimal(r.m + Math.pow(10, r.k), r.k); return true; })()`);
  await escribirDecimal(s, '#campo', 'window.__wrong', idioma);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  // ACIERTO
  const txt = await escribirDecimal(s, '#campo', `window.__m.${fn}(window.__item)`, idioma);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push(`no marcó ACIERTO (escribí "${txt}")`);
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ej3: elecciones mayor/menor
async function probarEj3(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 3, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 3, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'a-enunciado'));

  const buena = await s.ev(`window.__m.respuestaEj3(window.__item)`);
  const mala = buena === 'mayor' ? 'menor' : 'mayor';
  const idxMala = ['mayor', 'menor'].indexOf(mala);
  await clickIdx(s, '.eleccion', idxMala);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const buena2 = await s.ev(`window.__m.respuestaEj3(window.__item)`);
  const idxBuena = ['mayor', 'menor'].indexOf(buena2);
  await clickIdx(s, '.eleccion', idxBuena);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ej2: paso a paso (igual que combinadas)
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

async function probarPasosEj2(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 2, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const pasoInfo = await primerPasoValido(s);
  if (pasoInfo.valido) {
    await clickSel(s, `.frac-op[data-ruta="${pasoInfo.ruta}"]`);
    await s.dormir(350);
    const idxMalo = await s.ev(`(() => {
      const arbol = window.__m.arbolDe(window.__item.texto);
      const c = window.__m.clasificarToque(arbol, '${pasoInfo.ruta}');
      const ops = window.__m.opcionesOrdenadas(window.__m.opcionesDePasoDec(arbol, c.paso, window.__item.texto));
      return ops.findIndex(o => o.error !== null);
    })()`);
    if (idxMalo >= 0) {
      await clickSel(s, `.cf-pregunta .eleccion[data-i="${idxMalo}"]`);
      await s.dormir(400);
      r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'b-paso-mal'));
      r.paso_mal_marcado = await s.ev(`!!document.querySelector('.eleccion--mal') && !!document.querySelector('.eleccion--correcta')`);
      if (!r.paso_mal_marcado) r.problemas.push('paso mal no marcado en rojo/verde');
    } else r.problemas.push('no hay opción incorrecta que probar');
  } else r.problemas.push('no se encontró operador tocable');

  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  const pasoInfo2 = await primerPasoValido(s);
  if (pasoInfo2.valido) {
    await clickSel(s, `.frac-op[data-ruta="${pasoInfo2.ruta}"]`);
    await s.dormir(350);
    const idxBueno = await s.ev(`(() => {
      const arbol = window.__m.arbolDe(window.__item.texto);
      const c = window.__m.clasificarToque(arbol, '${pasoInfo2.ruta}');
      const ops = window.__m.opcionesOrdenadas(window.__m.opcionesDePasoDec(arbol, c.paso, window.__item.texto));
      return ops.findIndex(o => o.error === null);
    })()`);
    if (idxBueno >= 0) {
      await clickSel(s, `.cf-pregunta .eleccion[data-i="${idxBueno}"]`);
      await s.dormir(400);
      r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'c-paso-bien'));
      r.paso_bien_ok = await s.ev(`!document.querySelector('.frac-op--mal')`);
      if (!r.paso_bien_ok) r.problemas.push('paso bien marcado como mal');
    }
  }
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));

  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

const s = await abrir(9381);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

const combos = [];
for (const ancho of [375, 1200]) for (const idioma of ['es', 'en']) { combos.push([ancho, idioma]); }

for (const [ancho, idioma] of combos) {
  const tareas = [
    [1, () => probarTexto(s, 1, 'respuestaEj1', ancho, idioma)],
    [2, () => probarPasosEj2(s, ancho, idioma)],
    [3, () => probarEj3(s, ancho, idioma)],
    [4, () => probarTexto(s, 4, 'respuestaEj4', ancho, idioma)],
  ];
  for (const [ej, fn] of tareas) {
    try {
      const r = await fn();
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
fs.writeFileSync('/tmp/p2e76/resultados-decimales.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
