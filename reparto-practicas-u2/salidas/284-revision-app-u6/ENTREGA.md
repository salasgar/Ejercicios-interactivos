# ENTREGA · Tarea 284 · Revisar los ejercicios de la unidad 6 (línea F de la mejora, repartida)

Sesión `s-20261223T194257-825eaf80` (PU2 T284, ALTO). 23-12-2026, de 19:42 a 20:50 UTC.

## Qué se ha hecho

Las once prácticas de la U6, con el procedimiento de `comun/REVISION-APP.md` de los apuntes: cada una vista en un Chrome sin
pantalla (perfil y puerto propios, 375 y 1280 px, es/en, 6-8 ítems por ejercicio con su feedback) y, en Node, de 2000 a 4000 ítems
por ejercicio con **el feedback de cada respuesta posible** (cada opción falsa y las respuestas tecleadas que el generador prevé),
leído por formas distintas; los contextos de los problemas, contra sus cotas. Cada práctica tiene su fila en `REVISION-APP.md`.

| Práctica | Estado | Commit |
|---|---|---|
| traduce | arreglada | 4ce4fc97 |
| valor-numerico | revisada | — |
| terminos-semejantes | revisada | — |
| es-solucion | revisada | — |
| transposicion | arreglada | 6f3f01b7 |
| resuelve | revisada | — |
| parentesis-algebra | revisada | — |
| denominadores | arreglada | 18d74884 |
| problemas-ecuaciones | arreglada | 71f150b1 |
| errores6 | anotada («Caza el error») | — |
| leelo6 | revisada | — |

## Lo arreglado (con tests nuevos; `npm test` en verde en cada commit)

- **traduce**: la feria usaba la letra *a* («Si te subes a a atracciones», «If you go on a rides»; ahora *n*); las soluciones de
  «dentro de» y «hace» empezaban en minúscula en el feedback; el ej. 2 decía «Ha escrito otra expresión» / «Wrote a different
  expression» (ahora «Has…» / «You wrote…», como el resto de la práctica); la frase del enunciado iba entre «» también en inglés;
  «Has restado al revés» añadía el ejemplo fijo «tres menos que un número es x − 3», ajeno al ítem.
- **transposicion**: el feedback de «has cambiado / perdido el signo» repetía la cuenta buena justo antes de la solución («La
  cuenta bien hecha es x = 4 : 2 = 2. x = 4 : 2 = 2.»); el test de la revisión 191 la busca ahora en el feedback entero (su
  intención se mantiene: que el alumno vea la cuenta con el signo bueno). «deja quietos el resto» → «los demás números». En el
  ej. 1, con los dos números iguales, la llegada era la misma igualdad que la partida.
- **denominadores**: «Has dividido el m.c.m. entre el denominador y no ha multiplicado…» (ahora «no has»); la solución del ej. 2
  con un solo denominador decía «El m.c.m. de 4 es 4» (la 191 lo había cambiado solo en la ayuda).
- **problemas-ecuaciones**: (1) realismo con cota propia por contexto: cine de 4 a 12 € y palomitas de 3 a 9 € (salían 25 € y
  12 €), lápices de un alumno hasta 24 (salían 160), póster de 30 a 40 cm de ancho (salía de 15 cm); (2) ej. 5 «¿Tiene sentido?»:
  el error que se nombraba era el elegido y no el que no se vio («No se ha dado cuenta de que la ecuación está mal planteada»
  cuando lo mal hecho era la resolución); ahora además «No te has dado cuenta»; (3) el error de «otra persona» iba en segunda
  persona («has olvidado»); (4) **sin «Pienso un número» en el ej. 5**: un número pensado puede ser 25,6, −3 o 250, así que «x =
  25,6 no es un valor posible para el número que he pensado» era falso y «Sí, tiene sentido» se podía defender (regla de oro). En
  los demás ejercicios ese contexto sigue.

## Lo anotado (en las filas; nada de esto se ha tocado)

- `_comun/algebra.js`: el nombre de `menos-que-al-reves` lleva comillas españolas en inglés («three less than a number»); sale en
  el panel y en otras prácticas. Un fallo de `_comun/` no se toca desde aquí.
- Ejercicios con varias casillas y un solo «Comprobar»: `resuelve` 2 y `denominadores` 4 (tres huecos); `transposicion` 3 y 5 ya
  están en `VARIOS_PASOS`. Los cuatro están en la ENTREGA de la 283 para Juan Luis.
- `transposicion` 4: «Con los mismos números al revés» quita los signos (−9x = 3 → «3x = 9»), hecho a propósito.
- `leelo6` (y `leelo5`, y en parte `leelo4`): el porqué de cada distractor va en tercera persona y sin sujeto («ha leído otro
  número», «read a different number») y dos nombres llevan un ejemplo fijo. Propuesto en «Esperan tu sí» de
  `comun/MEJORA-FIN-DE-SEMANA.md`: igualar toda la familia en una sola tarea.
- Menores, en sus filas: la letra de las situaciones de `traduce` sin cursiva en el texto; en `valor-numerico` 2 y `resuelve` 2,
  con varias casillas mal el feedback habla solo de la primera; `es-solucion` 4 con «x = x»; `parentesis-algebra` 2 con un
  distractor «0»; `problemas-ecuaciones` 2 con fracciones en euros («x = 125/24»); `errores6` 3 mezcla «Has escrito» y «Ha perdido».

## Para Juan Luis

Una sola decisión, en «Esperan tu sí»: igualar el porqué de los «Léelo». Lo demás está hecho o anotado. La exclusión de «Pienso
un número» del ej. 5 de `problemas-ecuaciones` la he decidido yo porque la pregunta tenía dos respuestas defendibles; si
prefiere conservarlo, la alternativa es escribir «Pienso un número natural» en ese contexto.

## Cómo comprobarlo

`npm test` (3452/3452 al cerrar). Los muestreadores están en `/tmp/revision-app/u6/` (`muestras.mjs` genérico con el gancho de
`registrar.mjs`, y uno por práctica: `vn-fb.mjs`, `es-fb.mjs`, `tp-fb.mjs`, `re-fb.mjs`, `pa-fb.mjs`, `de-fb.mjs`, `pe-fb.mjs`,
`l6-muestras.mjs`); `revisar.mjs` con servidor en el 8284 y Chrome en el 9284.
