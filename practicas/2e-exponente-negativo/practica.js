// Práctica de 2.º «Exponente cero y negativo» (ficha 51 del reparto P2E): la interfaz (los `montar`) y la llamada a
// `arrancar`. La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-exponente-negativo.test.js`.

import { arrancar } from '../_comun/base.js';
import { campoNumero } from '../_comun/piezas.js';
import { fmt, campoEntero } from '../_comun/enteros.js';
import {
  generarEj1, clave1, valorEj1, errorEj1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, esAciertoEj3, errorEj3,
} from './logica.js';
import { TX, expresion1, expresion2, expresion3, explica1, explica2, explica3, feedback, fraccion, pot } from './textos.js';

// ─── Ejercicio 1: a⁰ — un campo con el valor ───────────────────────────────────────────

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
      html: textos => (acierto ? explica1(it, textos) : feedback(1, it, fmt(valor), textos, errorEj1(it, valor))),
      espera: 2500,
      ...(acierto ? {} : { error: errorEj1(it, valor), respuesta: fmt(valor) }),
    });
  };
  const campo = campoNumero(contenedor.querySelector('.campo'), { nombre: api.tt(TX.ej1.campo), cifras: 4, idioma: api.idioma, boton, alEnviar: comprobar });
  boton.addEventListener('click', () => comprobar(campo.valor()));
}

// ─── Ejercicio 2: a⁻ⁿ — la fracción en dos casillas ──────────────────────────────────

const enunciado2 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej2.pregunta)}</p>
  <div class="operacion">${expresion2(it)}</div>`;

function montar2(contenedor, it, api) {
  contenedor.innerHTML = `${enunciado2(it, api)}
    <div class="casillas-fraccion" role="group" aria-label="${api.esc(api.tt(TX.ej2.numerador))} / ${api.esc(api.tt(TX.ej2.denominador))}">
      <div class="casilla-num"></div><div class="raya" aria-hidden="true"></div><div class="casilla-den"></div>
    </div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => { boton.disabled = num.valor() === null || den.valor() === null || den.valor() === 0; };
  const comprobar = () => {
    const n = num.valor();
    const d = den.valor();
    if (api.respondido() || n === null || d === null || d === 0) return;
    num.bloquear();
    den.bloquear();
    boton.hidden = true;
    const acierto = esAciertoEj2(it, n, d);
    api.responder({
      acierto,
      html: textos => (acierto ? explica2(it, textos) : feedback(2, it, fraccion(n, d), textos, errorEj2(it, n, d))),
      espera: 2500,
      ...(acierto ? {} : { error: errorEj2(it, n, d), respuesta: fraccion(n, d) }),
    });
  };
  const num = campoEntero(contenedor.querySelector('.casilla-num'), { nombre: api.tt(TX.ej2.numerador), cifras: 3, alEnviar: comprobar });
  const den = campoNumero(contenedor.querySelector('.casilla-den'), { nombre: api.tt(TX.ej2.denominador), cifras: 4, idioma: api.idioma, alEnviar: comprobar });
  num.elemento.addEventListener('input', actualizar);
  contenedor.querySelector('.casilla-num').addEventListener('click', () => setTimeout(actualizar));
  den.elemento.addEventListener('input', actualizar);
  boton.addEventListener('click', comprobar);
}

// ─── Ejercicio 3: «1/aᵏ» — un campo con el exponente ─────────────────────────────────

const enunciado3 = (it, { tt }) => `
  <p class="instruccion">${tt(TX.ej3.pregunta)(it.a)}</p>
  <div class="operacion">${expresion3(it)}</div>`;

function montar3(contenedor, it, api) {
  contenedor.innerHTML = `${enunciado3(it, api)}
    <div class="uno-sobre"><span>1/${it.a}</span><span class="casilla-k"></span></div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const comprobar = k => {
    if (api.respondido() || k === null) return;
    campo.bloquear();
    boton.hidden = true;
    const acierto = esAciertoEj3(it, k);
    const escrito = `1/${pot(it.a, fmt(k))}`;
    api.responder({
      acierto,
      html: textos => (acierto ? explica3(it, textos) : feedback(3, it, escrito, textos, errorEj3(it, k))),
      espera: 2500,
      ...(acierto ? {} : { error: errorEj3(it, k), respuesta: `${it.a}^${k}` }),
    });
  };
  const campo = campoEntero(contenedor.querySelector('.casilla-k'), { nombre: api.tt(TX.ej3.campo), cifras: 2, boton, alEnviar: comprobar });
  boton.addEventListener('click', () => comprobar(campo.valor()));
}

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
  slug: '2e-exponente-negativo',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
  ],
});
