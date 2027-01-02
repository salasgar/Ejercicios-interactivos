// Tarea 83 (P2E): las siete prácticas de EST en Chrome sin ventana, con clics y tecleo de verdad por CDP, sobre la copia
// de HEAD que levanta preparar.sh (http://127.0.0.1:8783; Firebase y Firestore bloqueados en la red).
// Cada ejercicio × 375/1200 px × es/en: introducción, enunciado, un FALLO (un error con nombre del propio ítem o la opción
// siguiente a la buena), un ACIERTO (la buena escrita como la escribiría un alumno en ese idioma, o la opción buena) y el
// «No lo sé». En cada paso: errores de JavaScript, desborde horizontal (página y elementos), zonas de toque de menos de
// 44 px, restos (undefined, NaN, [object, ${) y coma decimal en inglés. Captura de página entera de cada paso.
//
//   node recorrido.mjs <puerto> <slug> [<slug>…]      → /tmp/p2e83/registro-<slug>.tsv y /tmp/p2e83/capturas/
import { abrir } from './cdp.mjs';
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8783';
const CAP = '/tmp/p2e83/capturas';
fs.mkdirSync(CAP, { recursive: true });
const [PUERTO, ...SLUGS] = process.argv.slice(2);
const dormir = ms => new Promise(r => setTimeout(r, ms));

const b = await abrir(Number(PUERTO));
await b.cmd('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
b.eventos.push(async p => {
  if (/googleapis|gstatic|firebase|firestore/.test(p.request.url)) await b.cmd('Fetch.failRequest', { requestId: p.requestId, errorReason: 'BlockedByClient' });
  else await b.cmd('Fetch.continueRequest', { requestId: p.requestId });
});
const ancho = w => b.cmd('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: 1, mobile: w < 500 });
async function foto(nombre) {
  const h = await b.ev('Math.max(document.documentElement.scrollHeight, 900)');
  const w = await b.ev('window.innerWidth');
  const r = await b.cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: Math.min(h, 6000), scale: 1 } });
  fs.writeFileSync(`${CAP}/${nombre}.png`, Buffer.from(r.result.data, 'base64'));
}
async function clickXY(x, y) {
  await b.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await b.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}
async function clic(sel) {
  const r = await b.ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
  if (!r) throw new Error(`no existe ${sel}`);
  await dormir(100);
  await clickXY(r.x, r.y);
}
const hay = sel => b.ev(`!!document.querySelector(${JSON.stringify(sel)})`);
async function esperar(sel, ms = 8000) { for (let t = 0; t < ms; t += 150) { if (await hay(sel)) return true; await dormir(150); } return false; }

// Lo que se comprueba en cada captura.
const revisar = () => b.ev(`(() => {
  const w = window.innerWidth, out = [];
  if (document.documentElement.scrollWidth > w + 1) out.push('desborda la página');
  const fuera = [...document.querySelectorAll('#app *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1; }).slice(0, 3).map(e => e.tagName + '.' + (e.getAttribute('class') ?? ''));
  if (fuera.length) out.push('fuera: ' + fuera.join(', '));
  const pequenos = [...document.querySelectorAll('button, input, .eleccion')].filter(e => { const r = e.getBoundingClientRect(); return r.width && !e.disabled && (r.width < 44 || r.height < 44); }).map(e => e.tagName + '«' + (e.textContent || e.id).trim().slice(0, 15) + '» ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height));
  if (pequenos.length) out.push('toque < 44: ' + pequenos.slice(0, 3).join('; '));
  const t = document.querySelector('#app')?.innerText ?? '';
  for (const [re, n] of [[/undefined/, 'undefined'], [/\\bNaN\\b/, 'NaN'], [/\\[object/, '[object'], [/\\$\\{/, '\${']]) if (re.test(t)) out.push('resto ' + n);
  if (window.__idioma === 'en' && /\\d,\\d(?!\\d\\d)/.test(t.replace(/\\d,\\d{3}(?!\\d)/g, ''))) out.push('coma decimal en inglés: ' + (t.match(/.{0,12}\\d,\\d.{0,12}/) || [''])[0]);
  return out.join(' | ');
})()`);

// Fallo y acierto de este ítem, calculados en la página con la lógica de la práctica (como barrido.mjs).
const respuestas = slug => b.ev(`(async () => {
  const L = await import('/practicas/${slug}/logica.js');
  const it = window.__item, idioma = window.__idioma;
  const val = v => typeof v === 'number' ? v : v && typeof v === 'object' && 'num' in v ? v.num / v.den : Number(v);
  const casi = (a, b) => Math.abs(a - b) < 1e-9;
  const escrito = v => { const x = val(v); if (Number.isInteger(x)) return String(x); for (let d = 1; d <= 4; d++) { const y = Math.round(x * 10 ** d); if (casi(y / 10 ** d, x)) { const s = (y / 10 ** d).toFixed(d); return idioma === 'es' ? s.replace('.', ',') : s; } } return v.num + '/' + v.den; };
  const esNum = typeof L.evaluar === 'function' && (L.esNumerico ? L.esNumerico(it) : !Array.isArray(it.opciones));
  if (esNum) {
    const s = L.solucion(it), pc = s.como === 'porcentaje' ? ' %' : '';
    const cands = (L.candidatosDe ?? L.candidatos1)?.(it) ?? [];
    const c = cands.find(c => /^\\d+([.,]\\d{1,2})?$/.test(escrito(c.valor))) ?? cands[0];
    const fallo = c ? escrito(c.valor) + (pc && !/porcentaje-por|relativa-por-porcentaje/.test(c.error) ? pc : '') : String(val(s.valor) + 1);
    return { modo: 'campo', acierto: escrito(s.valor) + pc, fallo, errorFallo: c?.error ?? null };
  }
  const ops = L.opcionesDe ? L.opcionesDe(it) : it.opciones;
  const buena = /leelo|errores/.test('${slug}') ? ops.findIndex(o => o.correcta ?? o.error === null) : (L.correcta ? L.correcta(it) : L.correctaDe(it));
  return { modo: 'elegir', acierto: buena, fallo: (buena + 1) % ops.length, n: ops.length };
})()`);

