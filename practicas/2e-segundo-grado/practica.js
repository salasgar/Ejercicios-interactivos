// Práctica de 2.º «Ecuaciones de segundo grado» (ficha 29 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-segundo-grado.test.js`.
// Ej. 1: tres casillas (a, b, c). Ej. 2, 3 y 4: dos casillas con las soluciones (la segunda puede quedar vacía);
// en el ej. 2 hay además un botón «No tiene solución».

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3, generar4, clave4, error4, leerNumeroCaja,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;
const AVISO_GENERICO = { es: 'No entiendo lo que has escrito.', en: 'I do not understand what you typed.' };

const caja = (id, etiqueta, descripcion) => `<span class="casilla-grupo"><label for="${id}">${etiqueta}</label>
  <input type="text" class="campo-casilla" id="${id}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="${descripcion}"></span>`;

/** `etiquetas`: rótulo de cada casilla; `obligatorias`: cuántas hay que rellenar (las demás, opcionales). */
function montarCasillas({ enunciado, explica, errorDe, etiquetas, obligatorias, sinSolucion = false, respuestaTexto }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-casillas">${etiquetas.map((e, i) => caja(`campo${i}`, e, 'aviso')).join('')}</div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      ${sinSolucion ? `<button type="button" class="sin-solucion">${api.esc(tt(TX.comunes.sin_solucion))}</button>` : ''}
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campos = etiquetas.map((_, i) => contenedor.querySelector(`#campo${i}`));
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const botonNinguna = contenedor.querySelector('.sin-solucion');
    const leer = () => campos.map(c => (c.value.trim() === '' ? null : leerNumeroCaja(c.value)));
    const listo = lecturas => lecturas.every((r, i) => (r === null ? i >= obligatorias : r.ok));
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
    const terminar = (acierto, error, suya) => {
      campos.forEach(c => { c.disabled = true; });
      boton.hidden = true;
      if (botonNinguna) botonNinguna.disabled = true;
      api.responder({
        acierto,
        html: textos => (acierto ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error)),
        espera: 2800,
        ...(acierto ? {} : { error, respuesta: suya }),
      });
    };
    const comprobar = () => {
      const lecturas = leer();
      if (api.respondido() || !listo(lecturas)) return;
      const valores = lecturas.filter(Boolean).map(r => r.valor);
      const error = errorDe(it, valores);
      terminar(error === null, error, respuestaTexto(campos.map(c => c.value.trim()).filter(Boolean)));
    };
    campos.forEach(c => {
      c.addEventListener('input', actualizar);
      c.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    });
    boton.addEventListener('click', comprobar);
    if (botonNinguna) {
      botonNinguna.addEventListener('click', () => {
        if (api.respondido()) return;
        const error = errorDe(it, []);
        terminar(error === null, error, tt(TX.comunes.sin_solucion));
      });
    }
    if (!api.respondido()) campos[0].focus({ preventScroll: true });
  };
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);
const soluciones = etiquetas => ({ etiquetas, obligatorias: 1, respuestaTexto: valores => valores.map((v, i) => `x${i + 1} = ${v}`).join(', ') });

arrancar({
  slug: '2e-segundo-grado',
  ejercicios: [
    {
      generar: generar1, clave: clave1, enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1',
      montar: montarCasillas({ enunciado: enunciado1, explica: explica1, errorDe: (it, valores) => error1(it, valores), etiquetas: ['a =', 'b =', 'c ='], obligatorias: 3, respuestaTexto: v => `a = ${v[0]}, b = ${v[1]}, c = ${v[2]}` }),
    },
    {
      generar: generar2, clave: clave2, enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2',
      montar: montarCasillas({ enunciado: enunciado2, explica: explica2, errorDe: error2, sinSolucion: true, ...soluciones(['x₁ =', 'x₂ =']) }),
    },
    {
      generar: generar3, clave: clave3, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3',
      montar: montarCasillas({ enunciado: enunciado3, explica: explica3, errorDe: error3, ...soluciones(['x₁ =', 'x₂ =']) }),
    },
    {
      generar: generar4, clave: clave4, enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4',
      montar: montarCasillas({ enunciado: enunciado4, explica: explica4, errorDe: error4, ...soluciones(['x₁ =', 'x₂ =']) }),
    },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
