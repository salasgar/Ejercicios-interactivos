# ENTREGA 83 — Revisión de las prácticas de 2.º del tema EST (Estadística)

Tres sesiones, todas Opus 5.5, abiertas por el lanzador y sin nadie delante: `s-20270102T001637-9596a6d7` (00:16 UTC: lectura a
mano, los cuatro primeros arreglos, los scripts de barrido y muestra, el cotejo con las infografías; su reclamo caducó sin el
barrido ni Chrome), `s-20270102T045659-60c51656` (04:57 UTC: relevo; caducó sin dejar nada más que un latido) y
`s-20270102T144549-03e692ca` (14:45 UTC, la que cierra: barrido, Chrome en tres pasadas y nueve arreglos más).
`npm test`: **5594/5594, código de salida 0, sobre f20d5ea3 (el último arreglo)**. Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las siete siguen con
`disponible: false`.

## Veredicto

| id | Práctica | Ejercicios | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 150 | `2e-poblacion-y-variables` | 3 | **APROBADA** | **el ej. 3 de preguntas tenía tres respuestas buenas**: «¿Qué pregunta da datos sin empujar la respuesta?» también la cumplían la pregunta doble y la vaga, que no empujan; ahora pide «¿Qué pregunta es clara, neutra y pregunta una sola cosa?» / «Which question is clear, neutral and asks only one thing?»; la pregunta vaga ya no se explica con «bastante» o «mucho» (no salían en «¿Comes en el comedor con frecuencia?» ni en «¿Qué tal el recreo?»); sin punto tras «…» («En este estudio: 0, 1, 2, 3….») — 0ff22a93; ej. 3, la muestra del colegio en inglés: «45 students chosen at random **from every year**» se leía como 45 por curso (el español dice «de todos los cursos», y el «No lo sé», «only 3 out of 900»): ahora «from the whole school» — a1d4a8f7; «Has elegido ¿…?» sin un punto detrás de la pregunta — df7f0403 |
| 151 | `2e-frecuencias` | 4 | **APROBADA** | ej. 3: **`generar` lanzaba** 1 vez de cada 20 000 («cuenta» con «salto»: ningún juego de datos en 6000 intentos) y el alumno habría visto «error en el ítem»; ahora sortea otro — 5b7469e0 |
| 152 | `2e-graficos` | 5 | **APROBADA** | el «No lo sé» del ej. 4 en inglés decía «The data they are categories» — 4c4de159 |
| 153 | `2e-centralizacion` | 4 | **APROBADA** | nada (el ej. 4, cuartiles, ver «Para Juan Luis») |
| 154 | `2e-analiza-los-datos` | 4 | **APROBADA** | ej. 4: fuera las conclusiones falsas con un porcentaje en fracción («El 125/6 % de los datos es 10», 44 de cada 600 ítems); «No lo sé» del atípico: la media con «≈» (decía «Arrastra la media hasta 67/3, lejos del grupo», y 22,3 apenas pasa al dato mayor del grupo: ahora «hacia él»); la media nueva del ej. 1, también con «≈» — bb5081d2; ej. 2: **el atípico, siempre claro** (salía 7, 10, 12, 15, 16, 17, 18, 29, 47, con el 29 también suelto; 1 de cada 20 000): más lejos de su vecino que lo que ocupa el resto — c842f23d; ej. 4, lo que se ve al fallar: «Has elegido El valor más repetido es 1.**.**», la conclusión citada con su punto dentro de las comillas y «es falsa: La…» — a092f442; «La mediana **de el** equipo B» → «del» (las plantillas de `_comun` ponen «de ${nombre}») y «Rango:» con mayúscula tras «es falsa.» — 77c904bd; el paso de la media «… = 88 x̄ = 88 : 26 = 44/13» → «… = 88; x̄ = 88 : 26 = 44/13 ≈ 3,38» — f20d5ea3 |
| 186 | `2e-leelo-est` | 4 | **APROBADA** | «This is called **a** ___.» (faltaba el artículo; las cuatro palabras empiezan por consonante, así que no delata) — 1156be7a; ej. 3: «Has elegido Halla el primer cuartil de los datos …, 7.**.**» sin el punto de más — b3c72eb9 |
| 187 | `2e-errores-est` | 4 | **APROBADA** | nada |

