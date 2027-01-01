// Práctica de 2.º «Coordenadas y funciones» (ficha 34 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-coordenadas.test.js`.
// Ej. 1: tocar un punto o teclear sus coordenadas. Ej. 2: sí/no sobre una gráfica o elegir una de cuatro tablas.
// Ej. 3: elegir variable o unidad. Ej. 4: teclear el hueco de la tabla.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano } from '../_comun/graficas.js';
import {
  generar1, clave1, error1, leerPunto, figura1, puntoTexto,
  generar2, clave2, error2, correcta2, figura2,
  generar3, clave3, error3, correcta3, opciones3, unidadTexto, etiqueta,
  generar4, clave4, error4, leerValor, numeroTexto,
} from './logica.js';
import {
  TX, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, enunciado4, explica4, feedback, tablaHtml,
} from './textos.js';

/** Un campo de texto con «Comprobar»: `leer(texto)` → { ok, mensaje, … }; `evaluar(r)` → { error, suya }. */
function montarCampo({ enunciado, explica, leer, evaluar, rotulo, ayuda }) {
  return (contenedor, it, api) => {
    const { tt, idioma } = api;
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="respuesta-algebra">
        ${rotulo ? `<label class="unidad" for="campo">${rotulo}</label>` : ''}
        <input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso" ${ayuda ? `aria-label="${api.esc(tt(ayuda))}"` : ''}>
      </div>
      <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const campo = contenedor.querySelector('#campo');
    const aviso = contenedor.querySelector('#aviso');
    const boton = contenedor.querySelector('.comprobar');
    const actualizar = () => {
      const texto = campo.value.trim();
      const r = texto === '' ? null : leer(texto);
      const malo = r !== null && !r.ok;
      campo.classList.toggle('campo-numero--malo', malo);
      campo.setAttribute('aria-invalid', String(malo));
      aviso.textContent = malo ? tt(r.mensaje ?? TX.comunes.no_entiendo) : '';
      boton.disabled = !(r && r.ok) || api.respondido();
    };
    const comprobar = () => {
      const r = leer(campo.value);
      if (api.respondido() || !r.ok) return;
      campo.disabled = true;
      boton.hidden = true;
      const { error, suya } = evaluar(it, r, idioma);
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

const montarLeer = montarCampo({
  enunciado: (it, idioma) => `${enunciado1(it, idioma)}<div class="figura-plano">${figura1(it, idioma).svg}</div>`,
  explica: explica1,
  leer: leerPunto,
  evaluar: (it, r, idioma) => ({ error: error1(it, r.punto), suya: puntoTexto(r.punto, idioma) }),
});
const montarHueco = montarCampo({
  enunciado: enunciado4,
  explica: explica4,
  leer: leerValor,
  rotulo: 'y =',
  evaluar: (it, r) => ({ error: error4(it, r.valor), suya: `y = ${numeroTexto(r.valor)}` }),
});

function montarTocar(contenedor, it, api) {
  const { idioma } = api;
  const fig = figura1(it, idioma);
  contenedor.innerHTML = `${enunciado1(it, idioma)}
    <div class="figura-plano">${fig.svg}</div>
    <p class="aviso-lectura" role="status" aria-live="polite">${api.tt(TX.comunes.aviso_punto)}</p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const svg = contenedor.querySelector('svg');
  const boton = contenedor.querySelector('.comprobar');
  const avisoEl = contenedor.querySelector('.aviso-lectura');
  const entero = v => (typeof v === 'number' ? v : v.num / v.den);
  const punto = () => { const p = activo.obtener(); return p ? p.map(entero) : null; };
  const activo = activarPlano(svg, fig.marco, {
    modo: 'punto', max: 1, idioma,
    alCambiar: () => { boton.disabled = api.respondido() || !punto(); avisoEl.textContent = ''; },
    alElegir: () => {},
  });
  const comprobar = () => {
    const p = punto();
    if (api.respondido() || !p) return;
    boton.hidden = true;
    activo.bloquear();
    const error = error1(it, p);
    activo.marcar(error === null ? p : it.punto, 'bien');
    if (error !== null) activo.marcar(p, 'mal');
    const suya = puntoTexto(p, idioma);
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica1(it, textos) : feedback(suya, explica1(it, textos), textos, error, { puntos: true })),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  boton.addEventListener('click', comprobar);
  svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' && punto()) comprobar(); });
}

/** Botones de elección: `opts` = [{ valor, html, texto }]; `buena` es el valor correcto; `error(it, valor)`. */
function montarBotones({ contenedor, it, api, opts, buena, error, explica, clase }) {
  const botones = elecciones(contenedor, {
    clase,
    opciones: opts.map(o => ({ valor: o.valor, html: o.html })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica(it, textos), espera: 'boton' });
      const id = error(it, elegida);
      const suya = opts.find(o => o.valor === elegida).texto(api.idioma);
      api.responder({
        acierto: false, error: id, respuesta: suya,
        html: textos => feedback(suya, explica(it, textos), textos, id, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

function montarFuncion(contenedor, it, api) {
  const { idioma, esc, tt } = api;
  if (it.variante === 'grafica') {
    contenedor.innerHTML = `${enunciado2(it, idioma)}<div class="figura-plano">${figura2(it, idioma).svg}</div>`;
    const opts = ['si', 'no'].map(v => ({ valor: v, html: esc(tt(TX.comunes[v])), texto: () => tt(TX.comunes[v]) }));
    return montarBotones({ contenedor, it, api, opts, buena: correcta2(it), error: error2, explica: explica2, clase: 'elecciones elecciones--sino' });
  }
  contenedor.innerHTML = enunciado2(it, idioma);
  const opts = it.opciones.map((t, i) => ({
    valor: i,
    html: `<span class="rotulo-tabla">${esc(tt(TX.comunes.tabla))} ${i + 1}</span>${tablaHtml(t, 'tabla-valores tabla-opcion')}`,
    texto: () => `${tt(TX.comunes.tabla)} ${i + 1}`,
  }));
  montarBotones({ contenedor, it, api, opts, buena: it.correcta, error: error2, explica: explica2, clase: 'elecciones elecciones--tablas' });
}

function montarVariables(contenedor, it, api) {
  const { idioma, esc, tt } = api;
  contenedor.innerHTML = enunciado3(it, idioma);
  if (it.variante === 'variable') {
    const opts = opciones3(it).map(o => ({ valor: o.valor, html: esc(etiqueta(o.variable, idioma)), texto: () => etiqueta(o.variable, idioma) }));
    return montarBotones({ contenedor, it, api, opts, buena: correcta3(it), error: error3, explica: explica3, clase: 'elecciones elecciones--unidades' });
  }
  const opts = it.unidades.map((u, i) => ({ valor: i, html: esc(unidadTexto(u, idioma)), texto: () => unidadTexto(u, idioma) }));
  montarBotones({ contenedor, it, api, opts, buena: it.correcta, error: error3, explica: explica3, clase: 'elecciones elecciones--unidades' });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-coordenadas',
  ejercicios: [
    {
      generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1, enunciado: enunciadoDe(enunciado1),
      montar: (c, it, api) => (it.variante === 'tocar' ? montarTocar(c, it, api) : montarLeer(c, it, api)),
    },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarFuncion },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarVariables },
    { generar: generar4, clave: clave4, ej: 'ej4', explicacion: explica4, enunciado: enunciadoDe(enunciado4), montar: montarHueco },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
