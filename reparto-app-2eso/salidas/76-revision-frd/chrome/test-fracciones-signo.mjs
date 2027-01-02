import {
  abrir, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, clickSel, exists,
  overflowCheck, tapSizeCheck, textArtifacts, enInglesSinEspanol, esperaFeedback,
} from '/tmp/p2e76/driver.mjs';

const SLUG = '2e-fracciones-signo';
const FNS = ['respuestaEj1', 'respuestaEj2', 'respuestaEj3', 'respuestaEj4'];
const resultados = [];

async function leerCorrecta(s, fn) {
  return s.ev(`(() => { const r = window.__m.${fn}(window.__item); return { n: r.num, d: r.den }; })()`);
}

async function rellenarFraccion(s, { n, d }) {
  const campos = await s.ev(`[...document.querySelectorAll('.fila-campo input')].length`);
  if (campos < 2) return false;
  if (n < 0 && (await exists(s, '.campo-fr__signo'))) await clickSel(s, '.campo-fr__signo');
  const sels = await s.ev(`(() => { const e = [...document.querySelectorAll('.fila-campo input')]; return e.length; })()`);
  // primer input = numerador, segundo = denominador (orden del DOM)
  const ok1 = await s.ev(`(() => { const e = document.querySelectorAll('.fila-campo input')[0]; if(!e) return false; e.focus(); return true; })()`);
  if (ok1) await s.cmd('Input.insertText', { text: String(Math.abs(n)) });
  const ok2 = await s.ev(`(() => { const e = document.querySelectorAll('.fila-campo input')[1]; if(!e) return false; e.focus(); return true; })()`);
  if (ok2) await s.cmd('Input.insertText', { text: String(d) });
  return true;
}

async function comprobar(s) {
  await clickSel(s, '.comprobar');
  await esperaFeedback(s);
}

async function probar(s, ej, ancho, idioma) {
  const r = { slug: SLUG, ej, ancho, idioma, pasos: [], problemas: [] };
  await irEjercicio(s, SLUG, ej, idioma, ancho);
  await clickEmpezarSiHay(s);
  await s.dormir(200);

  // (a) enunciado
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'a-enunciado'));
  let of = await overflowCheck(s); if (of.over) r.problemas.push('desborde en enunciado: ' + JSON.stringify(of.offenders));
  let ta = await tapSizeCheck(s); if (ta.length) r.problemas.push('zonas de toque <44px en enunciado: ' + JSON.stringify(ta));

  // (b) FALLO
  const consoleLen0 = s.consola.length;
  const correcta1 = await leerCorrecta(s, FNS[ej - 1]);
  const mala = { n: correcta1.n + correcta1.d, d: correcta1.d };
  await rellenarFraccion(s, mala);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'b-fallo'));
  const esFallo = await s.ev(`!!document.querySelector('#feedback .feedback--mal')`);
  r.fallo_correcto = esFallo;
  if (!esFallo) r.problemas.push('la app no marcó FALLO con una respuesta mala de verdad');
  if (s.consola.length > consoleLen0) r.problemas.push('errores de consola en fallo: ' + JSON.stringify(s.consola.slice(consoleLen0)));

  // pasar al siguiente ítem
  await clickSiguienteSiHay(s);

  // (c) ACIERTO (ítem nuevo)
  const consoleLen1 = s.consola.length;
  const correcta2 = await leerCorrecta(s, FNS[ej - 1]);
  await rellenarFraccion(s, correcta2);
  await comprobar(s);
  r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'c-acierto'));
  const esAcierto = await s.ev(`!!document.querySelector('#feedback .feedback--bien')`);
  r.acierto_correcto = esAcierto;
  if (!esAcierto) r.problemas.push('la app no marcó ACIERTO con la respuesta buena');
  if (s.consola.length > consoleLen1) r.problemas.push('errores de consola en acierto: ' + JSON.stringify(s.consola.slice(consoleLen1)));
  const art = await textArtifacts(s); if (art.length) r.problemas.push('texto con restos: ' + art.join(','));
  if (idioma === 'en') { const ei = await enInglesSinEspanol(s); if (ei.length) r.problemas.push(...ei); }

  await clickSiguienteSiHay(s);

  // (d) No lo sé (ítem nuevo)
  const huboNoSe = await noLoSe(s);
  r.no_lo_se_disponible = huboNoSe;
  if (huboNoSe) r.pasos.push(await foto(s, SLUG, ej, ancho, idioma, 'd-no-se'));
  else r.problemas.push('no se encontró el botón «No lo sé»');

  return r;
}

const s = await abrir(9376);
await s.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
s.eventos.push(async params => {
  const url = params.request.url;
  if (/googleapis|gstatic|firebase|firestore/.test(url)) await s.cmd('Fetch.failRequest', { requestId: params.requestId, errorReason: 'BlockedByClient' });
  else await s.cmd('Fetch.continueRequest', { requestId: params.requestId });
});

for (let ej = 1; ej <= 4; ej++) {
  for (const ancho of [375, 1200]) {
    for (const idioma of ['es', 'en']) {
      // solo una a 1200 por ejercicio (en es)
      try {
        const r = await probar(s, ej, ancho, idioma);
        resultados.push(r);
        console.log(`OK ${SLUG} ej${ej} ${ancho} ${idioma}: fallo=${r.fallo_correcto} acierto=${r.acierto_correcto} noSe=${r.no_lo_se_disponible} problemas=${r.problemas.length}`);
        if (r.problemas.length) console.log('  -> ' + r.problemas.join(' | '));
      } catch (e) {
        console.log(`ERROR ${SLUG} ej${ej} ${ancho} ${idioma}: ${e.message}`);
        resultados.push({ slug: SLUG, ej, ancho, idioma, error: e.message });
      }
    }
  }
}

s.cerrar();
import fs from 'node:fs';
fs.writeFileSync('/tmp/p2e76/resultados-fracciones-signo.json', JSON.stringify(resultados, null, 2));
console.log('FIN');
