# ENTREGA 46 — «Población, muestra y variables» (`2e-poblacion-y-variables`)

`npm test`: 4773/4773, 0 fallos, código de salida 0. Commit de la práctica: 143535a6. La práctica sigue oculta (`disponible` sin tocar).

## Archivos
`practicas/2e-poblacion-y-variables/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-poblacion-y-variables.test.js` (12 tests) y `tests/practicas-ayuda-2e-poblacion-y-variables.test.js`.

## Ejercicios
- **2E-EST-01 (ej. 1)**: en un estudio con su contexto, cuál es la población, la muestra, el individuo, la variable o los valores (4 opciones; los distractores son las otras piezas del mismo estudio).
- **2E-EST-02 (ej. 2)**: tipo de una variable (cualitativa, cuantitativa discreta o continua), sacada de 30 variables (10 de cada tipo) de `_comun/estadistica.js`.
- **2E-EST-03 (ej. 3)**: recogida y sesgo, con tres tipos: qué método conviene (encuesta, observación, experimento; 9 situaciones), qué muestra representa mejor a la población (6 temas) y qué pregunta no empuja la respuesta (5 temas).

Los tres son de elegir (reconocer y decidir): no hay campo numérico. Los bancos del ej. 3 son texto propio de la práctica, no de `_comun`.

## Cotas de realismo
Muestras del ej. 3: buena entre el 3 % y el 10 % de la población (un test lo comprueba); la «muestra pequeña» ≤ 5 individuos y ≤ 2 % de la población. Los 6 temas declaran su N y n creíbles (p. ej. pilas: n = 200).

## Distractores (regla de oro)
Revisados uno a uno. Ej. 1: cada opción es otra pieza del mismo estudio, distinta de la pedida. Ej. 2: las tres opciones son siempre los tres tipos, una sola vale para cada variable (con una segunda vía en el test con tabla escrita a mano). Ej. 3: la muestra mala lo es por un único defecto claro (grupo, conveniencia o pocos) y en las preguntas las malas son dirigida, doble o vaga.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); un test comprueba que `esReservado` es falso.

## Ejercicios de varios pasos
Ninguno.

## Roturas a propósito
Dos: cada una hizo fallar tests y se restauró (la segunda tocó un momento `_comun/estadistica.js`; restaurado con `git checkout`, estaba limpio antes).

## Comprobación en Chrome
Headless, `?probar=1`, 375 px y 1200 px, en español y en inglés, un acierto, un fallo y «No lo sé» por ejercicio: sin desbordes horizontales y sin errores de consola.

## No comprobado
Lectura humana de los textos en inglés; que la ayuda de «No lo sé» se vea bien en móvil real.

## Un minuto para probarla
Abrir la práctica con `?probar=1`, hacer un ejercicio de cada y pulsar «No lo sé» en el 3.

## Propuestas
Añadir más temas a los bancos de muestra y pregunta del ej. 3 para que un alumno que practique mucho no los repita.