Ninguna reabierta: todo lo encontrado era pequeño (doce arreglos, cada uno en su commit, con su test y su rotura a propósito: el
test falla con el código de antes y pasa con el de ahora). La 84 puede poner `disponible: true` a las siete.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 560 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, y comprueba por un **segundo camino propio** (cuentas con números de JS, sin `estadistica.js`):
- **de escribir** (frecuencias 1-4, gráficos 1-3, centralización 1-4, el dato que falta): mi respuesta (recuento, relativa,
  porcentaje, acumuladas «menos de / o menos / más de», marca de clase y recuento en [a, b), huecos de la tabla, lectura de
  barras/sectores/histograma, ángulo = 360·f/N, media, moda única, mediana par e impar, cuartil por CUARTIL.INC y, además,
  que **las otras tres reglas de cuartil** —mitades con y sin la mediana, (n + 1)/4— den lo mismo) contra la de la práctica;
  que `evaluar` la acepte escrita en los dos idiomas (coma en español, punto en inglés; la relativa también como porcentaje)
  y rechace la de al lado; que cada error con nombre dé otro valor que la buena y que los demás, tenga nombre y pista en los
  dos idiomas, id válido para el registro, y que `evaluar` lo reconozca;
- **de elegir**: una sola buena, recalculada: la pieza del estudio pedida; el tipo de variable (y ninguna dudosa); el método
  de la situación; en «¿Qué gráfico?», mi tabla de qué vale para cada tipo de datos (cada distractor, en el lado contrario);
  en «Gráficos que engañan», `defectos()` de la figura da exactamente el engaño pedido; cómo cambia la media al añadir o
  quitar (recalculada); con el atípico, ningún valor repetido y el atípico separado del grupo más que todo el grupo; la
  función de la hoja que corresponde a la pregunta; **la verdad de cada conclusión** del ej. 4 (moda, porcentajes, «más de la
  mitad», media mayor que, mediana, «ningún dato pasa de», y las de dos grupos con media, mediana y rango); en «Caza el
  error», mi valor es la buena y ninguna falsa vale lo mismo; textos de las opciones distintos en cada idioma;
- cotas de realismo (cada dato dentro de la cota de su contexto, como mucho 40 datos; el atípico de los minutos, hasta 60);
  reserva; variedad por `clave`;
- textos (enunciado, opciones, «No lo sé» y el feedback de un fallo, en los dos idiomas; en «Léelo», en el idioma del ítem):
  restos, `×`, coma decimal en inglés, punto decimal en español, `÷` en español, guion como signo, punto tras «…», signo
  suelto, porcentaje en fracción; los SVG con `viewBox`, `role="img"` y `aria-label`.

**Resultado, sobre f20d5ea3: 560 000 ítems, 0 fallos.** La primera vez que se pasó (sobre 73015e6d, con los cuatro primeros
arreglos) dio dos fallos raros, 1 de cada 20 000 cada uno, los dos arreglados: `generar` del ej. 3 de `2e-frecuencias` lanzaba
(5b7469e0) y un atípico dudoso en el ej. 2 de `2e-analiza-los-datos` (c842f23d). Quedan cuatro **avisos**, que no son fallos de
la práctica: en inglés, el lector común lee «6.375» como millares y da «Type thousands without a comma» en vez del error con nombre
(137, 253, 110 y 69 de 20 000 en frecuencias ej. 4 y centralización ej. 1-3; solo con errores, nunca con la buena): propuesta 2.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (840). Leídos los enunciados con sus opciones y las explicaciones de
3 a 8 por ejercicio e idioma; **todas las cuentas comprobadas una a una** (recuentos, relativas, acumuladas, marcas de clase,
huecos, ángulos, medias de datos y de tablas, medianas par e impar, los cuartiles con la posición, los datos que faltan, las
medias de dos grupos y las conclusiones). De ahí salen los arreglos de la tabla, en particular el del ej. 3 de
`2e-poblacion-y-variables`. Las 20 frases de «Completa» (Léelo, ej. 4) con sus 60 distractores, las 12 consignas y los 29
términos del ej. 1, revisados uno a uno: ninguno encaja salvo el bueno («categorical» solo sale de distractor en «discrete» y
«continuous», nunca en «qualitative»).

Requisitos (nada que no se haya dado): cada ejercicio usa solo lo de sus ids y sus requisitos del TSV (recuento antes que
acumuladas, intervalos, gráficos y media; acumuladas antes que la tabla con huecos y la mediana de una tabla; media y mediana
antes que «qué medida», hoja de cálculo y conclusiones; media y acumuladas antes que «Caza el error»).

