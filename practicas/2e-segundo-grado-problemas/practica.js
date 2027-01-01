// Práctica de 2.º «Más segundo grado» (ficha 59 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-segundo-grado-problemas.test.js`.
// Ej. 1: tres botones (ninguna, una, dos). Ej. 2: dos casillas con las soluciones. Ej. 3: una casilla con la solución que vale.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, CANTIDADES, leerNumeroCaja, CONTEXTOS,
} from './logica.js';
import {
  TX, ETIQUETA_N, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const AVISO_GENERICO = { es: 'No entiendo lo que has escrito.', en: 'I do not understand what you typed.' };

function montarCantidad(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = enunciado1(it, idioma);
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--3 elecciones--fila',
    opciones: CANTIDADES.map(c => ({ valor: c, html: api.esc(tt(ETIQUETA_N[c])) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      const error = error1(it, elegida);
      botones.marcar(error === null ? [elegida] : [CANTIDADES.find(c => error1(it, c) === null)], elegida);
      const suya = tt(ETIQUETA_N[elegida]);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica1(it, textos) : feedback(suya, explica1(it, textos), textos, error)),
        espera: 'boton',
        ...(error === null ? {} : { error, respuesta: String(elegida) }),
      });
    },
  });
}

const caja = (id, etiqueta, sufijo) => `<span class="casilla-grupo"><label for="${id}">${etiqueta}</label>
  <input type="text" class="campo-casilla" id="${id}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">${sufijo ? `<span class="unidad">${sufijo}</span>` : ''}</span>`;

/** `etiquetas`: rótulo de cada casilla; todas obligatorias. */
function montarCasillas({ enunciado, explica, errorDe, etiquetas, respuestaTexto, sufijo = () => '' }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-casillas">${etiquetas.map((e, i) => caja(`campo${i}`, e, sufijo(it))).join('')}</div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campos = etiquetas.map((_, i) => contenedor.querySelector(`#campo${i}`));
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const leer = () => campos.map(c => (c.value.trim() === '' ? null : leerNumeroCaja(c.value)));
    const listo = lecturas => lecturas.every(r => r && r.ok);
    const actualizar = () => {
      const lecturas = leer();
      const malo = lecturas.find(r => r && !r.ok);
      campos.forEach((c, i) => {
        const m = lecturas[i] !== null && !lecturas[i].ok;
        c.classList.toggle('campo-numero--malo', m);
        c.setAttribute('aria-invalid', String(m));
      });
      aviso.textContent = malo ? tt(malo.mensaje ?? AVISO_GENERICO) : '';
      boton.disabled = !listo(lecturas) || api.respondido();
    };
    const comprobar = () => {
      const lecturas = leer();
      if (api.respondido() || !listo(lecturas)) return;
      const error = errorDe(it, lecturas.map(r => r.valor));
      const suya = respuestaTexto(campos.map(c => c.value.trim()));
      campos.forEach(c => { c.disabled = true; });
      boton.hidden = true;
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    };
    campos.forEach(c => {
      c.addEventListener('input', actualizar);
      c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campos[0].focus({ preventScroll: true });
  };
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-segundo-grado-problemas',
  ejercicios: [
    { generar: generar1, clave: clave1, enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1', montar: montarCantidad },
    {
      generar: generar2, clave: clave2, enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2',
      montar: montarCasillas({ enunciado: enunciado2, explica: explica2, errorDe: error2, etiquetas: ['x₁ =', 'x₂ ='], respuestaTexto: v => v.map((x, i) => `x${i + 1} = ${x}`).join(', ') }),
    },
    {
      generar: generar3, clave: clave3, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3',
      montar: montarCasillas({ enunciado: enunciado3, explica: explica3, errorDe: (it, v) => error3(it, v[0]), etiquetas: ['x ='], respuestaTexto: v => `x = ${v[0]}`, sufijo: it => CONTEXTOS[it.ctx].unidad }),
    },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
