# ENTREGA · Tarea 283 · Una sola pregunta por respuesta

Sesión `s-20261215T224649-e6f15d9d` (PU2 T283, ALTO), relevo de `s-20261214T145739-8b43ee3e` (caducó el 14-12
sin cierre ni código). 15-12-2026, de 22:46Z a 23:30Z. Commit del código: **`c3d57268`**, subido a `main`.
En cuanto GitHub Pages lo publica, está en la web. Sin nombres de alumnos: «el alumno de la versión breve».

La tabla de todos los ejercicios con más de una pregunta por ítem y la decisión de cada uno está en
[REPASO.md](REPASO.md).

## Qué ha cambiado para los alumnos (U3 y U4)

Cada ítem pide **una** respuesta y se comprueba una vez. La explicación al fallar y la de «No lo sé»
siguen contando el procedimiento entero. No cambia el número ni el orden de los ejercicios, ni sus
objetivos de puntos, así que el progreso guardado y las tareas abiertas siguen valiendo. Un ítem que
estuviera a medias antes del cambio se monta con la pregunta por defecto.

- **Solo el resultado** (la otra pregunta era el camino, o un sí/no que se acierta a cara o cruz):
  `potencias-enteros` 1-3 (ya no se tocan los negativos ni se elige el signo o la base),
  `saltos` 2 y 4, `dos-signos` 1 y 2, `signos-producto` 1 y 4, `multiplica-divide` 3 (la inversa;
  «fracción · inversa = 1» lo enseña el feedback).
- **Una de las dos, al azar** (`pide` en el ítem, cerca del 50 %): `equivalentes` 4 (el m.c.m. o los
  numeradores), `simplifica` 3 (el m.c.d. o la irreducible), `saltos` 5 (la cuenta o la frase de
  respuesta), `dos-signos` 3 (los signos o el resultado), `opuestos` 3 (el opuesto o el valor absoluto),
  `variacion` 5 (la cuenta o el resultado) y `saltos` 3 (con palabras, la cuenta; con números, el
  resultado, como ya alternaba).
- Errores con nombre que ya no pueden darse: `cuenta-mal-los-negativos` y `base-equivocada`
  (`potencias-enteros`) y `producto-no-es-uno` (`multiplica-divide`). Ninguno estaba en `registro.js`.
  Los fallos de signo se siguen nombrando por el valor (`signo-cambiado`, `restar-negativo`…). En
  `dos-signos` 3 y `variacion` 5, el resultado equivocado se nombra con el error del término o de la
  cuenta que lo explica.
- **Tiempo por ejercicio** (279, `seg`): desde el 15-12 por la noche bajará en estos 17 ejercicios. Es
  por el cambio, no por los alumnos.

## La versión breve (punto 4)

`VARIOS_PASOS` en `practicas/_comun/tareas.js`: 51 ejercicios en los que un ítem pide más de una
respuesta. Son los que **se quedan** así (la destreza es el procedimiento), los «Caza el error» que
**Juan Luis tiene que revisar** y los de **otras unidades** que aún no se han arreglado. Cuando se
arregle uno, se quita de la lista.

- `breveDeTarea` los aparta por defecto (`evitar = esDeVariosPasos`) y solo los coge si no hay otros con
  los que llegar. Lo usan los cinco sitios que pasan por `tareaPara`, sin lecturas nuevas.
- `erroresTareas` rechaza un `breve` declarado que lleve uno («pide varias respuestas por pregunta»): el
  editor no deja guardarlo.
- **Qué cambia en las tareas de Juan Luis** (con la composición de la tabla de la ENTREGA de la 281; su
  configuración no se ha vuelto a leer): el reparto por defecto aparta `arbol` 1 y 2 y `divisiones` 1
  (tarea 2), `venn` 2 y 4 (tarea 3), `jerarquia-enteros` 3 (18), `errores3` 1 (19), `suma-resta` 2 (21)
  y `transposicion` 3 (27). Cada uno lo sustituye el siguiente ★ (o el primero de elegir) de un solo
  paso. **Ninguna tarea se queda con menos de 2**: perdían como mucho 2 de 5. Las demás, igual. En la
  plantilla, la semana 2 queda en criba 2, semáforo 3, divisiones 2, criba 1 y árbol 3. Si el alumno de
  la versión breve ya ha hecho alguna de esas tareas, lo hecho en un ejercicio apartado deja de contarle.
  Según su plan, las tiene con plazo de enero a marzo.

## Cómo se ha probado

- `tests/practicas-una-pregunta.test.js` (nuevo, 8 tests): `VARIOS_PASOS` existe en el catálogo, sin
  repetidos y sin ninguno de los arreglados; los seis que alternan sacan las dos preguntas (35-65 % en
  2000 ítems) y un ítem sin `pide` tiene la suya; `simplifica` 3 corrige solo lo que se pide; los errores
  con nombre de `dos-signos` 3, `variacion` 5, `potencias-enteros` y `signos-producto` casan con una sola
  respuesta; no queda ningún «Ahora calcula» ni «Paso 2:» en las prácticas tocadas; la versión breve se
  salta los de varios pasos y rechaza uno declarado.
