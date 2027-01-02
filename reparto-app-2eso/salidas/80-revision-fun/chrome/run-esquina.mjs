// Comprueba a mano el caso que el driver no cubría: el depósito, cuyo corte con el eje x cae en la esquina (x máx, 0).
import { abrir, abrirPractica, cargarModulos, clickSel, clickXY, dormir, puntoEnPantalla } from './driver.mjs';
const SLUG = '2e-lee-la-grafica';
const MARCO = `window.__textos.figura(window.__item, 'es').marco`;
const b = await abrir(9898);
const val = `v => (typeof v === 'number' ? v : v.valor())`;
try {
  for (const [ancho, idioma] of [[375, 'es'], [1200, 'en'], [375, 'en'], [1200, 'es']]) {
    await abrirPractica(b, SLUG, ancho, idioma); await cargarModulos(b, SLUG);
    await clickSel(b, '[data-ejercicio="3"]'); await dormir(300);
    if (await b.ev(`!!document.querySelector('#empezar')`)) { await clickSel(b, '#empezar'); await dormir(350); }
    let hechos = 0;
    for (let i = 0; i < 80 && hechos < 2; i++) {
      await dormir(200);
      const ctx = await b.ev('window.__item.ctx');
      if (ctx === 'deposito') {
        const pts = await b.ev(`window.__item.cortes.map(p => p.map(${val}))`);
        const ejes = await b.ev(`[${val}(window.__item.caso.ejes.x.max), ${val}(window.__item.caso.ejes.y.max)]`);
        for (const p of pts) { const px = await puntoEnPantalla(b, 'svg', MARCO, p); await clickXY(b, px.x, px.y); await dormir(200); }
        const puestos = await b.ev(`document.querySelectorAll('.graf-capa circle').length`);
        await clickSel(b, '.comprobar'); await dormir(400);
        const visto = await b.ev(`document.querySelector('.feedback--bien') ? 'acierto' : document.querySelector('.feedback--mal') ? 'fallo' : 'sin-feedback'`);
        console.log(ancho, idioma, 'deposito', JSON.stringify(pts), 'ejes', JSON.stringify(ejes), 'círculos', puestos, '→', visto);
        await b.foto(`/tmp/p2e80b/capturas/esquina-${ancho}-${idioma}-${hechos}.png`);
        hechos++;
        if (await b.ev(`!!document.querySelector('#siguiente')`)) await clickSel(b, '#siguiente');
      } else {
        await clickSel(b, '#no-lo-se'); await dormir(300);
        await clickSel(b, '#siguiente');
      }
    }
    if (!hechos) console.log(ancho, idioma, 'no salió el depósito');
  }
} finally { b.cerrar(); }
