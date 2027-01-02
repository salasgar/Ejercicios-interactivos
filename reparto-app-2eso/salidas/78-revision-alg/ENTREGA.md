# ENTREGA 78 — Revisión de las prácticas de 2.º del tema ALG (Álgebra y ecuaciones)

Sesión `s-20270102T004556-98893a1a` (2-1-2027, desde las 00:45 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).
`npm test`: **5505/5505**, código de salida 0. Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las once siguen con
`disponible: false`; nada de `_comun/`, `portada.js` ni otras prácticas.

## Veredicto

| id | Práctica | Ej. | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 129 | `2e-lenguaje-algebraico` | 4 | **APROBADA** | ej. 3: la comprobación con «·» y el signo menos («9 · (−8) + 3», era «9(-8) + 3»); en las identidades de dos letras, el valor de la otra («m = 1, n = 3: 4 = 4»; decía «m = 1: 4 = 4» sin decir qué valía n); «La respuesta es una incógnita» en minúscula; ej. 4: «la fórmula **del** área» (era «de el») y «de lado (x + 4) cm» — 3ff681ed; reserva de la hoja — 3d8f3d04 |
| 130 | `2e-identidades-notables` | 3 | **APROBADA** | si el binomio lleva la a o la b, «el primer término es 3a y el segundo, 2b» (decía «Aquí a = 3a y b = 2b», que confunde las letras de la identidad con las del ejercicio); sin «m² = m²» — 9625c7cb, 0d5d9391; ej. 3: el feedback repite lo escrito sin dos signos («Tú has escrito (8 − n)²», salía «(8 + −n)²»; visto en Chrome) — 3a747546 |
| 131 | `2e-ecuaciones` | 4 | **APROBADA** | ej. 4: sin «1x» **en la ecuación del enunciado** («x² − 1x + 29»); sin repetir la línea «−10x = 8» cuando no hay nada que pasar; «La respuesta es una solución» en minúscula — 9d93bcc0 |
| 132 | `2e-problemas-ecuaciones` | 4 | **APROBADA** | «Llama x **al** número» (era «a el»); «¿**Con** cuántos cromos se queda…?»; «Junta los términos semejantes» si no hay paréntesis; euros delante en inglés («€164», también en las respuestas); «A rope 89 m long» (era «A 89 m rope»); ej. 3: el jardín es «de una casa» (el de 300-900 m de ancho era discutible como «demasiado grande») y su «No lo sé» ya no dice que «se cuentan personas u objetos» de una longitud — 3a1a45e1; ej. 4: **ningún distractor con la misma solución** que el problema dado (uno de cada siete ítems: «5x + 3 = 23» junto a «3x + 3 = 15», las dos con x = 4) — 549ec02c; reserva — 3d8f3d04 |
| 133 | `2e-segundo-grado` | 4 | **APROBADA** | ej. 2: «x = ±√(25/4)» (decía «±√25/4», que se lee √25 entre 4) — 7e6c81ec |
| 161 | `2e-monomios` | 4 | **APROBADA** | ej. 1: el término sin letra con un solo signo al sustituir («− 7», era «− −7») — 6255e9ce; «literal part» como en la infografía (decía «letters part»; «What is the literal part…», era «What are the letters part…») y en el ej. 4 la cuenta de los exponentes de ese ítem («m: 3 + 3 = 6; n: 2 + 1 = 3»; solo decía la regla; la letra que solo está en un factor, «n: 1») — 800883af, 69aabf36; reserva — 3d8f3d04 |
| 162 | `2e-polinomios` | 5 | **APROBADA** | ej. 1: «La respuesta es −8» (era «-8»); ej. 2: «− 2 − 3n²» (era «− 2 −3n²») — ce83a0a3 |
| 163 | `2e-segundo-grado-problemas` | 3 | **APROBADA** | ej. 3: «Llama x **al** ancho» (era «a el»); «the LCM» (era «the l.c.m.»); ej. 2: fuera las ecuaciones con un sumando 0 que da la pieza («(x − 3)² = 0 + 9», uno de cada cien ítems) — 0f4dfd90 |
| 164 | `2e-algoritmos-y-patrones` | 4 | **APROBADA** | ej. 2: la condición como pregunta («¿5 > 7? → no»; decía «5 ≤ 7 → no», una desigualdad cierta seguida de «no», en la mitad de los ítems con condición); ej. 1: «n» y no «1n», «24 + 5» y no «1 · 24 + 5», sin «+ 0», «6 − (−3)» (era «6 − −3»), la sucesión con «, » (era « , »); ej. 3: «da −34» con el signo menos de verdad en el enunciado (era «-34») y los miles con espacio («12 288») — dc93b6bd |
| 176 | `2e-leelo-alg` | 4 | **APROBADA** | ej. 3: «Check whether x = −2…» / «Substitute x = −2…» con el signo menos de verdad (era «x = -2») — 93e38bfd, 878f5509 |
| 177 | `2e-errores-alg` | 4 | **APROBADA** | sin arreglos propios; su «No lo sé» del ej. 1 es el de `2e-identidades-notables` y los de los ej. 2-4 los de `2e-ecuaciones` y `2e-segundo-grado`, así que recibe sus arreglos |