- Retocados los tests de las prácticas tocadas (`practicas-<slug>`, `practicas-ayuda-<slug>`) y los de
  la 281 (`practicas-breve`: su tarea de ejemplo cambia `arbol` 1 y 2, `divisiones` 1 y
  `factorizaciones` 2 por ejercicios de un paso, para probar el reparto de la 281 tal cual).
- `npm test`: **3357/3357**.
- **Clics de verdad**: Chrome sin ventana por CDP, servidor local que deja el ítem en `window.__item`
  para saber la respuesta buena, a **375 y 1200 px**. En los 17 ejercicios, 9 ítems por ejercicio y
  ancho: 3 aciertos, 3 fallos y 3 «No lo sé». Tras una sola respuesta sale la tarjeta que toca (bien,
  mal o ayuda), no queda nada que contestar en el ítem y no hay desbordes. En los que alternan salieron
  las dos preguntas en los dos anchos. Sin errores de consola. **306 respuestas, todas bien.** Guion:
  `/tmp/t283/clics.mjs`, fuera del repositorio; Chrome cerrado al acabar.

## Ficheros

Los de la ficha, más dos que la ficha no nombraba: `tests/practicas-una-pregunta.test.js` (nuevo) y los
`tests/practicas-ayuda-<slug>.test.js` de las prácticas tocadas (comprobaban la respuesta doble de la
explicación). `catalogo.js` y `registro.js`, sin tocar. `estilos.css` de `saltos` conserva las clases
del reparto en fichas, que ya no se usan; son inofensivas.

## Fichas propuestas para las demás unidades (no se ha tocado su código)

Mientras no se hagan, sus ejercicios están en `VARIOS_PASOS` y el alumno de la versión breve no los ve.
Cada ficha, como esta: ALTO, toca solo las prácticas que nombra y sus tests, y quita de `VARIOS_PASOS`
lo que arregle. Las decisiones de cada ejercicio, en REPASO.md.

1. **U1** (`exponente` 3, `raiz` 1, `mental` 1 y 2, `distributiva` 1 y 3, `propiedades` 3), 2 h: uno de
   los dos al azar en cada uno; en `mental` 1, el ajuste o el resultado; en `propiedades` 3 (★), la tabla
   queda como ayuda que no cuenta y se pregunta solo la última cifra. Que mire también `raiz` 2 y
   `division` 1 (dos casillas a la vez). Se quedan `jerarquia` 1-3, `parentesis` 1-3 y `propiedades` 1.
2. **U2** (`arbol` 2, `criba` 3, `baldosas` 3, `venn` 2 y 4, `factorizaciones` 2, `fichas-de-pablo` 5
   y 7), 2 h 30 min: una sola pantalla en los de «sí o no y después…» (tocar el factor compuesto o «Está
   terminada»; el cociente o «No es múltiplo»; «No hay primos comunes: el m.c.d. es 1»). En `criba` 3 y
   `baldosas` 3, uno de los dos. Se quedan `arbol` 1 y `divisiones` 1. Son las tareas pasadas que el
   alumno de la versión breve tiene que rehacer (tareas 1-3): conviene antes de febrero.
3. **Ortografía** (`ortografia-tildes` 1), 45 min: la sílaba tónica o aguda/llana/esdrújula, al azar.
   `montarDosPasos` de `_comun/ortografia.js` solo lo usa ella.
4. **U5** (`multiplica-divide-decimales` 7), 45 min: solo el precio por unidad; cuál sale más barato, en
   el feedback. Se quedan `coloca-decimales` 1 y 2.
5. **U6** (`transposicion` 3 y 5), 1 h: en el 3, el paso o la solución, al azar; en el 5, solo la
   solución (comprobar es el camino). Que mire `resuelve` 2 y `denominadores` 4 (tres huecos).
6. **U7**: nada que quitar con seguridad. Que la ficha de su próxima reabierta mire `regla-de-tres` 1 y
   3 y `descuentos` 1 y 5 (dos casillas a la vez).
7. **U8**: solo `errores8` 1 («Caza el error», pendiente de Juan Luis). Las prácticas nuevas nacen con
   la regla 10; `perimetro-o-area` 3 (número y unidad) y `que-movimiento` 3, a mirar en su revisión.
8. **«Caza el error» con dos preguntas** (`errores1` 2, `errores` 2, `errores3` 1, `errores4` 1,
   `suma-resta` 5, `combinadas-fracciones` 3, `errores5` 1, `errores7` 1, `errores8` 1): **no se tocan**
   hasta que Juan Luis los revise (lo dijo el 10-12). Cuando lo haga, una ficha para todos.

## Lo que le queda a Juan Luis

Nada para que funcione. Si quiere, decir si está de acuerdo con lo que **se queda** con varios pasos
(jerarquía paso a paso, árbol, escalera de divisiones, colocar paréntesis buscando todos los
resultados, simplificar paso a paso y la suma con distinto denominador guiada) y revisar los «Caza el
error», que siguen como estaban.
