import {
  abrir, abrirPractica, cargarModulos, correrEjercicio, clickSel, clickXY, escribirYComprobar, elegirOpcion,
  guardarRegistro, dormir, puntoEnPantalla,
} from './driver.mjs';

const SLUG = '2e-funcion-lineal';
const MARCO = `window.__textos.figura(window.__item, 'es').marco`;
// `val`: número JS (para calcular píxeles); `Q`/`txt`: aritmética y formato exactos (para teclear, nunca decimales
// aproximados de una fracción: "0,6666666666667" desborda el lector y deja el botón deshabilitado).
const PRELUDIO = 'const val = v => (typeof v === "number" ? v : v.valor()); const Q = window.__graficas.exacto; ' +
  'const txt = v => window.__logica.txt(v, "es");';

// --- ej1: reconocer la proporcionalidad directa (4 opciones) ----------------------------------------------------
const ej1 = {
  fallo: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, (c + 1) % 4); },
  acierto: async b => { const c = await b.ev('window.__item.correcta'); await elegirOpcion(b, c); },
};

// --- ej2: la pendiente (campo numérico) --------------------------------------------------------------------------
const ej2 = {
  fallo: async b => {
    const v = await b.ev(`(() => { ${PRELUDIO}
      const es = window.__logica.errores2(window.__item);
      return txt(es.length ? es[0].valor : Q(window.__item.m).sumar(Q(1)).simplificar());
    })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async b => {
    const v = await b.ev(`(() => { ${PRELUDIO} return txt(window.__item.m); })()`);
    await escribirYComprobar(b, '#campo', v);
  },
};

// --- ej3: la ordenada en el origen (dibujar dos puntos, o leer un número) ------------------------------------------
const ej3 = {
  fallo: async (b, it) => {
    if (it.modo === 'dibujar') {
      const puntos = await b.ev(`(() => {
        ${PRELUDIO}
        const red = window.__logica.puntosRed(window.__item.m, window.__item.n);
        const a = red[0], b2 = red[1] ?? red[0];
        return [[val(a[0]), val(a[1])], [val(b2[0]), val(b2[1]) + 1]];
      })()`);
      for (const p of puntos) { const px = await puntoEnPantalla(b, 'svg', MARCO, p); await clickXY(b, px.x, px.y); await dormir(200); }
      await clickSel(b, '.comprobar');
      return;
    }
    const v = await b.ev(`(() => { ${PRELUDIO}
      const es = window.__logica.errores3Leer(window.__item);
      return txt(es.length ? es[0].valor : Q(window.__item.n).sumar(Q(1)).simplificar());
    })()`);
    await escribirYComprobar(b, '#campo', v);
  },
  acierto: async (b, it) => {
    if (it.modo === 'dibujar') {
      const puntos = await b.ev(`(() => { ${PRELUDIO} const ps = window.__logica.puntosDeSolucion(window.__item); return ps.map(p => [val(p[0]), val(p[1])]); })()`);
      for (const p of puntos) { const px = await puntoEnPantalla(b, 'svg', MARCO, p); await clickXY(b, px.x, px.y); await dormir(200); }
      await clickSel(b, '.comprobar');
      return;
    }
    const v = await b.ev(`(() => { ${PRELUDIO} return txt(window.__item.n); })()`);
    await escribirYComprobar(b, '#campo', v);
  },
};

// --- ej4: constante, directa o afín (3 botones) ------------------------------------------------------------------
const TIPOS4 = ['constante', 'directa', 'afin'];
const ej4 = {
  fallo: async b => { const t = await b.ev('window.__item.tipo'); const c = TIPOS4.indexOf(t); await elegirOpcion(b, (c + 1) % 3); },
  acierto: async b => { const t = await b.ev('window.__item.tipo'); await elegirOpcion(b, TIPOS4.indexOf(t)); },
};

const handlers = [ej1, ej2, ej3, ej4];

const PUERTO = Number(process.argv[2] ?? 9803);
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
