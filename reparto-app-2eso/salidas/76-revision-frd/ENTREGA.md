# ENTREGA 76 — Revisión de las prácticas de 2.º del tema FRD (Fracciones y decimales)

Sesión `s-20270102T000548-996f862b` (2-1-2027, de 00:05 a 00:40 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante):
barridos, revisión a mano, papel, 11 commits y esta ENTREGA en borrador. Se quedó esperando el informe de Chrome de su subagente y
el reclamo caducó a las 03:05. La relevó `s-20270102T035736-1754f08f` (Opus 5.5, también del lanzador, desde las 03:57), que rehízo
Chrome entero sobre HEAD, encontró y arregló dos fallos más (el de `2e-decimales` ej. 2 es serio) y cerró la tarea.
`npm test`: **5528/5528**, código de salida 0 (al cerrar, con los arreglos del relevo). Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las nueve
siguen con `disponible: false`.

## Veredicto

| id | Práctica | Ejercicios | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 120 | `2e-fracciones-signo` | 4 | **APROBADA** | el ejemplo de la introducción del ej. 3 acaba en el resultado (se quedaba en «= 3/4 · 1») — 3ab969a7; casos de la hoja reservados — 7f2cac93 |
| 121 | `2e-combinadas-fracciones` | 4 | **APROBADA** | «(−2)³ = −8» con el menos U+2212 en el «No lo sé» (era el guion ASCII en todo ítem de base negativa y exponente impar); cota de la cabecera, 125 — 43c7dc20; casos de la hoja — 7f2cac93; ej. 3 y 4: las operaciones que se tocan medían 43,5 px de ancho a 375 px (`min-width: 1.6em`), ahora `max(1.6em, 44px)`: 44 px a 375 y lo mismo que antes a 1200 — 1a0ae701 (relevo) |
| 122 | `2e-decimales` | 4 | **APROBADA** | ej. 4: «0,1 + 1/4» pide el resultado «como número decimal» (el campo no admite 7/20 y la consigna no lo decía) — 87c6a314; casos de la hoja — 7f2cac93; **ej. 2: elegir un valor falso en un paso contaba como acierto** (las falsas de `opcionesDePasoDec` traen el nombre del error en `id` y la página decide «mal» por `error`: no salía en rojo, no se registraba el error y el ítem acababa en acierto; ni el barrido ni los tests lo veían porque comparaban valores). `opcionesOrdenadas` copia el `id` en `error`; el test comprueba que solo la buena va sin error y cada falsa con su nombre, y falla con el fallo puesto — 1e542392 (relevo) |
| 123 | `2e-recta-y-orden` | 4 | **APROBADA** | en inglés «LCM(2, 6)» (decía «m.c.m.(2, 6)» y «the L.C.M.»); sin fracciones que valen un entero en el ej. 1 («3/3 ? 9/9», «20/10 ? −5/8») ni tarjetas «5/5» en el ej. 4 — a34f4580; casos de la hoja — 7f2cac93 |
| 124 | `2e-problemas-fracciones` | 3 | **APROBADA** | realismo: tablas de 2 a 5 m (salían de 12 m) — db501b07; institutos de 150 a 600 alumnos (salían de 40) y «No lo sé»: «se toma 1», «Sin 7/10 del total, quedan…» (decía «Se gasta 7/10» de alumnos que van de excursión y de páginas leídas), «1 part is left», sin «…» tras un cociente exacto, texto alternativo «1 sombreada» — 3b45845c; ej. 1 y 2: «1.200», «1,200» y «1 200» se leen 1200 (se leían 1,2: fallo a quien escribe el punto de los miles, 1477 de 20 000 ítems del ej. 2 piden 1000 litros o más) — 3a848d00 |
| 157 | `2e-decimales-periodicos` | 4 | **APROBADA** | «The answer is a terminating decimal» / «un decimal exacto» (faltaba el artículo); sin punto detrás de «19,777…» — 8de94a32. Ver la observación del ej. 4 |
| 158 | `2e-aproximacion` | 4 | **APROBADA** | realismo: tablas de 2 a 5 m (salían de 13 m) — db501b07; la mesa se mide «a ojo» (con cinta métrica nadie falla 15 cm en 250), «una balanza vieja» (falla hasta un 6 %), precios siempre con dos decimales («39,70 €», salía «39,7 €»), «5.0%» en inglés, «divide … into bags» — 2c4d206f; casos de la hoja — 7f2cac93 |
| 172 | `2e-leelo-frd` | 4 | **APROBADA** | la regla del número mixto decía «You say the whole part, and and the fraction» — cb81356a |
| 173 | `2e-errores-frd` | 4 | **APROBADA** | ninguno |

