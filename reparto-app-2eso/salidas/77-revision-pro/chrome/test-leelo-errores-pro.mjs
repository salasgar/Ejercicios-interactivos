// 2e-leelo-pro y 2e-errores-pro: los ocho ejercicios (4+4) son de elegir una opción entre varias.
// Léelo ej. 3 («La consigna»): las opciones van en español a propósito (se elige la traducción de la consigna
// inglesa); no es un fallo si salen palabras en español ahí. Se anota aparte, no lo comprueba el guion.
import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, clickIdx, exists,
  overflowCheck, tapSizeCheck, textArtifacts, enInglesSinEspanol, esperaFeedback,
} from '/tmp/p2e77/driver.mjs';
import fs from 'node:fs';

const resultados = [];

async function probarElegir(s, slug, ej, correctaExpr, nExpr, ancho, idioma) {
  const r = { slug, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, slug, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);
  r.pasos.push(await foto(s, slug, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas <44px: ' + JSON.stringify(ta));

  const buena = await s.ev(correctaExpr);
  const n = await s.ev(nExpr);
  const mala = (buena + 1) % n;
  await clickIdx(s, '.eleccion', mala);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, slug, ej, ancho, idioma, 'b-fallo'));
  r.fallo_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  if (!r.fallo_correcto) r.problemas.push('no marcó FALLO');
  await clickSiguienteSiHay(s);

  const buena2 = await s.ev(correctaExpr);
  await clickIdx(s, '.eleccion', buena2);
  await esperaFeedback(s);
  r.pasos.push(await foto(s, slug, ej, ancho, idioma, 'c-acierto'));
  r.acierto_correcto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  if (!r.acierto_correcto) r.problemas.push('no marcó ACIERTO');
  const art = await textArtifacts(s); if (art.length) r.problemas.push('restos: ' + art.join(','));
  // Léelo ej. 3 («La consigna»): opciones en español a propósito. No se comprueba ahí.
  if (idioma === 'en' && !(slug === '2e-leelo-pro' && ej === 3)) {
    const ei = await enInglesSinEspanol(s); if (ei.length) r.problemas.push(...ei);
  }
  await clickSiguienteSiHay(s);

  r.no_lo_se_disponible = await noLoSe(s);
  if (r.no_lo_se_disponible) r.pasos.push(await foto(s, slug, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('sin «No lo sé»');
  return r;
}

const s = await abrir(9446);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

const combos = [];
for (const ancho of [375, 1200]) for (const idioma of ['es', 'en']) combos.push([ancho, idioma]);

for (const [ancho, idioma] of combos) {
  for (let ej = 1; ej <= 4; ej++) {
    try {
      const r = await probarElegir(s, '2e-leelo-pro', ej, 'window.__m.correctaDe(window.__item)', 'window.__item.opciones.length', ancho, idioma);
      resultados.push(r);
      console.log(`OK 2e-leelo-pro ej${ej} ${ancho} ${idioma}: problemas=${r.problemas.length}`);
      if (r.problemas.length) console.log('  -> ' + r.problemas.join(' | '));
    } catch (e) {
      console.log(`ERROR 2e-leelo-pro ej${ej} ${ancho} ${idioma}: ${e.message}`);
      resultados.push({ slug: '2e-leelo-pro', ej, ancho, idioma, error: e.message });
    }
  }
}
for (const [ancho, idioma] of combos) {
  for (let ej = 1; ej <= 4; ej++) {
    try {
      const r = await probarElegir(s, '2e-errores-pro', ej, 'window.__item.correcta', 'window.__item.opciones.length', ancho, idioma);
      resultados.push(r);
      console.log(`OK 2e-errores-pro ej${ej} ${ancho} ${idioma}: problemas=${r.problemas.length}`);
      if (r.problemas.length) console.log('  -> ' + r.problemas.join(' | '));
    } catch (e) {
      console.log(`ERROR 2e-errores-pro ej${ej} ${ancho} ${idioma}: ${e.message}`);
      resultados.push({ slug: '2e-errores-pro', ej, ancho, idioma, error: e.message });
    }
  }
}

s.cerrar();
fs.writeFileSync('/tmp/p2e77/resultados-leelo-errores-pro.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