Ninguna reabierta: todo lo encontrado era pequeño (textos, un filtro de distractores, un filtro de lo que da la pieza, un texto del feedback). **La 84 puede poner
`disponible: true` a las once.** Ejercicios con varios pasos por diseño (regla 6): ninguno pide dos respuestas distintas; los de dos
casillas (segundo grado, factor común, «Al revés») piden las dos soluciones o las dos partes de un mismo resultado.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 43 ejercicios, 860 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, idioma alterno y, como `siguiente()` de la base, sin repetir los 12 últimos ítems. Dos partes:
- **Común** (`comun.mjs`, los 43 ejercicios): enunciado y «No lo sé» en los dos idiomas (uno de cada cuatro ítems en los dos):
  restos (`undefined`, `NaN`, `${`, `×`), guion como signo menos, dos signos seguidos, «1x», «+ 0», «x¹», `^` a la vista (salvo
  «x² se escribe x^2»), coma decimal en inglés y punto en español, letras del español en inglés (salvo nombres), «a el» / «de el»,
  cinco cifras sin espacio, signos sueltos o dobles, palabras repetidas (los SVG se leen por su texto alternativo); variedad.
- **Propia**, por un segundo camino (`propias.mjs`): un evaluador de expresiones propio (no `polinomios.js`) lee la ecuación del
  ítem y la resuelve por su cuenta (primer grado por interpolación; segundo grado por coeficientes y discriminante). Se comprueba:
  la solución o el tipo (una, ninguna, infinitas) de `2e-ecuaciones`; a, b, c (también con todo al otro miembro), las soluciones
  y que el ej. 2 sea ax² + c y el 3 ax² + bx en `2e-segundo-grado`; el número de soluciones, las soluciones del ej. 2 y la única
  positiva de los problemas (y su cota) en `2e-segundo-grado-problemas`; la solución del problema, que entre las ecuaciones a elegir
  solo una sea equivalente a la buena y que en «El mismo problema» solo una opción dé la misma ecuación en
  `2e-problemas-ecuaciones`; que en «Caza el error» (ej. 2-4) haya **exactamente una opción buena por valor** (por conjunto en el 4)
  y sea la marcada. Con las formas equivalentes que teclea el alumno (`−4/5`, `-4/5`, `x = −4/5`, `−8/10`, `−0,8`, `-0.8`), en las
  dos órdenes de las soluciones y con la doble escrita dos veces: todas se dan por buenas. Ningún error con nombre da la buena.
- **Resultado** (20 000 ítems por ejercicio, 860 000 en total; `barrido-salida.txt`):
  **0 fallos de las comprobaciones propias** y, de las comunes, solo cuatro avisos que no son fallos: «one .» en Léelo ej. 2 (el
  texto plano de dos `<span>` seguidos; en pantalla no hay espacio), « ; » entre los productos de la tabla de polinomios ej. 4
  (separador elegido a propósito), «medía el» tomado por «a el» (`\b` de JavaScript con la «í») y «n: 0 + 1» de mi primer arreglo
  del ej. 4 de monomios, rehecho después («n: 1», 69aabf36). Variedad: el ítem más repetido, 3,2 % de los 3000 primeros
  (`2e-leelo-alg` ej. 4, frases fijas); el resto, por debajo del 2,2 %; ninguno dos veces seguidas. Antes de los arreglos salieron, entre otros: «1x» en 56 de cada 2000 ecuaciones del ej. 4 de
  `2e-ecuaciones`; «-34» en 425 de cada 2000 enunciados del ej. 3 de algoritmos; «= 0 + 9» en 194 de cada 20 000 ecuaciones del
  ej. 2 de segundo grado con problemas; un distractor con la misma solución en 438 de cada 3000 ítems del ej. 4 de problemas.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (con opciones y «No lo sé»). Yo leí lenguaje algebraico, ecuaciones,
