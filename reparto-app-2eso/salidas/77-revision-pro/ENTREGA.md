# ENTREGA 77 — Revisión de las prácticas de 2.º del tema PRO (Proporcionalidad y porcentajes)

Dos sesiones (2-1-2027; Opus 5.5, abiertas por el lanzador, sin nadie delante):
- `s-20270102T043635-87aa2c08`, desde las 04:36 UTC: barridos, lectura a mano, cobertura, papel, 14 arreglos y una primera
  pasada de Chrome; su reclamo caducó a las 07:36 sin cierre.
- `s-20270102T081642-29030d3c` (relevo), desde las 08:16 UTC: la pasada de Chrome entera sobre HEAD con las capturas
  miradas, una cata propia de la muestra a mano, 6 arreglos más y el barrido repetido con ellos.

`npm test`: **5586/5586**, código de salida 0 (con todos los arreglos). Nada cambia para los alumnos: `catalogo.js` sin tocar (lo
hace la 84), las ocho siguen con `disponible: false`.

## Veredicto

| id | Práctica | Ejercicios | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito) |
|---|---|---|---|---|
| 125 | `2e-magnitudes` | 3 | **APROBADA** | realismo: la tabla de 2-6 €/kg es de **fresas** (eran naranjas, que no cuestan 6 €/kg); la caja de traducción del ej. 3 decía «Completa la tabla» también cuando se pide la constante — 5fedf988; ej. 3 a 375 px: el rótulo de la fila («Kilos de naranjas») se metía en la celda de al lado y la tabla de la pasta sobraba 7 px (el `nowrap` de `css/estilos.css`) — 5d5550ba; casos de la hoja — 55f013bd |
| 126 | `2e-proporcionalidad` | 4 | **APROBADA** | realismo: una vuelta a la pista de **1,5 a 3,3 min** (salían 5 min por vuelta, que es andar; regla del 16-10: 90-200 s), naranjas de 1 a 3 €/kg (salían a 6), viajes en coche de 1000 km como mucho (salían 1320 km), ciudades del mapa a 2 km o más (a 1 : 25 000 salían a 500 m) y «para comprar lotería» (tres amigos ponían de 30 a 135 € para «un décimo»); «No lo sé» en inglés con el euro delante y los miles iguales a los dos lados («216 000 : 54 000») — bf93a34a; ej. 3 a 375 px: la tabla de magnitudes del «No lo sé» se cortaba y la columna «Con la incógnita» (directa o inversa, lo que pide la ficha) quedaba fuera; ahora son tres columnas y la relación va debajo del nombre — 60f515e4; lector de miles — 787e8863; casos de la hoja — 55f013bd; «No lo sé» del ej. 4: «Lee qué relaciona el problema. La incógnita…» (ponía dos puntos y seguía con mayúscula) — 74a362fd |
| 127 | `2e-porcentajes` | 4 | **APROBADA** | «100%» sin espacio en el «No lo sé» en inglés — 2eecd068; lector de miles — 787e8863; casos de la hoja — 55f013bd |
| 128 | `2e-variaciones` | 4 | **APROBADA** | realismo: chaquetas de 300 € como mucho, zapatillas de 30-200 €, juegos de 80 €, camisetas de 60 € (salían de 600, 400 y 590 €), 80-250 m³ de agua al año (salían 400) y entradas **de concierto** (de cine a 44 € no); euros con dos decimales («46,20 €», salía «46,2 €»); en inglés «100%», «an 8%» (decía «a 8%») y «€12»; «Los suscriptores de un canal aumentan…» (decía «Un canal tiene unos suscriptores que aumentan…») — c2bd13b3; lector de miles — 787e8863; casos de la hoja — 55f013bd |
| 159 | `2e-repartos-y-escalas` | 4 | **APROBADA** | «¿Cuánto recibe **cada una**?» cuando todas son mujeres (casi 1 de cada 5 ítems del ej. 1 decía «cada uno» de dos chicas); realismo: el salón del plano mide de 3 a 9 m (salían 15 m); en inglés el euro delante en el «No lo sé» («€91»), «On the plan of a flat» (decía «On a flat plan»), «does she / does he» para la excursionista y el ciclista (decía «its speed», «does it take») y las horas simplificadas («3 h», no «600/200 h») — 06d3d708; casos de la hoja — 55f013bd; ej. 4, «No lo sé»: con horas enteras ya no pasa a horas lo que está en horas («2 h = 120 : 60 = 2 h») y con horas y minutos dice de dónde salen los minutos («3 h 40 min = 3 · 60 + 40 = 220 min») — 3cd920fa; espacio duro de verdad (`const NBSP` era un espacio normal: a 375 px se partía «is 33 / cm tall» y «(100 cm = 1 / m)») y «1 cm del mapa / del plano / de la maqueta» (decía «del dibujo» también de una maqueta) — 9fa9917a |
| 160 | `2e-compras-y-facturas` | 4 | **APROBADA** | en inglés el euro delante en el «No lo sé», como en el enunciado («€1 = $1.17», «€49.92»; salía «1 € =» y «49.92 €»), y «A fruit and vegetable purchase costs…» (decía «shop», una tienda que cuesta 18 €) — 0a2e71b4; ej. 3: la comprobación de la factura del móvil decía «cuota fija + consumo + IVA» y la cuenta restaba el descuento — f32c753e; ej. 4: las tres ofertas, de tipo o tamaño distintos (en el 37 % de los ítems salían dos «Pack de 3 briks» a precios distintos, o dos «segunda a mitad de precio», que una tienda no pone y que se descartan mirando solo el total) — f711de3f; espacio duro de verdad (el mismo `const NBSP` falso, y «1 € =», «por 250 €», «0,15 €/kWh» con espacio escrito a mano) — 06c237dd; ej. 3: el «?» de la factura en el centro de su casilla (quedaba encima del borde derecho, visto a 375 y 1200 px) — 548d6810 |
| 174 | `2e-leelo-pro` | 4 | **APROBADA** | realismo: «tres bicis» en vez de «**media bici**» en «La consigna», ciudades del mapa a 2 km o más (a 1 : 10 000 salían a 200 m) y el IVA incluido de cada cosa, el de España: un libro al 4 % (salía «A book costs €450 with 21% VAT»), una noche de hotel al 10 %, una bici al 21 % — f570e676 |
| 175 | `2e-errores-pro` | 4 | **APROBADA** | ninguno propio: sus ítems salen de los generadores de magnitudes, proporcionalidad, porcentajes y variaciones, y heredan sus arreglos (también la reserva de la hoja) |

