# ENTREGA · Tarea 288 · «Sum» solo para las sumas

Sesión: s-20261228T183223-231fcd92 · commit del código: 63717fc6

## Qué se ha hecho

En inglés, «cuenta» salía traducida por «sum» también cuando la cuenta era un producto, una potencia o una
mezcla de sumas y restas. Ahora:

- **«expression»** en `parentesis-enteros`, en toda la práctica: «Expression A» / «Expression B», «Work out both
  expressions», «Write the expression without brackets», «the original expression», «so that the expression gives
  the answer»… y «What is it worth?» en vez de «What is the sum worth?» (como ya decía su ejercicio 4 en «¿Cuánto
  vale?»). La práctica no tenía ningún «calculation»: queda con una sola palabra.
- **«calculation»** en las demás, donde el español dice «cuenta»: `dos-signos` (7), `saltos` (12; no estaba en la
  lista de la ficha, salió con el script; ya decía «calculation» en dos explicaciones y «sum» en el resto),
  `jerarquia` (2: «The calculation now reads:» y la introducción del ejercicio 4), `errores1` (2: «The calculations
  are right», «no calculation is wrong»), `distributiva` (1: «is not a complete calculation»; tampoco estaba en la
  lista), `suma-resta` (1: el detalle del ejercicio 2, «equivalents, calculation and simplification») y `leelo4`
  (1: el detalle, «Read fractions and calculations with fractions in English»).
- **«sum» se queda** donde es una suma de verdad, y el español dice «suma»: la suma de las cifras (`errores`,
  `semaforo`, la base), «the square of a sum» y «the sum of the squares» (`exponente`, `expresion`), «Sum or
  product?» (`signos-producto`), «before products and sums» (`coloca-enteros`, `coloca-decimales`, `parentesis`), el
  vocabulario de `leelo3` y `leelo4` (sum = suma), la descomposición en `constructor` y `lee-decimales`, «A product or
  a power inside a sum» (`jerarquia-enteros`), «A sum in three lines» (`suma-resta`), «the sum of b and c»
  (`errores1`, `expresion`)… De las quince prácticas de la lista, nueve no tenían ningún «sum» por «cuenta»:
  `jerarquia-enteros`, `coloca-enteros`, `signos-producto`, `leelo3`, `coloca-decimales`, `constructor`,
  `exponente`, `expresion` y `errores` (todas sus «sum» son sumas). La app principal (`src/`) tampoco tiene ninguno.

Solo cambian textos en inglés: ni ids de ejercicio, ni claves, ni puntos, ni progreso guardado, ni generadores (el
repaso de realismo no aplica: ningún número cambia). Una sola pregunta por respuesta, como antes.

## Cómo se ha comprobado

- Test nuevo `tests/practicas-sum-solo-sumas.test.js` (4 tests; los 4 fallaban sin el cambio): recorre **todas** las
  prácticas y falla si un par es/en (`es: …, en: …`, `L(…)`, `par(…)`, `bi(…)`…) dice «cuenta» en español y «sum»
  en inglés; `saltos` sin ningún «sum»; `parentesis-enteros` con «Expression A», «What is it worth?» y sin mezclar
  «calculation»; y cuántos «sum» (sumas de verdad) quedan en las prácticas tocadas.
- `npm test`: 3773/3773, código de salida 0.
- Chrome sin pantalla (`hechos/notas/s-20261228T183223-231fcd92-clics-288.mjs`), 375 y 1280 px, es y en, 17
  ejercicios (introducción y 3 ítems con respuesta al azar): 68 casos (17 ejercicios × es/en × 375/1280), cada ítem con «No lo sé» para pintar la explicación entera
  (`…-clics-288-nolose.mjs`; la primera variante, con respuestas al azar, se paró a los 8 casos por lenta). En inglés
  solo quedan «sum» de sumas de verdad («a sum solved in three lines», el vocabulario de `leelo4`); «Expression A /
  B» cabe a 375 px; sin desbordes ni errores de consola.

## Ficheros

Código (commit 63717fc6): `practicas/{parentesis-enteros,dos-signos,jerarquia,errores1,distributiva,suma-resta,leelo4,saltos}/textos.js`
y `tests/practicas-sum-solo-sumas.test.js`. Rastros: `hechos/reclamos/288--s-20261228T183223-231fcd92.md`,
`hechos/terminadas/288--s-20261228T183223-231fcd92.md`, `hechos/notas/s-20261228T183223-231fcd92-clics-288*.mjs`.

## Para Juan Luis

Nada que decidir. La propuesta del 21-12 en «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md` queda hecha (no toco
ese fichero: es de la línea F).
