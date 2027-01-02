// Piezas comunes para los run-*.mjs de la tarea 82 (P2E, CUE): handlers reutilizables sobre driver.mjs.
import { escribirYComprobar, elegirOpcion } from './driver3.mjs';

/** Elegir por índice, dado por `expr` (una expresión JS evaluada en la página, p. ej. 'window.__item.correcta'
 * o 'window.__logica.correctaDe(window.__item)'). El número de opciones se lee en caliente (alguna práctica,
 * como poliedros ej. 2 en modo «oblicuidad», da solo 2). */
export function elegirPorIndice(expr) {
  return {
    fallo: async b => {
      const c = await b.ev(expr);
      const n = await b.ev('window.__item.opciones.length');
      await elegirOpcion(b, (c + 1) % n);
    },
    acierto: async b => {
      const c = await b.ev(expr);
      await elegirOpcion(b, c);
    },
  };
}

/**
 * Campo de texto con «Comprobar» para una medida con unidad (áreas, volúmenes, capacidad ej. 1-2): la solución y
 * los distractores son objetos `Medida` con `.texto(idioma)` (p. ej. «72 cm³»). `solucionExpr`/`candsExpr`: expresiones
 * que evalúan a `solucion(it)` y a `cands(it)` en la página. `sinUnidad`: si true, en el acierto escribe solo el
 * número (sin el símbolo de la unidad), para probar también esa forma.
 */
export function campoMedida({ solucionExpr = 'window.__logica.solucion(window.__item)', candsExpr = 'window.__logica.cands(window.__item)', sinUnidad = false } = {}) {
  return {
    fallo: async b => {
      const texto = await b.ev(`(() => {
        const cs = (${candsExpr});
        const idioma = document.documentElement.lang === 'en' ? 'en' : 'es';
        if (!cs.length) return '1';
        return cs[0].valor.texto(idioma);
      })()`);
      await escribirYComprobar(b, '#campo', texto);
    },
    acierto: async b => {
      const texto = await b.ev(`(() => {
        const s = (${solucionExpr});
        const idioma = document.documentElement.lang === 'en' ? 'en' : 'es';
        const t = s.texto(idioma);
        return ${sinUnidad ? `t.replace(/[\\u00A0 ]*[^0-9,.\\u00A0 ]+$/u, '')` : 't'};
      })()`);
      await escribirYComprobar(b, '#campo', texto);
    },
  };
}

/** Campo numérico simple (poliedros ej. 1 y 3): sin unidad, `resultadoExpr` da el número bueno y `candsExpr` los
 * candidatos a distractor `[{ valor, error }]` (un número natural cada uno). */
export function campoNumero({ resultadoExpr, candsExpr }) {
  return {
    fallo: async b => {
      const texto = await b.ev(`(() => {
        const cs = (${candsExpr});
        return String(cs.length ? cs[0].valor : 999);
      })()`);
      await escribirYComprobar(b, '#campo', texto);
    },
    acierto: async b => {
      const texto = await b.ev(`String(${resultadoExpr})`);
      await escribirYComprobar(b, '#campo', texto);
    },
  };
}
