import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, clickSel, clickXY, escribirEn, escribirYComprobar,
  escribirDosYComprobar, elegirOpcion, guardarRegistro, dormir, puntoEnPantalla,
} from './driver.mjs';

const SLUG = '2e-lee-la-grafica';
const MARCO = `window.__textos.figura(window.__item, 'es').marco`;

async function tocarPuntos(b, puntos) {
  for (const p of puntos) {
    const px = await puntoEnPantalla(b, 'svg', MARCO, p);
    await clickXY(b, px.x, px.y);
    await dormir(180);
  }
}

// --- ej1: leer un valor (y de x, o x de y) ------------------------------------------------------------------
const ej1 = {
  fallo: async b => {
    const texto = await b.ev(`(() => {
      const es = window.__logica.errores1(window.__item);
      const txt = v => window.__logica.txt(v, 'es');
      if (es.length) return txt(es[0].valor);
      const Q = window.__graficas.exacto;
      return txt(Q(window.__item.resp).sumar(Q(1)).simplificar());
    })()`);
    await escribirYComprobar(b, '#campo', String(texto));
  },
  acierto: async b => {
    const v = await b.ev(`window.__logica.txt(window.__item.resp, 'es')`);
    await escribirYComprobar(b, '#campo', String(v));
  },
};

// --- ej2: dominio o recorrido (dos casillas) ----------------------------------------------------------------
const ej2 = {
  fallo: async b => {
    const o = await b.ev(`(() => {
      const s = window.__logica.solucion2(window.__item);
      return { de: window.__logica.txt(s.de, 'es'), a: window.__logica.txt(s.a, 'es') };
    })()`);
    // de y a invertidos: siempre un error válido (extremos-invertidos), salvo que de === a (descartado por el generador).
    await escribirDosYComprobar(b, '#campo-de', '#campo-a', o.a, o.de);
  },
  acierto: async b => {
    const o = await b.ev(`(() => {
      const s = window.__logica.solucion2(window.__item);
      return { de: window.__logica.txt(s.de, 'es'), a: window.__logica.txt(s.a, 'es') };
    })()`);
    await escribirDosYComprobar(b, '#campo-de', '#campo-a', o.de, o.a);
  },
};

// --- ej3: ¿continua o discontinua? (2 botones, índice = correcta) -----------------------------------------------
const ej3 = {
  fallo: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, 1 - c); },
  acierto: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, c); },
};

// --- ej4: tocar los cortes con los ejes (hasta 3 puntos) ---------------------------------------------------------
const ej4 = {
  fallo: async (b, it) => {
    const puntos = await b.ev(`(() => {
      const val = v => (typeof v === 'number' ? v : v.valor());
      const es = window.__logica.errores4(window.__item);
      if (es.length) return es[0].puntos.map(p => [val(p[0]), val(p[1])]);
      const cortes = window.__item.cortes.map(p => [val(p[0]), val(p[1])]);
      const paso = val(window.__item.caso.ejes.y.paso);
      const maxY = val(window.__item.caso.ejes.y.max), minY = val(window.__item.caso.ejes.y.min);
      const y1 = cortes[0][1] + paso <= maxY ? cortes[0][1] + paso : cortes[0][1] - paso;
      cortes[0] = [cortes[0][0], y1 >= minY && y1 !== 0 ? y1 : cortes[0][1] + paso];
      return cortes;
    })()`);
    await tocarPuntos(b, puntos);
    await clickSel(b, '.comprobar');
  },
  acierto: async b => {
    const puntos = await b.ev(`window.__item.cortes.map(p => [typeof p[0] === 'number' ? p[0] : p[0].valor(), typeof p[1] === 'number' ? p[1] : p[1].valor()])`);
    await tocarPuntos(b, puntos);
    await clickSel(b, '.comprobar');
  },
};

const handlers = [ej1, ej2, ej3, ej4];

const PUERTO = Number(process.argv[2] ?? 9801);
const b = await abrir(PUERTO);
try {
  for (const ancho of [375, 1200]) {
    for (const idioma of ['es', 'en']) {
      await abrirPractica(b, SLUG, ancho, idioma);
      await cargarModulos(b, SLUG);
      for (let n = 0; n < handlers.length; n++) {
        console.log(SLUG, ancho, idioma, 'ej', n + 1);
        try {
          await correrEjercicio(b, { slug: SLUG, ejLabel: n + 1, ejIndex: n, ancho, idioma, handler: handlers[n] });
        } catch (e) {
          console.error('ERROR', SLUG, ancho, idioma, n + 1, e.message);
        }
      }
    }
  }
} finally {
  guardarRegistro(SLUG);
  b.cerrar();
}