Ninguna reabierta: todo lo encontrado era pequeño. **La 84 puede poner `disponible: true` a las ocho.**

El **lector de miles** (787e8863) es el arreglo de más peso: en proporcionalidad, porcentajes y variaciones muchas respuestas son
enteros de 1000 o más (páginas, visitas, habitantes, sueldos; en el ej. 3 de porcentajes, casi todas). Quien escribía «1.200»
fallaba (se leía 1,2) y quien escribía «1 200», como lo escribe el propio enunciado, no podía ni comprobar. Ahora los espacios
son siempre separadores de miles, y «1.200» o «1,200» se leen como decimal salvo que así fallen y como miles acierten (lo mismo
que hizo la 76 en `2e-problemas-fracciones`). Un decimal sigue siendo un decimal («46,2»).

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 620 000 en total)
`barrido.mjs` (esta carpeta; salida en `barrido-salida.txt`) carga cada práctica con su **declaración real** (`declaracionDe`),
semillas fijas, y lo comprueba por un **segundo camino propio** (racionales con BigInt y las fórmulas escritas en el script, no
las de `logica.js`). Por ejercicio:
- la respuesta buena, recalculada (productos cruzados, reglas de tres directa e inversa, compuesta con el sentido de cada magnitud
  escrito aparte, porcentajes en décimas, índices simples y encadenados, inicial y porcentaje de variación desde I y F, repartos
  directos e inversos, escalas con cambio de unidad, d = v · t con minutos, cambios de moneda, IVA, facturas línea a línea, precio
  por unidad de cada oferta), y que el «No lo sé» acabe con ella (el número de «La respuesta es …», leído en su idioma);
- exactamente **una buena por valor** en las de elegir (el método, más de 100 y menos de 1, la oferta, «Léelo», «Caza el
  error»), opciones distintas entre sí por valor y por texto; en «¿Qué método?», nunca «directa» en un problema de porcentaje,
  reparto o escala (también se resuelve con ella);
