// Driver genérico para probar las 9 prácticas de FRD (tarea 76) con clics reales en Chrome headless.
import { abrir as abrirCdp } from '/tmp/p2e76/cdp.mjs';
// Calentamiento: la primera página de un Chrome nuevo se queda varios segundos en «Cargando…» (Firebase bloqueado a propósito).
async function abrir(puerto) { const s = await abrirCdp(puerto); await s.ir(`${'http://127.0.0.1:8776'}/practicas/2e-decimales/index.html?probar=1`); await s.dormir(8000); return s; }
import fs from 'node:fs';

const BASE = 'http://127.0.0.1:8776';
const CAP = '/tmp/p2e76/capturas2';

// ─── Utilidades de bajo nivel sobre la sesión CDP ──────────────────────────────

async function rect(s, sel, root = '') {
  return s.ev(`(() => { const e = ${root ? `document.querySelector('${root}')?.querySelector` : 'document.querySelector'}('${sel}'); if(!e) return null; const r = e.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; })()`);
}
async function clickSel(s, sel) {
  const r = await rect(s, sel);
  if (!r) return false;
  const x = r.x + r.w / 2, y = r.y + r.h / 2;
  await s.cmd('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await s.cmd('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  return true;
}
async function clickIdx(s, sel, i) { return clickSel(s, `${sel}[data-i="${i}"]`); }
async function typeInto(s, sel, text) {
  const ok = await clickSel(s, sel);
  if (!ok) return false;
  await s.cmd('Input.insertText', { text: String(text) });
  return true;
}
async function exists(s, sel) { return s.ev(`!!document.querySelector('${sel}')`); }
async function count(s, sel) { return s.ev(`document.querySelectorAll('${sel}').length`); }

async function overflowCheck(s) {
  return s.ev(`(() => {
    const w = window.innerWidth;
    const over = w && document.documentElement.scrollWidth > w + 1;
    const offenders = [...document.querySelectorAll('body *')]
      .filter(e => e.getBoundingClientRect().right > w + 1 && e.children.length === 0)
      .slice(0, 5).map(e => e.tagName + '.' + e.className);
    return { over, offenders };
  })()`);
}
async function tapSizeCheck(s) {
  return s.ev(`(() => {
    const sels = ['button', 'input', '.eleccion', '.carta', '.r2-toque', '.frac-op'];
    const malos = [];
    for (const sel of sels) {
      for (const e of document.querySelectorAll(sel)) {
        const r = e.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (e.disabled) continue;
        if (r.width < 44 || r.height < 44) malos.push({ sel, w: Math.round(r.width), h: Math.round(r.height), texto: (e.textContent||'').slice(0,20) });
      }
    }
    return malos.slice(0, 10);
  })()`);
}
async function textArtifacts(s) {
  return s.ev(`(() => {
    const t = document.body.innerText;
    const problemas = [];
    if (/undefined/.test(t)) problemas.push('undefined');
    if (/\\bNaN\\b/.test(t)) problemas.push('NaN');
    if (/\\[object/.test(t)) problemas.push('[object');
    if (/\\$\\{/.test(t)) problemas.push('\${');
    return problemas;
  })()`);
}
async function enInglesSinEspanol(s) {
  // coma decimal o palabras españolas típicas en un texto que debería estar en inglés
  return s.ev(`(() => {
    const t = document.body.innerText;
    const problemas = [];
    if (/\\d,\\d/.test(t)) problemas.push('coma decimal en inglés: ' + (t.match(/.{0,8}\\d,\\d.{0,8}/) || [''])[0]);
    return problemas;
  })()`);
}

function snap(s, consolaPrevLen) {
  const nuevos = s.consola.slice(consolaPrevLen);
  return nuevos;
}

async function esperaFeedback(s, ms = 200, intentos = 20) {
  for (let i = 0; i < intentos; i++) {
    const hay = await exists(s, '#feedback .feedback');
    if (hay) { await s.dormir(500); return true; } // deja terminar el scrollIntoView suave antes de tocar nada
    await s.dormir(ms);
  }
  return false;
}

async function irEjercicio(s, slug, n, idioma, ancho) {
  await s.ancho(ancho);
  await s.ir(`${BASE}/practicas/${slug}/index.html?probar=1&idioma=${idioma}&ejercicio=${n}`);
  await s.dormir(350);
  for (let i = 0; i < 150 && !(await s.ev(`!!window.__item || !!document.querySelector('#empezar')`)); i++) await s.dormir(150);
  await s.ev(`(async () => { if (!window.__m) window.__m = await import('./logica.js'); if (!window.__dec) { try { window.__dec = await import('../_comun/decimales.js'); } catch(e) {} } return true; })()`);
}

async function clickEmpezarSiHay(s) {
  if (await exists(s, '#empezar')) {
    await clickSel(s, '#empezar');
    await s.dormir(300);
    for (let i = 0; i < 150 && !(await s.ev(`!!window.__item`)); i++) await s.dormir(150);
    return true;
  }
  return false;
}

async function clickSiguienteSiHay(s, espera = 3200) {
  if (await exists(s, '#siguiente')) {
    await clickSel(s, '#siguiente');
  } else {
    await s.dormir(espera);
  }
  await s.dormir(250);
}

async function noLoSe(s) {
  if (await exists(s, '#no-lo-se')) {
    await clickSel(s, '#no-lo-se');
    await s.dormir(300);
    return true;
  }
  return false;
}

// ─── Foto con nombre normalizado ───────────────────────────────────────────────

let fotoN = 0;
async function foto(s, slug, ej, ancho, idioma, paso) {
  fotoN++;
  const nombre = `${slug}-ej${ej}-${ancho}-${idioma}-${paso}.png`;
  await s.foto(`${CAP}/${nombre}`);
  return nombre;
}

export {
  rect, clickSel, clickIdx, typeInto, exists, count, overflowCheck, tapSizeCheck, textArtifacts,
  enInglesSinEspanol, esperaFeedback, irEjercicio, clickEmpezarSiHay, clickSiguienteSiHay, noLoSe, foto, abrir, BASE, CAP,
};
