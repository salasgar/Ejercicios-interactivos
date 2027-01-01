# ENTREGA 47 — «Tablas de frecuencias» (`2e-frecuencias`)

`npm test`: 4797/4797, 0 fallos, código de salida 0. Commit de la práctica: f9df7d61. La práctica sigue oculta (`disponible` sin tocar; `_comun` y el catálogo sin tocar).

## Archivos
`practicas/2e-frecuencias/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-frecuencias.test.js` (11 tests) y `tests/practicas-ayuda-2e-frecuencias.test.js` (8 + 1).

## Ejercicios (todos con campo de texto; acepta decimal, fracción o porcentaje donde toca)
- **2E-EST-04 (ej. 1) Recuento**: con 10, 20 o 25 datos en 11 contextos, frecuencia absoluta, relativa o porcentaje de un valor (2 ≤ f < N).
- **2E-EST-05 (ej. 2) Acumuladas**: con una tabla de 4 a 10 filas (7 contextos discretos), «menos de x», «x o menos» o «más de x».
- **2E-EST-06 (ej. 3) Intervalos y marca de clase**: marca de clase de [a, b) o cuántos datos caen en [a, b) (hay siempre un dato igual a b, que no entra), 7 contextos continuos.
- **2E-EST-07 (ej. 4) La tabla con huecos**: cinco tipos de hueco: resta hasta N, f = h·N, N = f : h, el h o el % que falta, la f a partir de la acumulada.

## Cotas de realismo
Contextos de `_comun/estadistica.js` (cada uno con su `cota`, `tipico` y unidad); N solo 10, 20 o 25; en el ej. 4 los tipos con orden (acumulada) solo salen en contextos ordenados (hermanos, libros, mascotas, goles, personas en casa).

## Distractores
Respuesta libre: no hay distractores. Los errores típicos (26, con nombre y pista en es/en) se reconocen por el valor escrito; un test comprueba que todos los que devuelve `evaluar` están declarados. Cuando dos errores dan el mismo valor, se nombra uno de los dos.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); un test comprueba que `esReservado` es falso.

## Ejercicios de varios pasos
Ninguno: una pregunta por ítem.

## Roturas a propósito
Una: la marca de clase `(a+b)/3` en el test hizo fallar 1 test y se restauró.

## No comprobado
No he abierto la práctica en Chrome (sesión automática, sin nadie mirando): ni 375 px ni 1200 px, ni la ayuda «No lo sé» en pantalla. Las tablas HTML usan `max-width: 100%` y celdas pequeñas, pero la tabla del ej. 2 con 10 filas y la del ej. 4 con 4 columnas hay que verlas en móvil. Tampoco la lectura humana del inglés.

## Un minuto para probarla
`npm run servir`, abrir la práctica con «Probar sin código», hacer un ítem de cada ejercicio y pulsar «No lo sé» en el 4.

## Propuestas
- La ficha pedía «casillas / un hueco por ítem»: lo he hecho como un campo de texto por ítem (uno solo por pregunta).
- En el ej. 2 el enunciado usa «¿Cuántos datos…?» genérico en vez de una frase por contexto.
- Una sesión con Chrome debería pasar los 375 px antes de publicar (tarea 75-83, revisión del tema).
