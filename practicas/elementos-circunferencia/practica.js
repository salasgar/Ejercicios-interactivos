// ESQUELETO de «Elementos de la circunferencia» de la unidad 8 (PU2, tarea 257). Solo existe para que su fila
// del catálogo cargue (`disponible: false`: no la ve nadie). La tarea 266
// (`reparto-practicas-u2/tareas/tarea-266-elementos-circunferencia.md`) sustituye esta carpeta entera, empezando
// por `logica.js` y su test, y cambia cada `sinAyuda` por su `explicacion` («No lo sé», M22).

import { arrancar } from '../_comun/base.js';

const EN_PREPARACION = { es: 'Este ejercicio está en preparación.', en: 'This exercise is not ready yet.' };
const ejercicio = (es, en) => ({
  nombre: { es, en },
  detalle: EN_PREPARACION,
  sinAyuda: 'Esqueleto en preparación: la explicación la escribe la tarea 266.',
  generar: () => ({}),
  montar(contenedor, item, api) { contenedor.innerHTML = `<p class="instruccion">${api.tt(EN_PREPARACION)}</p>`; },
});

arrancar({
  slug: 'elementos-circunferencia',
  ejercicios: [
    ejercicio('¿Qué es lo resaltado?', 'What is highlighted?'),
    ejercicio('¿Circunferencia o círculo?', 'Circumference or circle?'),
    ejercicio('Elige en la figura', 'Pick it in the picture'),
  ],
});
