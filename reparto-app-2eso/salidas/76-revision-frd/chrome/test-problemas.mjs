import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, exists,
  overflowCheck, tapSizeCheck, textArtifacts, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';
import fs from 'node:fs';

const SLUG = '2e-problemas-fracciones';
const resultados = [];

async function comprobar(s) { await clickSel(s, '.comprobar'); await esperaFeedback(s); }

function numToText(v, idioma) {
  const r = Math.round(v * 10000) / 10000;
  const s = String(r);
  return idioma === 'es' ? s.replace('.', ',') : s;
}

async function escribir(s, texto) {
  await s.ev(`document.querySelector('#campo').focus()`);
  await s.cmd('Input.insertText', { text: texto });
}

// ej1: entero; ej2: puede no ser entero; ej3: Decimal
async function probar(s, ej, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));

  let correctaFn, esDecimal;
  if (ej === 1) { correctaFn = 'respuestaEj1(window.__item)'; esDecimal = false; }
  if (ej === 2) { correctaFn = 'respuestaEj2(window.__item)'; esDecimal = false; }
  if (ej === 3) { correctaFn = 'respuestaEj3(window.__item)'; esDecimal = true; }

  // FALLO
  let malaTxt;
  if (esDecimal) {
    malaTxt = await s.ev(`(() => { const r = window.__m.${correctaFn}; const w = window.__dec.decimal(r.m + Math.pow(10, r.k), r.k); return window.__dec.aTexto(w, '${idioma}'); })()`);
  } else {
    const v = await s.ev(`window.__m.${correctaFn}`);
    malaTxt = numToText(v + 1, idioma);
  }
  await escribir(s, malaTxt);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push(`no marcó FALLO (escribí "${malaTxt}")`);
  await clickSiguienteSiHay(s);

  // ACIERTO
  let buenaTxt;
  if (esDecimal) {
    buenaTxt = await s.ev(`window.__dec.aTexto(window.__m.${correctaFn}, '${idioma}')`);
  } else {
    const v2 = await s.ev(`window.__m.${correctaFn}`);
    buenaTxt = numToText(v2, idioma);
  }
  await escribir(s, buenaTxt);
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

const s = await abrir(9387);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

const combos = [];
for (const ancho of [375, 1200]) for (const idioma of ['es', 'en']) { combos.push([ancho, idioma]); }

for (const [ancho, idioma] of combos) {
  for (const ej of [1, 2, 3]) {
    try {
      const r = await probar(s, ej, ancho, idioma);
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
fs.writeFileSync('/tmp/p2e76/resultados-problemas.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
