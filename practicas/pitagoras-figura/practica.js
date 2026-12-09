// Práctica «Pitágoras en la figura» (PU2, tarea 263, unidad 8): la interfaz y la llamada a `arrancar`. La lógica
// está en logica.js, los textos y las figuras en textos.js; pruebas en tests/practicas-pitagoras-figura.test.js y
// tests/practicas-ayuda-pitagoras-figura.test.js.

import { arrancar } from '../_comun/base.js';
import { generarHipotenusa, generarCateto, generarDiagonal, generarMezcla, claveItem, errorValor, leerMedida, sinReservados } from './logica.js';
import { TX, enunciado, explicacion, feedback } from './textos.js';

const noLoSe = { es: 'No sé hacerlo', en: 'I don’t know how' };

function montar(contenedor, item, api) {
  contenedor.innerHTML = `${enunciado(item, { idioma: api.idioma })}
    <div class="respuesta-x"><span class="respuesta-x__x">x =</span><input type="text" class="campo-numero" id="x" inputmode="decimal" autocomplete="off" spellcheck="false" aria-label="${api.tt(TX.campo)}" style="--cifras:5"><span>${item.unidad}</span></div>
    <button type="button" class="comprobar" id="comprobar">${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('#comprobar');
  const campo = contenedor.querySelector('#x');
  const actualizar = () => { boton.disabled = leerMedida(campo.value) === null; };
  campo.addEventListener('input', actualizar);
  actualizar();

  function comprobar() {
    const valor = leerMedida(campo.value);
    if (api.respondido() || valor === null) return;
    const error = errorValor(item, valor);
    campo.disabled = true;
    campo.classList.add(error === null ? 'respuesta--bien' : 'respuesta--mal');
    boton.hidden = true;
    api.responder({
      acierto: error === null,
      html: ({ idioma }) => feedback(item, error, valor, idioma),
      espera: 3200,
      ...(error === null ? {} : { error, respuesta: `${campo.value.trim()} ${item.unidad}` }),
    });
  }
  boton.addEventListener('click', comprobar);
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); } });
}

const ejercicio = (tx, generar) => ({
  nombre: tx.nombre,
  detalle: tx.detalle,
  introduccion: tx.introduccion,
  generar: sinReservados(generar),
  clave: claveItem,
  montar,
  enunciado,
  explicacion,
  noLoSe,
});

arrancar({
  slug: 'pitagoras-figura',
  ejercicios: [
    ejercicio(TX.hipotenusa, rng => generarHipotenusa(rng)),
    ejercicio(TX.cateto, rng => generarCateto(rng)),
    ejercicio(TX.diagonal, rng => generarDiagonal(rng)),
    ejercicio(TX.mezcla, generarMezcla),
  ],
});
