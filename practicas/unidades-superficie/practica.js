// ESQUELETO de «Unidades de superficie» de la unidad 8 (PU2, tarea 257). Solo existe para que su fila del
// catálogo cargue (`disponible: false`: no la ve nadie). La tarea 260
// (`reparto-practicas-u2/tareas/tarea-260-unidades-superficie.md`) sustituye esta carpeta entera, empezando por
// `logica.js` y su test, y cambia cada `sinAyuda` por su `explicacion` («No lo sé», M22).

import { arrancar } from '../_comun/base.js';

const EN_PREPARACION = { es: 'Este ejercicio está en preparación.', en: 'This exercise is not ready yet.' };
const ejercicio = (es, en) => ({
  nombre: { es, en },
  detalle: EN_PREPARACION,
  sinAyuda: 'Esqueleto en preparación: la explicación la escribe la tarea 260.',
  generar: () => ({}),
  montar(contenedor, item, api) { contenedor.innerHTML = `<p class="instruccion">${api.tt(EN_PREPARACION)}</p>`; },
});

arrancar({
  slug: 'unidades-superficie',
  ejercicios: [
    ejercicio('¿Por cuánto se multiplica?', 'What do you multiply by?'),
    ejercicio('Cambia de unidad', 'Convert'),
    ejercicio('La hectárea', 'The hectare'),
    ejercicio('¿Cuál es mayor?', 'Which is bigger?'),
  ],
});
