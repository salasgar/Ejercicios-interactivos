// ESQUELETO de «¿Hipotenusa o cateto?» de la unidad 8 (PU2, tarea 257). Solo existe para que su fila del
// catálogo cargue (`disponible: false`: no la ve nadie). La tarea 262
// (`reparto-practicas-u2/tareas/tarea-262-hipotenusa-o-cateto.md`) sustituye esta carpeta entera, empezando por
// `logica.js` y su test, y cambia cada `sinAyuda` por su `explicacion` («No lo sé», M22).

import { arrancar } from '../_comun/base.js';

const EN_PREPARACION = { es: 'Este ejercicio está en preparación.', en: 'This exercise is not ready yet.' };
const ejercicio = (es, en) => ({
  nombre: { es, en },
  detalle: EN_PREPARACION,
  sinAyuda: 'Esqueleto en preparación: la explicación la escribe la tarea 262.',
  generar: () => ({}),
  montar(contenedor, item, api) { contenedor.innerHTML = `<p class="instruccion">${api.tt(EN_PREPARACION)}</p>`; },
});

arrancar({
  slug: 'hipotenusa-o-cateto',
  ejercicios: [
    ejercicio('Señala la hipotenusa', 'Find the hypotenuse'),
    ejercicio('¿Se suma o se resta?', 'Add or subtract?'),
    ejercicio('Elige el planteamiento', 'Pick the set-up'),
  ],
});
