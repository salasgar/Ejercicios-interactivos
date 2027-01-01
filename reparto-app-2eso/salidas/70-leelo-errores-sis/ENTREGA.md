# ENTREGA 70 — «Léelo en inglés» y «Caza el error» de SIS (`2e-leelo-sis`, `2e-errores-sis`)

`npm test`: 4606/4606, código de salida 0. Las prácticas siguen ocultas (`disponible` sin tocar); el catálogo no cambia (4 ejercicios por práctica, lo que ya declaraba). Commit: `40cf462a`.

## Archivos
`practicas/2e-leelo-sis/{logica,reserva,textos,practica}.js`, `estilos.css`; `practicas/2e-errores-sis/` igual. Tests nuevos: `tests/practicas-2e-{leelo,errores}-sis.test.js` y `tests/practicas-ayuda-2e-{leelo,errores}-sis.test.js`. `index.html` sin tocar. Los duplicados « 2» (`practica 2.js`…) no se han tocado.

## «Caza el error» (2E-SIS-16), tipo test con los errores típicos como distractores
1. Despeja y en a x + b y = c (errores de `2e-dos-incognitas`: sin cambiar signo, sin dividir, divide solo un término, signo del coeficiente).
2. La ecuación que sale al reducir (suma/resta mal combinadas; solo la letra o solo el total).
3. El par que es solución (x e y cambiadas, signos, cumple solo una ecuación).
4. Plantea el sistema: reutiliza `generar1`/`clave1` de `2e-problemas-sistemas` sin modificarlo.
Cada distractor se comprueba por un segundo camino (sustituir en las ecuaciones, raíz distinta de x₀).

## «Léelo en inglés» (2E-SIS-15)
1. La palabra: término ↔ significado, en los dos sentidos; los términos se agrupan en familias y dos de la misma familia (sinónimos, «solution/intersection», «parallel lines/no solution»…) nunca salen juntos; un test comprueba que no hay dos términos con el mismo significado y familias distintas.
2. Léelo: ecuación, recta o solución → lectura en inglés, y al revés. Un analizador independiente de las lecturas comprueba que la buena dice lo mismo que la notación y las tres falsas dicen otra cosa (operador, signo, letra, número, -teen/-ty, cifras cambiadas).
3. La consigna: instrucción en inglés → la acción en español; las cuatro opciones son tareas distintas de familias distintas.
4. Completa: 16 frases con hueco; los tres distractores de cada frase se revisaron a mano uno a uno (ninguno encaja).

## Cotas de realismo
Coeficientes 1–9, totales hasta 45, término independiente hasta 20, soluciones hasta 20; el test las comprueba en los 3000 ítems. Los datos del ej. 3 hacen que el par sea solución del sistema.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; «No lo sé» da los pasos y acaba con la respuesta.

## Casos reservados
Vacíos en las dos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`).

## Roturas a propósito
Distractor igual que la buena en una frase del ej. 4 de leelo; dos sinónimos en familias distintas en el ej. 1; candidato igual que la buena en el ej. 3 de errores: los tres hacen fallar sus tests.

## Comprobado en Chrome (headless con protocolo de depuración, «Probar sin código»)
375 y 1200 px en las dos prácticas: menú, introducciones, ej. 1 y ej. 2/3 jugados (un fallo y un «No lo sé» con su explicación); opciones de al menos 44 px; sin desbordamiento horizontal. Nota: `python3 -m http.server` a secas reseteaba conexiones con la carga de módulos de Chrome; usé una variante con hilos.

## No comprobado
- Ej. 4 de las dos prácticas y ej. 3/4 de errores-sis en el navegador (el guion no llegó a abrirlos); su interfaz es la misma lista de opciones.
- Aciertos reales pulsando en pantalla (solo fallo y «No lo sé»); ni en inglés completo ni en un móvil real.
- Lectura con lector de pantalla de las opciones con `lang="en"`.