Ninguna reabierta: todo lo encontrado era pequeño. La 84 puede poner `disponible: true` a las nueve.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 720 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, y lo comprueba todo por un **segundo camino propio**: racionales con BigInt escritos en el script y un evaluador de
expresiones aparte (ni `fracciones.js` ni `decimales.js`). Por ejercicio:
- la respuesta buena, recalculada (sumas, productos, potencias, el hueco de «calcula mejor» y de «el número que falta», las
  combinadas enteras por el evaluador propio, cocientes, redondeos y truncamientos por cifras, errores absoluto y relativo, la
  generatriz, el tipo de decimal por los factores del denominador, las partes por división larga) y que el «No lo sé» acabe con ella;
- en las combinadas paso a paso, **cada paso canónico**: su valor, que la opción buena lo sea y que las falsas sean distintas entre
  sí y de la buena (por valor); al menos dos falsas;
- exactamente **una opción buena por valor** en las de elegir (leer en la recta, ordenar tarjetas, estimar, «Léelo», «Caza el
  error»), opciones y textos distintos entre sí; en «Estima», que la buena sea la más cercana al valor exacto y la siguiente esté
  al doble de distancia o más;
- los **errores con nombre**: ninguno vale lo mismo que la buena; ids válidos para el registro (138 en las nueve);
- **formas equivalentes** que teclea el alumno: coma y punto, los dos menos, «3,50» por 3,5, fracciones equivalentes en la
  generatriz; el separador de miles en los problemas (arreglado);
- **cotas de realismo** por contexto (ahorros, depósito, libro, ruta, instituto, precios de cada artículo, pesos, cortes, mesas,
  paquetes, conciertos, autobuses, gasolina, viajes), denominadores, tamaño de los resultados, nunca un entero donde se piden dos
  casillas, 8 marcas como mucho en la recta;
- **textos** (nombre, detalle, introducción, «No sé hacerlo», enunciado y «No lo sé» en los dos idiomas; uno de cada cuatro ítems en
  los dos): restos, `×`, coma decimal en inglés, punto decimal en español, `÷` en español, guion como signo menos, dos signos
  seguidos, puntuación, palabras repetidas.

**Resultado: 0 fallos** tras los arreglos (en la primera pasada, de 2000 ítems por ejercicio: el guion de «(−2)³ = -8» en 413 textos y «and and» en 250). Variedad: el ítem
más repetido, 5,8 % de los 3000 primeros (`2e-leelo-frd` ej. 4, 20 frases); el resto, por debajo del 2,4 %.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (10-12 en las de decimales, recta y «Caza el error»). Leídos unos 1000
enunciados con sus opciones y 3-5 «No lo sé» por ejercicio y por idioma; **todas las cuentas de esos «No lo sé» comprobadas una a
una** (m.c.m. y equivalentes, simplificaciones antes de multiplicar, potencias, combinadas con corchetes y potencias, divisiones
entre un decimal, combinadas con decimales, fracciones de y del resto, cambios, precios al peso con su redondeo, trozos enteros,
tipos de decimal, generatrices, redondeos, errores relativos, estimaciones). De ahí salen los arreglos de texto y de realismo de la
tabla. En «Léelo» las 20 frases de «Completa» y sus 60 palabras falsas, revisadas una a una: ninguna encaja; en «La consigna», las
cuatro tareas de cada ítem son distintas (aunque alguna dé el mismo número, se pregunta la tarea).

Requisitos (nada que no se haya dado): cada práctica usa solo lo de sus ids y sus requisitos del TSV; «Caza el error» va la última
del tema y solo usa ejercicios de las otras cuatro prácticas (sumas y productos, dividir entre un decimal, redondear, generatriz).

