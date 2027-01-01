// Práctica de 2.º «Patrones y algoritmos» (ficha 60 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-algoritmos-y-patrones.test.js`.
// Ej. 1: una casilla (fórmula en n o número). Ej. 2: una casilla con el resultado. Ej. 3: cuatro botones. Ej. 4: una casilla con un decimal.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, indiceBueno3, generar4, clave4, error4,
  leerTermino, leerNumeroCaja,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, textoCambio, enunciado4, explica4, feedback,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const AVISO_GENERICO = { es: 'No entiendo lo que has escrito.', en: 'I do not understand what you typed.' };

function montarCaja({ enunciado, explica, lector, errorDe, etiqueta, modo = () => 'decimal' }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-casillas"><span class="casilla-grupo"><label for="campo0">${etiqueta(it)}</label>
        <input type="text" class="campo-casilla campo-ancho" id="campo0" inputmode="${modo(it)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso"></span></div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo0');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const leer = () => (campo.value.trim() === '' ? null : lector(it)(campo.value));
    const actualizar = () => {
      const r = leer();
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje ?? AVISO_GENERICO) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leer();
      if (api.respondido() || !(r && r.ok)) return;
      const error = errorDe(it, r.valor);
      const suya = campo.value.trim();
      campo.disabled = true;
      boton.hidden = true;
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    };
    campo.addEventListener('input', actualizar);
    campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campo.focus({ preventScroll: true });
  };
}

function montarCambio(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = enunciado3(it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--4 elecciones--columna',
    opciones: it.opciones.map((o, i) => ({ valor: i, html: api.esc(textoCambio(o.mod, it, idioma)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      const error = error3(it, elegida);
      botones.marcar([indiceBueno3(it)], elegida);
      const suya = textoCambio(it.opciones[elegida].mod, it, idioma);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica3(it, textos) : feedback(suya, explica3(it, textos), textos, error)),
        espera: 'boton',
        ...(error === null ? {} : { error, respuesta: String(elegida) }),
      });
    },
  });
  void tt;
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-algoritmos-y-patrones',
  ejercicios: [
    {
      generar: generar1, clave: clave1, enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1',
      montar: montarCaja({
        enunciado: enunciado1, explica: explica1, errorDe: error1,
        lector: it => (it.modo === 'general' ? leerTermino : leerNumeroCaja),
        etiqueta: it => (it.modo === 'general' ? 'aₙ =' : `a${it.K} =`),
        modo: it => (it.modo === 'general' ? 'text' : 'decimal'),
      }),
    },
    {
      generar: generar2, clave: clave2, enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2',
      montar: montarCaja({ enunciado: enunciado2, explica: explica2, errorDe: error2, lector: () => leerNumeroCaja, etiqueta: () => 'x =' }),
    },
    { generar: generar3, clave: clave3, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3', montar: montarCambio },
    {
      generar: generar4, clave: clave4, enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4',
      montar: montarCaja({ enunciado: enunciado4, explica: explica4, errorDe: error4, lector: () => leerNumeroCaja, etiqueta: () => 'x ≈' }),
    },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