problemas con ecuaciones, segundo grado, segundo grado con problemas, Léelo y Caza el error (más de 600 enunciados, unas 150
explicaciones con **todas las cuentas comprobadas**: desarrollos, m.c.m., transposiciones, discriminantes, raíces, soluciones,
restos de fracciones, áreas de los problemas); un subagente (Sonnet) leyó monomios, polinomios, identidades y algoritmos con el
mismo guion (15 + 15 ítems y 5 + 5 explicaciones por ejercicio, cuentas apuntadas una a una) y yo comprobé en el código cada cosa
que encontró antes de arreglarla (la más seria, el «5 ≤ 7 → no» de algoritmos). Las 48 frases de «Completa» de Léelo y sus
distractores, revisadas: el coeficiente y el grado de «In the term 2x², the ___ is 2» nunca coinciden (`aDistintoN`); ninguna
otra admite dos palabras. En «La palabra», ninguna pareja de definiciones se solapa (quadratic / quadratic equation, term /
monomial, expression / polynomial son distintas).

Realismo: edades padre-hijo con el padre al menos 18 años mayor; cromos, cuerdas, patios, compras y fiestas con cotas creíbles;
en los problemas de segundo grado (20 000 ítems, aparte), huertos de 3 a 30 m de ancho (hasta 1350 m²), piscinas de 6-15 × 3-8 m con un paseo de 1 a 3 m, cuadrados de hasta 33 cm y números naturales hasta 30, todos enteros y dentro de su cota; tarifas de taxi (0,8-2 €/km), gimnasio, móvil y
local de fiesta creíbles; depósitos, libros y ahorros del ej. 2 de problemas, creíbles. El único contexto discutible era el jardín
«demasiado grande» (arreglado: «de una casa»).

Requisitos (nada que no se haya dado): ningún id del tema requiere uno de un tema posterior ni un id de ALG posterior (script sobre
`docs/inventario-2eso.tsv`); lo que usa cada ejercicio es lo de sus ids (p. ej. segundo grado con problemas usa identidades notables,
ALG-13 y 14, y denominadores, ALG-19, que van antes).

### 3. Cobertura
Las 37 destrezas de práctica de 2.º del tema (2E-ALG-01 a 39 menos 16 y 17, que son repaso de 1.º y las practican `es-solucion`,
`resuelve` y `transposicion` de 1.º) se practican donde dice `docs/practicas-2eso.md`, con la interacción que pide: teclear
expresiones (01, 02, 32, 04-12, 13, 14, 33), tres botones (03, 20, 29), dos casillas (15, 26-28, 30), tabla de productos con un hueco
(11), un campo con la solución (18, 19, 21-23, 31, 34, 37), elegir (24, 35, 36) y Léelo y Caza el error (38, 39).

### 4. Papel
De ALG hay en `mat/2º ESO/apuntes-2eso-bilingue/Algebra and equations/` siete infografías y la hoja de repaso «Before we start»
(`hojas-de-repaso/antes-de-empezar.tex`, reparto SEG). **Reserva**: `hoja.mjs` (salida en `hoja-salida.txt`) genera 30 000 ítems de
cada ejercicio que podría sacar un caso de la hoja y compara el objeto matemático entero (la ecuación, la expresión, el valor
numérico, o los campos del ítem en las frases): salen «twice the sum of a number and five», «twice a number, plus seven», la edad
«in 6 years' time» y «3 years ago», el valor de 3x + 7 con x = −2 y de −2x + 1 con x = −5, y «three consecutive numbers, 99». Van a
`CASOS_HOJA` de `2e-lenguaje-algebraico`, `2e-monomios` y
`2e-problemas-ecuaciones` (en `2e-monomios` también los otros tres valores de la hoja, 4x + 3 con x = 5, 4 + 5x con x = 2 y 10 − 4x con x = −3, por si salen: no salieron en 60 000 ítems; el x/3 + 4 con x = 12 no puede salir), con `tests/practicas-2e-alg-hoja-antes-de-empezar.test.js` (reservados, y ningún generador los saca en
20 000 ítems). Las 18 ecuaciones de la hoja (de 1.º: un paso, la x en los dos miembros) no las saca ninguna práctica. No hay
exámenes de 2.º: `HUELLAS_EXAMEN` vacío.
**Notación** cotejada con las infografías: `·`, `:`, m.c.m. / LCM, *like terms*, *constant term*, *common factor*, *both sides*,
*expand*, *factorise*, *discriminant*, *special product*, igual; **una diferencia**, *letters part* en la app y *literal part* en la
infografía de monomios: arreglado en la app (800883af).

