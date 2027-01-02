import { abrir } from '/tmp/p2e76/cdp.mjs';
const s = await abrir(9399);
const out = [];
for (const [slug, ej] of [['2e-combinadas-fracciones',3],['2e-combinadas-fracciones',4],['2e-decimales',2]]) for (const w of [375,1200]) for (let k=0;k<6;k++) {
  await s.ancho(w); await s.ir(`http://127.0.0.1:8776/practicas/${slug}/index.html?probar=1&idioma=es&ejercicio=${ej}&k=${k}`);
  await s.ev(`document.querySelector('#empezar')?.click()`); await s.dormir(400);
  const m = await s.ev(`[...document.querySelectorAll('.frac-op')].map(e=>{const r=e.getBoundingClientRect();return [e.tagName, e.textContent.trim(), +r.width.toFixed(2), +r.height.toFixed(2)]})`);
  out.push([slug, ej, w, JSON.stringify(m)]);
}
s.cerrar();
for (const o of out) console.log(o.join(' '));
