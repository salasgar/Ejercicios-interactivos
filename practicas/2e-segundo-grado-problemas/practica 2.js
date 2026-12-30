// Esqueleto de la ficha 07 (reparto P2E): carga, declara sus ejercicios y enseña «En preparación».
// La ficha 59 lo sustituye por la práctica de verdad.

import { arrancar } from '../_comun/base.js';
import { TX } from './textos.js';

const enPreparacion = (contenedor, _item, api) => {
  contenedor.innerHTML = `<p class="instruccion">${api.tt(TX.enPreparacion)}</p>`;
};

arrancar({
  slug: '2e-segundo-grado-problemas',
  ejercicios: TX.ejercicios.map(e => ({
    nombre: e.nombre,
    detalle: TX.enPreparacion,
    generar: () => ({}),
    montar: enPreparacion,
    sinAyuda: { es: 'Esqueleto: todavía no hay ejercicio.', en: 'Skeleton: there is no exercise yet.' },
  })),
});
