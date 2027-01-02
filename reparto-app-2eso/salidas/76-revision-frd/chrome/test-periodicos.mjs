import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, clickIdx, exists,
  overflowCheck, tapSizeCheck, textArtifacts, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-decimales-periodicos';
const resultados = [];

async function comprobar(s) { await clickSel(s, '.comprobar'); await esperaFeedback(s); }

// ej1: elecciones tipoEj1 contra TIPOS_EJ1
async function probarEj1(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 1, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 1, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));

  const buena = await s.ev(`window.__m.tipoEj1(window.__item)`);
  const tipos = await s.ev(`window.__m.TIPOS_EJ1`);
  const idxMala = tipos.findIndex(t => t !== buena);
  await clickIdx(s, '.eleccion', idxMala);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const buena2 = await s.ev(`window.__m.tipoEj1(window.__item)`);
  const tipos2 = await s.ev(`window.__m.TIPOS_EJ1`);
  await clickIdx(s, '.eleccion', tipos2.indexOf(buena2));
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

// ej2: campoNumero simple, respuestaEj2 entero
async function probarEj2(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 2, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 2, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'a-enunciado'));

  const c1 = await s.ev(`Number(window.__m.respuestaEj2(window.__item))`);
  await s.ev(`document.querySelector('.campo input').focus()`);
  await s.cmd('Input.insertText', { text: String(c1 + 1) });
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 2, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const c2 = await s.ev(`Number(window.__m.respuestaEj2(window.__item))`);
  await s.ev(`document.querySelector('.campo input').focus()`);
  await s.cmd('Input.insertText', { text: String(c2) });
  await comprobar(s);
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

// ej3: dos campoNumero (num/den), respuestaEj3 {num,den}
async function probarEj3(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 3, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 3, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'a-enunciado'));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const c1 = await s.ev(`window.__m.respuestaEj3(window.__item)`);
  await s.ev(`document.querySelector('.casilla-num input').focus()`);
  await s.cmd('Input.insertText', { text: String(c1.num + 1) });
  await s.ev(`document.querySelector('.casilla-den input').focus()`);
  await s.cmd('Input.insertText', { text: String(c1.den) });
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const c2 = await s.ev(`window.__m.respuestaEj3(window.__item)`);
  await s.ev(`document.querySelector('.casilla-num input').focus()`);
  await s.cmd('Input.insertText', { text: String(c2.num) });
  await s.ev(`document.querySelector('.casilla-den input').focus()`);
  await s.cmd('Input.insertText', { text: String(c2.den) });
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 3, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ej4: elecciones, correctaEj4 índice directo
async function probarEj4(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 4, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 4, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'a-enunciado'));

  const buena = await s.ev(`window.__m.correctaEj4(window.__item)`);
  const n = await s.ev(`window.__item.opciones.length`);
  const mala = (buena + 1) % n;
  await clickIdx(s, '.eleccion', mala);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const buena2 = await s.ev(`window.__m.correctaEj4(window.__item)`);
  await clickIdx(s, '.eleccion', buena2);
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

const s = await abrir(9388);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

const combos = [];
for (const ancho of [375, 1200]) for (const idioma of ['es', 'en']) { combos.push([ancho, idioma]); }

for (const [ancho, idioma] of combos) {
  const tareas = [[1, probarEj1], [2, probarEj2], [3, probarEj3], [4, probarEj4]];
  for (const [ej, fn] of tareas) {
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
fs.writeFileSync('/tmp/p2e76/resultados-periodicos.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
