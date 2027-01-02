import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, clickIdx, exists,
  overflowCheck, tapSizeCheck, textArtifacts, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-aproximacion';
const resultados = [];

async function comprobar(s) { await clickSel(s, '.comprobar'); await esperaFeedback(s); }

// ej1, ej2: campo decimal (Decimal)
async function probarTexto(s, ej, fn, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));

  const malaTxt = await s.ev(`(() => { const r = window.__m.${fn}(window.__item); const w = window.__dec.decimal(r.m + Math.pow(10, r.k), r.k); return window.__dec.aTexto(w, '${idioma}'); })()`);
  await s.ev(`document.querySelector('.campo input').focus()`);
  await s.cmd('Input.insertText', { text: malaTxt });
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push(`no marcó FALLO (escribí "${malaTxt}")`);
  await clickSiguienteSiHay(s);

  const buenaTxt = await s.ev(`window.__dec.aTexto(window.__m.${fn}(window.__item), '${idioma}')`);
  await s.ev(`document.querySelector('.campo input').focus()`);
  await s.cmd('Input.insertText', { text: buenaTxt });
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push(`no marcó ACIERTO (escribí "${buenaTxt}")`);
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

// ej3, ej4: elecciones con correctaEjN índice directo
async function probarElegir(s, ej, fn, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));

  const buena = await s.ev(`window.__m.${fn}(window.__item)`);
  const n = await s.ev(`window.__item.opciones.length`);
  const mala = (buena + 1) % n;
  await clickIdx(s, '.eleccion', mala);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const buena2 = await s.ev(`window.__m.${fn}(window.__item)`);
  await clickIdx(s, '.eleccion', buena2);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

const s = await abrir(9391);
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
    [2, () => probarTexto(s, 2, 'respuestaEj2', ancho, idioma)],
    [3, () => probarElegir(s, 3, 'correctaEj3', ancho, idioma)],
    [4, () => probarElegir(s, 4, 'correctaEj4', ancho, idioma)],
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
fs.writeFileSync('/tmp/p2e76/resultados-aproximacion.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