### 3. Cobertura
Las 22 destrezas 2E-EST-01 a 22 de `docs/practicas-2eso.md` se practican donde dice el plan, con la interacción que pide:
01 cuatro opciones (las otras piezas del mismo estudio); 02 tres botones; 03 método, muestra o pregunta; 04-07 un campo
(absoluta/relativa/porcentaje; «menos de», «o menos», «más de»; marca o recuento en [a, b) con un dato igual a b; cinco
tipos de hueco); 08 barras, polígono y sectores; 09 ángulo o datos del sector; 10 barra, «o más», «menos de»; 11 sirve / no
sirve / evolución, nunca un dudoso; 12 los cuatro engaños; 13-16 un campo; 17 dato que falta o cambio de la media; 18 con
atípico o con palabras; 19 de pregunta a función y al revés, con la hoja dibujada; 20 tabla o dos grupos; 21 y 22, Léelo y
Caza el error. La ficha pedía «casillas» en el ej. 1 de frecuencias: es un campo por ítem (un hueco por ítem), como dice la
propia interacción.

**Ejercicios de varios pasos**: ninguno; una pregunta por ítem en los 28.

### 4. Papel
**No hay hojas ni exámenes de 2.º del tema EST** en `mat/2º ESO/apuntes-2eso-bilingue/Statistics/`: solo las tres
infografías del reparto SEG (`tablas-y-graficos-estadisticos`, `media-mediana-y-moda`, `cuartiles`). Reserva vacía en las
siete (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`), como debe; los generadores la consultan. Notación cotejada con las
infografías: xᵢ, fᵢ, hᵢ = fᵢ/N, %, x̄, Me, Mo, Q1 y Q3, marca de clase / *midpoint*, *bar chart*, *pie chart*, *histogram*,
*outlier*, el ángulo = hᵢ · 360°, y **la regla de los cuartiles es la misma** (posición 1 + k · (n − 1) : 4; con ,5, la media
de los dos de al lado; CUARTIL en la hoja). El ejemplo de la infografía (120 alumnos de 2.º, 20 al azar, libros leídos en
verano) es también el primer estudio del ej. 1 de `2e-poblacion-y-variables`: es el ejemplo que se enseña, no un caso de hoja
ni de examen, y no se reserva (criterio de la 79). Una diferencia de vocabulario, ver la propuesta 3.

### 5. Chrome
Chrome sin ventana por CDP sobre una copia de HEAD (`git archive`, parche `window.__item` en `base.js` solo en la copia,
servidor en el 8783, Firebase y Firestore bloqueados en la red). Scripts en `chrome/` (`preparar.sh`, `cdp.mjs`, `recorrido.mjs`,
`hoja.py` para las hojas de contacto); registros, un paso por línea, en `chrome/registros/`. Cada ejercicio × 375/1200 px × es/en:
introducción, enunciado, un **fallo** (un error con nombre del propio ítem, o la opción siguiente a la buena), un **acierto** (la
buena escrita como en ese idioma, o la opción buena) y el **«No lo sé»**, con clics y tecleo de verdad (`Input.dispatchMouseEvent`,
`Input.insertText`), captura de página entera de cada paso, y en cada una: errores de JavaScript, desborde (página y elementos),
zonas de toque de menos de 44 px, restos (`undefined`, `NaN`, `[object`, `${`) y coma decimal en inglés.

1. **Sobre 73015e6d** (las siete, 28 ejercicios, 112 combinaciones, 560 pasos): 0 aciertos o fallos al revés, 0 errores de
   JavaScript, 0 desbordes, 0 zonas de toque pequeñas, 0 restos; todos los «No lo sé» con su explicación (y con «Solución» salvo
   en «Léelo», que acaba con la frase). Las alertas de «coma decimal en inglés» son `COUNTIF(A2:A11,2)`: el separador de argumentos
   de la hoja en inglés, bien puesto. De mirar unas 40 capturas (hojas de contacto de los fallos y «No lo sé» a 375 px, las dos
   lenguas) salieron, con las cuentas rehechas a mano (recuentos, acumuladas, intervalos, ángulos, medias, medianas, Q3, rangos):
   la muestra del colegio en inglés, el punto doble de «Has elegido …» (analiza, población, Léelo) y la puntuación de las
   conclusiones.
2. **Sobre b3c72eb9**, las cuatro tocadas (población, frecuencias, analiza, Léelo; 300 pasos): todo bien y los arreglos a la vista;
   salieron «de el equipo», la minúscula tras «es falsa.» y el paso de la media pegado (77c904bd, f20d5ea3).
3. **Sobre 77c904bd y f20d5ea3**, `2e-analiza-los-datos` otra vez (80 + 80 pasos): todo bien; las cuatro capturas del ej. 4 con sus
   cuentas comprobadas.

Visto y no arreglado (común, propuestas 7 y 8): a 375 px, «Solución: los porcentajes no suman el 100» / «%» (el «%» pasa solo a la
línea siguiente en `2e-graficos` ej. 5), y la unidad «°» de `2e-graficos` ej. 2 debajo del campo en vez de al lado.

## Para Juan Luis (una pregunta, no urgente; ya estaba abierta)
**¿Se dan los cuartiles en 2.º?** Es la pregunta de la tarea 01 (`docs/practicas-2eso.md`, §7) y la de la ENTREGA 49: el
decreto dice «E.1.4 Medidas de localización» y la tabla del mismo fichero anota que el departamento da media, moda y mediana, y los cuartiles no. El ej. 4 de `2e-centralizacion`
(Cuartiles) está bien hecho, con la regla de la infografía `cuartiles` y solo con ítems en que todas las reglas coinciden, y
queda aprobado. Si no se dan, la 84 (o quien publique) lo pone en `ocultos` del catálogo sin borrar nada; la consigna de
«Léelo» que dice «Find the first quartile» y la frase «The first ___ leaves one quarter…» seguirían saliendo (son vocabulario).

## Propuestas (fuera de mi alcance)
1. **Copias « 2» versionadas** en el tema: `2e-poblacion-y-variables/` y `2e-frecuencias/` (`estilos 2.css`, `index 2.html`,
   `practica 2.js`, `textos 2.js`) y `2e-leelo-est/` (`index 2.html`, `textos 2.js`). No las usa nada, pero GitHub Pages las
   publica. Para la 84, con el resto de las de 2.º (propuesta 1 de la 79).
2. `_comun/estadistica.js`, `leerNumero`: en inglés lee «6.375» como millares y avisa
   «Type thousands without a comma». Ninguna respuesta buena del tema tiene tres decimales (barrido: 0 casos), así que solo
   pasa con algunos errores con nombre (la media entre n + 1, la mediana como la media, N : h): el alumno ve el aviso en vez
   del error nombrado. Con la coma en español y el punto en inglés, tres cifras tras el separador decimal del idioma
   deberían leerse como decimales.
3. **«Rango» o «recorrido»**: `2e-analiza-los-datos` (y `compararGrupos` de `_comun`) dice «tienen más rango»; `2e-leelo-est`
   enseña «range = el recorrido». Las dos valen, pero un alumno ve dos palabras; las infografías no usan ninguna. Recomiendo
   «el recorrido (o rango)» la primera vez en cada práctica, o una sola (la que use el departamento).
4. `_comun/estadistica.js`, `VARIABLES`: «el salto de longitud» / «the long jump» es el nombre de la prueba, no la medida; como
   variable se lee mejor «la longitud del salto» / «the length of a long jump» (y el test de la 46 lo copia a mano).
5. `_comun/estadistica.js`, `afirmaciones`: las falsas de porcentaje usan el de otra fila sin mirar si es un decimal corto;
   la 83 las filtra en la práctica, pero cualquier otra que use `afirmaciones` se encontraría lo mismo.
6. (De la 46) más temas en los bancos de muestra y pregunta del ej. 3 de `2e-poblacion-y-variables` (6 y 5): un alumno que
   practique mucho los verá repetidos.
7. **Espacio duro antes de «%»** en `_comun`: `pegarSignos` (`piezas.js`) solo junta «€»; «100 %» se parte a 375 px (visto en
   `2e-graficos` ej. 5: «…no suman el 100» / «%»), y el texto sale de `estadistica.js` (`sectores-no-suman-100`). Juntar también
   «n %» en `pegarSignos` lo arregla en todas las prácticas a la vez.
8. **La unidad, debajo del campo**, en todas las prácticas de 2.º que la llevan (`2e-graficos`, `2e-capacidad`, `2e-volumenes`…):
   `input[type="text"] { width: 100% }` de `css/estilos.css` gana a `.campo-casilla { width: 7rem }` (más específico), así que el
   campo ocupa toda la línea y la unidad salta a la siguiente. Con `.respuesta-casillas .campo-casilla` (o `input.campo-casilla`) se
   vería como está pensado. `2e-graficos` además no copia las reglas de `.respuesta-casillas` que sí llevan las demás del tema.