- los **errores con nombre**: ninguno vale lo mismo que la buena, ni dos entre sí; ids válidos para el registro;
- **cotas de realismo** escritas en el script por el objeto que nombra el enunciado (de ahí salen los arreglos de la tabla): tasas
  de cada contexto, ritmos de antes y de después en la compuesta, kilómetros del viaje y del mapa, precios de cada cosa, m³ de agua,
  salones, IVA de España de cada producto, tipos de cambio, totales de las facturas;
- **textos** (enunciado y «No lo sé» en los dos idiomas; uno de cada cuatro ítems en los dos): restos, `×`, coma decimal en inglés,
  punto decimal en español, `÷` en español, guion como signo menos, «€» detrás del número en inglés, «%» separado del número en
  inglés y pegado en español, «a 8%», euros con una sola cifra decimal, «cada uno» con todas mujeres, puntuación, palabras
  repetidas.

**Resultado: 0 fallos** tras los arreglos (repetido por el relevo con sus arreglos: 0 fallos en 620 000 ítems; `barrido-salida.txt` es ya esa pasada). En la primera pasada (2000 ítems por ejercicio): 53 tipos de fallo, la mayoría de
texto en inglés («74 €», «80 %», «a 8%»), y los de realismo de la tabla. Variedad: el ítem más repetido, 3,8 % de los 3000
primeros (`2e-magnitudes` ej. 2, el banco de 32 situaciones de 1.º) y 4,3 % (`2e-leelo-pro` ej. 4, 26 frases); el resto, por debajo
del 2 %.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma con sus opciones y, en los 4 primeros, su «No lo sé» entero (salida en
`muestra-salida.txt`, ya con los arreglos). Leídos unos 900 enunciados y unos 250 «No lo sé», con sus cuentas comprobadas a mano (productos cruzados, reglas de tres, compuestas con sus dos razones, tantos por ciento, índices, iniciales,
encadenados, repartos, escalas, velocidades, cambios, IVA, facturas, precios por unidad); el resultado final de todos los
ítems, además, lo comprueba el barrido. De ahí salen casi todos los arreglos de
realismo (la atleta que andaba, las naranjas a 6 €/kg, la entrada de cine de 44 €, la camiseta de 590 €, la media bici, el libro
al 21 %, el salón de 15 m) y de texto («cada uno» de dos chicas, «its speed» de una excursionista, «a flat plan», «a fruit and
vegetable shop costs», «Un canal tiene unos suscriptores que aumentan»). En «Léelo», las 26 frases de «Completa» con sus 78
palabras falsas, revisadas una a una: ninguna encaja; en «La palabra», los distractores son siempre de otra familia (nunca
«percent» con «percentage», ni «rate» con «speed»); en «La consigna», las cuatro tareas de cada ítem son distintas.

Requisitos (nada que no se haya dado): cada práctica usa solo lo de sus ids y sus requisitos del TSV, y los ejercicios van en el
orden de los requisitos. «Caza el error» solo usa ejercicios de las cuatro primeras prácticas del tema, y «Léelo» y «Caza el
error» van los últimos. Ver la observación 2 sobre «¿Qué método?».

### 3. Cobertura
Las 25 destrezas de 2.º del tema (2E-PRO-02 a 26) se practican donde dice `docs/practicas-2eso.md`, con la interacción que pide:
el campo de la proporción, los tres botones, las casillas de la tabla, el campo con unidad, la tabla de magnitudes en el «No lo
sé» de la compuesta, los cuatro métodos, los porcentajes de más de 100 y de menos de 1, horas y minutos en la velocidad, la
factura dibujada con cuota fija, consumo, descuento e IVA, las ofertas sin dos precios por unidad iguales. 2E-PRO-01 es repaso de
1.º (`razones`). Ver la observación 3 sobre el «3 × 2» de 2E-PRO-23.

