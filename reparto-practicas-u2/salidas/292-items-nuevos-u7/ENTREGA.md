# Tarea 292 · Dos ítems nuevos de la U7: el reparto al revés y el total desde el complementario

Sesión s-20261228T212112-f95da2f1, 28-12-2026. Ideas D7.4/D7.5 y «Sin D7» de `comun/IDEAS-DE-LA-WEB.md` («Notas de
entrada para la app»), aprobadas por Juan Luis el 26-12.

## Qué hay

Los dos son **ítems del ejercicio 2** de su práctica, no ejercicios nuevos: ids de ejercicio, puntos, ids de error
antiguos y progreso guardado, sin cambios. Salen **desde el tercer acierto de la sesión, uno de cada tres ítems**
(los tres primeros, siempre los de antes). Una sola pregunta y un solo campo por ítem (regla 10).

1. **`repartos`, ej. 2: el reparto al revés (U7-2A-06).** «Nora e Iker han hecho un trabajo y se reparten lo que han
   cobrado en proporción a las horas…: Nora, 3 h; Iker, 5 h. Es decir, en la razón 3 : 5. A Iker le han tocado
   40,00 €.» y una pregunta: «¿Cuánto le ha tocado a Nora?» o «¿Cuánto han cobrado entre los dos?» (con cromos, lo
   mismo). Campo con el nombre del otro o «Entre los dos», y su unidad. Solución: lo dado entre sus partes → una parte
   → lo pedido (sin la razón y la división en el mismo párrafo, como el resto de la práctica).
   Errores con nombre (por valor), con una frase con los números del ítem: `repartir-lo-dado` (lo dado repartido otra
   vez como si fuera el total), `sumar-la-diferencia` («en 3 : 5, si a uno le tocan 40, al otro 38»; en la paga, la
   diferencia en euros), `partes-iguales`, `dar-el-total` / `dar-lo-del-otro` (lo que no se pedía) y
   `quedarse-en-una-parte`.
2. **`que-porcentaje`, ej. 2: el total desde el complementario (U7-3A-03).** «En una clase, el 20 % de los alumnos no
   va al instituto andando, y los que sí van andando son 16. ¿Cuántos alumnos hay en la clase?» y la encuesta («… el
   20 % de los alumnos dice que no viene a clase en autobús, y los que sí vienen en autobús son 880. ¿A cuántos alumnos
   se ha preguntado?»). Campo con «alumnos» detrás. Solución: 100 % − q % = p %, y el total con la tabla de siempre y
   el camino corto. Errores con nombre: `complementario-olvidado` (los que sí como si fueran el q %; el típico,
   añadido a los dos de la nota), `porcentaje-de-los-que-si`, `sumar-su-porcentaje`, `sumar-el-porcentaje` y
   `dar-los-que-no`. Las introducciones de los dos ejercicios llevan un párrafo con el caso nuevo.

De paso, en `repartos` (sus ficheros): **«Nora e Iker», «Nora e Irene»**; el enunciado de siempre decía «Nora y Iker»
(y una frase del feedback, «… y Iker 5»). Helper `yE` y test.

## Cotas y realismo (todos los números, contados con un script: los tests los cuentan aparte)

- Reparto al revés: solo **entre dos personas** (paga y cromos), como dice la nota; el refresco no. Con las cotas del
  ejercicio (paga de 4 a 12 € la hora, de 50 en 50 céntimos; cromos de 4 a 8 por sobre; total de 12 a 108) caben
  **153 ternas de paga y 45 de cromos** (la nota decía 164 en total, contadas de otra manera; las mías salen del
  generador y de un recuento aparte en el test), menos las reservadas del papel. Lo dado y lo pedido, de 4 a 60 (€ o
  cromos), y el total de 12 a 108: creíble en todas.
- Complementario: q de 5 en 5; **clase de 20 a 30** (39 parejas, como la nota), sacando **primero el total** y luego un
  q que le vaya. Quitados los casos del papel quedan 32: a la clase de 22 y a la de 25 no les queda ninguna, así que
  salen 20, 24, 26, 28 y 30 a partes iguales (la de 20, menos de un 25 % de los ítems de clase; el test lo mira).
  **Encuesta de 200 a 1200**, de 50 en 50 (288 parejas, como la nota), con **cota propia: los que no vienen en autobús,
  el 20 % como poco** (245 parejas): «el 5 % no viene en autobús» en un instituto de 1200 son 1140 en autobús, y eso no
  es creíble. «No va andando», del 5 al 90 %, sí lo es en un pueblo y en una ciudad.
- Ningún error con nombre da la respuesta buena ni es un periódico (fuerza bruta en los tests).

## Ficheros y commits

- 54b3b577 — `practicas/repartos/{logica,textos,practica}.js`, `practicas/que-porcentaje/{logica,textos,practica}.js`,
  `tests/practicas-repartos.test.js`, `tests/practicas-que-porcentaje.test.js`,
  `tests/practicas-ayuda-que-porcentaje.test.js`.
- 12df1faa — fuera de «Ficheros que toca», como hizo la 291 con la U6 (el test de `practicas-registro` exige
  que coincidan): `practicas/_comun/registro.js` (U7-2A-06 en `repartos`, U7-3A-03 en `que-porcentaje`) y
  `docs/practicas-unidad7.md` (las dos filas del inventario, la tabla de prácticas y la lista «sin práctica»).

## Cómo probarlo

- `node --test tests/practicas-repartos.test.js tests/practicas-que-porcentaje.test.js tests/practicas-ayuda-*.test.js`
  y `npm test` (3808/3808, código de salida 0). Los tests nuevos fallan con el código de antes (comprobado en un
  worktree temporal de HEAD, ya borrado).
- En la app: `practicas/repartos/?probar=1&ejercicio=2` y `practicas/que-porcentaje/?probar=1&ejercicio=2`; acertar
  tres y los siguientes mezclan los nuevos.
- Chrome sin pantalla (`hechos/notas/s-20261228T212112-f95da2f1-clics-292.mjs`, perfil y puerto propios,
  `try/finally` con `kill`), 375 y 1280 px, es y en, 12 ítems por pasada: el script **acierta leyendo el enunciado**
  para llegar a los nuevos, y en cada uno contesta primero con un error típico y después bien. 96 respuestas, 17 de
  ellas de ítems nuevos: sin desbordes ni errores de consola; feedback con su error y sus números
  («Óscar tiene 3 partes menos que Vera, y cada parte vale 6 cromos, no 1 cromo»; «Has tomado 880 como el 20 %, pero
  el 20 % son los que no vienen en autobús; 880 son los que sí»).

## Para Juan Luis

Nada que decidir. Lo que he decidido yo: solo paga y cromos en el reparto al revés (la nota decía «dos personas»);
desde el tercer acierto y uno de cada tres; los dos contextos del complementario (andando, autobús) y la cota de la
encuesta. Sin tocar (son de otros repartos): las filas de `comun/REVISION-APP.md` y «Esperan tu sí» de
`comun/MEJORA-FIN-DE-SEMANA.md`, que pueden marcar estas dos ideas como hechas.
