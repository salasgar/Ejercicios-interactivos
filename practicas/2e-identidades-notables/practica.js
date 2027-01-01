// Práctica de 2.º «Identidades notables» (ficha 26 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-identidades-notables.test.js`.
// Ej. 1 y 2: se teclea el desarrollo. Ej. 3: se rellenan las casillas de (□ + □)² o de (□ + □)(□ − □).

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, error1, generar2, clave2, error2, generar3, clave3, error3,
  leerDesarrollo, leerCasilla, casillas3, solucion3,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

function montarDesarrollo({ enunciado, explica, errorDe }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-algebra">
        <input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const texto = campo.value.trim();
      const r = texto === '' ? null : leerDesarrollo(texto, it);
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leerDesarrollo(campo.value, it);
      if (api.respondido() || !r.ok) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = errorDe(it, r.valor);
      api.responder({
        acierto: error === null,
        html: textos => (error === null
          ? explica(it, textos)
          : feedback(r.valor.aTexto(), explica(it, textos), textos, error)),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: r.valor.aTexto() }),
      });
    };
    campo.addEventListener('input', actualizar);
    campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
    boton.addEventListener('click', comprobar);
    if (!api.respondido()) campo.focus({ preventScroll: true });
  };
}

function montarCasillas(contenedor, it, api) {
  const { tt, idioma } = api;
  const cuad = it.kind === 'cuadrado';
  const caja = (i, etiqueta) => `<input type="text" class="campo-casilla" data-i="${i}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(`${tt(TX.comunes.casilla)} ${etiqueta}`)}">`;
  const forma = cuad
    ? `<span class="paren">(</span>${caja(0, 1)}<span class="op">+</span>${caja(1, 2)}<span class="paren">)</span><sup class="cuadrado">2</sup>`
    : `<span class="paren">(</span>${caja(0, 1)}<span class="op">+</span>${caja(1, 2)}<span class="paren">)</span><span class="paren">(</span>${caja(2, 3)}<span class="op">−</span>${caja(3, 4)}<span class="paren">)</span>`;
  contenedor.innerHTML = `${enunciado3(it, idioma)}
    <div class="respuesta-casillas">${forma}</div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const campos = [...contenedor.querySelectorAll('.campo-casilla')];
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const leer = () => campos.map(c => (c.value.trim() === '' ? null : leerCasilla(c.value, it)));
  const actualizar = () => {
    const rs = leer();
    const malo = rs.find(r => r && !r.ok);
    campos.forEach((c, i) => {
      const m = rs[i] && !rs[i].ok;
      c.classList.toggle('campo-numero--malo', Boolean(m));
      c.setAttribute('aria-invalid', String(Boolean(m)));
    });
    aviso.textContent = malo ? tt(malo.mensaje) : '';
    boton.disabled = !rs.every(r => r && r.ok) || api.respondido();
  };
  const comprobar = () => {
    const rs = leer();
    if (api.respondido() || !rs.every(r => r && r.ok)) return;
    campos.forEach(c => { c.disabled = true; });
    boton.hidden = true;
    const error = error3(it, rs.map(r => r.valor));
    const suya = cuad ? `(${rs[0].valor.aTexto()} + ${rs[1].valor.aTexto()})²` : `(${rs[0].valor.aTexto()} + ${rs[1].valor.aTexto()})(${rs[2].valor.aTexto()} − ${rs[3].valor.aTexto()})`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica3(it, textos) : feedback(suya, explica3(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  campos.forEach((c, i) => {
    c.addEventListener('input', actualizar);
    c.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter') return;
      if (!boton.disabled) comprobar();
      else if (i < campos.length - 1) campos[i + 1].focus();
    });
  });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) campos[0].focus({ preventScroll: true });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-identidades-notables',
  ejercicios: [
    { generar: generar1, clave: clave1, montar: montarDesarrollo({ enunciado: enunciado1, explica: explica1, errorDe: error1 }), enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1' },
    { generar: generar2, clave: clave2, montar: montarDesarrollo({ enunciado: enunciado2, explica: explica2, errorDe: error2 }), enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2' },
    { generar: generar3, clave: clave3, montar: montarCasillas, enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3' },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
