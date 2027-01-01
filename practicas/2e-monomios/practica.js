// Práctica de 2.º «Valor numérico y monomios» (ficha 57 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-monomios.test.js`.
// Ej. 1, 4 y 2 (coef./literal/grado): se teclea la respuesta. Ej. 2 (semejante): se elige. Ej. 3: se teclea o se pulsa «No se puede reducir».

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  generarEj1, generarEj2, generarEj3, generarEj4, clave1, clave2, clave3, clave4,
  error1, error2, error3, error4, leerNumeroEj, leerEj2, leerEj3, leerEj4, errorOpcion2, txt,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback,
} from './textos.js';

const textoDe = v => (typeof v === 'string' ? v : v.aTexto ? v.aTexto() : String(v));

function montarCampo({ enunciado, explica, leer, errorDe, conBoton = null }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-algebra">
        <input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <div class="botones-fila">
        <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>
        ${conBoton && it.kind !== 'semejante' ? `<button type="button" class="comprobar comprobar--otro" id="no-reduce">${tt(TX.comunes.no_se_reduce)}</button>` : ''}
      </div>`;
    const campo = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const otro = contenedor.querySelector('#no-reduce');
    const bloquear = () => { campo.disabled = true; boton.hidden = true; if (otro) otro.hidden = true; };
    const responder = (valor, suya) => {
      bloquear();
      const error = errorDe(it, valor);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    };
    const actualizar = () => {
      const texto = campo.value.trim();
      const r = texto === '' ? null : leer(texto, it);
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje ?? TX.comunes.numero_no_valido) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leer(campo.value.trim(), it);
      if (api.respondido() || !r.ok) return;
      responder(r.valor, textoDe(r.valor));
    };
    campo.addEventListener('input', actualizar);
    campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (otro) otro.addEventListener('click', () => { if (!api.respondido()) responder('no-se-puede', tt(TX.comunes.no_se_reduce)); });
    if (!api.respondido()) campo.focus({ preventScroll: true });
  };
}

function montarSemejante(contenedor, it, api) {
  const { idioma } = api;
  contenedor.innerHTML = enunciado2(it, idioma);
  const botones = elecciones(contenedor, {
    opciones: it.opciones.map((o, i) => ({ valor: i, html: `<span class="cuenta">${txt(o.m)}</span>` })),
    clase: 'elecciones elecciones--3',
    alElegir(i) {
      if (api.respondido()) return;
      botones.marcar([it.buena], i);
      const error = errorOpcion2(it, i);
      const suya = txt(it.opciones[i].m);
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica2(it, textos) : feedback(suya, explica2(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    },
  });
}

const montar2 = montarCampo({ enunciado: enunciado2, explica: explica2, leer: leerEj2, errorDe: error2 });
const montarEj2 = (contenedor, it, api) => (it.kind === 'semejante' ? montarSemejante(contenedor, it, api) : montar2(contenedor, it, api));

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-monomios',
  ejercicios: [
    { generar: generarEj1, clave: clave1, montar: montarCampo({ enunciado: enunciado1, explica: explica1, leer: texto => leerNumeroEj(texto), errorDe: error1 }), enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1' },
    { generar: generarEj2, clave: clave2, montar: montarEj2, enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2' },
    { generar: generarEj3, clave: clave3, montar: montarCampo({ enunciado: enunciado3, explica: explica3, leer: leerEj3, errorDe: error3, conBoton: true }), enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3' },
    { generar: generarEj4, clave: clave4, montar: montarCampo({ enunciado: enunciado4, explica: explica4, leer: leerEj4, errorDe: error4 }), enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4' },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