### 5. Chrome
Subagente (Sonnet) con copia `git archive` de HEAD en `/tmp/p2e78/arbol` (refrescada tras mis arreglos de texto; parche
`window.__item` solo en la copia), servidor con hilos en el puerto 8778, Chrome sin ventana por CDP **de uno en uno** (la primera
pasada, en paralelo, se atascó por la carga del Mac y se repitió en secuencia), Firestore bloqueado. **172/172 combinaciones**
(43 ejercicios × 375/1200 px × es/en; informe entero en `chrome-informe.md`), cada una con enunciado, un **fallo**, un **acierto** y «No lo sé», con clics y tecleo reales
(`Input.dispatchMouseEvent`, `Input.insertText`). **0** aciertos/fallos al revés, **0** errores de JavaScript, **0** desbordes, **0**
zonas de toque por debajo de 44 px. Capturas (860) miradas por el subagente, al menos una por ejercicio; yo miré las dos de cada
hallazgo. Dos hallazgos:
1. `2e-identidades-notables` ej. 3: «Tú has escrito (8 + −n)²» con una casilla negativa. **Arreglado** (3a747546).
2. «Con la fórmula» (`2e-segundo-grado` ej. 4 y `2e-errores-alg` ej. 4, que comparten el texto) a 375 px: cuando la cuenta de un paso
   («x = (−17 − 19) / 6 = −36 / 6 = −6») no cabe en una línea, el número del paso queda junto a la segunda línea. Se lee, pero
   despista. Es del estilo común (`.cuenta` con `display: inline-block` dentro de `ol.pasos-ayuda`, `_comun/estilos.css`), que esta
   tarea no puede tocar: ver la propuesta 7.

## Para Juan Luis
Nada que decidir para publicar: las once quedan aprobadas. Un aviso de estilo que dejo como está: en «Léelo en inglés» los paréntesis
se leen *open brackets … close brackets* (plural), que es como se dice en las clases del Reino Unido; lo fijó la ficha 69 y es
coherente en toda la práctica.

## Propuestas (fuera de mi alcance)
1. **Pieza 08** (`_comun/polinomios.js`, `generarSegundoGrado` con `forma: 'preparar'`): a veces escribe un sumando 0 en el segundo
   miembro («(x − 3)² = 0 + 9»). La práctica ya lo descarta (0f4dfd90); conviene arreglarlo en la pieza para todas.
2. **«What does this term of the topic mean?»** (ej. 1 de las nueve «Léelo» de 2.º, la misma plantilla): en inglés natural es
   «What does this word mean?», y *term* confunde en álgebra (es también «término»). Es un cambio de nueve líneas en nueve prácticas de
   nueve temas: mejor de una vez, en la 84.
3. **Copias « 2» versionadas** (como dijeron la 79 y la 76): en este tema, 24 ficheros en `2e-identidades-notables`, `2e-leelo-alg`,
   `2e-polinomios`, `2e-problemas-ecuaciones`, `2e-segundo-grado` y `2e-segundo-grado-problemas`. No los usa nada; que la 84 los
   borre todos de una vez con rutas explícitas.
4. `2e-algoritmos-y-patrones`, ej. 3: algunos cambios falsos dan resultados grandes («Multiplica por 4» → 16 384) que el alumno tiene
   que calcular para descartarlos; no son la respuesta y son falsos sin duda, pero una cota también para los resultados de los cambios
   falsos (la de la buena es 2000) aligeraría la cuenta.
5. En el ej. 4 de `2e-monomios` los paréntesis envuelven también un factor sin coeficiente («(y) · (−2y)»); se lee bien, pero sobran.
6. En el Mac quedaba un Chrome sin ventana de otra sesión desde hacía 12 horas (perfil `/tmp/cdp-prof`, PID 26176). No es de esta
   tarea y no lo he tocado.
7. **`_comun/estilos.css`**: en `ol.pasos-ayuda`, un `.cuenta` largo (`inline-block`) que se parte en dos líneas a 375 px deja el número
   del paso junto a la segunda línea (captura `/tmp/p2e78/capturas/2e-errores-alg-ej4-375-es-fallo.png`, frente a
   `2e-segundo-grado-ej4-375-es-fallo.png` con números cortos). Vale para todas las prácticas con cuentas largas en el «No lo sé»;
   probar `vertical-align: top` en `.pasos-ayuda .cuenta` o dejar que la cuenta sea `inline` dentro de los pasos.

