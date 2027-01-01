// Práctica de 2.º «Operaciones con fracciones» (ficha 16 del reparto P2E): la interfaz (los `montar`) y la llamada a
// `arrancar`. La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-fracciones-signo.test.js`.

import { arrancar } from '../_comun/base.js';
import { htmlFraccion, aTexto } from '../_comun/fracciones.js';
import { campoFraccion } from './campo.js';
import {
  generarEj1, clave1, esAciertoEj1, errorEj1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, esAciertoEj3, errorEj3,
  generarEj4, clave4, esAciertoEj4, errorEj4,
} from './logica.js';
import {
  TX, expresion1, expresion2, expresion3, expresion4, explica1, explica2, explica3, explica4, feedback,
} from './textos.js';

const enunciadoDe = (pregunta, expresion) => (it, { tt }) => `
  <p class="instruccion">${tt(pregunta(it))}</p>
  <div class="operacion">${expresion(it)}</div>`;

const enunciado1 = enunciadoDe(() => TX.ej1.pregunta, expresion1);
const enunciado2 = enunciadoDe(() => TX.ej2.pregunta, expresion2);
const enunciado3 = enunciadoDe(it => (it.tipo === 'resultado' ? TX.ej3.pregunta_resultado : TX.ej3.pregunta_hueco), expresion3);
const enunciado4 = enunciadoDe(() => TX.ej4.pregunta, expresion4);

/** Un ejercicio en el que se escribe una fracción en dos casillas: el mismo montaje para los cuatro. */
function montarFraccion(enunciado, explica, esAcierto, errorDe) {
  return (contenedor, it, api) => {
    const { tt } = api;
    contenedor.innerHTML = `${enunciado(it, api)}
      <div class="fila-campo"></div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const comprobar = () => {
      const v = campo.valor();
      if (api.respondido() || v === null) return;
      campo.bloquear();
      boton.hidden = true;
      const acierto = esAcierto(it, v);
      const error = acierto ? null : errorDe(it, v);
      api.responder({
        acierto,
        html: textos => (acierto ? explica(it, textos) : feedback(htmlFraccion(v), explica(it, textos), textos, error)),
        espera: 2800,
        ...(acierto ? {} : { error, respuesta: aTexto(v) }),
      });
    };
    const campo = campoFraccion(contenedor.querySelector('.fila-campo'), {
      arriba: tt(TX.comunes.arriba), abajo: tt(TX.comunes.abajo), conSigno: true,
      alCambiar: v => { boton.disabled = v === null; },
      alEnviar: comprobar,
    });
    boton.addEventListener('click', comprobar);
  };
}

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
  slug: '2e-fracciones-signo',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montarFraccion(enunciado1, explica1, esAciertoEj1, errorEj1), enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montarFraccion(enunciado2, explica2, esAciertoEj2, errorEj2), enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montarFraccion(enunciado3, explica3, esAciertoEj3, errorEj3), enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montarFraccion(enunciado4, explica4, esAciertoEj4, errorEj4), enunciado4, explica4),
  ],
});