async function responder(slug, que) {
  const r = await respuestas(slug);
  if (r.modo === 'campo') {
    await clic('#campo');
    await b.cmd('Input.insertText', { text: r[que] });
    await dormir(150);
    await clic('.comprobar');
  } else await clic(`.eleccion[data-i="${r[que]}"]`);
  return r;
}

for (const slug of SLUGS) {
  const filas = [['practica', 'ej', 'ancho', 'idioma', 'paso', 'esperado', 'visto', 'respuesta', 'errores JS', 'problemas'].join('\t')];
  const anota = (...c) => filas.push(c.map(x => String(x ?? '').replace(/[\t\n]/g, ' ')).join('\t'));
  for (const w of [375, 1200]) for (const idioma of ['es', 'en']) {
    await ancho(w);
    let nEj = 0;
    for (let k = 0; k < 3 && !nEj; k++) { await b.cmd('Page.navigate', { url: `${BASE}/practicas/${slug}/?idioma=${idioma}&probar=1` }); await esperar('[data-ejercicio]', 12000); nEj = await b.ev(`document.querySelectorAll('[data-ejercicio]').length`); }
    if (!nEj) { anota(slug, '-', w, idioma, 'menú', 'menú', 'no aparece', '', b.consola.join(' | '), ''); continue; }
    for (let n = 0; n < nEj; n++) {
      const pre = `${slug}-ej${n + 1}-${w}-${idioma}`;
      try {
        let c0 = b.consola.length;
        await clic(`[data-ejercicio="${n}"]`); await dormir(300);
        if (await hay('#empezar')) { await foto(`${pre}-0intro`); anota(slug, n + 1, w, idioma, 'intro', '', '', '', b.consola.slice(c0).join(' | '), await revisar()); await clic('#empezar'); }
        await esperar('#item'); await dormir(300);
        await foto(`${pre}-1enunciado`);
        anota(slug, n + 1, w, idioma, 'enunciado', '', '', '', b.consola.slice(c0).join(' | '), await revisar());
        for (const [paso, que] of [['fallo', 'fallo'], ['acierto', 'acierto']]) {
          c0 = b.consola.length;
          const r = await responder(slug, que);
          await esperar('.feedback--bien, .feedback--mal', 3000); await dormir(250);
          const visto = await b.ev(`document.querySelector('.feedback--mal') ? 'fallo' : document.querySelector('.feedback--bien') ? 'acierto' : 'nada'`);
          await foto(`${pre}-${paso === 'fallo' ? 2 : 3}${paso}`);
          anota(slug, n + 1, w, idioma, paso, que, visto, r.modo === 'campo' ? `«${r[que]}»${que === 'fallo' ? ' ' + (r.errorFallo ?? '') : ''}` : `opción ${r[que]} de ${r.n}`, b.consola.slice(c0).join(' | '), await revisar());
          const idAntes = await b.ev('JSON.stringify(window.__item)');
          if (await hay('#siguiente')) await clic('#siguiente');
          for (let t = 0; t < 5000 && (await b.ev('JSON.stringify(window.__item)')) === idAntes; t += 150) await dormir(150);
          await esperar('#item'); await dormir(300);
        }
        c0 = b.consola.length;
        await clic('#no-lo-se');
        await esperar('.feedback--ayuda', 3000); await dormir(250);
        await foto(`${pre}-4nolose`);
        const ayuda = await b.ev(`(() => { const e = document.querySelector('.feedback--ayuda'); return e ? e.innerText : ''; })()`);
        anota(slug, n + 1, w, idioma, 'no lo sé', 'explicación', ayuda ? (/Solución|Solution/.test(ayuda) ? 'explicación con solución' : 'explicación') : 'nada', '', b.consola.slice(c0).join(' | '), await revisar());
        await clic('#salir'); await esperar('[data-ejercicio]');
      } catch (e) {
        anota(slug, n + 1, w, idioma, 'ERROR', '', e.message, '', b.consola.join(' | '), '');
        await b.cmd('Page.navigate', { url: `${BASE}/practicas/${slug}/?idioma=${idioma}&probar=1` }); await esperar('[data-ejercicio]', 12000);
      }
    }
  }
  fs.writeFileSync(`/tmp/p2e83/registro-${slug}.tsv`, filas.join('\n') + '\n');
  console.log(slug, filas.length - 1, 'pasos');
}
b.cerrar();
