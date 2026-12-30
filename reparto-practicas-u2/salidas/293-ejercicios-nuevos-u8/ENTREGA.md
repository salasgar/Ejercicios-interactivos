# ENTREGA tarea 293 · Dos ejercicios nuevos de la U8: ¿se puede construir el triángulo?, y ¿llega?, ¿cabe?

Commit b61b7ad0. Sesión s-20261230T165448-4475e65a. Ideas D8.9 y D8.7 de `comun/IDEAS-DE-LA-WEB.md` («Notas de entrada para
la app»), aprobadas por Juan Luis el 26-12. Dos ejercicios, cada uno **al final** de su práctica: los ids de los demás, sus
puntos y el progreso guardado no cambian (las dos prácticas siguen sin publicar: nadie tiene progreso en ellas).
`disponible` sin tocar: las publica la 296.

## Para la 296: qué es nuevo

| Práctica · ejercicio | Qué pide | Destreza | Cotas y reparto |
|---|---|---|---|
| `nombre-mas-preciso` **5** · ¿Se puede construir? | tres tiras de cartulina que se unen por las puntas: «Sí, sale un triángulo», «No: se queda plano», «No: no se cierra» | U8-4C-09 | longitudes enteras de 2 a 15 cm, en el orden en que se leen (el mayor no va siempre al final); de los 560 tríos, 357 son triángulo, 42 planos (a + b = c) y 161 no se cierran: se saca **un tercio de cada caso** (al azar, los planos serían 1 de cada 13). Con «sí», la explicación dice si es equilátero, isósceles o escaleno (U8-4C-06), pero no se pregunta (regla 10) |
| `hipotenusa-o-cateto` **4** · ¿Llega? ¿Cabe? | se calcula con Pitágoras y se compara: «Sí, y pasa de la ventana» / «Llega justo» / «No llega», o «Sí, y sobra sitio» / «Cabe justo» / «No cabe» | U8-3A-02 | un tercio de cada respuesta. **Escalera** (40 % de los ítems): la de `geometria.js` (lo alto ≥ 2,5 veces el pie); se calcula la altura a la que llega y se compara con una ventana. **Caja** (60 %): fondo rectangular con lados de una terna del acta, enteros, de 12 a 80 cm; se calcula la diagonal y se compara con una varilla tumbada |

Cotas, contadas con script (y comprobadas en los tests para **todos** los ítems de 3000):
- **Escaleras: solo dos.** Con las ternas del acta y la escalera creíble de la 287 salen tres (2,5, 5 y 7,5 m); la de
  2,5 m (pie 0,7, llega a 2,4) es un caso del papel con lo mismo sabido y se aparta. Quedan 5 m (pie 1,4 m, llega a 4,8 m) y
  7,5 m (pie 2,1 m, llega a 7,2 m). La nota D8.7 contaba 7 escaleras porque usaba ternas que no son del acta (12-35-37,
  9-40-41): manda el acta.
- **Ventana**: a lo que llega (justo), de 0,1 a 0,5 m por debajo (sobra) o por encima (no llega), pero **nunca más alta que
  lo que mide la escalera** (con una escalera de 5 m y la ventana a 5,3 m se contesta sin calcular). Sale entre 4,3 y 5 m con
  la de 5 m y entre 6,7 y 7,5 m con la de 7,5 m (un primer y un segundo piso).
- **Cajas: siete**, 12 × 16, 15 × 20, 18 × 24, 24 × 32, 14 × 48, 30 × 40 y 60 × 80 cm (diagonales de 20 a 100 cm). La nota
  contaba 25 cajas de 21 × 28 a 24 × 70 porque usaba diagonales que el acta no admite (35, 70…).
- **Varilla**: la diagonal (justo), de 1 a 10 cm menos (sobra) o más (no cabe), de 10 a 110 cm; la que cabe es **siempre más
  larga que el lado largo** del fondo (si no, cabe sin calcular la diagonal).
- Ningún ítem pasa del 10 % de su ejercicio (el que más, un 6,7 %: la escalera de 5 m justo). 133 ítems distintos en el
  ejercicio 4 y 504 tríos libres en el 5.

Errores con nombre (cada respuesta mala de cada ítem tiene uno, y su explicación dice qué ha pasado):
- `nombre-mas-preciso` 5: decir «sí» cuando no se cierra es **`comprobar-con-el-largo`**, el de Candela en la hoja 4
  («6 + 11 > 4, así que sí»: el lado largo más otro siempre pasa del tercero); decir «sí» con un plano,
  `igual-cuenta-como-triangulo`; los demás cruces, `plano-por-no-cierra`, `no-cierra-por-plano`, `plano-por-si`…
- `hipotenusa-o-cateto` 4, la escalera: **`comparar-con-la-escalera`** (la ventana con lo que mide la escalera y no con la
  altura a la que llega), `sumar-los-cuadrados` (la escalera es la hipotenusa: se resta) y `restar-sin-cuadrados` (5 − 1,4);
  la caja: **`comparar-con-el-lado-largo`** (la varilla con el lado largo y no con la diagonal) y **`sumar-los-lados`**
  (12 + 16 en vez de 12² + 16²). El error es el de la primera cuenta equivocada que da la respuesta elegida; si ninguna la da,
  `elegida-por-buena` (`justo-por-sobra`, `sobra-por-no`…).

