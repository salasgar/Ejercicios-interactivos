// Práctica de 2.º «Potencias y sus propiedades» (ficha 14 del reparto P2E): la interfaz (los `montar`) y la
// llamada a `arrancar`. La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-potencias.test.js`.

import { arrancar } from '../_comun/base.js';
import { campoNumero } from '../_comun/piezas.js';
import { fmt, campoEntero } from '../_comun/enteros.js';
import {
  generarEj1, clave1, valorEj1, errorEj1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, respuestaEj3, esAciertoEj3, errorEj3,
  generarEj4, clave4, esAciertoEj4, errorEj4,
} from './logica.js';
import { TX, expresion1, expresion2, expresion3, expresion4, explica1, explica2, explica3, explica4, feedback1, feedbackCasillas } from './textos.js';

// ─── Ejercicio 1: (−a)ⁿ y −aⁿ — un campo con el valor ─────────────────────────────────

const enunciado1 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej1.pregunta)}</p>
  <div class="operacion">${expresion1(it)}</div>`;

function montar1(contenedor, it, api) {
  contenedor.innerHTML = `${enunciado1(it, api)}
    <div class="campo"></div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const comprobar = valor => {
    if (api.respondido() || valor === null) return;
    campo.bloquear();
    boton.hidden = true;
    const acierto = valor === valorEj1(it);
    api.responder({
      acierto,
      html: textos => (acierto ? explica1(it, textos) : feedback1(it, valor, textos)),
      espera: 2500,
      ...(acierto ? {} : { error: errorEj1(it, valor), respuesta: fmt(valor) }),
    });
  };
  const campo = campoEntero(contenedor.querySelector('.campo'), { nombre: api.tt(TX.ej1.campo), cifras: 4, boton, alEnviar: comprobar });
  boton.addEventListener('click', () => comprobar(campo.valor()));
}

// ─── Ejercicios 2-4: las dos casillas de la potencia (base y exponente) ──────────────────

/** Monta `enunciado`, las casillas base/exponente y «Comprobar»; `alResponder(base, exp)` se llama una vez. */
function montarCasillas(contenedor, enunciado, api, alResponder) {
  contenedor.innerHTML = `${enunciado}
    <div class="casillas-potencia" role="group" aria-label="${api.esc(api.tt(TX.comunes.base))} / ${api.esc(api.tt(TX.comunes.exponente))}">
      <span class="casilla-base"></span><span class="casilla-exp"></span>
    </div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => { boton.disabled = base.valor() === null || exp.valor() === null; };
  const comprobar = () => {
    const b = base.valor();
    const e = exp.valor();
    if (api.respondido() || b === null || e === null) return;
    base.bloquear();
    exp.bloquear();
    boton.hidden = true;
    alResponder(b, e);
  };
  const base = campoNumero(contenedor.querySelector('.casilla-base'), { nombre: api.tt(TX.comunes.base), cifras: 3, idioma: api.idioma, alEnviar: comprobar });
  const exp = campoNumero(contenedor.querySelector('.casilla-exp'), { nombre: api.tt(TX.comunes.exponente), cifras: 2, idioma: api.idioma, alEnviar: comprobar });
  base.elemento.addEventListener('input', actualizar);
  exp.elemento.addEventListener('input', actualizar);
  boton.addEventListener('click', comprobar);
}

function responderCasillas(api, ejercicio, it, acierto, b, e, explica, error) {
  api.responder({
    acierto,
    html: textos => (acierto ? explica(it, textos) : feedbackCasillas(ejercicio, it, b, e, textos)),
    espera: 2500,
    ...(acierto ? {} : { error, respuesta: `${b}^${e}` }),
  });
}

const enunciado2 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej2.pregunta)}</p>
  <div class="operacion">${expresion2(it)}</div>`;
const montar2 = (contenedor, it, api) => montarCasillas(contenedor, enunciado2(it, api), api, (b, e) =>
  responderCasillas(api, 2, it, esAciertoEj2(it, b, e), b, e, explica2, errorEj2(it, b, e)));

const enunciado3 = (it, { tt }) => {
  const r = respuestaEj3(it);
  const pregunta = r.fija === 'base' ? tt(TX.ej3.pregunta_base)(r.base) : tt(TX.ej3.pregunta_exp)(r.exp);
  return `<p class="instruccion">${pregunta}</p><div class="operacion">${expresion3(it)}</div>`;
};
const montar3 = (contenedor, it, api) => montarCasillas(contenedor, enunciado3(it, api), api, (b, e) =>
  responderCasillas(api, 3, it, esAciertoEj3(it, b, e), b, e, explica3, errorEj3(it, b, e)));

const enunciado4 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej4.pregunta)(it.c)}</p>
  <div class="operacion">${expresion4(it)}</div>`;
const montar4 = (contenedor, it, api) => montarCasillas(contenedor, enunciado4(it, api), api, (b, e) =>
  responderCasillas(api, 4, it, esAciertoEj4(it, b, e), b, e, explica4, errorEj4(it, b, e)));

// ─── La práctica ─────────────────────────────────────────────────────────────────────────

const ejercicio = (i, generar, clave, montar, enunciado, explicacion) => ({
  nombre: TX.ejercicios[i].nombre,
  detalle: TX.ejercicios[i].detalle,
  introduccion: TX[`ej${i + 1}`].introduccion,
  generar,
  clave,
  montar,
  enunciado,
  explicacion,
  noLoSe: TX.comunes.no_se_hacerlo,
});

arrancar({
  slug: '2e-potencias',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
  ],
});