### 3. Cobertura
Las 29 destrezas de 2.º del tema (2E-FRD-02 a 10, 12 a 15, 17 a 32) se practican donde dice `docs/practicas-2eso.md`, con la
interacción que pide; las otras tres (FRD-01, 11 y 16) son repaso de 1.º (`REPASO_1O`) y las practica su práctica de 1.º.
**Una observación, no bloqueante**: 2E-FRD-19 («elegir la forma más cómoda según la situación», `2e-decimales-periodicos` ej. 4)
solo se practica en su faceta «valor exacto → fracción»: el enunciado siempre pide el valor exacto sin redondear y la buena es
siempre la fracción. La ficha 53 lo decidió así a propósito (con «la más cómoda» en abstracto habría dos respuestas buenas) y es
correcto; pero el alumno aprende pronto que «siempre es la fracción». Ver la propuesta 1.

### 4. Papel
Del tema hay en `mat/2º ESO/apuntes-2eso-bilingue/Fractions and decimals/` las **seis infografías** del reparto SEG y la **hoja de
repaso «Before we start»** (`hojas-de-repaso/antes-de-empezar.tex`, con soluciones). Ningún examen. Los ejercicios de la hoja que
las prácticas podían sacar tal cual están ahora en `CASOS_HOJA` (7f2cac93; `tests/practicas-2e-frd-hoja-antes-de-empezar.test.js`
comprueba que cada uno está reservado y que 20 000 ítems de cada generador no sacan ninguno): 4 a-d (4/5 − 1/6, 7/8 + 1/12,
1/3 − 5/6, 3 − 5/4), 5 a, e y f (2/3 · 9/10, −5/6 : 10/3, (2/5)²), 6 d (5/8 : (1/3 + 1/6), sin orden), 9 d (redondear 4,726),
10 e (3,6 : 0,4), 2 a y c (5/6 ? 5/8, −3/5 ? −3/4) y el reto 12 ((−2/5)², (−2/5)³). Los demás ejercicios de la hoja no los
puede sacar ningún generador (denominadores de 21 o de 9 en combinadas, divisor 0,05, combinadas sin paréntesis, fracciones de
una cantidad sin contexto). «Caza el error» no necesita reserva propia: sus ítems salen de los generadores de las prácticas de
origen, que ya consultan la suya. Los ejemplos de las infografías y de los recuadros de la hoja no son ejercicios: no se reservan.
Notación cotejada con las infografías: `·` para el producto y `:` para dividir, m.c.m. / LCM (la app decía «m.c.m.» en inglés:
arreglado), *reciprocal*, *number line*, *percent*, *round* / *truncate*, *absolute error* / *relative error*, *decimal places*:
igual.

### 5. Chrome
El subagente de la primera sesión llegó a probar 105 de las 140 combinaciones (sin 1200 px en inglés), sobre una copia de antes de los
arreglos, y su informe no se recogió. El relevo lo rehízo entero: copia `git archive` de HEAD en `/tmp/p2e76/arbol` con el parche
`window.__item` solo en la copia, servidor propio, Chrome sin ventana por CDP y Firebase bloqueado (nada de Firestore); los scripts,
los del subagente corregidos, están en `chrome/` de esta carpeta. **140/140 combinaciones** (35 ejercicios × 375/1200 px × es/en),
cada una con enunciado, un **fallo**, un **acierto** y «No lo sé» (en las combinadas paso a paso, un paso mal y un paso bien), clics
con eventos reales (`Input.dispatchMouseEvent`, `Input.insertText`); comprobado además: desbordes a lo ancho, zonas de toque de 44 px,
restos en el texto (`undefined`, `NaN`…), coma decimal en las páginas en inglés y errores de consola (**0**). 560 capturas.

Lo que salió:
- `2e-decimales` ej. 2: el paso mal no se marcaba. Era la app, no el guion: arreglado (tabla, 1e542392) y vuelto a probar en Chrome
  (la captura enseña 1,14 en rojo y 11,4 en verde en «¿Cuánto vale 3 · 3,8?»).
