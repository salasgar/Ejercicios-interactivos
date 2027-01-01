// Práctica de 2.º «Polinomios» (ficha 58 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-polinomios.test.js`.
// Ej. 1 a 4: un campo de texto (o un número). Ej. 5: dos casillas, el factor común y el paréntesis.

import { arrancar } from '../_comun/base.js';
import {
  generar1, clave1, generar2, clave2, generar3, clave3, generar4, clave4, generar5, clave5,
  leerReducido, leerNumeroEntero, leerCelda, leerFactor, leerParentesis, error1234, error5,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4,
  enunciado5, explica5, feedback,
} from './textos.js';

const NO_SE_HACERLO = TX.comunes.no_se_hacerlo;

const lector = it => {
  if (it.ej === 1 && it.kind === 'grado') return { leer: t => leerNumeroEntero(t), texto: v => String(v) };
  if (it.ej === 1 && it.kind === 'independiente') return { leer: t => leerNumeroEntero(t), texto: v => String(v) };
  if (it.ej === 4 && it.kind === 'celda') return { leer: t => leerCelda(t, it), texto: v => v.aTexto() };
  return { leer: t => leerReducido(t, it), texto: v => v.aTexto() };
};

function montarCampo({ enunciado, explica }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    const { leer, texto } = lector(it);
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
      const t = campo.value.trim();
      const r = t === '' ? null : leer(t);
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leer(campo.value);
      if (api.respondido() || !r.ok) return;
      campo.disabled = true;
      boton.hidden = true;
      const error = error1234(it, r.valor);
      const suya = texto(r.valor);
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

function montarFactor(contenedor, it, api) {
  const { tt, idioma } = api;
  const caja = (id, etiqueta) => `<input type="text" class="campo-casilla campo-casilla--ancha" id="${id}" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${api.esc(tt(etiqueta))}" aria-describedby="aviso">`;
  contenedor.innerHTML = `${enunciado5(it, idioma)}
    <div class="respuesta-casillas">${caja('factor', TX.comunes.casilla_factor)}<span class="paren">(</span>${caja('resto', TX.comunes.casilla_parentesis)}<span class="paren">)</span></div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const cf = contenedor.querySelector('#factor'), cr = contenedor.querySelector('#resto');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const leer = () => [
    cf.value.trim() === '' ? null : leerFactor(cf.value, it),
    cr.value.trim() === '' ? null : leerParentesis(cr.value, it),
  ];
  const actualizar = () => {
    const rs = leer();
    const malo = rs.find(r => r && !r.ok);
    [cf, cr].forEach((c, i) => {
      const m = Boolean(rs[i] && !rs[i].ok);
      c.classList.toggle('campo-numero--malo', m);
      c.setAttribute('aria-invalid', String(m));
    });
    aviso.textContent = malo ? tt(malo.mensaje) : '';
    boton.disabled = !rs.every(r => r && r.ok) || api.respondido();
  };
  const comprobar = () => {
    const rs = leer();
    if (api.respondido() || !rs.every(r => r && r.ok)) return;
    cf.disabled = true; cr.disabled = true;
    boton.hidden = true;
    const error = error5(it, rs[0].valor, rs[1].valor);
    const suya = `${rs[0].valor.aTexto()}(${rs[1].valor.aTexto()})`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica5(it, textos) : feedback(suya, explica5(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  [cf, cr].forEach((c, i) => {
    c.addEventListener('input', actualizar);
    c.addEventListener('keydown', ev => {
      if (ev.key !== 'Enter') return;
      if (!boton.disabled) comprobar();
      else if (i === 0) cr.focus();
    });
  });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) cf.focus({ preventScroll: true });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-polinomios',
  ejercicios: [
    { generar: generar1, clave: clave1, montar: montarCampo({ enunciado: enunciado1, explica: explica1 }), enunciado: enunciadoDe(enunciado1), explicacion: explica1, ej: 'ej1' },
    { generar: generar2, clave: clave2, montar: montarCampo({ enunciado: enunciado2, explica: explica2 }), enunciado: enunciadoDe(enunciado2), explicacion: explica2, ej: 'ej2' },
    { generar: generar3, clave: clave3, montar: montarCampo({ enunciado: enunciado3, explica: explica3 }), enunciado: enunciadoDe(enunciado3), explicacion: explica3, ej: 'ej3' },
    { generar: generar4, clave: clave4, montar: montarCampo({ enunciado: enunciado4, explica: explica4 }), enunciado: enunciadoDe(enunciado4), explicacion: explica4, ej: 'ej4' },
    { generar: generar5, clave: clave5, montar: montarFactor, enunciado: enunciadoDe(enunciado5), explicacion: explica5, ej: 'ej5' },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: NO_SE_HACERLO,
  })),
});
