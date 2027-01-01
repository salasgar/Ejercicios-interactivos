# ENTREGA 71 — «Léelo en inglés» y «Caza el error» de FUN (`2e-leelo-fun`, `2e-errores-fun`)

`npm test`: 5376/5376, código de salida 0. Prácticas ocultas (`disponible` sin tocar); el catálogo no cambia (4 ejercicios por práctica). Commit: `38f73e9f`. Escritas con dos subagentes Sonnet y revisadas por la sesión.

## Archivos
`practicas/2e-leelo-fun/{logica,reserva,textos,practica}.js`, `estilos.css`; `practicas/2e-errores-fun/` igual. Tests: `tests/practicas-2e-{leelo,errores}-fun.test.js` y `tests/practicas-ayuda-2e-{leelo,errores}-fun.test.js`. `index.html` sin tocar.

## «Caza el error» (2E-FUN-25), tipo test con los errores típicos como distractores
1. Coordenadas de un punto (figura y explicación de `2e-coordenadas`): coordenadas al revés, signo de x, signo de y, signo de las dos (propio).
2. Lee la gráfica (ej. 1 de `2e-lee-la-grafica`, sin tocarlo): otro eje, cuadros sin escala, quita el signo, se pasa un cuadro (propio).
3. Pendiente por dos puntos o gráfica (ej. 2 de `2e-funcion-lineal`): invertida, signo cambiado, solo resta y, solo resta x (propio), da la ordenada.
4. Vértice de la parábola (ej. 2 de `2e-parabolas`): signo, sin el 2, coordenadas al revés, y del origen, signo de x / de y.
Cotas: punto 1-5 en valor absoluto, pendiente |opción| ≤ 12, vértice |x| ≤ 12 y |y| ≤ 30.

## «Léelo en inglés» (2E-FUN-24)
1. La palabra: 23 términos con familias (slope/gradient, vertex/maximum, los ejes… nunca juntos).
2. Léelo: función, recta, punto y parábola, en los dos sentidos, un solo estilo de lectura por pregunta.
3. La consigna: 15 consignas de examen → acción en español, de familias distintas.
4. Completa: 20 frases; distractores revisados a mano, y el test bloquea los pares válidos (slope/gradient, intercept/y-intercept, vertex/maximum…).
Cotas: recta pendiente ≤ 9 y término ≤ 20; función término ≤ 45; puntos −10..10; parábola a 1-4, b ≤ 8, c ≤ 15; consignas puntos ≤ 8.

## Ejercicios de varios pasos
Ninguno. «No lo sé» da los pasos y acaba con la respuesta. Casos reservados vacíos en las dos.

## Roturas a propósito
errores-fun: candidato igual a la buena (ej. 1), cota del vértice quitada (ej. 4), dedup de valores quitado en `armar` (ej. 1-4): los tres hacen fallar. En el ej. 2 un candidato igual a la buena no falla porque `armar` lo descarta por construcción (la protección está en el código, no solo en el test). leelo-fun: sinónimo como distractor, `gradient` en otra familia, distractor que encaja, plus/minus invertido, cota subida: todas fallan.

## Comprobado en Chrome
Solo carga: Chrome sin pantalla a 375 y 1200 px abre las dos URLs y enseña la pantalla de entrada («Probar sin código»), sin «En preparación».

## No comprobado
Los ejercicios jugados en el navegador (acierto, fallo y «No lo sé», figuras, 44 px, inglés): lo mira la revisión del tema (ficha 79). Nada de `npm test` falla por ello.

## Errores vistos en las prácticas del tema
Ninguno.
