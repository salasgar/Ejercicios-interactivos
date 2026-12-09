// «¿Perímetro o área?» (PU2, tarea 261). Tres ejercicios de la unidad 8 (U8-2A-03):
//   1. ¿Qué te piden?        una situación: borde (perímetro) o interior (área); no se calcula
//   2. Elige la respuesta    se calcula lo que piden y se elige entre cuatro con su unidad
//   3. Calcula las dos       perímetro y área de la misma figura, cada uno con su unidad
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, claseCorreccion } from '../_comun/piezas.js';
import { aTexto } from '../_comun/proporcion.js';
import {
  PIDEN, generarPiden, generarElige, generarCalcula, claveDe, buenaDe, opcionesDe, leerNumero, comprobarCalcula,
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

const enunciadoCalculaHtml = (item, { idioma }) =>
  `${figuraHtml(item, idioma)}${parrafo(enunciadoCalcula(item, idioma, 'perimetro'))}${parrafo(enunciadoCalcula(item, idioma, 'area'))}`;

function montarCalcula(contenedor, item, api) {
  const { tt, idioma } = api;
  const unidades = { perimetro: [item.u, `${item.u}²`], area: [item.u, `${item.u}²`] };
  const nombres = { perimetro: { es: 'Perímetro', en: 'Perimeter' }, area: { es: 'Área', en: 'Area' } };
  const elegida = { perimetro: null, area: null };
  const fila = pide => `
    <div class="fila-campo" data-pide="${pide}">
      <span class="fila-campo__etiqueta">${tt(nombres[pide])}</span>
      <input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" class="campo-numero" aria-label="${tt(nombres[pide])}" style="--cifras:6">
      <span class="selector-unidad" role="group" aria-label="${tt(TX.calcula.unidad)}">
        ${unidades[pide].map((u, i) => `<button type="button" class="eleccion unidad-boton" data-u="${u}" aria-pressed="false">${i === 1 ? `${item.u}<sup>2</sup>` : u}</button>`).join('')}
      </span>
    </div>`;
  contenedor.innerHTML = `${enunciadoCalculaHtml(item, api)}${fila('perimetro')}${fila('area')}
    <button type="button" class="comprobar" id="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('#comprobar');
  const filas = Object.fromEntries(PIDEN.map(p => [p, contenedor.querySelector(`[data-pide="${p}"]`)]));
  const campos = Object.fromEntries(PIDEN.map(p => [p, filas[p].querySelector('input')]));
  const leer = p => leerNumero(campos[p].value, idioma);
  const actualizar = () => {
    PIDEN.forEach(p => campos[p].classList.toggle('campo-numero--malo', campos[p].value.trim() !== '' && leer(p) === null));
    boton.disabled = PIDEN.some(p => leer(p) === null || elegida[p] === null);
  };
  PIDEN.forEach(p => {
    campos[p].addEventListener('input', actualizar);
    campos[p].addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); if (!boton.disabled) enviar(); } });
    filas[p].querySelectorAll('.unidad-boton').forEach(b => b.addEventListener('click', () => {
      if (api.respondido()) return;
      elegida[p] = b.dataset.u;
      filas[p].querySelectorAll('.unidad-boton').forEach(x => {
        const si = x === b;
        x.classList.toggle('unidad-boton--elegida', si);
        x.setAttribute('aria-pressed', String(si));
      });
      actualizar();
    }));
  });
  boton.addEventListener('click', enviar);

  function enviar() {
    if (api.respondido() || boton.disabled) return;
    const escrito = Object.fromEntries(PIDEN.map(p => [p, { valor: leer(p), unidad: elegida[p] }]));
    const r = comprobarCalcula(item, escrito);
    PIDEN.forEach(p => { campos[p].disabled = true; filas[p].querySelectorAll('.unidad-boton').forEach(x => { x.disabled = true; }); });
    boton.hidden = true;
    const verbo = p => `${campos[p].value.trim()} ${elegida[p].replace('2', '²')}`;
    const todoBien = PIDEN.every(p => r[p].ok);
    const html = ({ idioma: i }) => (todoBien ? explicaCalcula(item, i) : feedbackCalcula(item, r, { perimetro: verbo('perimetro'), area: verbo('area') }, i));
    if (todoBien) return api.responder({ acierto: true, espera: 'boton', html });
    const errores = PIDEN.filter(p => !r[p].ok).map(p => `${p}:${r[p].error}`).join('+');
    api.responder({
      acierto: false, espera: 'boton', error: errores,
      respuesta: PIDEN.map(p => `${p}=${campos[p].value.trim()} ${elegida[p]}`).join('; '),
      html,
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
