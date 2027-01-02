import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, clickIdx, exists,
  overflowCheck, tapSizeCheck, textArtifacts, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-recta-y-orden';
const resultados = [];

// ─── Ejercicio 1: elegir <, = , > ───────────────────────────────────────────────

async function probarEj1(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 1, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 1, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));

  const buena = await s.ev(`window.__m.respuestaEj1(window.__item)`);
  const idxMala = (await s.ev(`window.__m.SIMBOLOS`)).findIndex(x => x !== buena);
  await clickIdx(s, '.eleccion', idxMala);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const buena2 = await s.ev(`window.__m.respuestaEj1(window.__item)`);
  const idxBuena = (await s.ev(`window.__m.SIMBOLOS`)).indexOf(buena2);
  await clickIdx(s, '.eleccion', idxBuena);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ─── Ejercicio 2: recta (situar con SVG) o leer (elecciones) ───────────────────

async function probarEj2(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 2, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const modo = await s.ev(`window.__item.modo`);
  r.modo = modo;
  if (modo === 'situar') {
    // FALLO: tocar una marca distinta de it.k
    const idxMala = await s.ev(`(() => { const m = window.__m.marcasEj2(window.__item); return m.findIndex(x => x.k !== window.__item.k); })()`);
    await clickIdx(s, '.r2-toque', idxMala); // ojo: r2-toque no usa data-i; se corrige abajo
  }
  return r;
}

async function clickZonaRecta(s, idx) {
  const r = await s.ev(`(() => { const e = document.querySelectorAll('.r2-toque')[${idx}]; if(!e) return null; const c = e.getBoundingClientRect(); return {x:c.x+c.width/2, y:c.y+c.height/2}; })()`);
  if (!r) return false;
  await s.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await s.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  return true;
}

async function probarEj2completo(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 2, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));
  const modo = await s.ev(`window.__item.modo`);
  r.modo_1 = modo;

  if (modo === 'situar') {
    const idxMala = await s.ev(`(() => { const m = window.__m.marcasEj2(window.__item); return m.findIndex(x => x.k !== window.__item.k); })()`);
    await clickZonaRecta(s, idxMala);
  } else {
    const opciones = await s.ev(`window.__item.opciones`);
    const idxMala = opciones.findIndex((k) => k !== (0));
    const it = await s.ev(`window.__item`);
    const badIdx = it.opciones.findIndex(k => k !== it.k);
    await clickIdx(s, '.eleccion', badIdx);
  }
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const modo2 = await s.ev(`window.__item.modo`);
  r.modo_2 = modo2;
  if (modo2 === 'situar') {
    const idxBuena = await s.ev(`(() => { const m = window.__m.marcasEj2(window.__item); return m.findIndex(x => x.k === window.__item.k); })()`);
    await clickZonaRecta(s, idxBuena);
  } else {
    const it = await s.ev(`window.__item`);
    const goodIdx = it.opciones.indexOf(it.k);
    await clickIdx(s, '.eleccion', goodIdx);
  }
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ─── Ejercicio 3: escribir un decimal intermedio ───────────────────────────────

async function probarEj3(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 3, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 3, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'a-enunciado'));

  // FALLO: escribir el extremo inferior «a» (no está estrictamente entre)
  const malaTxt = await s.ev(`window.__item.a`);
  await s.ev(`document.querySelector('input.campo-decimal, .fila-campo input').focus()`);
  await s.cmd('Input.insertText', { text: String(malaTxt).replace('.', idioma === 'en' ? '.' : ',') });
  await clickSel(s, '.comprobar');
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO (escribí el extremo a=' + malaTxt + ')');
  await clickSiguienteSiHay(s);

  const buenaTxt = await s.ev(`(() => { const e = window.__m.ejemploEj3(window.__item); return window.__dec.aTexto(e, '${idioma}'); })()`);
  await s.ev(`document.querySelector('input.campo-decimal, .fila-campo input').focus()`);
  await s.cmd('Input.insertText', { text: buenaTxt });
  await clickSel(s, '.comprobar');
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push(`no marcó ACIERTO (escribí "${buenaTxt}")`);
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ─── Ejercicio 4: ordenar cuatro cartas ─────────────────────────────────────────
// Las tarjetas (`.carta`) no llevan `data-i`: se tocan por posición en el DOM (orden = it.cartas).
async function clickCarta(s, idx) {
  const r = await s.ev(`(() => { const e = document.querySelectorAll('.carta')[${idx}]; if(!e) return null; const c = e.getBoundingClientRect(); return {x:c.x+c.width/2, y:c.y+c.height/2}; })()`);
  if (!r) return false;
  await s.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  await s.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x: r.x, y: r.y, button: 'left', clickCount: 1 });
  return true;
}

async function probarEj4(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 4, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 4, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const malOrden = await s.ev(`window.__m.respuestaEj4(window.__item).slice().reverse()`);
  for (const i of malOrden) { await clickCarta(s, i); await s.dormir(80); }
  await clickSel(s, '.cartas-acciones .comprobar');
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO (orden invertido no detectado como malo; revisar si por casualidad coincide)');
  await clickSiguienteSiHay(s);

  const buenOrden = await s.ev(`window.__m.respuestaEj4(window.__item)`);
  for (const i of buenOrden) { await clickCarta(s, i); await s.dormir(80); }
  await clickSel(s, '.cartas-acciones .comprobar');
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

const s = await abrir(9386);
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
    [1, () => probarEj1(s, ancho, idioma)],
    [2, () => probarEj2completo(s, ancho, idioma)],
    [3, () => probarEj3(s, ancho, idioma)],
    [4, () => probarEj4(s, ancho, idioma)],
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
fs.writeFileSync('/tmp/p2e76/resultados-recta.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
