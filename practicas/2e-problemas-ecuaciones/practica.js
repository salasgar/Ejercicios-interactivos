// Práctica de 2.º «Problemas con ecuaciones» (ficha 28 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-problemas-ecuaciones.test.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { MENSAJES } from '../_comun/polinomios.js';
import {
  generar1, clave1, error1, errorEc1, opciones1, generar2, clave2, error2, generar3, clave3, error3, correcta3,
  generar4, clave4, error4, correcta4, leerValor, frTexto, OPCIONES_3,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback,
  TXT3, LETRAS, textoOpcion4,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

function montarNumero({ enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-algebra">
        <input type="text" class="campo-algebra" id="campo" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(TX.comunes.numero))}" aria-describedby="aviso">
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const texto = campo.value.trim();
      const v = texto === '' ? null : leerValor(texto);
      const malo = texto !== '' && v === null;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(MENSAJES['no-es-numero']) : '';
      boton.disabled = v === null || api.respondido();
    };
    const comprobar = () => {
      const v = leerValor(campo.value);
      if (api.respondido() || v === null) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, v);
      const suya = frTexto(v);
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

/** Botones de elegir: `opciones` = [{ valor, html, suya }]; `errorDe(valor)` da el error o null; `buena` = valor correcto. */
function montarElegir({ enunciado, explica, opcionesDe, buenaDe, errorDe }) {
  return (contenedor, it, api) => {
    const { idioma } = api;
    contenedor.innerHTML = enunciado(it, idioma);
    const opciones = opcionesDe(it, api);
    const botones = elecciones(contenedor, {
      clase: 'elecciones elecciones--texto',
      opciones: opciones.map(({ valor, html }) => ({ valor, html })),
      alElegir(valor) {
        if (api.respondido()) return;
        const error = errorDe(it, valor);
        const suya = opciones.find(o => String(o.valor) === String(valor)).suya;
        botones.marcar([buenaDe(it)], valor);
        api.responder({
          acierto: error === null,
          html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
          espera: 3200,
          ...(error === null ? {} : { error, respuesta: suya }),
        });
      },
    });
  };
}

const montar1 = (contenedor, it, api) => {
  if (it.modo === 'numero') return montarNumero({ enunciado: enunciado1, explica: explica1, errorDe: error1 })(contenedor, it, api);
  return montarElegir({
    enunciado: enunciado1,
    explica: explica1,
    opcionesDe: i => opciones1(i).map(o => ({ valor: o.id, html: `<span class="cuenta">${o.eq.t}</span>`, suya: o.eq.t })),
    buenaDe: () => 'buena',
    errorDe: errorEc1,
  })(contenedor, it, api);
};

const montar3 = montarElegir({
  enunciado: enunciado3,
  explica: explica3,
  opcionesDe: (it, { tt, esc }) => OPCIONES_3.map(id => ({ valor: id, html: esc(tt(TXT3[id])), suya: tt(TXT3[id]) })),
  buenaDe: correcta3,
  errorDe: error3,
});

const montar4 = montarElegir({
  enunciado: enunciado4,
  explica: explica4,
  opcionesDe: (it, { idioma, esc }) => it.opciones.map((o, i) => ({ valor: i, html: `<strong>${LETRAS[i]}</strong> ${esc(textoOpcion4(o, idioma))}`, suya: LETRAS[i] })),
  buenaDe: correcta4,
  errorDe: (it, i) => error4(it, Number(i)),
});

arrancar({
  slug: '2e-problemas-ecuaciones',
  ejercicios: [
    { generar: generar1, clave: clave1, montar: montar1, enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1' },
    { generar: generar2, clave: clave2, montar: montarNumero({ enunciado: enunciado2, explica: explica2, errorDe: error2 }), enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2' },
    { generar: generar3, clave: clave3, montar: montar3, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3' },
    { generar: generar4, clave: clave4, montar: montar4, enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4' },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
