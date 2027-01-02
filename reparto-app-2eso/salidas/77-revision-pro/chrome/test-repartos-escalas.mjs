// 2e-repartos-y-escalas: ej1 tiene 2 o 3 campos (uno por persona); ej2, ej3 y ej4 tienen un único campo '.campo-numero'.
import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, exists,
  overflowCheck, tapSizeCheck, textArtifacts, enInglesSinEspanol, esperaFeedback, escribirValor, escribirValorNth,
} from '/tmp/p2e77/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-repartos-y-escalas';
const resultados = [];

async function comprobar(s) { await clickSel(s, '.comprobar'); await esperaFeedback(s); }

// ej1: un campo por persona (array de Decimal en respuestaEj1)
async function probarEj1(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 1, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 1, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const n = await s.ev(`window.__m.respuestaEj1(window.__item).length`);
  // FALLO: el primer campo con un paso más en la última cifra, el resto bien
  for (let i = 0; i < n; i++) {
    const expr = i === 0 ? `window.__wrongDec(window.__m.respuestaEj1(window.__item)[${i}])` : `window.__aDec(window.__m.respuestaEj1(window.__item)[${i}])`;
    await escribirValorNth(s, '.campo-numero', i, expr, idioma);
  }
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  // ACIERTO
  const n2 = await s.ev(`window.__m.respuestaEj1(window.__item).length`);
  for (let i = 0; i < n2; i++) {
    await escribirValorNth(s, '.campo-numero', i, `window.__aDec(window.__m.respuestaEj1(window.__item)[${i}])`, idioma);
  }
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  if (idioma === 'en') { const ei = await enInglesSinEspanol(s); if (ei.length) r.problemas.push(...ei); }
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 1, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ej2, ej3, ej4: un único campo '.campo-numero'
async function probarUnCampo(s, ej, fn, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  await escribirValor(s, '.campo-numero', `window.__wrongDec(window.__m.${fn}(window.__item))`, idioma);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const txt = await escribirValor(s, '.campo-numero', `window.__aDec(window.__m.${fn}(window.__item))`, idioma);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push(`no marcó ACIERTO (escribí "${txt}")`);
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  if (idioma === 'en') { const ei = await enInglesSinEspanol(s); if (ei.length) r.problemas.push(...ei); }
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

const s = await abrir(9441);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

const combos = [];
for (const ancho of [375, 1200]) for (const idioma of ['es', 'en']) combos.push([ancho, idioma]);

for (const [ancho, idioma] of combos) {
  const tareas = [
    [1, () => probarEj1(s, ancho, idioma)],
    [2, () => probarUnCampo(s, 2, 'respuestaEj2', ancho, idioma)],
    [3, () => probarUnCampo(s, 3, 'respuestaEj3', ancho, idioma)],
    [4, () => probarUnCampo(s, 4, 'respuestaEj4', ancho, idioma)],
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
fs.writeFileSync('/tmp/p2e77/resultados-repartos-escalas.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
