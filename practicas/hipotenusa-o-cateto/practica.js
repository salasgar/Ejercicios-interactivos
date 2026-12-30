// «¿Hipotenusa o cateto?» (PU2, tarea 262). Tres ejercicios de la unidad 8 (U8-3C-01 el 1, U8-3A-03 el 2 y el 3):
//   1. Señala la hipotenusa     un triángulo con letras: cuál es la hipotenusa, o «no tiene»
//   2. ¿Se suma o se resta?     un triángulo rectángulo con una x: se suman o se restan los cuadrados
//   3. Elige el planteamiento   una situación con su triángulo: la ecuación de Pitágoras que la resuelve
//   4. ¿Llega? ¿Cabe?           una escalera y una ventana, o una caja y una varilla (U8-3A-02; tarea 293)
// La lógica está en `logica.js`; las frases y las explicaciones, en `textos.js`.

import { arrancar } from '../_comun/base.js';
import { elecciones } from '../_comun/piezas.js';
import {
  NINGUNO, generarSenala, claveSenala, buenaSenala, opcionesSenala, errorSenala,
  OPERACIONES, generarSuma, claveSuma, buenaSuma, errorSuma,
  generarPlantea, clavePlantea, opcionesPlantea,
  RESULTADOS, generarLlega, claveLlega, buenaLlega, errorLlega,
} from './logica.js';
import {
  TX, INTRO, figuraSenalaHtml, explicaSenala, feedbackSenala,
  enunciadoSuma, figuraSumaHtml, explicaSuma, feedbackSuma,
  enunciadoPlantea, figuraPlanteaHtml, explicaPlantea, feedbackPlantea,
  enunciadoLlega, explicaLlega, feedbackLlega,
} from './textos.js';

const parrafo = html => `<p class="instruccion instruccion--enunciado">${html}</p>`;

// ─── Ejercicio 1 ───────────────────────────────────────────────────────────────

const enunciadoSenalaHtml = (it, { idioma }) => `${figuraSenalaHtml(it, idioma)}`;

function montarSenala(contenedor, it, api) {
  contenedor.innerHTML = `${enunciadoSenalaHtml(it, api)}<p class="instruccion">${api.tt(TX.senala.instruccion)}</p>`;
  const botones = elecciones(contenedor, {
    opciones: opcionesSenala(it).map(v => ({ valor: v, html: v === NINGUNO ? api.tt(TX.senala.ninguno) : `<strong>${v}</strong>` })),
    clase: 'elecciones letras-lados',
    alElegir(v) {
      if (api.respondido()) return;
      const buena = buenaSenala(it);
      botones.marcar([buena], v);
      if (v === buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaSenala(it, idioma) });
      const error = errorSenala(it, v);
      api.responder({ acierto: false, espera: 'boton', error, respuesta: v, html: ({ idioma }) => feedbackSenala(it, v, error, idioma) });
    },
  });
}

// ─── Ejercicio 2 ───────────────────────────────────────────────────────────────

const enunciadoSumaHtml = (it, { idioma }) => `${figuraSumaHtml(it, idioma)}${parrafo(enunciadoSuma(it, idioma))}`;

function montarSuma(contenedor, it, api) {
  contenedor.innerHTML = `${enunciadoSumaHtml(it, api)}<p class="instruccion">${api.tt(TX.suma.instruccion)}</p>`;
  const botones = elecciones(contenedor, {
    opciones: OPERACIONES.map(o => ({ valor: o, html: api.tt(TX.suma[o]) })),
    clase: 'si-no',
    alElegir(o) {
      if (api.respondido()) return;
      const buena = buenaSuma(it);
      botones.marcar([buena], o);
      if (o === buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaSuma(it, idioma) });
      api.responder({ acierto: false, espera: 'boton', error: errorSuma(it, o), respuesta: o, html: ({ idioma }) => feedbackSuma(it, idioma) });
    },
  });
}

// ─── Ejercicio 3 ───────────────────────────────────────────────────────────────

const enunciadoPlanteaHtml = (it, { idioma }) => parrafo(enunciadoPlantea(it, idioma));

function montarPlantea(contenedor, it, api) {
  contenedor.innerHTML = `${enunciadoPlanteaHtml(it, api)}<p class="instruccion">${api.tt(TX.plantea.instruccion)}</p>`;
  const opciones = opcionesPlantea(it, api.idioma);
  const botones = elecciones(contenedor, {
    opciones: opciones.map((o, i) => ({ valor: String(i), html: `<span class="ecuacion">${o.texto}</span>` })),
    clase: 'elecciones elecciones--4 planteamientos',
    alElegir(k) {
      if (api.respondido()) return;
      const i = Number(k);
      const buena = String(opciones.findIndex(o => o.error === null));
      botones.marcar([buena], k);
      if (opciones[i].error === null) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => `${figuraPlanteaHtml(it, idioma)}${explicaPlantea(it, idioma)}` });
      api.responder({
        acierto: false, espera: 'boton', error: opciones[i].error, respuesta: opciones[i].texto,
        html: ({ idioma }) => `${figuraPlanteaHtml(it, idioma)}${feedbackPlantea(it, opciones[i].error, idioma)}`,
      });
    },
  });
}

// ─── Ejercicio 4 ───────────────────────────────────────────────────────────────

const enunciadoLlegaHtml = (it, { idioma }) => parrafo(enunciadoLlega(it, idioma));

function montarLlega(contenedor, it, api) {
  contenedor.innerHTML = enunciadoLlegaHtml(it, api);
  const botones = elecciones(contenedor, {
    opciones: RESULTADOS.map(r => ({ valor: r, html: api.tt(TX.llega[it.ctx][r]) })),
    alElegir(r) {
      if (api.respondido()) return;
      const buena = buenaLlega(it);
      botones.marcar([buena], r);
      if (r === buena) return api.responder({ acierto: true, espera: 'boton', html: ({ idioma }) => explicaLlega(it, idioma) });
      const error = errorLlega(it, r);
      api.responder({ acierto: false, espera: 'boton', error, respuesta: TX.llega[it.ctx][r].es, html: ({ idioma }) => feedbackLlega(it, r, error, idioma) });
    },
  });
}

arrancar({
  slug: 'hipotenusa-o-cateto',
  ejercicios: [
    {
      nombre: TX.senala.nombre, detalle: TX.senala.detalle, introduccion: INTRO.senala,
      generar: generarSenala, clave: claveSenala,
      montar: montarSenala, enunciado: enunciadoSenalaHtml,
      explicacion: (it, { idioma }) => explicaSenala(it, idioma),
    },
    {
      nombre: TX.suma.nombre, detalle: TX.suma.detalle, introduccion: INTRO.suma,
      generar: generarSuma, clave: claveSuma,
      montar: montarSuma, enunciado: enunciadoSumaHtml,
      explicacion: (it, { idioma }) => explicaSuma(it, idioma),
    },
    {
      nombre: TX.plantea.nombre, detalle: TX.plantea.detalle, introduccion: INTRO.plantea,
      generar: generarPlantea, clave: clavePlantea,
      montar: montarPlantea, enunciado: enunciadoPlanteaHtml,
      explicacion: (it, { idioma }) => `${figuraPlanteaHtml(it, idioma)}${explicaPlantea(it, idioma)}`,
    },
    {
      nombre: TX.llega.nombre, detalle: TX.llega.detalle, introduccion: INTRO.llega,
      generar: generarLlega, clave: claveLlega,
      montar: montarLlega, enunciado: enunciadoLlegaHtml,
      explicacion: (it, { idioma }) => explicaLlega(it, idioma),
    },
  ],
});
