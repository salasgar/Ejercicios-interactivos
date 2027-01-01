// Práctica de 2.º «Redondeo y error» (ficha 54 del reparto P2E): la interfaz (los `montar`) y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-aproximacion.test.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { deTexto, aTexto } from '../_comun/decimales.js';
import {
  generarEj1, clave1, esAciertoEj1, errorEj1,
  generarEj2, clave2, esAciertoEj2, errorEj2,
  generarEj3, clave3, correctaEj3, errorEj3,
  generarEj4, clave4, correctaEj4, errorEj4,
} from './logica.js';
import { TX, enunciado1, enunciado2, enunciado3, enunciado4, explica1, explica2, explica3, explica4, feedback, opcion3, opcion4, unidadEj2 } from './textos.js';

// ─── Campo decimal ───────────────────────────────────────────────────────────────────────

/** Lo que teclea el alumno a Decimal: admite coma o punto en los dos idiomas y espacios de millares. */
const leerDec = texto => deTexto(String(texto).trim().replace(/[\s  ]+/g, ''));

function campoDecimal(contenedor, { nombre, alCambiar, alEnviar }) {
  const campo = document.createElement('input');
  campo.type = 'text';
  campo.inputMode = 'decimal';
  campo.className = 'campo-numero campo-numero--decimal';
  campo.autocomplete = 'off';
  campo.spellcheck = false;
  campo.setAttribute('autocapitalize', 'off');
  campo.setAttribute('enterkeyhint', 'done');
  campo.style.setProperty('--cifras', 7);
  campo.setAttribute('aria-label', nombre);
  const valor = () => leerDec(campo.value);
  campo.addEventListener('input', () => {
    const malo = campo.value.trim() !== '' && valor() === null;
    campo.classList.toggle('campo-numero--malo', malo);
    campo.setAttribute('aria-invalid', String(malo));
    alCambiar();
  });
  campo.addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    alEnviar();
  });
  contenedor.append(campo);
  return { elemento: campo, valor, bloquear() { campo.disabled = true; } };
}

/** Un campo decimal con «Comprobar» (ejercicios 1 y 2); `sufijo(it, api)` es el texto que va detrás (unidad o %). */
function montarDecimal({ ej, enunciado, explica, esAcierto, errorDe, sufijo = () => '' }) {
  return (contenedor, it, api) => {
    contenedor.innerHTML = `${enunciado(it, api)}
      <div class="fila-campo"><div class="campo"></div><span class="sufijo">${api.esc(sufijo(it, api))}</span></div>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => { boton.disabled = campo.valor() === null || api.respondido(); };
    const comprobar = () => {
      const v = campo.valor();
      if (api.respondido() || v === null) return;
      campo.bloquear();
      boton.hidden = true;
      const acierto = esAcierto(it, v);
      const escrito = aTexto(v, api.idioma);
      api.responder({
        acierto,
        html: textos => (acierto ? explica(it, textos) : feedback(ej, it, escrito, textos)),
        espera: 2500,
        ...(acierto ? {} : { error: errorDe(it, v), respuesta: escrito }),
      });
    };
    const campo = campoDecimal(contenedor.querySelector('.campo'), { nombre: api.tt(TX[`ej${ej}`].campo), alCambiar: actualizar, alEnviar: comprobar });
    boton.addEventListener('click', comprobar);
  };
}

const montar1 = montarDecimal({ ej: 1, enunciado: enunciado1, explica: explica1, esAcierto: esAciertoEj1, errorDe: errorEj1 });
const montar2 = montarDecimal({
  ej: 2, enunciado: enunciado2, explica: explica2, esAcierto: esAciertoEj2, errorDe: errorEj2,
  sufijo: (it, api) => (it.tipo === 'absoluto' ? unidadEj2(it.ctx, api.idioma) : '%'),
});

// ─── Ejercicios 3 y 4: elegir ────────────────────────────────────────────────────────────

/** Tarjetas para elegir: `texto(it, i, idioma)` es el de la opción i; `error(it, i)` su error con nombre. */
function montarElegir({ ej, enunciado, explica, correcta, texto, error }) {
  return (contenedor, it, api) => {
    contenedor.innerHTML = enunciado(it, api);
    const buena = correcta(it);
    const botones = elecciones(contenedor, {
      clase: 'elecciones elecciones--2',
      opciones: it.opciones.map((_, i) => ({ valor: i, html: api.esc(texto(it, i, api.idioma)) })),
      alElegir(elegida) {
        if (api.respondido()) return;
        botones.marcar([buena], elegida);
        const acierto = elegida === buena;
        const suya = texto(it, elegida, api.idioma);
        api.responder({
          acierto,
          html: textos => (acierto ? explica(it, textos) : feedback(ej, it, suya, textos)),
          espera: acierto ? 'boton' : 2500,
          ...(acierto ? {} : { error: error(it, elegida), respuesta: suya }),
        });
      },
    });
  };
}

const montar3 = montarElegir({ ej: 3, enunciado: enunciado3, explica: explica3, correcta: correctaEj3, texto: (it, i, idioma) => opcion3(it.opciones[i], idioma), error: errorEj3 });
const montar4 = montarElegir({ ej: 4, enunciado: enunciado4, explica: explica4, correcta: correctaEj4, texto: (it, i, idioma) => opcion4(it, it.opciones[i], idioma), error: errorEj4 });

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
  slug: '2e-aproximacion',
  ejercicios: [
    ejercicio(0, generarEj1, clave1, montar1, enunciado1, explica1),
    ejercicio(1, generarEj2, clave2, montar2, enunciado2, explica2),
    ejercicio(2, generarEj3, clave3, montar3, enunciado3, explica3),
    ejercicio(3, generarEj4, clave4, montar4, enunciado4, explica4),
  ],
});