- `2e-combinadas-fracciones` ej. 3 y 4: botones de operación de 43,52 px a 375 px (medidos con `getBoundingClientRect`). Arreglado
  (1a0ae701) y medido otra vez: 44 px a 375 y 54,4 px a 1200, como antes.
- Falsas alarmas del guion, no de la app: en «Léelo» ej. 3 («La consigna») las opciones van en español a propósito (se elige la
  traducción de la consigna inglesa), y la primera página de cada Chrome nuevo tarda en cargar con Firebase bloqueado (el guion
  leía el ítem antes de tiempo; con más espera, pasa). Cada combinación ha pasado limpia al menos una vez sobre el árbol final.

Capturas miradas por mí (12, al menos una de cada práctica, casi todas a 375 px): Operaciones con fracciones ej. 2 fallo, Combinadas
ej. 3 paso mal, Decimales ej. 2 paso mal, Recta ej. 2 fallo en inglés, Problemas ej. 2 fallo, Periódicos ej. 3 «No lo sé» y ej. 4
fallo en inglés, Aproximación ej. 2 fallo en inglés, Léelo ej. 1 fallo y ej. 3 acierto a 1200 en inglés, Caza el error ej. 2 fallo en
inglés, Recta ej. 4 fallo a 1200 en inglés. Nada cortado, los botones se ven enteros y las cuentas de cada «No lo sé» comprobadas
(6/7 · 5/12 = 5/14; 4/3 + 2/3 = 2; 3 · 3,8 = 11,4; −1/3 en la recta; 390 : 3 · 4 = 520; 8,2̄6̄ = 744/90 = 124/15; 7 : 125 = 5,6 %;
43,68 : 2,6 = 16,8; 5/7 frente a 71,4 %; 21/20 > 1/2 > 0,45 > 20 %).

Barrido repetido al cerrar, con los arreglos del relevo: **0 fallos** (`barrido-salida.txt`).

## Propuestas (fuera de mi alcance o no urgentes)
1. **2E-FRD-19 entera** (`2e-decimales-periodicos` ej. 4): añadir situaciones con un criterio objetivo en las que la buena no sea la
   fracción, p. ej. «¿Cuánto paga cada uno? Se paga en euros y céntimos, redondeando al céntimo» (buena: el decimal redondeado;
   falsas: la fracción, que no se puede pagar, y el decimal cortado). Es un cambio de diseño de un ejercicio (generador, enunciado,
   explicación, tests), no un arreglo pequeño: si Juan Luis lo quiere, es una ficha para después de la 84. Tal como está, es correcto.
2. **Copias « 2» versionadas** (como dijo la 79): en este tema, 18 ficheros en `2e-decimales`, `2e-recta-y-orden`,
   `2e-problemas-fracciones`, `2e-decimales-periodicos` (solo `index 2.html` y `textos 2.js`) y `2e-errores-frd`. No los usa nada;
   que la 84 los borre todos de una vez con rutas explícitas.
3. **«Léelo», traducción**: la notación de cada ítem se fija al generarlo en su idioma, así que en la caja «See in English» de un
   ítem en español la notación sale con coma («How do you read this decimal aloud in English? 2,85»). Es la caja de traducción,
   no el ítem; cosmético. Arreglarlo es volver a escribir la notación en el idioma de la caja dentro de `enunciado` y `explica2`.
4. **Lo mismo en 1.º** (para PU2, no es de este reparto): `practicas/combinadas-fracciones/estilos.css` tiene la misma regla
   `.frac-op { min-width: 1.6em }`, así que sus botones de operación también se quedarán en unos 43,5 px a 375 px. El arreglo es el
   de 1a0ae701. Y conviene mirar si alguna práctica de 1.º con pasos y opciones tiene falsas con `id` y una página que mire `error`,
   como pasaba en `2e-decimales`.
5. **«20% = 20%»** en el «No lo sé» de `2e-recta-y-orden` ej. 4 cuando una tarjeta ya es un porcentaje: es un paso que no hace nada. No
   está mal, pero se podría escribir «20 % ya es un porcentaje» o quitar la línea.
