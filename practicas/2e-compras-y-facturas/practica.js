// Práctica de 2.º «Compras, divisas y facturas» (ficha 56 del reparto P2E): la interfaz (los `montar`) y la llamada a
// `arrancar`. La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-compras-y-facturas.test.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { deTexto, aTexto } from '../_comun/decimales.js';
import {
  generarEj1, clave1, esAciertoEj1, errorEj1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, esAciertoEj3, errorEj3,
  generarEj4, clave4, correctaEj4, errorEj4,
} from './logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, opcion4, unidadEj1, unidadEj2, unidadEj3 } from './textos.js';

// ─── Campos decimales ────────────────────────────────────────────────────────────────────

/** Lo que teclea el alumno a Decimal: admite coma o punto en los dos idiomas y espacios de millares. */
const leerDec = texto => deTexto(String(texto).trim().replace(/[\s  ]+/g, ''));

function crearCampo(padre, { nombre, alCambiar, alEnviar }) {
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.inputMode = 'decimal';
  campo.className = 'campo-numero campo-numero--decimal';
  campo.autocomplete = 'off';
  campo.spellcheck = false;
  campo.setAttribute('autocapitalize', 'off');
  campo.setAttribute('enterkeyhint', 'done');
  campo.style.setProperty('--cifras', 8);
  campo.setAttribute('aria-label', nombre);
  campo.addEventListener('input', () => {
    const malo = campo.value.trim() !== '' && leerDec(campo.value) === null;
    campo.classList.toggle('campo-numero--malo', malo);
    campo.setAttribute('aria-invalid', String(malo));
    alCambiar();
  });
  campo.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    alEnviar();
  });
  padre.append(campo);
  return { elemento: campo, valor: () => leerDec(campo.value), bloquear() { campo.disabled = true; } };
}

/**
 * Uno o varios campos con «Comprobar». `filas(it, api)` da [{ etiqueta, sufijo }]; `esAcierto(it, valores)` y
 * `errorDe(it, valores)` reciben la lista de Decimal escritos (una casilla por fila).
 */
function montarCampos({ ej, enunciado, explica, filas, esAcierto, errorDe }) {
  return (contenedor, it, api) => {
    const lineas = filas(it, api);
    contenedor.innerHTML = `${enunciado(it, api)}
      ${lineas.map(l => `<div class="fila-campo">${l.etiqueta ? `<span class="etiqueta">${api.esc(l.etiqueta)}</span>` : ''}<span class="campo"></span><span class="sufijo">${api.esc(l.sufijo)}</span></div>`).join('')}
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const valores = () => campos.map(c => c.valor());
    const actualizar = () => { boton.disabled = valores().some(v => v === null) || api.respondido(); };
    const comprobar = () => {
      const v = valores();
      if (api.respondido() || v.some(x => x === null)) return;
      campos.forEach(c => c.bloquear());
      boton.hidden = true;
      const acierto = esAcierto(it, v);
      const escrito = v.map(x => aTexto(x, api.idioma)).join('; ');
      api.responder({
        acierto,
        html: textos => (acierto ? explica(it, textos) : feedback(ej, it, escrito, textos)),
        espera: 2500,
        ...(acierto ? {} : { error: errorDe(it, v), respuesta: escrito }),
      });
    };
    const campos = [...contenedor.querySelectorAll('.campo')].map((sitio, i) =>
      crearCampo(sitio, { nombre: lineas[i].etiqueta || api.tt(TX.comunes.campo), alCambiar: actualizar, alEnviar: comprobar }));
    boton.addEventListener('click', comprobar);
  };
}

const montar1 = montarCampos({
  ej: 1, enunciado: enunciado1, explica: explica1, esAcierto: (it, v) => esAciertoEj1(it, v[0]), errorDe: (it, v) => errorEj1(it, v[0]),
  filas: it => [{ etiqueta: '', sufijo: unidadEj1(it) }],
});
const montar2 = montarCampos({
  ej: 2, enunciado: enunciado2, explica: explica2, esAcierto: (it, v) => esAciertoEj2(it, v[0]), errorDe: (it, v) => errorEj2(it, v[0]),
  filas: () => [{ etiqueta: '', sufijo: unidadEj2() }],
});
const montar3 = montarCampos({
  ej: 3, enunciado: enunciado3, explica: explica3, esAcierto: (it, v) => esAciertoEj3(it, v[0]), errorDe: (it, v) => errorEj3(it, v[0]),
  filas: () => [{ etiqueta: '', sufijo: unidadEj3() }],
});

// ─── Ejercicio 4: elegir la oferta ───────────────────────────────────────────────────────

function montar4(contenedor, it, api) {
  contenedor.innerHTML = enunciado4(it, api);
  const buena = correctaEj4(it);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3',
    opciones: it.ofertas.map((_, i) => ({ valor: i, html: api.esc(opcion4(it, i, api.idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      const acierto = elegida === buena;
      const suya = opcion4(it, elegida, api.idioma);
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
  slug: '2e-compras-y-facturas',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
  ],
});
