// Práctica de 2.º «Sistemas gráficos» (ficha 32 del reparto P2E): la interfaz y la llamada a `arrancar`.
// La lógica está en `logica.js`, pura y probada en `tests/practicas-2e-sistema-grafico.test.js`.
// Ej. 1: se tocan dos puntos de la recta o se teclea el hueco de la tabla. Ej. 2: se toca el punto de corte. Ej. 3: tres botones.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import { activarPlano, parATexto } from '../_comun/graficas.js';
import {
  generar1, clave1, error1Tabla, error1Recta, leerValor, figura1, solucion1Recta,
  generar2, clave2, error2, figura2,
  generar3, clave3, error3, correcta3, figura3, TIPOS3,
} from './logica.js';
import { TX, TIPOS, enunciado1, explica1, enunciado2, explica2, enunciado3, explica3, feedback } from './textos.js';

const AVISO_MAL = TX.comunes.no_entiendo;

function montarTabla(contenedor, it, api) {
  const { tt, idioma } = api;
  contenedor.innerHTML = `${enunciado1(it, idioma)}
    <div class="respuesta-algebra">
      <label class="unidad" for="campo">y =</label>
      <input type="text" class="campo-algebra" id="campo" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="aviso">
    </div>
    <p class="aviso-lectura" id="aviso" role="status" aria-live="polite"></p>
    <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
  const campo = contenedor.querySelector('#campo');
  const aviso = contenedor.querySelector('#aviso');
  const boton = contenedor.querySelector('.comprobar');
  const actualizar = () => {
    const texto = campo.value.trim();
    const r = texto === '' ? null : leerValor(texto);
    const malo = r !== null && !r.ok;
    campo.classList.toggle('campo-numero--malo', malo);
    campo.setAttribute('aria-invalid', String(malo));
    aviso.textContent = malo ? tt(r.mensaje ?? AVISO_MAL) : '';
    boton.disabled = !(r && r.ok) || api.respondido();
  };
  const comprobar = () => {
    const r = leerValor(campo.value);
    if (api.respondido() || !r.ok) return;
    campo.disabled = true;
    boton.hidden = true;
    const error = error1Tabla(it, r.valor);
    const suya = `y = ${r.valor < 0 ? '−' : ''}${Math.abs(r.valor)}`;
    api.responder({
      acierto: error === null,
      html: textos => (error === null ? explica1(it, textos) : feedback(suya, explica1(it, textos), textos, error)),
      espera: 2800,
      ...(error === null ? {} : { error, respuesta: suya }),
    });
  };
  campo.addEventListener('input', actualizar);
  campo.addEventListener('keydown', ev => { if (ev.key === 'Enter') comprobar(); });
  boton.addEventListener('click', comprobar);
  if (!api.respondido()) campo.focus({ preventScroll: true });
}

/** Un plano en el que se tocan `max` puntos; `evaluar(puntos)` → { error, buenos, malos }. */
function montarPlano({ enunciado, explica, figura, max, aviso, evaluar }) {
  return (contenedor, it, api) => {
    const { idioma } = api;
    const fig = figura(it, idioma);
    contenedor.innerHTML = `${enunciado(it, idioma)}
      <div class="figura-plano">${fig.svg}</div>
      <p class="aviso-lectura" role="status" aria-live="polite">${api.tt(aviso)}</p>
      <button type="button" class="comprobar" disabled>${api.t.comprobar}</button>`;
    const svg = contenedor.querySelector('svg');
    const boton = contenedor.querySelector('.comprobar');
    const avisoEl = contenedor.querySelector('.aviso-lectura');
    const entero = v => (typeof v === 'number' ? v : v.num / v.den);
    const puntos = () => (max === 1 ? [activo.obtener()].filter(Boolean) : activo.obtener()).map(p => p.map(entero));
    const activo = activarPlano(svg, fig.marco, {
      modo: max === 1 ? 'punto' : 'puntos', max, idioma,
      alCambiar: () => { boton.disabled = api.respondido() || puntos().length < max; avisoEl.textContent = ''; },
      alElegir: () => {},
    });
    const comprobar = () => {
      const ps = puntos();
      if (api.respondido() || ps.length < max) return;
      boton.hidden = true;
      activo.bloquear();
      const { error, buenos, malos } = evaluar(it, ps);
      buenos.forEach(p => activo.marcar(p, 'bien'));
      malos.forEach(p => activo.marcar(p, 'mal'));
      const suya = ps.map(p => parATexto(p, idioma)).join('  ');
      api.responder({
        acierto: error === null,
        html: textos => (error === null ? explica(it, textos) : feedback(suya, explica(it, textos), textos, error, { puntos: true })),
        espera: 2800,
        ...(error === null ? {} : { error, respuesta: suya }),
      });
    };
    boton.addEventListener('click', comprobar);
    svg.addEventListener('keydown', ev => { if (ev.key === 'Enter' && puntos().length >= max) comprobar(); });
  };
}

const montarRecta = montarPlano({
  enunciado: enunciado1, explica: explica1, figura: figura1, max: 2, aviso: TX.comunes.aviso_puntos,
  evaluar(it, ps) {
    const error = error1Recta(it, ps);
    const linea = solucion1Recta(it).map(String);
    const bien = p => linea.includes(String(p));
    return { error, buenos: error === null ? ps : ps.filter(bien), malos: error === null ? [] : ps.filter(p => !bien(p)) };
  },
});
const montarCorte = montarPlano({
  enunciado: enunciado2, explica: explica2, figura: figura2, max: 1, aviso: TX.comunes.aviso_punto,
  evaluar(it, ps) {
    const error = error2(it, ps[0]);
    return { error, buenos: error === null ? ps : [it.corte], malos: error === null ? [] : ps };
  },
});

function montarCuantas(contenedor, it, api) {
  const { idioma } = api;
  const grafica = it.variante === 'grafica';
  contenedor.innerHTML = `${enunciado3(it, idioma)}${grafica ? `<div class="figura-plano">${figura3(it, idioma).svg}</div>` : ''}`;
  const buena = TIPOS3.indexOf(correcta3(it));
  const botones = elecciones(contenedor, {
    clase: 'elecciones elecciones--tipos',
    opciones: TIPOS3.map((t, i) => ({ valor: i, html: api.esc(api.tt(TIPOS[t].boton)) })),
    alElegir(elegida) {
      if (api.respondido()) return;
      botones.marcar([buena], elegida);
      const suya = TIPOS3[elegida];
      if (elegida === buena) return api.responder({ acierto: true, html: textos => explica3(it, textos), espera: 'boton' });
      const error = error3(it, suya);
      api.responder({
        acierto: false,
        error,
        respuesta: suya,
        html: textos => feedback(textos.tt(TIPOS[suya].boton), explica3(it, textos), textos, error, { eleccion: true }),
        espera: 'boton',
      });
    },
  });
}

const enunciadoDe = f => (it, { idioma }) => f(it, idioma);

arrancar({
  slug: '2e-sistema-grafico',
  ejercicios: [
    {
      generar: generar1, clave: clave1, ej: 'ej1', explicacion: explica1,
      enunciado: (it, { idioma }) => enunciado1(it, idioma),
      montar: (c, it, api) => (it.variante === 'recta' ? montarRecta(c, it, api) : montarTabla(c, it, api)),
    },
    { generar: generar2, clave: clave2, ej: 'ej2', explicacion: explica2, enunciado: enunciadoDe(enunciado2), montar: montarCorte },
    { generar: generar3, clave: clave3, ej: 'ej3', explicacion: explica3, enunciado: enunciadoDe(enunciado3), montar: montarCuantas },
  ].map(({ ej, ...def }, i) => ({
    nombre: TX.ejercicios[i].nombre,
    detalle: TX.ejercicios[i].detalle,
    introduccion: TX[ej].introduccion,
    ...def,
    noLoSe: TX.comunes.no_se_hacerlo,
  })),
});
