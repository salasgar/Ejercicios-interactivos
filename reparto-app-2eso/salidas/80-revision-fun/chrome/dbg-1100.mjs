import { abrir, abrirPractica, cargarModulos, clickSel, clickXY, dormir, puntoEnPantalla } from './driver.mjs';
const SLUG = '2e-lee-la-grafica';
const MARCO = `window.__textos.figura(window.__item, 'es').marco`;
const val = `v => (typeof v === 'number' ? v : v.valor())`;
const b = await abrir(9897);
try {
  await abrirPractica(b, SLUG, 1200, 'en'); await cargarModulos(b, SLUG);
  await clickSel(b, '[data-ejercicio="3"]'); await dormir(300);
  if (await b.ev(`!!document.querySelector('#empezar')`)) { await clickSel(b, '#empezar'); await dormir(350); }
  let n = 0;
  for (let i = 0; i < 120 && n < 4; i++) {
    await dormir(200);
    const it = await b.ev(`(() => { const v = ${val}; const c = window.__item.cortes.map(p => p.map(v)); return { ctx: window.__item.ctx, c, ymax: v(window.__item.caso.ejes.y.max), paso: v(window.__item.caso.ejes.y.paso) }; })()`);
    if (it.c.length === 2 && it.c[0][0] === 0 && it.c[0][1] > 0) {
      const mal = [[0, it.c[0][1] - it.paso], it.c[1]];
      const info = [];
      for (const p of mal) {
        const px = await puntoEnPantalla(b, 'svg', MARCO, p);
        const enc = await b.ev(`(() => { const e = document.elementFromPoint(${px.x}, ${px.y}); return e ? e.tagName + '.' + (e.getAttribute('class') || '') : null; })()`);
        await clickXY(b, px.x, px.y); await dormir(200);
        const c = await b.ev(`document.querySelectorAll('.graf-capa circle').length`);
        info.push({ p, px: [Math.round(px.x), Math.round(px.y)], enc, circulos: c });
      }
      const dis = await b.ev(`document.querySelector('.comprobar').disabled`);
      await clickSel(b, '.comprobar'); await dormir(400);
      info.push(await b.ev(`document.querySelector('.feedback--mal') ? 'fallo' : document.querySelector('.feedback--bien') ? 'acierto' : 'sin-feedback'`));
      console.log(it.ctx, JSON.stringify(it.c), 'ymax', it.ymax, JSON.stringify(info), 'comprobar desactivado:', dis);
      await b.foto(`/tmp/p2e80b/capturas/dbg-1100-${n}.png`);
      n++;
    }
    if (await b.ev(`!!document.querySelector('#no-lo-se:not([hidden])')`) && !(await b.ev(`!!document.querySelector('#siguiente')`))) { await clickSel(b, '#no-lo-se'); await dormir(300); }
    await clickSel(b, '#siguiente');
  }
} finally { b.cerrar(); }
