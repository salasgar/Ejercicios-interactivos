# ENTREGA 48 — «Gráficos estadísticos» (`2e-graficos`)

`npm test`: 4823/4823, 0 fallos, código de salida 0 (medido con los tests de esta práctica ya dentro). Commit de la práctica: 8caaab9b. La práctica sigue oculta (`disponible` sin tocar; `_comun` y el catálogo sin tocar).

## Archivos
`practicas/2e-graficos/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-graficos.test.js` (14 tests) y `tests/practicas-ayuda-2e-graficos.test.js` (10 + 1).

## Ejercicios
- **2E-EST-08 (ej. 1) Lee el gráfico** (campo de texto): frecuencia de un valor en un diagrama de barras o un polígono; en un diagrama de sectores (rotulado en %), cuántos de los N datos son de un sector (N con porcentajes exactos).
- **2E-EST-09 (ej. 2) El ángulo de un sector** (campo de texto): ángulo de un sector desde la tabla (f · 360 : N, entero), o los datos de un sector desde el diagrama rotulado con el ángulo o con el porcentaje.
- **2E-EST-10 (ej. 3) Lee el histograma** (campo de texto): una barra, «a o más» o «menos de b»; intervalos [a, b) pegados, 7 contextos continuos.
- **2E-EST-11 (ej. 4) ¿Qué gráfico uso?** (botones): tres modos: cuál sirve (cualitativa), cuál NO sirve (discreta o continua) y cuál para una evolución en el tiempo (6 situaciones). La buena sale de `validos` o `noValidos` y los distractores del otro grupo; nunca un `dudoso`.
- **2E-EST-12 (ej. 5) Gráficos que engañan** (botones): una figura con exactamente un defecto (comprobado con `defectos`); las cuatro opciones son los cuatro engaños de `ENGANOS`.

## Cotas de realismo
Contextos y cotas de `_comun/estadistica.js`; N entre 10 y 40 (un test lo comprueba); el eje cortado solo con frecuencias mínimas ≥ 4; el diagrama de sectores solo con N que dan porcentaje exacto (ej. 1 y 2 «porcentaje») o ángulo entero (ej. 2 «ángulo»).

## Distractores
Ej. 1-3: respuesta libre, sin distractores; errores típicos con nombre y pista en es/en (lee el de al lado, da el porcentaje por los datos, ángulo = porcentaje o = frecuencia, sin la barra del límite, con la barra de más…). Ej. 4 y 5: un test comprueba una sola opción correcta, sin duplicadas, sin «dudosos» y con todos los errores declarados.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); un test comprueba que `esReservado` es falso.

## Ejercicios de varios pasos
Ninguno: una pregunta por ítem. El ej. 1 de sectores y el ej. 2 «datos» necesitan una cuenta (porcentaje × N, ángulo : 360 × N) pero es un solo paso.

## Roturas a propósito
Una: la suma de «a o más» sin la barra del límite hizo fallar el test del ej. 3 y se restauró.

## No comprobado
- Solo he abierto en Chrome (headless, 375 y 1200 px) la portada con «Probar sin código»: carga sin errores de módulos y muestra los cinco ejercicios. **No he entrado en ningún ejercicio**: ni las figuras en pantalla a 375 px, ni el «No lo sé» ni el cambio a inglés. La figura va en un contenedor de 520 px máximo.
- Tampoco la lectura humana del inglés.

## Un minuto para probarla
`npm run servir`, abrir la práctica con «Probar sin código», un ítem de cada ejercicio, y pulsar «No lo sé» en el 1 (sectores) y en el 5.

## Propuestas
- Una sesión con Chrome debería pasar los 375 px de los ejercicios 1, 3 y 5 antes de publicar (tarea 75-83, revisión del tema).
- El ej. 4 «no sirve» con discreta o continua tiene solo tres opciones (un único no válido); es lo que da la pieza.
