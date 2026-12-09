// «Nombra el polígono» (PU2, tarea 264). Tres ejercicios de la unidad 8 (U8-4C-01):
//   1. ¿Cómo se llama?        un polígono y cuatro nombres
//   2. ¿Cuántos lados tiene?  del nombre al número (lados, vértices o ángulos)
//   3. Elige el polígono      cuatro figuras y una pregunta con nombre
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones, campoNumero } from '../_comun/piezas.js';
import {
  generarCual, claveCual, erroresCual, generarCuantos, claveCuantos, errorCuantos,
  generarElige, claveElige, erroresElige, nombreDe,
} from './logica.js';
import {
  TX, INTRO, LETRAS, figuraHtml, enunciadoCual, explicaCual, feedbackCual, enunciadoCuantos, explicaCuantos,
  feedbackCuantos, enunciadoElige, explicaElige, feedbackElige,
} from './textos.js';

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

function montarCual(contenedor, item, api) {
  contenedor.innerHTML = enunciadoCual(item, api.idioma);
  const errores = erroresCual(item);
  const botones = elecciones(contenedor, {
    opciones: item.opciones.map(m => ({ valor: m, html: nombreDe(m, api.idioma) })),
    alElegir(m) {
      if (api.respondido()) return;
      botones.marcar([item.n], m);
      if (m === item.n) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaCual(item, idioma) });
      api.responder({
        acierto: false, espera: 'boton', error: errores[item.opciones.indexOf(m)], respuesta: nombreDe(m, 'es'),
        html: ({ idioma }) => feedbackCual(item, m, idioma),
      });
    },
  });
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

function montarCuantos(contenedor, item, api) {
  contenedor.innerHTML = enunciadoCuantos(item, api.idioma);
  const fila = document.createElement('div');
  fila.className = 'fila-campo';
  contenedor.append(fila);
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'comprobar';
  boton.disabled = true;
  boton.textContent = api.t.comprobar;
  const campo = campoNumero(fila, { nombre: api.tt(TX.cuantos.campo), cifras: 3, idioma: api.idioma, boton, alEnviar: enviar });
  contenedor.append(boton);
  boton.addEventListener('click', () => enviar(campo.valor()));
  function enviar(v) {
    if (api.respondido() || v === null) return;
    campo.bloquear();
    boton.hidden = true;
    const error = errorCuantos(item, v);
    if (error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaCuantos(item, idioma) });
    api.responder({ acierto: false, espera: 'boton', error, respuesta: String(v), html: ({ idioma }) => feedbackCuantos(item, v, idioma) });
  }
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

function montarElige(contenedor, item, api) {
  contenedor.innerHTML = enunciadoElige(item, api.idioma);
  const caja = document.createElement('div');
  caja.className = 'figuras-4';
  caja.setAttribute('role', 'group');
  caja.innerHTML = item.figuras.map((f, i) => `
    <button type="button" class="eleccion figura-opcion" data-i="${i}" aria-label="${LETRAS[i]}">
      <span class="figura-opcion__letra" aria-hidden="true">${LETRAS[i]}</span>${figuraHtml(f, api.idioma)}
    </button>`).join('');
  contenedor.append(caja);
  const errores = erroresElige(item);
  const botones = [...caja.querySelectorAll('.figura-opcion')];
  botones.forEach((b, i) => b.addEventListener('click', () => {
    if (api.respondido()) return;
    botones.forEach((x, j) => {
      x.disabled = true;
      if (j === item.buena) x.classList.add('eleccion--correcta');
      else if (j === i) x.classList.add('eleccion--mal');
    });
    if (i === item.buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaElige(item, idioma) });
    api.responder({ acierto: false, espera: 'boton', error: errores[i], respuesta: LETRAS[i], html: ({ idioma }) => feedbackElige(item, i, idioma) });
  }));
}

arrancar({
  slug: 'nombra-poligono',
  ejercicios: [
    {
      nombre: TX.cual.nombre, detalle: TX.cual.detalle, introduccion: INTRO.cual,
      generar: generarCual, clave: claveCual,
      montar: montarCual, enunciado: (item, { idioma }) => enunciadoCual(item, idioma),
      explicacion: (item, { idioma }) => explicaCual(item, idioma),
    },
    {
      nombre: TX.cuantos.nombre, detalle: TX.cuantos.detalle, introduccion: INTRO.cuantos,
      generar: generarCuantos, clave: claveCuantos,
      montar: montarCuantos, enunciado: (item, { idioma }) => enunciadoCuantos(item, idioma),
      explicacion: (item, { idioma }) => explicaCuantos(item, idioma),
    },
    {
      nombre: TX.elige.nombre, detalle: TX.elige.detalle, introduccion: INTRO.elige,
      generar: generarElige, clave: claveElige,
      montar: montarElige, enunciado: (item, { idioma }) => enunciadoElige(item, idioma),
      explicacion: (item, { idioma }) => explicaElige(item, idioma),
    },
  ],
});
