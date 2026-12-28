# ENTREGA · Tarea 294 · Cuatro arreglos sueltos de la revisión: `semaforo`, `jerarquia-enteros` y `razones`

Sesión: s-20261228T185136-4284e491 · commits del código: f5f73e19 (semaforo), 368610c4 (jerarquia-enteros),
34d34b83 (razones) · fila de `comun/REVISION-APP.md` en los apuntes: ed45a47

## Qué se ha hecho

1. **`semaforo`, ej. 3**: la trampa «divisible entre 4 y entre 6, ¿y entre 24?» salía siempre de cinco números
   (12, 36, 60, 84, 108). Ahora `NUMEROS_TRAMPA` son los 417 múltiplos de 12 que no lo son de 24 hasta 9999 (el rango
   del resto del ejercicio), generados (12 por un impar). El test los compara con todos los que cumplen la trampa
   contados por fuerza bruta del 1 al 9999; en 3000 ítems salen más de 200 distintos.
2. **`jerarquia-enteros`**: en la potencia de un −b² (el menos delante, fuera de la base), la opción −b² lleva ahora el
   error `menos-en-la-base` («El menos de delante no está en la base: −2² es −(2 · 2).») en vez de
   `potencia-positiva-negativa` («Una base positiva da siempre un resultado positivo»). Solo cambia la etiqueta: los
   valores y el orden de las opciones son los mismos (comparado con el código anterior: 10 613 pasos, 0 valores
   distintos, 342 etiquetas cambiadas). Con (−5)² o con 3² sin menos delante, todo sigue igual.
   **¿Sale el mismo caso en otras prácticas?** No. Busqué en todas las que tienen potencias de enteros:
   `potencias-enteros` ya distingue `menos-en-la-base` (`errorBase`), `errores3`, `leelo3` y el banco de la U3 de
   `repaso` tienen el error con su nombre y ejemplos propios, `parentesis-enteros` (ej. 3) compara expresiones
   enteras («confunde-las-dos», jerarquía), y la única otra práctica que pregunta el valor de un paso
   (`combinadas-fracciones`) no tiene potencias. Nada tocado fuera de la ficha.
3. **`razones`, ej. 2 (b)**: el factor común sale de `FACTORES_SENCILLA` (de 2 a 50 sin primos mayores que 11: 34
   valores). En 20 000 ítems (semilla 77), los de escribir con un primo mayor que 11 en el m.c.d. pasan del 30,7 %
   (3251 de 10 576; «155/217», «273/195», «69/92») a 0 de 10 651; siguen saliendo 3879 razones distintas y todos los
   contextos con variedad (clase 80, bolsa 391, azúcar 554, zumo 609, concierto 1125, biblioteca 1120). Las cotas de la
   revisión (clase de 30 como mucho, como mucho el doble de azúcar que de harina) siguen, y sus tests también.
4. **`razones`, ej. 3**: el ítem con un término desviado guarda `desviado: { cual, antes }` y el feedback dice cuál:
   «Casi forman proporción: con un 45 en lugar del 46 (abajo en la segunda razón) sí la formarían, 12/27 = 20/45.
   Pero basta un término distinto para que la razón cambie: hay que calcular.» (en inglés, «They nearly form a
   proportion: with 45 instead of 46 (the bottom of the second ratio) they would, …»). La posición va siempre, porque
   el mismo número puede salir dos veces (15/20 y 20/28).

Ids de ejercicio, puntos y progreso guardado, intactos. Una sola pregunta por respuesta, como antes.

## Cómo se ha comprobado

- Tests nuevos, cada uno falla sin su cambio (comprobado con el código anterior): uno en
  `tests/practicas-semaforo.test.js`, uno en `tests/practicas-jerarquia-enteros.test.js` y dos en
  `tests/practicas-razones.test.js` (20 000 ítems del ej. 2 con el mayor primo calculado aparte; 4000 del ej. 3).
- `npm test`: 3777/3777, código de salida 0.
- Chrome sin pantalla (`hechos/notas/s-20261228T185136-4284e491-clics-294.mjs`, perfil y puerto propios,
  `try/finally` con `kill`; ningún headless vivo al acabar), 375 y 1280 px, es y en, recargando hasta dar con el
  caso y jugándolo: la trampa del 24 (2268, 2004, 228, 1356), −4³ − 7 / −3² + 20 / −3² − 16 / −5² + 18 eligiendo el
  negativo, la razón más sencilla (80/32, 18/24, 84/72, 12/16) y cuatro términos desviados. Sin desbordes; el único
  error de consola es un corte del servidor local de Python al cargar (`ERR_CONNECTION_RESET`), no de la app.

## Queda anotado (sin tocar, fuera de la ficha)

- `semaforo`, ej. 3: la trampa es siempre «no». Quien aprenda «si me dicen 4 y 6, es que no» acierta sin dividir.
  Meter también múltiplos de 24 («sí») cambiaría el diseño del ítem: es de Juan Luis.
- `semaforo`, ej. 4 (ya anotado en `REVISION-APP.md`): «the digit in even places is 5» con una sola cifra.
