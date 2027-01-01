# Entrega de la tarea 65: práctica de 2.º «Desarrollos y vistas» (`2e-desarrollos-y-vistas`)

Sesión `s-20270101T212431-1d5778ac`. Commit del código: `c7d2d0df`. `disponible` sin tocar (oculta).

## Ficheros
`practicas/2e-desarrollos-y-vistas/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-desarrollos-y-vistas.test.js`, `tests/practicas-ayuda-2e-desarrollos-y-vistas.test.js`.
Toda la geometría sale de `_comun/cuerpos.js` (ficha 11).

## Ejercicios
1. **Cuerpos de revolución** (`2E-CUE-05`): se da la figura con su eje y flecha; elegir entre cuatro cuerpos (cilindro, cono, esfera, semiesfera, tronco de cono, doble cono, cilindro hueco). Siempre sale la confusión típica entre las opciones. 11 errores con nombre.
2. **¿Cierra el desarrollo?** (`2E-CUE-06`): cuerpo en perspectiva y cuatro desarrollos (A–D); elegir el que cierra. En el cubo, a veces «elige el que NO forma un cubo» (tres de los 11 desarrollos buenos y uno que solapa). Un solo desarrollo cumple lo pedido (comprobado con `cierra()` en 3000 ítems); los defectos de los distractores son distintos. 13 errores con nombre.
3. **Vistas** (`2E-CUE-07`): policubo (2×2 a 3×3, 4-10 cubos) o sólido (ortoedro, cilindro, cono, pirámide); elegir planta, alzado o perfil entre cuatro dibujos: otra vista del mismo cuerpo, la imagen en espejo o una vista de otro cuerpo. Sin dos opciones iguales ni parecidas. 8 errores con nombre.

## Realismo
Ej. 1: lados de 1 a 8, hipotenusa solo con ternas (3,4), (4,3), (6,8), (8,6). No se rotulan medidas: lo que se pide es reconocer la forma. Ej. 3: alt de cada dibujo neutro (no dice la vista).

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen); un test comprueba que no sale ninguno y que la reserva funciona.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 5140/5140, código de salida 0.
- Segundo camino: tabla figura/eje → cuerpo escrita a mano (ej. 1), `C.cierra` (ej. 2) y `C.vistas` (ej. 3); 3000 ítems por ejercicio (1500 en el 3), variedad, textos limpios es/en.
- «No lo sé»: cada explicación acaba con la solución (1000 ítems por ejercicio, es y en).
- Roto a propósito y restaurado: el filtro de opciones parecidas del ej. 3 y la tabla del ej. 1 (ambos detectados); quitar el giro del desarrollo del cubo en el ej. 2 cuelga el generador (se detecta, pero por bloqueo).
- Chrome sin pantalla: «Probar sin código», pantallas de introducción de los ejercicios 1 y 2, y los dibujos de opciones (perspectiva, desarrollos y vistas) renderizados en una página temporal.

## No comprobado
- Responder de verdad en el navegador (pulsar una opción y ver el feedback) y el ancho de 375 px real: el Chrome sin pantalla no baja de 500 px. El ej. 3 se quedó una vez en «Cargando…» (intermitente, ejercicio 2 y reintento del 3 cargaron bien; el generador no falla con 300 semillas).

## Propuestas
- Cuando haya hoja de 2.º de este tema, añadir sus casos a `reserva.js`.
- Revisar el ancho de las opciones 2×2 en un móvil real.
