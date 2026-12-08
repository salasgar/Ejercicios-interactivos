// ESQUELETO de «El nombre más preciso» de la unidad 8 (PU2, tarea 257). Solo existe para que su fila del
// catálogo cargue (`disponible: false`: no la ve nadie). La tarea 265
// (`reparto-practicas-u2/tareas/tarea-265-nombre-mas-preciso.md`) sustituye esta carpeta entera, empezando por
// `logica.js` y su test, y cambia cada `sinAyuda` por su `explicacion` («No lo sé», M22).

import { arrancar } from '../_comun/base.js';

const EN_PREPARACION = { es: 'Este ejercicio está en preparación.', en: 'This exercise is not ready yet.' };
const ejercicio = (es, en) => ({
  nombre: { es, en },
  detalle: EN_PREPARACION,
  sinAyuda: 'Esqueleto en preparación: la explicación la escribe la tarea 265.',
  generar: () => ({}),
  montar(contenedor, item, api) { contenedor.innerHTML = `<p class="instruccion">${api.tt(EN_PREPARACION)}</p>`; },
});

arrancar({
  slug: 'nombre-mas-preciso',
  ejercicios: [
    ejercicio('Por sus marcas', 'From the marks'),
    ejercicio('Por sus propiedades', 'From its properties'),
    ejercicio('¿Verdadero o falso?', 'True or false?'),
    ejercicio('¿Qué nombres le valen?', 'Which names fit?'),
  ],
});