### 4. Papel
Del tema hay en `mat/2º ESO/apuntes-2eso-bilingue/Proportionality and percentages/` las **siete infografías** del reparto SEG y la
**hoja de repaso «Before we start»** (`hojas-de-repaso/antes-de-empezar.tex`, con soluciones). Ningún examen. Los ejercicios de la
hoja que las prácticas podían sacar con los mismos números y la misma pregunta (aunque cambie el contexto) están ahora en
`CASOS_HOJA` (55f013bd; `tests/practicas-2e-pro-hoja-antes-de-empezar.test.js` comprueba que cada uno está reservado y que 20 000
ítems de cada generador, y los de «Caza el error», no sacan ninguno): 2 a-c (x/9 = 8/12, 5/8 = x/40, 6/x = 9/15), 4 b (21 L en
300 km → 500 km), 5 a (4 pintores en 9 días → 6), 7 b (el 15 % de 200), 8 a y b (22 de 40, 19 de 25), 8 d (el 40 % son 360),
10 a (9 cm a 1 : 25 000), y el reto 11 (64 € tras un 20 %; +20 % y −20 %). Los demás no los puede sacar ningún generador (56 €
en 3 : 5, lotería de 8, 5 y 7 €, 25 % de 120, 8 % de 650, 12 % de 850, 25 % es 17, 56 € con un 25 %, 35 € más un 20 %, 210 km en
2 h 30 min) o son de otra destreza (el 4 a de la impresora y el 5 b, que pide los jardineros y no los días). Los ejemplos de los
recuadros no son ejercicios: no se reservan. «Léelo» no se reserva: lee la consigna, no la resuelve.

Notación cotejada con la hoja y las infografías: `·` y `:`, «ratio», «rule of three», «directly / inversely», «discount / off»,
«scale», «speed», «VAT», «exchange rate», «best value», índice de variación / «multiplier»: igual. **Una diferencia, para Juan
Luis**: la hoja escribe el euro detrás también en inglés («56.00 €», «7.5 € a ticket»), y la app, delante («€56»), como se escribe
en inglés. Ver la propuesta 1.

### 5. Chrome
Chrome headless con clics de verdad por CDP (`chrome/`: `driver.mjs`, un `test-*.mjs` por práctica y `test-consola.mjs`),
sobre una copia de HEAD servida en local (Firebase bloqueado; el único cambio de la copia es exponer el ítem en `window` para
saber qué respuesta es la buena). Cada ejercicio de las ocho, a **375 y 1200 px y en los dos idiomas** (124 combinaciones): el
enunciado, **un fallo** (la buena más una unidad en la última cifra, o la opción siguiente), **un acierto** (la buena escrita
como la escribiría un alumno en ese idioma) y **«No lo sé»**, con una captura de cada paso (unas 500) y, en cada captura,
desborde de la página y de la explicación, zonas de toque de 44 px o más, restos (`undefined`, `NaN`, `${`) y coma decimal en
inglés. Se comprueba que el fallo marca fallo y el acierto, acierto.

- Pasadas: magnitudes, proporcionalidad y porcentajes sobre f8333374; variaciones, repartos, compras, «Léelo» y «Caza el error»
  sobre 3cd920fa; y las seis primeras otra vez sobre 06c237dd (con todos los arreglos salvo el «?» de la factura, que se miró aparte en una captura de la figura). Consola: 0 errores en
  las 62 páginas (ocho prácticas, cada ejercicio en los dos idiomas, con «No lo sé»).
- **Resultado: las 124 combinaciones marcan bien el fallo, el acierto y el «No lo sé», sin desbordes a 375 px (ni de la página
  ni de las tablas, fracciones y figuras de la explicación), sin zonas de toque de menos de 44 px y sin restos.** Los únicos
  errores de las pasadas fueron de arranque (la primera página de cada Chrome aún en «Cargando…» con tres a la vez); se
  repitieron de dos en dos y salieron bien.
- Las tres alertas de «coma decimal en inglés» son falsas: «1:250,000» y «1 : 100,000» son miles en inglés, como en toda la app
  (`constructor`, `divisiones`, `redondeo`), y «1,15 si sube un 15 %» es la glosa en español de «multiplier» en «La palabra»,
  que va en español a propósito.
- Capturas miradas (unas 30, a 375 px sobre todo, fallo y «No lo sé»): tablas de la compuesta y de magnitudes dentro de los
  375 px, fracciones apiladas legibles, la factura, las ofertas, las tres casillas del reparto. De ahí salen cuatro arreglos: el «?» de la factura, la
  mayúscula tras dos puntos del ej. 4 de proporcionalidad, «33 / cm» partido en el ej. 3 de escalas (y con él el `NBSP` falso)
  y «1 cm on the drawing» en una maqueta.


