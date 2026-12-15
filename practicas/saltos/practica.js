// Práctica «Sumas y restas con saltos» / «Adding and subtracting with jumps» (PU2, tarea 83).
// Unidad 3, Integers. Todo sin paréntesis. La lógica pura está en `logica.js` y los textos
// (cada uno con sus números) en `textos.js`.
//
// Una sola pregunta por ítem (tarea 283, regla 10): el ej. 2 pide el resultado (el signo es el
// camino), el 3 con palabras pide la cuenta y con números el resultado, el 4 el resultado (el
// reparto en positivos y negativos lo cuenta el feedback) y el 5 la cuenta o la frase, al azar.
// `flujo` sigue encadenando etapas, pero cada ítem tiene una sola.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { fmt, campoEntero, derechaAIzquierda } from '../_comun/enteros.js';
import { crearRecta } from '../_comun/recta-enteros.js';
import * as L from './logica.js';
import { NOMBRES, txt, NO_SE_HACERLO, explicaSalto, explicaSigno, explicaCadena, explicaAgrupa, explicaProblema } from './textos.js';

const c = s => `<span class="cuenta">${s}</span>`;
const operacion = s => `<div class="operacion">${s}</div>`;

// ─── Etapas ────────────────────────────────────────────────────────────────────

/** Encadena las etapas. Cada una es `(zona, avanzar, fallar)`; `fallar({ html, error, respuesta })`. */
function flujo(contenedor, api, etapas, final) {
  const siguiente = i => {
    if (api.respondido()) return;
    if (i === etapas.length) { api.responder({ acierto: true, html: final, espera: 2200 }); return; }
    const zona = document.createElement('div');
    zona.className = 'saltos-etapa';
    contenedor.append(zona);
    etapas[i](zona, () => siguiente(i + 1), fallo => api.responder({ acierto: false, ...fallo }));
  };
  siguiente(0);
}

/** Una etapa de elegir entre botones. `falla(valor)` da el fallo ({ html, error, respuesta }). */
const eleccion = ({ pregunta, opciones, buena, falla, clase }) => (zona, avanzar, fallar) => {
  zona.innerHTML = pregunta;
  const botones = elecciones(zona, {
    clase, opciones,
    alElegir(valor) {
      botones.marcar([buena], valor);
      if (valor === buena) avanzar(); else fallar(falla(valor));
    },
  });
};

/** Una etapa de escribir un entero y «Comprobar». */
const numero = (api, { pregunta, nombre, buena, falla }) => (zona, avanzar, fallar) => {
  zona.innerHTML = `${pregunta}<div class="saltos-campo"></div><button type="button" class="comprobar">${api.t.comprobar}</button>`;
  const boton = zona.querySelector('.comprobar');
  const comprobar = valor => {
    campo.bloquear();
    boton.hidden = true;
    if (valor === buena) avanzar(); else fallar(falla(valor));
  };
  const campo = campoEntero(zona.querySelector('.saltos-campo'), { nombre, boton, alEnviar: comprobar });
  boton.addEventListener('click', () => { const v = campo.valor(); if (v !== null) comprobar(v); });
};

const lleno = (terminos, texto) => `${texto}${operacion(`${L.textoDe(terminos)} = □`)}`;

// ─── Ejercicio 1: salta en la recta ────────────────────────────────────────────

const enunciadoSalto = (item, { idioma }) => `${txt(idioma).salto.orden(item.terminos)}${operacion(`${L.textoDe(item.terminos)} = □`)}`;

