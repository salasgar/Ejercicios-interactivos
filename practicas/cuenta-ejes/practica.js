// «Cuenta los ejes» (PU2, tarea 268). Tres ejercicios de la unidad 8 (U8-6C-03):
//   1. ¿Cuántos ejes tiene?        una figura y cuatro números
//   2. ¿Es un eje de simetría?     una figura con una recta de trazos; sí o no
//   3. ¿Cuáles tienen eje?         cuatro figuras o letras; se marcan las que cumplen
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, claseCorreccion } from '../_comun/piezas.js';
import {
  generarUno, claveUno, generarDos, claveDos, errorDosElegida, respuestaDos, generarTres, claveTres, buenasTres, erroresTres,
} from './logica.js';
import {
  TX, INTRO, numTxt, enunciadoUno, explicaUno, feedbackUno, enunciadoDos, explicaDos, feedbackDos,
  enunciadoTres, explicaTres, feedbackTres, tarjetaTres,
} from './textos.js';

function montarUno(contenedor, item, api) {
  contenedor.innerHTML = enunciadoUno(item, api.idioma);
  const botones = elecciones(contenedor, {
    opciones: item.opciones.map(v => ({ valor: v, html: numTxt(v, api.idioma) })),
    alElegir(v) {
      if (api.respondido()) return;
      const i = item.opciones.indexOf(v);
      botones.marcar([item.opciones[item.correcta]], v);
      if (i === item.correcta) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaUno(item, idioma) });
      api.responder({ acierto: false, espera: 'boton', error: item.errores[i], respuesta: numTxt(v, 'es'), html: ({ idioma }) => feedbackUno(item, i, idioma) });
    },
  });
}

function montarDos(contenedor, item, api) {
  contenedor.innerHTML = enunciadoDos(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'si-no',
    opciones: [{ valor: 'si', html: TX.dos.si[api.idioma] }, { valor: 'no', html: TX.dos.no[api.idioma] }],
    alElegir(v) {
      if (api.respondido()) return;
      botones.marcar([respuestaDos(item)], v);
      if (v === respuestaDos(item)) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaDos(item, idioma) });
      api.responder({ acierto: false, espera: 'boton', error: errorDosElegida(item, v), respuesta: TX.dos[v].es, html: ({ idioma }) => feedbackDos(item, v, idioma) });
    },
  });
}

function montarTres(contenedor, item, api) {
  contenedor.innerHTML = `${enunciadoTres(item, api.idioma)}
    <div class="tarjetas" role="group">${item.figuras.map((_, i) => `<button type="button" class="tarjeta-figura" data-i="${i}" aria-pressed="false">${tarjetaTres(item, i, api.idioma)}</button>`).join('')}</div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const botones = [...contenedor.querySelectorAll('.tarjeta-figura')];
  const boton = contenedor.querySelector('.comprobar');
  const marcadas = new Set();
  const buenas = buenasTres(item);
  botones.forEach((b, i) => b.addEventListener('click', () => {
    if (api.respondido()) return;
    if (marcadas.has(i)) marcadas.delete(i); else marcadas.add(i);
    b.setAttribute('aria-pressed', String(marcadas.has(i)));
    b.classList.toggle('tarjeta-figura--marcada', marcadas.has(i));
    boton.disabled = marcadas.size === 0;
  }));
  boton.addEventListener('click', () => {
    if (api.respondido() || marcadas.size === 0) return;
    const lista = [...marcadas].sort((a, b) => a - b);
    botones.forEach((b, i) => {
      b.disabled = true;
      const c = claseCorreccion(marcadas.has(i), buenas[i]);
      if (c) b.classList.add(`tarjeta-figura--${c}`);
    });
    boton.hidden = true;
    const acierto = buenas.every((v, i) => v === marcadas.has(i));
    if (acierto) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaTres(item, idioma) });
    api.responder({
      acierto: false, espera: 'boton', error: erroresTres(item, lista)[0], respuesta: lista.map(i => item.figuras[i].le ?? item.figuras[i].tipo).join(', '),
      html: ({ idioma }) => feedbackTres(item, lista, idioma),
    });
  });
}

arrancar({
  slug: 'cuenta-ejes',
  ejercicios: [
    {
      nombre: TX.uno.nombre, detalle: TX.uno.detalle, introduccion: INTRO.uno,
      generar: generarUno, clave: claveUno,
      montar: montarUno, enunciado: (item, { idioma }) => enunciadoUno(item, idioma),
      explicacion: (item, { idioma }) => explicaUno(item, idioma),
    },
    {
      nombre: TX.dos.nombre, detalle: TX.dos.detalle, introduccion: INTRO.dos,
      generar: generarDos, clave: claveDos,
      montar: montarDos, enunciado: (item, { idioma }) => enunciadoDos(item, idioma),
      explicacion: (item, { idioma }) => explicaDos(item, idioma),
    },
    {
      nombre: TX.tres.nombre, detalle: TX.tres.detalle, introduccion: INTRO.tres,
      generar: generarTres, clave: claveTres,
      montar: montarTres, enunciado: (item, { idioma }) => enunciadoTres(item, idioma),
      explicacion: (item, { idioma }) => explicaTres(item, idioma),
    },
  ],
});
