// ESQUELETO de «Pitágoras en la figura» de la unidad 8 (PU2, tarea 257). Solo existe para que su fila del
// catálogo cargue (`disponible: false`: no la ve nadie). La tarea 263
// (`reparto-practicas-u2/tareas/tarea-263-pitagoras-figura.md`) sustituye esta carpeta entera, empezando por
// `logica.js` y su test, y cambia cada `sinAyuda` por su `explicacion` («No lo sé», M22).

import { arrancar } from '../_comun/base.js';

const EN_PREPARACION = { es: 'Este ejercicio está en preparación.', en: 'This exercise is not ready yet.' };
const ejercicio = (es, en) => ({
  nombre: { es, en },
  detalle: EN_PREPARACION,
  sinAyuda: 'Esqueleto en preparación: la explicación la escribe la tarea 263.',
  generar: () => ({}),
  montar(contenedor, item, api) { contenedor.innerHTML = `<p class="instruccion">${api.tt(EN_PREPARACION)}</p>`; },
});

arrancar({
  slug: 'pitagoras-figura',
  ejercicios: [
    ejercicio('La hipotenusa', 'The hypotenuse'),
    ejercicio('Un cateto', 'A leg'),
    ejercicio('La diagonal del rectángulo', 'The diagonal of a rectangle'),
    ejercicio('Mezclados', 'Mixed'),
  ],
});
