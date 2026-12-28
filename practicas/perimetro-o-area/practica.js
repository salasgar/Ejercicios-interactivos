// «¿Perímetro o área?» (PU2, tarea 261). Tres ejercicios de la unidad 8 (U8-2A-03):
//   1. ¿Qué te piden?        una situación: borde (perímetro) o interior (área); no se calcula
//   2. Elige la respuesta    se calcula lo que piden y se elige entre cuatro con su unidad
//   3. Calcula lo que piden  el perímetro o el área de la figura (uno por ítem), con su unidad
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, claseCorreccion } from '../_comun/piezas.js';
import { aTexto } from '../_comun/proporcion.js';
import {
  generarPiden, generarElige, generarCalcula, claveDe, buenaDe, opcionesDe, leerNumero, errorCampo,
} from './logica.js';
import {
  TX, INTRO, figuraHtml, enunciadoPiden, enunciadoElige, enunciadoCalcula, explicaPiden, feedbackPiden,
  explicaElige, feedbackElige, explicaCalcula, feedbackCalcula,
} from './textos.js';

const parrafo = html => `<p class="instruccion instruccion--enunciado">${html}</p>`;

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

const enunciadoPidenHtml = (item, { idioma }) => parrafo(enunciadoPiden(item, idioma));

function montarPiden(contenedor, item, api) {
  contenedor.innerHTML = `${enunciadoPidenHtml(item, api)}<p class="instruccion">${api.tt(TX.piden.instruccion)}</p>`;
  const botones = elecciones(contenedor, {
    opciones: [
      { valor: 'perimetro', html: api.tt(TX.piden.borde) },
      { valor: 'area', html: api.tt(TX.piden.interior) },
    ],
    clase: 'si-no',
    alElegir(k) {
      if (api.respondido()) return;
      const buena = buenaDe(item);
      botones.marcar([buena], k);
      if (k === buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaPiden(item, idioma) });
      api.responder({
        acierto: false, espera: 'boton', error: `pide-${buena}-y-elige-${k}`, respuesta: k,
        html: ({ idioma }) => feedbackPiden(item, k, idioma),
      });
    },
  });
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

const enunciadoEligeHtml = (item, { idioma }) => `${figuraHtml(item, idioma)}${parrafo(enunciadoElige(item, idioma))}`;

function montarElige(contenedor, item, api) {
  contenedor.innerHTML = enunciadoEligeHtml(item, api);
  const opciones = opcionesDe(item);
  const caja = document.createElement('div');
  caja.className = 'elecciones elecciones--4';
  caja.innerHTML = opciones.map((o, i) => `<button type="button" class="eleccion" data-i="${i}">${aTexto(o.valor, api.idioma)}</button>`).join('');
  contenedor.append(caja);
  const botones = [...caja.querySelectorAll('.eleccion')];
  botones.forEach((b, i) => b.addEventListener('click', () => {
    if (api.respondido()) return;
    const o = opciones[i];
    botones.forEach((x, j) => {
      x.disabled = true;
      const c = claseCorreccion(j === i, opciones[j].error === null);
      if (c === 'bien' || c === 'falta') x.classList.add('eleccion--correcta');
      else if (c === 'mal') x.classList.add('eleccion--mal');
    });
    if (o.error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaElige(item, idioma) });
    api.responder({
      acierto: false, espera: 'boton', error: o.error, respuesta: aTexto(o.valor, 'es'),
      html: ({ idioma }) => feedbackElige(item, o.valor, o.error, idioma),
    });
  }));
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

const enunciadoCalculaHtml = (item, { idioma }) => `${figuraHtml(item, idioma)}${parrafo(enunciadoCalcula(item, idioma))}`;

function montarCalcula(contenedor, item, api) {
  const { tt, idioma } = api;
  const pide = item.pregunta;
  const unidades = [item.u, `${item.u}²`];
  // Rótulo neutro (tarea 290): si dijera «Perímetro» o «Área», le diría al alumno qué se pide, y eso lo tiene que
  // decidir él leyendo el enunciado, como en el ej. 2.
  const nombre = TX.calcula.campo;
  let elegida = null;
  contenedor.innerHTML = `${enunciadoCalculaHtml(item, api)}
    <div class="fila-campo">
      <span class="fila-campo__etiqueta">${tt(nombre)}</span>
      <input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" class="campo-numero" aria-label="${tt(nombre)}" style="--cifras:6">
      <span class="selector-unidad" role="group" aria-label="${tt(TX.calcula.unidad)}">
        ${unidades.map((u, i) => `<button type="button" class="eleccion unidad-boton" data-u="${u}" aria-pressed="false">${i === 1 ? `${item.u}<sup>2</sup>` : u}</button>`).join('')}
      </span>
    </div>
    <button type="button" class="comprobar" id="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('#comprobar');
  const campo = contenedor.querySelector('input');
  const botonesU = [...contenedor.querySelectorAll('.unidad-boton')];
  const leer = () => leerNumero(campo.value, idioma);
  const actualizar = () => {
    campo.classList.toggle('campo-numero--malo', campo.value.trim() !== '' && leer() === null);
    boton.disabled = leer() === null || elegida === null;
  };
  campo.addEventListener('input', actualizar);
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (!boton.disabled) enviar(); } });
  botonesU.forEach(b => b.addEventListener('click', () => {
    if (api.respondido()) return;
    elegida = b.dataset.u;
    botonesU.forEach(x => {
      x.classList.toggle('unidad-boton--elegida', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    actualizar();
  }));
  boton.addEventListener('click', enviar);

  function enviar() {
    if (api.respondido() || boton.disabled) return;
    const error = errorCampo(item, pide, leer(), elegida);
    campo.disabled = true;
    botonesU.forEach(x => { x.disabled = true; });
    boton.hidden = true;
    const escrito = `${campo.value.trim()} ${elegida.replace('2', '²')}`;
    if (error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma: i }) => explicaCalcula(item, i) });
    api.responder({
      acierto: false, espera: 'boton', error, respuesta: escrito,
      html: ({ idioma: i }) => feedbackCalcula(item, { ok: false, error }, escrito, i),
    });
  }
}

arrancar({
  slug: 'perimetro-o-area',
  ejercicios: [
    {
      nombre: TX.piden.nombre, detalle: TX.piden.detalle, introduccion: INTRO.piden,
      generar: generarPiden, clave: item => item.id,
      montar: montarPiden, enunciado: enunciadoPidenHtml,
      explicacion: (item, { idioma }) => explicaPiden(item, idioma),
    },
    {
      nombre: TX.elige.nombre, detalle: TX.elige.detalle, introduccion: INTRO.elige,
      generar: generarElige, clave: claveDe,
      montar: montarElige, enunciado: enunciadoEligeHtml,
      explicacion: (item, { idioma }) => explicaElige(item, idioma),
    },
    {
      nombre: TX.calcula.nombre, detalle: TX.calcula.detalle, introduccion: INTRO.calcula,
      generar: generarCalcula, clave: claveDe,
      montar: montarCalcula, enunciado: enunciadoCalculaHtml,
      explicacion: (item, { idioma }) => explicaCalcula(item, idioma),
      noLoSe: TX.no_se_hacerlo,
    },
  ],
});
