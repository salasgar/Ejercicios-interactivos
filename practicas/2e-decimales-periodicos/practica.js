// Práctica de 2.º «Decimales periódicos» (ficha 53 del reparto P2E): la interfaz (los `montar`) y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-decimales-periodicos.test.js`.

import { arrancar } from '../_comun/base.js';
import { campoNumero, elecciones } from '../_comun/piezas.js';
import {
  generarEj1, clave1, tipoEj1, errorEj1, TIPOS_EJ1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, esAciertoEj3, errorEj3,
  generarEj4, clave4, correctaEj4, errorEj4,
} from './logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, opcion4, fraccionTexto } from './textos.js';

// ─── Ejercicio 1: tres botones ───────────────────────────────────────────────────────────

function montar1(contenedor, it, api) {
  contenedor.innerHTML = enunciado1(it, api);
  const buena = tipoEj1(it);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3',
    opciones: TIPOS_EJ1.map(t => ({ valor: t, html: api.esc(api.tt(TX.tipos[t])) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      const acierto = elegida === buena;
      api.responder({
        acierto,
        html: textos => (acierto ? explica1(it, textos) : feedback(1, it, textos.tt(TX.tipos[elegida]), textos)),
        espera: acierto ? 'boton' : 2500,
        ...(acierto ? {} : { error: errorEj1(it, elegida), respuesta: elegida }),
      });
    },
  });
}

// ─── Ejercicio 2: un campo con las cifras de la parte ────────────────────────────────────

function montar2(contenedor, it, api) {
  contenedor.innerHTML = `${enunciado2(it, api)}
    <div class="campo"></div>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const boton = contenedor.querySelector('.comprobar');
  const comprobar = valor => {
    if (api.respondido() || valor === null) return;
    campo.bloquear();
    boton.hidden = true;
    const acierto = esAciertoEj2(it, valor);
    const escrito = String(valor);
    api.responder({
      acierto,
      html: textos => (acierto ? explica2(it, textos) : feedback(2, it, escrito, textos)),
      espera: 2500,
      ...(acierto ? {} : { error: errorEj2(it, valor), respuesta: escrito }),
    });
  };
  const campo = campoNumero(contenedor.querySelector('.campo'), { nombre: api.tt(TX.ej2.campo), cifras: 4, idioma: api.idioma, boton, alEnviar: comprobar });
  boton.addEventListener('click', () => comprobar(campo.valor()));
}

// ─── Ejercicio 3: la fracción en dos casillas ────────────────────────────────────────────

function montar3(contenedor, it, api) {
  contenedor.innerHTML = `${enunciado3(it, api)}
    <div class="casillas-fraccion" role="group" aria-label="${api.esc(api.tt(TX.ej3.numerador))} / ${api.esc(api.tt(TX.ej3.denominador))}">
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
    const acierto = esAciertoEj3(it, n, d);
    api.responder({
      acierto,
      html: textos => (acierto ? explica3(it, textos) : feedback(3, it, fraccionTexto(n, d), textos)),
      espera: 2500,
      ...(acierto ? {} : { error: errorEj3(it, n, d), respuesta: fraccionTexto(n, d) }),
    });
  };
  const num = campoNumero(contenedor.querySelector('.casilla-num'), { nombre: api.tt(TX.ej3.numerador), cifras: 5, idioma: api.idioma, alEnviar: comprobar });
  const den = campoNumero(contenedor.querySelector('.casilla-den'), { nombre: api.tt(TX.ej3.denominador), cifras: 5, idioma: api.idioma, alEnviar: comprobar });
  num.elemento.addEventListener('input', actualizar);
  den.elemento.addEventListener('input', actualizar);
  boton.addEventListener('click', comprobar);
}

// ─── Ejercicio 4: elegir la forma exacta ─────────────────────────────────────────────────

function montar4(contenedor, it, api) {
  contenedor.innerHTML = enunciado4(it, api);
  const buena = correctaEj4(it);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3',
    opciones: it.opciones.map((id, i) => ({ valor: i, html: api.esc(opcion4(it, id, api.idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      const acierto = elegida === buena;
      const suya = opcion4(it, it.opciones[elegida], api.idioma);
      api.responder({
        acierto,
        html: textos => (acierto ? explica4(it, textos) : feedback(4, it, suya, textos)),
        espera: acierto ? 'boton' : 2500,
        ...(acierto ? {} : { error: errorEj4(it, elegida), respuesta: suya }),
      });
    },
  });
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
  slug: '2e-decimales-periodicos',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
  ],
});
