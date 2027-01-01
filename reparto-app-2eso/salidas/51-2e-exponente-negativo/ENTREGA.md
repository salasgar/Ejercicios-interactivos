# ENTREGA 51 — «Exponente cero y negativo» (`2e-exponente-negativo`)

`npm test`: 4883/4883, 0 fallos (código de salida 0). Commit de la práctica: 9de57482. La práctica sigue oculta (`disponible`, `_comun` y el catálogo sin tocar).

## Archivos
`practicas/2e-exponente-negativo/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-exponente-negativo.test.js` (9 tests, 3000 ítems por ejercicio, contra BigInt y recalculando a mano) y `tests/practicas-ayuda-2e-exponente-negativo.test.js` (1000 ítems por ejercicio e idioma).

## Ejercicios
- **2E-ENT-10 (ej. 1)**: valor de una expresión con a⁰: a⁰, (−a)⁰, b · a⁰, a⁰ + c⁰ (+ d⁰) y b − a⁰. Un campo. Variar el tipo evita que «siempre 1» sirva. La justificación por el cociente de potencias iguales va en la introducción y en «No lo sé», no como segunda pregunta (una pregunta por ítem).
- **2E-ENT-11 (ej. 2)**: a⁻ⁿ, (−a)⁻ⁿ y −a⁻ⁿ como fracción, en dos casillas (numerador con signo, denominador). Se acepta toda fracción equivalente (2/16 = 1/8); 0 no se deja como denominador.
- **2E-ENT-12 (ej. 3)**: producto, cociente, potencia de potencia con exponentes negativos; el alumno escribe solo el exponente k de 1/aᵏ con la base fijada en el enunciado (así la respuesta es única aunque 2⁶ = 4³ = 8²). El campo admite signo para detectar el error «deja el exponente negativo».

## Cotas de realismo
Sin contexto: cotas de tamaño. Ej. 1: a 2-99 (30 con menos, 20 en producto, resta y suma), b 2-12 (3-15 en la resta), bases de la suma distintas. Ej. 2: base 2-10, n 1-4, aⁿ ≤ 1000. Ej. 3: base 2-9, k entre 1 y 12. Las comprueba el test.

## Distractores
No hay opciones: cada ejercicio tiene una sola respuesta por valor. Los 2-5 errores con nombre de cada ítem dan valores distintos de la buena y entre sí (test), y cada fallo se pasa a `api.responder` con su `error` y la `respuesta`.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); un test reserva una huella a propósito y comprueba que no sale.

## Ejercicios de varios pasos
Ninguno: una pregunta por ítem.

## Roturas a propósito
Dos: un error de ej. 2 igual a la buena (sin filtrar) y la cota de la base de 10 a 12. Cada una hizo fallar 1 test; restaurado, 12/12.

## No comprobado
En Chrome sin pantalla solo he visto cargar la página hasta la pantalla del código (375 y 1200 px), sin errores. No he podido pulsar «Probar sin código» ni recorrer los ejercicios (sesión automática, sin controlador de navegador): ni acierto/fallo/«No lo sé» en pantalla, ni las casillas de la fracción a 375 px, ni el inglés a ojo. Lo mira la revisión del tema (tarea 75).

## Propuestas
Ninguna que toque lo común.
