// 2e-compras-y-facturas: ej1, ej2 y ej3 tienen un único campo '.campo-numero'; ej4 es elegir la oferta más barata
// (tres opciones, la buena es correctaEj4(item)).
import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, clickIdx,
  overflowCheck, tapSizeCheck, textArtifacts, enInglesSinEspanol, esperaFeedback, escribirValor,
} from '/tmp/p2e77/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-compras-y-facturas';
const resultados = [];

async function comprobar(s) { await clickSel(s, '.comprobar'); await esperaFeedback(s); }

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

// ej4: elegir la oferta más barata, entre tres
async function probarEj4(s, ancho, idioma) {
  const r = { slug: SLUG, ej: 4, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, 4, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const buena = await s.ev(`window.__m.correctaEj4(window.__item)`);
  const n = await s.ev(`window.__item.ofertas.length`);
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
  if (idioma === 'en') { const ei = await enInglesSinEspanol(s); if (ei.length) r.problemas.push(...ei); }
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, 4, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

const s = await abrir(9445);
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
    [1, () => probarUnCampo(s, 1, 'respuestaEj1', ancho, idioma)],
    [2, () => probarUnCampo(s, 2, 'respuestaEj2', ancho, idioma)],
    [3, () => probarUnCampo(s, 3, 'respuestaEj3', ancho, idioma)],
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
fs.writeFileSync('/tmp/p2e77/resultados-compras-facturas.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
