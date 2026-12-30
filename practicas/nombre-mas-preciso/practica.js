// «El nombre más preciso» (PU2, tarea 265). Cuatro ejercicios de la unidad 8 (U8-4C-12):
//   1. Por sus marcas          una figura y cuatro nombres
//   2. Por sus propiedades     una descripción y cuatro nombres
//   3. ¿Verdadero o falso?     una frase de inclusión
//   4. ¿Qué nombres le valen?  marcar todos los nombres que valen
//   5. ¿Se puede construir?    tres tiras: triángulo, plano o no se cierra (U8-4C-09; tarea 293)
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  CLASES, CASILLAS, generarMarcas, claveMarcas, errorDeNombre, generarPropiedades, clavePropiedades, generarVF, claveVF,
  verdaderaVF, errorVF, generarSeleccion, claveSeleccion, valen, errorSeleccion,
  CASOS_TRIO, generarTrio, claveTrio, buenaTrio, errorTrio,
} from './logica.js';
import {
  TX, INTRO, nombreDe, enunciadoMarcas, explicaMarcas, feedbackMarcas, enunciadoPropiedades, explicaPropiedades,
  feedbackPropiedades, enunciadoVF, explicaVF, feedbackVF, enunciadoSeleccion, explicaSeleccion, feedbackSeleccion,
  enunciadoTrio, explicaTrio, feedbackTrio,
} from './textos.js';

const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);

function montarNombre(enunciado, explica, feedback) {
  return (contenedor, item, api) => {
    contenedor.innerHTML = enunciado(item, api.idioma);
    const botones = elecciones(contenedor, {
      opciones: CLASES.map(c => ({ valor: c, html: mayus(nombreDe(c, api.idioma)) })),
      alElegir(c) {
        if (api.respondido()) return;
        botones.marcar([item.clase], c);
        if (c === item.clase) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explica(item, idioma) });
        api.responder({
          acierto: false, espera: 'boton', error: errorDeNombre(item.clase, c), respuesta: nombreDe(c, 'es'),
          html: ({ idioma }) => feedback(item, c, idioma),
        });
      },
    });
  };
}

function montarVF(contenedor, item, api) {
  contenedor.innerHTML = enunciadoVF(item, api.idioma);
  const botones = elecciones(contenedor, {
    clase: 'si-no',
    opciones: [{ valor: true, html: api.tt(TX.vf.verdadero) }, { valor: false, html: api.tt(TX.vf.falso) }],
    alElegir(v) {
      if (api.respondido()) return;
      botones.marcar([verdaderaVF(item)], v);
      const error = errorVF(item, v);
      if (error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaVF(item, idioma) });
      api.responder({ acierto: false, espera: 'boton', error, respuesta: v ? 'verdadero' : 'falso', html: ({ idioma }) => feedbackVF(item, v, idioma) });
    },
  });
}

function montarSeleccion(contenedor, item, api) {
  contenedor.innerHTML = enunciadoSeleccion(item, api.idioma);
  const caja = document.createElement('div');
  caja.className = 'elecciones elecciones--4';
  caja.setAttribute('role', 'group');
  caja.setAttribute('aria-label', api.tt(TX.seleccion.grupo));
  caja.innerHTML = CASILLAS.map(c => `<button type="button" class="eleccion" data-c="${c}" aria-pressed="false">${mayus(nombreDe(c, api.idioma))}</button>`).join('');
  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'comprobar';
  boton.disabled = true;
  boton.textContent = api.t.comprobar;
  contenedor.append(caja, boton);
  const casillas = [...caja.querySelectorAll('.eleccion')];
  const marcados = () => casillas.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.c);
  casillas.forEach(b => b.addEventListener('click', () => {
    if (api.respondido()) return;
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.classList.toggle('eleccion--marcada', on);
    boton.disabled = marcados().length === 0;
  }));
  boton.addEventListener('click', () => {
    if (api.respondido()) return;
    const sel = marcados();
    if (!sel.length) return;
    const buenos = valen(item.clase);
    casillas.forEach(b => {
      const c = b.dataset.c;
      b.disabled = true;
      if (sel.includes(c) && buenos.includes(c)) b.classList.add('eleccion--correcta');
      else if (sel.includes(c)) b.classList.add('eleccion--mal');
      else if (buenos.includes(c)) b.classList.add('eleccion--falta');
    });
    boton.hidden = true;
    const error = errorSeleccion(item.clase, sel);
    if (error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaSeleccion(item, idioma) });
    api.responder({ acierto: false, espera: 'boton', error, respuesta: sel.join(', '), html: ({ idioma }) => feedbackSeleccion(item, sel, idioma) });
  });
}

function montarTrio(contenedor, item, api) {
  contenedor.innerHTML = enunciadoTrio(item, api.idioma);
  const botones = elecciones(contenedor, {
    opciones: CASOS_TRIO.map(c => ({ valor: c, html: api.tt(TX.trio[c]) })),
    alElegir(c) {
      if (api.respondido()) return;
      const buena = buenaTrio(item);
      botones.marcar([buena], c);
      if (c === buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaTrio(item, idioma) });
      const error = errorTrio(item, c);
      api.responder({ acierto: false, espera: 'boton', error, respuesta: TX.trio[c].es, html: ({ idioma }) => feedbackTrio(item, c, error, idioma) });
    },
  });
}

arrancar({
  slug: 'nombre-mas-preciso',
  ejercicios: [
    {
      nombre: TX.marcas.nombre, detalle: TX.marcas.detalle, introduccion: INTRO.marcas,
      generar: generarMarcas, clave: claveMarcas,
      montar: montarNombre(enunciadoMarcas, explicaMarcas, feedbackMarcas), enunciado: (item, { idioma }) => enunciadoMarcas(item, idioma),
      explicacion: (item, { idioma }) => explicaMarcas(item, idioma),
    },
    {
      nombre: TX.propiedades.nombre, detalle: TX.propiedades.detalle, introduccion: INTRO.propiedades,
      generar: generarPropiedades, clave: clavePropiedades,
      montar: montarNombre(enunciadoPropiedades, explicaPropiedades, feedbackPropiedades), enunciado: (item, { idioma }) => enunciadoPropiedades(item, idioma),
      explicacion: (item, { idioma }) => explicaPropiedades(item, idioma),
    },
    {
      nombre: TX.vf.nombre, detalle: TX.vf.detalle, introduccion: INTRO.vf,
      generar: generarVF, clave: claveVF,
      montar: montarVF, enunciado: (item, { idioma }) => enunciadoVF(item, idioma),
      explicacion: (item, { idioma }) => explicaVF(item, idioma),
    },
    {
      nombre: TX.seleccion.nombre, detalle: TX.seleccion.detalle, introduccion: INTRO.seleccion,
      generar: generarSeleccion, clave: claveSeleccion,
      montar: montarSeleccion, enunciado: (item, { idioma }) => enunciadoSeleccion(item, idioma),
      explicacion: (item, { idioma }) => explicaSeleccion(item, idioma),
    },
    {
      nombre: TX.trio.nombre, detalle: TX.trio.detalle, introduccion: INTRO.trio,
      generar: generarTrio, clave: claveTrio,
      montar: montarTrio, enunciado: (item, { idioma }) => enunciadoTrio(item, idioma),
      explicacion: (item, { idioma }) => explicaTrio(item, idioma),
    },
  ],
});
