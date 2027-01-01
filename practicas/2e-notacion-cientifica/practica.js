// Práctica de 2.º «Notación científica» (ficha 52 del reparto P2E): la interfaz (los `montar`) y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-notacion-cientifica.test.js`.
// Ejercicios 1, 2 y 5: dos casillas (mantisa y exponente) o un campo decimal. Ejercicio 3: se tocan las cuatro tarjetas en
// orden. Ejercicio 4: dos casillas.

import { arrancar } from '../_comun/base.js';
import { campoEntero } from '../_comun/enteros.js';
import { deTexto, aTexto } from '../_comun/decimales.js';
import {
  generarEj1, clave1, errorCientEj1, errorDecimalEj1,
  generarEj2, clave2, errorCientEj2, errorDecimalEj2,
  generarEj3, clave3, esAciertoEj3, errorEj3,
  generarEj4, clave4, errorEj4,
  generarEj5, clave5, errorEj5, pantallaEj5,
} from './logica.js';
import {
  TX, expresion1, expresion4, carta, cartaTexto, cient, decimalTexto, escrito,
  explica1, explica2, explica3, explica4, explica5, feedback,
} from './textos.js';

// ─── Piezas de entrada ───────────────────────────────────────────────────────────────

/** Lo que teclea el alumno a Decimal: admite espacios de millares y, en inglés, comas de millares. */
function leerDec(texto, idioma) {
  let t = String(texto).trim().replace(/[\s  ]+/g, '');
  if (idioma === 'en' && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  return deTexto(t);
}

function campoDecimal(contenedor, { nombre, cifras, idioma, alCambiar, alEnviar }) {
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.inputMode = 'decimal';
  campo.className = 'campo-numero campo-numero--decimal';
  campo.autocomplete = 'off';
  campo.spellcheck = false;
  campo.setAttribute('autocapitalize', 'off');
  campo.setAttribute('enterkeyhint', 'done');
  campo.style.setProperty('--cifras', cifras);
  campo.setAttribute('aria-label', nombre);
  const valor = () => leerDec(campo.value, idioma);
  const actualizar = () => {
    const malo = campo.value.trim() !== '' && valor() === null;
    campo.classList.toggle('campo-numero--malo', malo);
    campo.setAttribute('aria-invalid', String(malo));
    alCambiar();
  };
  campo.addEventListener('input', actualizar);
  campo.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    alEnviar();
  });
  contenedor.append(campo);
  return { elemento: campo, valor, bloquear() { campo.disabled = true; } };
}

/** Un campo decimal solo, para escribir el número con todas sus cifras. */
function montarDecimal({ ej, enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, api)}
      <div class="campo"></div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => { boton.disabled = campo.valor() === null || api.respondido(); };
    const comprobar = () => {
      const v = campo.valor();
      if (api.respondido() || v === null) return;
      campo.bloquear();
      boton.hidden = true;
      const error = errorDe(it, v);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(ej, it, aTexto(v, idioma), textos)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: aTexto(v, 'en') }),
      });
    };
    const campo = campoDecimal(contenedor.querySelector('.campo'), { nombre: tt(TX.ej1.campo), cifras: 13, idioma, alCambiar: actualizar, alEnviar: comprobar });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campo.elemento.focus({ preventScroll: true });
  };
}

/** Dos casillas: «mantisa · 10^exponente». */
function montarCientifica({ ej, enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, api)}
      <div class="forma-cientifica" role="group" aria-label="${api.esc(tt(TX.comunes.mantisa))} · 10^${api.esc(tt(TX.comunes.exponente))}">
        <div class="fc-mantisa"></div><span class="fc-por" aria-hidden="true">· 10</span><div class="fc-exp"></div>
      </div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => { boton.disabled = mantisa.valor() === null || exp.valor() === null || api.respondido(); };
    const comprobar = () => {
      const x = mantisa.valor();
      const n = exp.valor();
      if (api.respondido() || x === null || n === null) return;
      mantisa.bloquear();
      exp.bloquear();
      boton.hidden = true;
      const error = errorDe(it, x, n);
      const extra = error === 'mantisa-sin-normalizar' ? `<p>${tt(TX.comunes.bien_escrita)}.</p>` : '';
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(ej, it, escrito(x, n, idioma), textos, extra)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: `${aTexto(x, 'en')}e${n}` }),
      });
    };
    const mantisa = campoDecimal(contenedor.querySelector('.fc-mantisa'), { nombre: tt(TX.comunes.mantisa), cifras: 6, idioma, alCambiar: actualizar, alEnviar: comprobar });
    const exp = campoEntero(contenedor.querySelector('.fc-exp'), { nombre: tt(TX.comunes.exponente), cifras: 2, alEnviar: comprobar });
    exp.elemento.addEventListener('input', actualizar);
    contenedor.querySelector('.fc-exp').addEventListener('click', () => setTimeout(actualizar));
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) mantisa.elemento.focus({ preventScroll: true });
  };
}