## Observaciones y propuestas (fuera de mi alcance o no urgentes)
1. **El euro en inglés, hoja y app**: la hoja «Before we start» de PRO pone «56.00 €» en los enunciados en inglés; la app pone
   «€56» (ahora también en todos los «No lo sé»). Lo correcto en inglés es «€56». Si Juan Luis quiere que coincidan, es la hoja la
   que cambia (reparto SEG), no la app.
2. **«¿Qué método?» (2E-PRO-24) y sus requisitos**: el TSV le pone como requisitos 2E-PRO-07, 09 y 20; el ej. 4 de
   `2e-proporcionalidad` (id 126) va después de la compuesta, pero el reparto inverso (09) se practica en `2e-repartos-y-escalas`
   (159) y los encadenados (20), en `2e-variaciones` (128). Sus problemas solo piden reconocer el método y son de directa, inversa,
   compuesta, porcentaje simple, reparto directo y escala, así que no usan nada que no se haya dado; pero cuando haya temporización
   (tarea 86), conviene que ese ejercicio no se asigne antes que esas dos prácticas.
3. **2E-PRO-23, «3 × 2»**: el TSV pone de ejemplo «3 × 2, segunda unidad a mitad de precio, formato familiar»; la práctica tiene
   «lleva 4 y paga 3», «2 por 1», la segunda a mitad de precio, pack y formato familiar. El «3 × 2» no sale tal cual. No falta
   nada de la destreza; si Juan Luis lo quiere literal, es añadir un tipo de oferta en `ofertaAleatoria` (ficha aparte).
4. **Ofertas muy parecidas**: en 722 de 20 000 ítems (757 tras f711de3f) del ej. 4 de `2e-compras-y-facturas`, la más barata por unidad y la siguiente
   se llevan menos de un céntimo (0,5 céntimos como poco: 0,385 € frente a 0,38 €). Es correcto (nunca hay empate y el «No lo sé»
   da las tres cifras), pero obliga a no redondear al céntimo. Si se prefiere, una diferencia mínima de 1 céntimo en `generarEj4`.
5. **Copias « 2» versionadas** (como dijeron la 76 y la 79): en este tema, 19 ficheros en `2e-magnitudes`, `2e-proporcionalidad`,
   `2e-porcentajes`, `2e-variaciones` y `2e-repartos-y-escalas` (`index 2.html`, `practica 2.js`, `textos 2.js`, `estilos 2.css`).
   No los usa nada; que la 84 los borre todos de una vez con rutas explícitas.
6. **El lector de miles en el resto**: `2e-repartos-y-escalas` y `2e-compras-y-facturas` ya quitan los espacios; sus respuestas no
   llegan a 1000 con decimales ambiguos, así que no hacía falta más. Las prácticas de 1.º con respuestas de 1000 o más y
   `deTexto` a secas tendrían el mismo problema (para PU2, no es de este reparto).
7. **`const NBSP = ' '` falso fuera de este tema** (lo encontró el relevo al arreglarlo en repartos y compras): en otras 15
   prácticas la constante que debería ser un espacio duro es un espacio normal, así que sus «12 cm», «250 000» o «3 días» se
   pueden partir al final de la línea a 375 px. De 2.º: `2e-semejanza`, `2e-leelo-frd`, `2e-angulos-y-triangulos`,
   `2e-pitagoras`, `2e-medir-y-localizar`, `2e-graficos` (dos ficheros), `2e-areas`, `2e-crecimiento` (dos ficheros). De 1.º
   (ya publicadas, para PU2): `tabla-proporcional`, `directa-o-inversa`, `inversa`, `repartos` (dos ficheros). El arreglo es una
   línea por fichero (`'\u00a0'`) y, si algún test compara con el espacio normal, ponerlo también allí; se encuentran con
   `grep -rn "NBSP = ' '" practicas/`, mirando el carácter con `od -c`.
8. **Mismo producto, mismo tipo de oferta**: el ej. 4 de compras ya no pone dos ofertas del mismo tipo y tamaño (f711de3f), así
   que la comparación siempre exige el precio por unidad. El «3 × 2» de la observación 3 sigue igual.
