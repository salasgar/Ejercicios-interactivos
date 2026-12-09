// Práctica «El ángulo que falta» (PU2, tarea 259, unidad 8): la interfaz y la llamada a `arrancar`. La lógica está
// en logica.js, los textos y las figuras en textos.js; pruebas en tests/practicas-angulo-que-falta.test.js y
// tests/practicas-ayuda-angulo-que-falta.test.js.

import { arrancar } from '../_comun/base.js';
import {
  generarCruce, claveCruce, generarTriangulo, claveTriangulo, generarLlano, claveLlano, generarParalelas, claveParalelas,
  errorGrados, leerGrados, sinReservados,
} from './logica.js';
import { TX, enunciado, explicacion, feedback } from './textos.js';

const noLoSe = { es: 'No sé hacerlo', en: 'I don’t know how' };

function montar(contenedor, item, api) {
  contenedor.innerHTML = `${enunciado(item, { idioma: api.idioma })}
    <div class="respuesta-x"><span class="respuesta-x__x">x =</span><input type="text" class="campo-numero" id="x" inputmode="numeric" autocomplete="off" spellcheck="false" aria-label="${api.tt(TX.campo)}" style="--cifras:4"><span aria-hidden="true">°</span></div>
    <button type="button" class="comprobar" id="comprobar">${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('#comprobar');
  const campo = contenedor.querySelector('#x');
  const actualizar = () => { boton.disabled = leerGrados(campo.value) === null; };
  campo.addEventListener('input', actualizar);
  actualizar();

  function comprobar() {
    const valor = leerGrados(campo.value);
    if (api.respondido() || valor === null) return;
    const error = errorGrados(item, valor);
    campo.disabled = true;
    campo.classList.add(error === null ? 'respuesta--bien' : 'respuesta--mal');
    boton.hidden = true;
    api.responder({
      acierto: error === null,
      html: ({ idioma }) => feedback(item, error, valor, idioma),
      espera: 3200,
      ...(error === null ? {} : { error, respuesta: `${valor}°` }),
    });
  }
  boton.addEventListener('click', comprobar);
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); } });
}

const ejercicio = (tx, generar, clave) => ({
  nombre: tx.nombre,
  detalle: tx.detalle,
  introduccion: tx.introduccion,
  generar: sinReservados(generar),
  clave,
  montar,
  enunciado,
  explicacion,
  noLoSe,
});

arrancar({
  slug: 'angulo-que-falta',
  ejercicios: [
    ejercicio(TX.cruce, generarCruce, claveCruce),
    ejercicio(TX.triangulo, generarTriangulo, claveTriangulo),
    ejercicio(TX.llano, generarLlano, claveLlano),
    ejercicio(TX.paralelas, generarParalelas, claveParalelas),
  ],
});