// ─── Ejercicios 1 y 2: números grandes y pequeños ─────────────────────────────────────

const enunciadoGP = x => (it, { tt, idioma }) => `
  <p class="instruccion">${tt(x[it.tipo])}</p>
  <div class="operacion">${expresion1(it, idioma)}</div>`;

const montarGP = (ej, x, explica, errorCient, errorDecimal) => {
  const enunciado = enunciadoGP(x);
  const c = montarCientifica({ ej, enunciado, explica, errorDe: (it, m, n) => errorCient(it, m, n) });
  const d = montarDecimal({ ej, enunciado, explica, errorDe: (it, v) => errorDecimal(it, v) });
  return (contenedor, it, api) => (it.tipo === 'cient' ? c : d)(contenedor, it, api);
};

const enunciado1 = enunciadoGP(TX.ej1);
const enunciado2 = enunciadoGP(TX.ej2);
const montar1 = montarGP(1, TX.ej1, explica1, errorCientEj1, errorDecimalEj1);
const montar2 = montarGP(2, TX.ej2, explica2, errorCientEj2, errorDecimalEj2);

// ─── Ejercicio 3: ordenar cuatro números ───────────────────────────────────────────────

const enunciado3 = (it, { tt }) => `<p class="instruccion">${tt(it.creciente ? TX.ej3.creciente : TX.ej3.decreciente)}</p>`;

function montar3(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado3(it, api)}
    <div class="cartas" role="group"></div>
    <div class="cartas-acciones">
      <button type="button" class="secundario" id="quitar" disabled>${tt(TX.ej3.deshacer)}</button>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>
    </div>`;
  const caja = contenedor.querySelector('.cartas');
  const quitar = contenedor.querySelector('#quitar');
  const boton = contenedor.querySelector('.comprobar');
  const orden = [];
  const cartas = it.cartas.map((n, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'eleccion carta';
    b.innerHTML = `<span class="carta__num" aria-hidden="true"></span><span class="carta__valor">${carta(n, idioma)}</span>`;
    b.setAttribute('aria-label', cartaTexto(n, idioma));
    b.addEventListener('click', () => { if (!api.respondido() && !orden.includes(i)) { orden.push(i); pintar(); } });
    caja.append(b);
    return b;
  });
  function pintar() {
    cartas.forEach((b, i) => {
      const n = orden.indexOf(i);
      b.classList.toggle('eleccion--marcada', n >= 0);
      b.querySelector('.carta__num').textContent = n >= 0 ? String(n + 1) : '';
      b.disabled = n >= 0;
    });
    quitar.disabled = orden.length === 0;
    boton.disabled = orden.length !== 4;
  }
  quitar.addEventListener('click', () => { if (!api.respondido()) { orden.pop(); pintar(); } });
  boton.addEventListener('click', () => {
    if (api.respondido() || orden.length !== 4) return;
    const error = errorEj3(it, orden);
    const signo = it.creciente ? ' &lt; ' : ' &gt; ';
    const suya = orden.map(i => carta(it.cartas[i], idioma)).join(signo);
    cartas.forEach(b => { b.disabled = true; });
    quitar.hidden = true;
    boton.hidden = true;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica3(it, textos) : feedback(3, it, suya, textos)),
      espera: 3200,
      ...(error === null ? {} : { error, respuesta: orden.map(i => cartaTexto(it.cartas[i], 'en')).join(' ; ') }),
    });
  });
}

// ─── Ejercicio 4: multiplicar y dividir ─────────────────────────────────────────────────

const enunciado4 = (it, { tt, idioma }) => `
  <p class="instruccion">${tt(TX.ej4.pregunta)}</p>
  <div class="operacion">${expresion4(it, idioma)}</div>`;
const montar4 = montarCientifica({ ej: 4, enunciado: enunciado4, explica: explica4, errorDe: errorEj4 });

// ─── Ejercicio 5: la pantalla de la calculadora ─────────────────────────────────────────

const enunciado5 = (it, { tt, esc }) => `
  <p class="instruccion">${tt(TX.ej5.pregunta)}</p>
  <div class="pantalla" role="img" aria-label="${esc(tt(TX.ej5.pantalla))}: ${pantallaEj5(it.n)}">${pantallaEj5(it.n)}</div>`;
const montar5 = montarCientifica({ ej: 5, enunciado: enunciado5, explica: explica5, errorDe: errorEj5 });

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
  slug: '2e-notacion-cientifica',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
    ejercicio(4, generarEj5, clave5, montar5, enunciado5, explica5),
  ],
});