## Lo que no sale (cotejado con el papel)

- **Tríos**: se buscaron todos los tríos de longitudes de 2 a 15 cm en todas las hojas, los exámenes y cuestionarios
  semanales y los finales de la U8. La desigualdad triangular está en la hoja 4 (ej. de las pajitas y Candela) y en el examen
  y el cuestionario de la semana 4; el final no la lleva (`FUERA` de su `comprobar.py`). Se apartan también los tríos de
  clasificar triángulos y de perímetros: 6 de las hojas, en claro (`TRIOS_HOJA` de `reserva.js`), y 50 de los exámenes y
  cuestionarios, por huella (`HUELLAS_TRIOS_EXAMEN`, `huellaCaso('lados', [a, b, c])`). Se compara el trío ordenado.
- **Escalera y caja**: la reserva de `hipotenusa-o-cateto` (opción A: lo que se sabe y su contexto) aparta la escalera de
  2,5 m; ninguna caja sale en el papel. El 5 m que llega a 4,8 m está en la hoja 3, pero allí se pide el pie: aquí se sabe
  el pie y se calcula la altura, que es otro caso.
- Los ejemplos de las introducciones (4-6-8, 4-7-11 y 3-4-10; la escalera de 5 m con la ventana a 5 m y la caja de 30 × 40
  con una varilla de 45 cm) no son casos del papel (lo comprueba el test).

## Decisiones (de esta sesión)

- **Ejercicio nuevo y no ítem del ejercicio 3**: la nota D8.7 decía «ítem del ej. 3», pero el 3 pide elegir el
  planteamiento y este pide decidir con el resultado; mezclarlos sería cambiar la pregunta dentro del mismo ejercicio (y la
  ficha dice «dos ejercicios nuevos»).
- **U8-4C-06 no se añade a `nombre-mas-preciso`**: con «sí», la explicación dice el tipo, pero no se pregunta (regla 10), así
  que la práctica no lo trabaja.
- **40 % escaleras, 60 % cajas**: con dos escaleras, a partes iguales la de 5 m justo pasaría del 8 %.

## Ficheros

`practicas/nombre-mas-preciso/{logica,practica,textos,reserva}.js`; `practicas/hipotenusa-o-cateto/{logica,practica,textos}.js`;
tests `practicas-nombre-mas-preciso`, `practicas-ayuda-nombre-mas-preciso`, `practicas-hipotenusa-o-cateto` y
`practicas-ayuda-hipotenusa-o-cateto`. Los de la ficha también: `nEjercicios` de las dos filas de `_comun/catalogo.js`
(4 y 5), sus destrezas en `_comun/registro.js` y el §7 de `docs/practicas-unidad8.md` (las dos filas de la tabla de
prácticas, U8-3A-02 y U8-4C-09 con práctica, 20 de 41 nucleares con práctica, y una línea en «Lo que este reparto añade»).

Fuera de la ficha, porque un ejercicio nuevo no pasa `npm test` sin ello (sin reclamo vivo de otra tarea en ninguno, y
como hizo la 291): la lista de ejercicios por práctica de `tests/practicas-comun.test.js` (y el total de la U8, de 45 a 47) y
la descripción de las dos en `practicas/portada.js`. Un test de `nombre-mas-preciso` miraba la palabra «NaN» también
dentro de los SVG («dominant-baseline» la contiene): ahora mira el texto sin las figuras.

## Comprobado

- `npm test` 3835/3835, código de salida 0. Los tests nuevos fallan sin el cambio: con los tests nuevos y el código de antes
  (worktree temporal, ya borrado), 13 fallos y el fichero de `nombre-mas-preciso` no carga.
- Chrome sin pantalla (`hechos/notas/s-20261230T165448-4475e65a-clics-293.mjs`, perfil y puerto propios, `try/finally` y
  `kill`): los dos ejercicios a 375 y 1280 px, en español y en inglés, seis ítems cada vez respondiendo bien, mal y con
  «No lo sé»: sin desbordes ni errores de consola; las figuras de la explicación (el triángulo de la escalera con la x en la
  pared, el fondo de la caja con su diagonal) se leen a 375 px.
- De la prueba salieron dos arreglos: el ejemplo 5-6-8 de la introducción tenía un ángulo de 87° (la base no lo dibuja: casi
  recto) y pasó a 4-6-8; y «esa cuenta no comprueba nada» pasó a «esa suma» (la regla de la 288: «cuenta» no se traduce
  por *sum*).

## Para Juan Luis

Nada que decidir. Si quiere más variedad de escaleras, la escalera de la base tendría que admitir otro contexto (un
camión de bomberos, una pared más alta): sería una tarea corta de la base, no de esta práctica.

## Para las tareas semanales

Las propuestas de las tareas 3 y 4 de la U8 las rehace la 296; estos dos ejercicios pueden entrar en ellas (el 4 de
`hipotenusa-o-cateto` es de la sesión 9, semana 3; el 5 de `nombre-mas-preciso`, de la sesión 13, semana 4).