function montarSalto(contenedor, item, api) {
  const [x, y] = item.terminos, r = L.valorDe(item.terminos);
  contenedor.innerHTML = `${enunciadoSalto(item, api)}<div id="recta"></div><button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const cuenta = contenedor.querySelector('.operacion'), boton = contenedor.querySelector('.comprobar');
  let elegido = null;
  const recta = crearRecta(contenedor.querySelector('#recta'), {
    tipo: 'recta', min: -L.LIMITE_RECTA, max: L.LIMITE_RECTA, paso: 1, numeros: 'todas', nombre: api.tt(NOMBRES[0].nombre),
    puntos: [{ valor: x, etiqueta: fmt(x), clase: 're-punto--hueco' }],
    alTocar(valor) {
      if (elegido !== null) recta.desmarcar(elegido);
      elegido = valor;
      recta.marcar(valor);
      cuenta.textContent = `${L.textoDe(item.terminos)} = ${fmt(valor)}`;
      boton.disabled = false;
    },
  });
  boton.addEventListener('click', () => {
    if (api.respondido() || elegido === null) return;
    const acierto = elegido === r;
    const error = acierto ? null : L.errorDe(item.terminos, elegido);
    recta.bloquear();
    boton.hidden = true;
    recta.marcar(elegido, acierto ? 're-toque--bien' : 're-toque--mal');
    if (!acierto) recta.marcar(r, 're-toque--falta');
    recta.saltar({ desde: x, hasta: r, etiqueta: y < 0 ? `−${-y}` : `+${y}` });
    api.responder({
      acierto, error: error ?? undefined, respuesta: fmt(elegido),
      html: ({ idioma }) => txt(idioma).salto.explica(item.terminos, error),
      espera: 2400,
    });
  });
}

// ─── Ejercicio 2: ¿qué signo tendrá? ───────────────────────────────────────────

const enunciadoSigno = (item, { idioma }) => lleno(item.terminos, txt(idioma).signo.orden);

function montarSigno(contenedor, item, api) {
  const T = txt(api.idioma), terminos = item.terminos, r = L.valorDe(terminos);
  contenedor.innerHTML = enunciadoSigno(item, api);
  const explica = (idioma, error) => `${txt(idioma).signo.razon(terminos)} ${txt(idioma).salto.explica(terminos, error)}`;
  flujo(contenedor, api, [
    numero(api, {
      pregunta: '', nombre: T.resultado, buena: r,
      falla: valor => {
        const error = valor === -r ? 'signo-cambiado' : L.errorDe(terminos, valor);
        return { error: error ?? undefined, respuesta: fmt(valor), html: ({ idioma }) => explica(idioma, error === 'signo-cambiado' ? null : error) };
      },
    }),
  ], ({ idioma }) => explica(idioma, null));
}

// ─── Ejercicio 3: de izquierda a derecha ───────────────────────────────────────

const enunciadoCadena = (item, { idioma }) => {
  const T = txt(idioma);
  return item.modo === 'numeros' ? lleno(item.terminos, T.cadena.ordenNumeros) : T.cadena.ordenPalabras(item);
};

function montarCadena(contenedor, item, api) {
  const T = txt(api.idioma), terminos = item.terminos, r = L.valorDe(terminos);
  const mal = derechaAIzquierda(L.textoDe(terminos));
  contenedor.innerHTML = enunciadoCadena(item, api);
  if (item.modo === 'palabras') {
    // Con palabras, solo la cuenta: el cálculo lo enseña el feedback.
    const explica = idioma => `${txt(idioma).cadena.verbos} ${txt(idioma).cadena.cuentaBuena(terminos)} ${txt(idioma).cadena.pasos(terminos)}.`;
    flujo(contenedor, api, [eleccion({
      pregunta: T.cadena.escribe, buena: item.correcta,
      opciones: item.opciones.map((t, i) => ({ valor: i, html: c(t) })),
      falla: valor => ({ error: 'signo-cambiado', respuesta: item.opciones[valor], html: ({ idioma }) => explica(idioma) }),
    })], ({ idioma }) => explica(idioma));
    return;
  }
  const etapas = [];
  etapas.push(numero(api, {
    pregunta: '', nombre: T.resultado, buena: r,
    falla: valor => {
      const error = mal !== null && valor === mal ? 'derecha-a-izquierda' : null;
      return {
        error: error ?? undefined, respuesta: fmt(valor),
        html: ({ idioma }) => `${error ? `${txt(idioma).cadena.derecha(terminos, mal)} ` : ''}${txt(idioma).cadena.pasos(terminos)}.`,
      };
    },
  }));
  flujo(contenedor, api, etapas, ({ idioma }) => `${txt(idioma).cadena.pasos(terminos)}.`);
}

// ─── Ejercicio 4: varios términos ──────────────────────────────────────────────

const enunciadoAgrupa = (item, { idioma }) => txt(idioma).agrupa.orden(item.terminos);
const ficha = v => (v > 0 ? `+${v}` : fmt(v));

function montarAgrupa(contenedor, item, api) {
  const T = txt(api.idioma), terminos = item.terminos;
  const sp = L.valorDe(L.positivosDe(terminos)), sn = L.valorDe(L.negativosDe(terminos)), r = sp + sn;
  contenedor.innerHTML = enunciadoAgrupa(item, api);
  flujo(contenedor, api, [
    numero(api, {
      pregunta: '', nombre: T.agrupa.resultado, buena: r,
      falla: valor => ({
        error: L.erroresDeAgrupar(sp, sn).find(e => e.valor === valor)?.error, respuesta: fmt(valor),
        html: ({ idioma }) => txt(idioma).agrupa.explica(terminos, item.pareja), espera: 2600,
      }),
    }),
  ], ({ idioma }) => txt(idioma).agrupa.explica(terminos, item.pareja));
}

// ─── Ejercicio 5: varios movimientos ───────────────────────────────────────────

const enunciadoProblema = (item, { idioma }) => txt(idioma).problema.enunciado(item);

function montarProblema(contenedor, item, api) {
  const T = txt(api.idioma), terminos = item.terminos, r = L.valorDe(terminos);
  const mal = derechaAIzquierda(L.textoDe(terminos));
  contenedor.innerHTML = enunciadoProblema(item, api);
  const buena = idioma => `${txt(idioma).problema.cuentaBuena(terminos)} ${txt(idioma).problema.fin(item.contexto, r)}`;
  // Una sola pregunta (tarea 283): la cuenta o la frase de respuesta, según `pide`.
  const etapa = L.pideProblema(item) === 'cuenta'
    ? eleccion({
      pregunta: T.problema.cuenta, buena: item.correcta,
      opciones: item.opciones.map((t, i) => ({ valor: i, html: c(t) })),
      falla: valor => ({ error: 'signo-cambiado', respuesta: item.opciones[valor], html: ({ idioma }) => `${txt(idioma).problema.verbos} ${buena(idioma)}` }),
    })
    : eleccion({
      pregunta: T.problema.frase, buena: item.frase,
      opciones: item.frases.map((v, i) => ({ valor: i, html: T.problema.fin(item.contexto, v) })),
      falla: valor => {
        const error = item.erroresFrase[valor] ?? undefined;
        return {
          error, respuesta: fmt(item.frases[valor]),
          html: ({ idioma }) => `${error === 'derecha-a-izquierda' ? `${txt(idioma).cadena.derecha(terminos, mal)} ` : ''}${buena(idioma)}`,
        };
      },
    });
  flujo(contenedor, api, [etapa], ({ idioma }) => buena(idioma));
}

// ─── La práctica ───────────────────────────────────────────────────────────────

const claveTerminos = item => `${item.contexto ?? ''}${item.modo ?? ''}${item.terminos.join(',')}`;

arrancar({
  slug: 'saltos',
  ejercicios: [
    { ...NOMBRES[0], introduccion: intro(0), generar: L.generarSalto, clave: claveTerminos, montar: montarSalto, enunciado: enunciadoSalto, explicacion: explicaSalto, noLoSe: NO_SE_HACERLO },
    { ...NOMBRES[1], introduccion: intro(1), generar: L.generarSigno, clave: claveTerminos, montar: montarSigno, enunciado: enunciadoSigno, explicacion: explicaSigno, noLoSe: NO_SE_HACERLO },
    { ...NOMBRES[2], introduccion: intro(2), generar: L.generarCadena, clave: claveTerminos, montar: montarCadena, enunciado: enunciadoCadena, explicacion: explicaCadena, noLoSe: NO_SE_HACERLO },
    { ...NOMBRES[3], introduccion: intro(3), generar: L.generarTerminos, clave: claveTerminos, montar: montarAgrupa, enunciado: enunciadoAgrupa, explicacion: explicaAgrupa, noLoSe: NO_SE_HACERLO },
    { ...NOMBRES[4], introduccion: intro(4), generar: L.generarProblema, clave: claveTerminos, montar: montarProblema, enunciado: enunciadoProblema, explicacion: explicaProblema, noLoSe: NO_SE_HACERLO },
  ],
});

function intro(i) {
  return { es: txt('es').intro[i], en: txt('en').intro[i] };
}
