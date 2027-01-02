# ENTREGA 81 — Revisión de las prácticas de 2.º del tema GEO (Geometría plana)

Sesión `s-20270102T014630-0309ed5b` (2-1-2027, desde las 01:46 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).
`npm test`: **5524/5524**, código de salida 0. Nada cambia para los alumnos: `catalogo.js` sin tocar (lo hace la 84), las ocho
siguen con `disponible: false`.

## Veredicto

| id | Práctica | Ej. | Veredicto | Arreglos de esta tarea (cada uno en su commit, con su test y su rotura a propósito contra HEAD) |
|---|---|---|---|---|
| 143 | `2e-pitagoras` | 4 | **APROBADA** | ej. 3, diagonal del rombo: el «No lo sé» llamaba x a la media diagonal («x² = 25² − 15²… x = 40»): ahora «(media diagonal)² = …», «x = 2 · √400 = …»; «la mitad de la diagonal mayor» solo si lo es (la pieza común la llama siempre mayor, y la mitad de las veces es la menor); «la mitad del lado» (era «de el»); sin rombos de diagonales iguales (un cuadrado) — 2b2765db · casos de la hoja — b063dd2d |
| 144 | `2e-areas` | 4 | **APROBADA** | ej. 4, el marco de fotos salía con huecos de 12 × 2 cm: ahora el hueco mide 9 cm o más y no es más del doble de largo que de ancho — d3282486 · notación de la infografía: A = P · **ap** : 2 y **π ≈ 3,14** (decía «a» y «π = 3,14»), la raíz de la apotema en la variante B («ap = √1296 = 36 m»), «**A** regular octagon» (decía «An regular») — 17e119f3 · casos de la hoja — b063dd2d |
| 145 | `2e-semejanza` | 5 | **APROBADA** | ej. 5 (y Caza el error), razón de las áreas: «el largo y el ancho se multiplican los dos por k» (decía «el área crece en las dos direcciones», también con k < 1) — db89f0b9 · casos de la hoja — b063dd2d |
| 166 | `2e-angulos-y-triangulos` | 3 | **APROBADA** | ej. 3: «Which **set of** data fixes one single triangle?» (decía «Which of these data fixes…») — 8be1afdd |
| 167 | `2e-medir-y-localizar` | 5 | **APROBADA** | **regla de oro**, ej. 2: «cuánto se abre un compás» y «cuánto se separan las patas de una escalera de tijera» (*how far apart the legs…*) son también longitudes (el compás se abre 3 cm): «Longitud» era otra buena. Ahora «cuánto gira una noria mientras una cabina sube de abajo arriba» y «cuánto gira alguien que da media vuelta»; ej. 3: «también se multiplica» solo con el mismo factor («si el lado se multiplica por 2, su área también se multiplica por 4» no tenía sentido) y «Sí, es verdad»; ej. 5: «del parque al teatro» (era «de el… a el») — deea098d |
| 168 | `2e-movimientos` | 5 | **APROBADA** | «x-axis», «y-axis» como la infografía y «Léelo» (decía «X axis»); sin «(4, −2) → (−4, −2) = (−4, −2)» — 91c2fed7 |
| 182 | `2e-leelo-geo` | 4 | **APROBADA** | ej. 2: «1 unit», «1 unidad» (decía «1 units», «1 unidades»; 1 de cada 10 traslaciones) — e98d30e3 |
| 183 | `2e-errores-geo` | 4 | **APROBADA** | no saca los casos que Pitágoras y Áreas reservan para la hoja (sale de sus generadores brutos) — b063dd2d |

Ninguna reabierta: todo lo encontrado era pequeño. La 84 puede poner `disponible: true` a las ocho. **Dos decisiones de
Juan Luis pendientes del reparto SEG** afectan a dos ejercicios (ver «Para Juan Luis»); no bloquean: si dice que no, quitar
esos casos es un cambio pequeño.

## Cómo se revisó

### 1. Barridos (20 000 ítems por ejercicio, 680 000 en total)
`barrido.mjs` (esta carpeta, con `comun.mjs` copiado de la 78; salida en `barrido-salida.txt`) carga cada práctica con su
**declaración real** (`declaracionDe`), semillas fijas, ítems encadenados como en la base, y comprueba por un **segundo camino**
propio (coma flotante y fórmulas escritas en el script, sin la pieza común):
- la respuesta buena: Pitágoras (hipotenusa, cateto y las diez figuras del ej. 3 con su fórmula), áreas y perímetros de las seis
  formas, polígonos regulares (y que la apotema sea la del polígono de verdad, ±15 %), las seis fórmulas del círculo con
  π = 3,14, razones y lados de semejanza, Tales (y que los tramos sean proporcionales), escalas y sombras, ángulos de polígonos,
  cambios de unidad, la imagen de cada punto por cada movimiento; y que el «No lo sé» acabe con ella;
- **una sola opción buena** en todos los de elegir: el único trío rectángulo (en centésimas enteras), el único que (no) forma
  triángulo, los datos que fijan un triángulo (y que el LLA de los distractores sea de verdad el caso de dos triángulos), la
  pareja congruente, la magnitud, la unidad y la estimación, el grado de la conjetura (sacado de la razón numérica), la
  precisión, el recorrido que llega (con la fila 1 arriba), el movimiento que lleva la figura a su imagen **como conjunto**
  (así una figura simétrica no da dos buenas); y opciones distintas entre sí;
- formas equivalentes que teclea el alumno, todas aceptadas: coma y punto, con unidad, `cm2` y `cm^2`, `√57`, fracciones
  (`2/3`, `4/6`), grados con `°`, `grados` o `degrees`, puntos `(x, y)`, `(x,y)`, `x, y`, `(x; y)`; y rechazados con su nombre
  todos los errores con nombre, el redondeo a unidades y el truncado (que sale como «truncar»);
- los errores con nombre: con nombre en los dos idiomas;
- textos (enunciado y «No lo sé» en los dos idiomas): restos, `×`, coma decimal en inglés y punto en español, «de el», dos signos
  seguidos, guion como signo, palabras repetidas, «1 units»; variedad (ningún ítem pasa del 10 % de 3000, nunca dos seguidos);
- los rangos de cada dato en cada contexto, para el realismo (abajo).

**Resultado tras los arreglos: 0 fallos de verdad.** Quedan cinco avisos aceptados: «skirting board (rodapié)» en el enunciado
inglés de la habitación (una glosa a propósito, de la pieza común), el «+ 0» de la traslación «(2 + (−1), 2 + 0)» (es la
sustitución literal en (x + a, y + b)), y un falso aviso de mi lector en «Léelo» ej. 3. Antes de los arreglos: «1 units» y
«1 unidades» (en uno de cada diez ítems del ej. 2 de Léelo), «la mitad de el lado» (uno de cada diez del ej. 3 de Pitágoras),
«de el parque a el teatro» (uno de cada cuatro del ej. 5 de Medir).

**Realismo** (todos los números que salen, no solo el ejemplo): escalera con el pie entre 0,12 y 0,37 del largo; rampa del 9 al
20 %; pantalla 16 : 9, móvil de 1,9 a 2,3; cometa, cable y poste, campo de fútbol de 90-120 × 45-90 m, puerta de 1,9-2,2 m;
sombras con el mismo sol (la razón sombra/altura, igual en los dos objetos); maquetas de coche a 1 : 18-1 : 43 (de 3,5 a 4,9 m
de verdad); mapas a 1 : 10 000-1 : 200 000; planos a 1 : 50-1 : 200 de 2 a 15 m; pista de 80-100 m de recta y 60-74 m de
diámetro; lápiz de 12-20 cm, mesa de 0,6-2,4 m, salto de 2-8,9 m, finca de 1-50 ha; regla, cinta, cinta de campo (91-109 m,
un campo de fútbol) y pie de rey con su precisión. **Un fallo**: el marco de fotos (W 20-80, H 16-60, borde 2-8 cm) dejaba
huecos de 12 × 2 cm; arreglado en la práctica con una cota (la buena sería en la pieza común: propuesta 2). La fuente del
jardín puede ocupar 8 de 10 m y el bocado de la chapa llegar a la mitad del lado: posibles, se dejan.

### 2. A mano
`muestra.mjs` saca 15 ítems por ejercicio y por idioma (`forma.mjs`, la forma de cada ítem). Leídos los 1020 enunciados y las
explicaciones de 3-4 por ejercicio y por idioma, **con las cuentas comprobadas una a una** (Pitágoras con sus cuadrados y
raíces, las seis fórmulas de áreas, las compuestas pieza a pieza —la chapa 28 + 41 + 20,41 + 15 + 54 = 158,41; la pista
6400 + 2 · 1607,68—, las apotemas contra l : (2 · tan(180° : n)), razones, Tales, escalas con su cambio de unidad, las
sustituciones de los movimientos). De ahí salen casi todos los arreglos de la tabla. Revisados también el vocabulario de
«Léelo» (55 términos con familias para que no salgan dos sinónimos juntos: *scale* y *scale factor*, *length* y *height*,
*hypotenuse* y *leg* nunca van en la misma pregunta) y las explicaciones de «Caza el error».

Requisitos (nada que no se haya dado): cada práctica usa lo de sus ids y sus requisitos del TSV, y los temas de los que
dependen van antes en `UNIDADES_2` (ENT-19 para las raíces no exactas, PRO-01 y PRO-10 para la razón y las escalas, FRD-22 para
la precisión, FUN-01 para las coordenadas de los movimientos). Dentro de cada práctica, los ejercicios en el orden de los
requisitos (Áreas ej. 2 usa Pitágoras ej. 3; ej. 4, los ej. 1 y 3; Semejanza ej. 2-5, el anterior).

Una sola pregunta por respuesta: todas. Los de varios pasos (polígono regular con la apotema por Pitágoras, compuestas,
escalas con cambio de unidad, superficie en un plano) piden un solo número; los pasos van en el «No lo sé».

### 3. Cobertura
Las 28 destrezas del tema con práctica de 2.º (GEO-03 y 05-31; GEO-01, 02 y 04 son repaso de 1.º) se practican donde dice
`docs/practicas-2eso.md`, con la interacción que pide: 07 elegir entre cuatro triángulos; 08-10 un campo con unidad, con
raíces no exactas a las décimas (y `√57` aceptado); 11-14 un campo, la compuesta descompuesta en el «No lo sé»; 15 un campo
(con hectáreas); 16-18 elegir; 29 tocar la casilla o elegir el recorrido; 19-23 un campo (razón como fracción o decimal);
03 en grados; 05 y 06 elegir (también parejas congruentes); 24-26 tocar la imagen o teclear sus coordenadas; 27 elegir;
28 un campo; 30 y 31, Léelo y Caza el error.

### 4. Papel
Hay, del reparto SEG, **cinco infografías** del tema (`Plane geometry/infografias/`: teorema-de-pitagoras, areas-y-perimetros,
semejanza, triangulos-y-construcciones, movimientos-en-el-plano) y **una hoja**, «Before we start» (`hojas-de-repaso/
antes-de-empezar.tex`, con sus soluciones). No hay exámenes de 2.º del tema.
- **Casos de la hoja reservados** (b063dd2d): los que las prácticas podían sacar tal cual, buscados en los generadores sin
  reserva (`hoja.mjs`, salida en `hoja-salida.txt`): en Pitágoras, los catetos de 2,4 y 3,2 cm (4 a), la escalera de 5 m que
  llega a 4,8 m (5 a) y el rombo de diagonales 9,6 y 7,2 cm (5 b); en Áreas, el romboide de base 12, altura 4 y lados 5 (7 a),
  el trapecio de bases 18 y 6 y altura 8 (7 d), el jardín de 18 × 12 m (9) y la pista de 80 m con semicírculos de 60 m (11);
  en Semejanza, el dormitorio de 8 × 7 cm a escala 1 : 50 (10 b). Caza el error, que saca ítems de esos generadores, tampoco los
  saca. No hacía falta reservar el resto: la estantería de 1,2 y 1,3 m, el rombo de 18 y 8 cm, el triángulo del dibujo, la
  rueda de 60 cm, la pizza de 40 cm y la cocina de 3,4 m no los saca ningún generador; los tríos de pajitas (4, 6, 11…) van en la
  app de cuatro en cuatro, así que ningún ítem es el ejercicio de la hoja.
- **Notación**, cotejada con las infografías: A = P · ap : 2 y π ≈ 3,14 (arreglado en Áreas), *x-axis* (arreglado en
  Movimientos), *hypotenuse*, *legs*, *scale factor*, *similar*, *Thales’ position*, *rotation … anticlockwise about the
  origin*, *reflection in the y-axis*, coma en español y punto en inglés: igual.

### 5. Chrome
Subagente (Sonnet) con copia `git archive` de HEAD en `/tmp/p2e81/arbol` (parche `window.__item` solo en la copia), servidor
propio y Chrome sin ventana por CDP, Firestore sin tocar; los scripts, copiados de los de la 79 (`/tmp/p2e81/driver.mjs`,
`run-*.mjs`). El subagente se paraba tras cada práctica; las dos últimas (Léelo y Caza el error) las corrí yo con sus mismos
scripts. **136/136 combinaciones** (34 ejercicios × 375/1200 px × es/en), cada una con introducción, enunciado, un **fallo**, un
**acierto** y «No lo sé», clics con eventos reales (`Input.dispatchMouseEvent`, `Input.insertText`; en las cuadrículas, el píxel
calculado con la transformación de la figura). 544 pasos: **0** aciertos/fallos al revés, **0** errores de JavaScript, **0**
desbordes. Capturas miradas (por mí: Áreas ej. 4 fallo a 375, Semejanza ej. 3 a 375, Medir ej. 5 a 375, Movimientos ej. 4 a 375,
Ángulos ej. 2 «No lo sé» a 375, Léelo ej. 3 en inglés a 375, Pitágoras ej. 3 a 1200, y después Caza el error ej. 1 fallo a 375, Semejanza ej. 1 y Movimientos ej. 5 fallo en inglés a 375;
10 de las 680, una o más de cada práctica; el subagente no llegó a mirar las suyas): nada cortado, botones de 44 px o más, las
figuras con las medidas del enunciado, el mapa con la fila 1 y el norte arriba, los «<» y «>» de la desigualdad triangular bien.
La copia es de antes de mis arreglos, que son de textos, de la reserva y de dos filtros del generador (cubiertos por sus tests y
el barrido repetido); ninguno cambia la interfaz. En la captura de Medir ej. 5 se ve el «va de el parque» ya arreglado.
Dos detalles visuales, de piezas comunes (propuestas 5 y 6): en Movimientos ej. 4, si la figura apoya en el eje X tapa los
rótulos −5, −4, −3 (se leen, pero mal; lo mismo que vio la 79 con las rectas); y en los «No lo sé» con pasos numerados, cuando
una cuenta ocupa dos renglones el número de la lista se alinea con el segundo («Total: 378 − 28,26 =» / «4. 349,74 m²»).

## Para Juan Luis (dos decisiones que ya te preguntó el reparto SEG; no urgentes)
1. **Sector, corona y arco** (informe 17 del reparto SEG, pregunta 3, sin respuesta): la infografía `areas-y-perimetros` no los
   trae porque tu material de 2.º no los tenía, y el decreto solo dice «longitudes y áreas de figuras planas». La app sí
   (lo fijó el inventario de la 01 en 2E-GEO-13): en `2e-areas` ej. 3, cuatro de sus seis tipos son arco, sector, perímetro del
   sector y corona, y `2e-errores-geo` ej. 3 tiene arcos y sectores. Si los das, está bien así (y conviene añadirlos a la
   infografía o a una segunda). Si no, es quitarlos de `TIPOS3` en `2e-areas` y de la lista del ej. 3 de `2e-errores-geo`, con
   sus tests: una tarea pequeña.
2. **El teorema de Tales en general** (informe 18 del reparto SEG, pregunta 1, sin respuesta): la infografía `semejanza` solo
   trae la posición de Tales (el árbol y el poste); `2e-semejanza` ej. 3 saca también, en 4 de cada 10 ítems, dos rectas
   cortadas por tres paralelas (segmentos proporcionales). Lo mismo: si lo das, bien; si no, quitar la variante `rectas`.
   Relacionada, y también abierta (informe 17, pregunta 1): **Pitágoras con raíz no exacta**. La app la pide a las décimas en los
   ej. 2-4 (destreza 2E-GEO-08 con 2E-ENT-19); si en 2.º decides solo raíces exactas, es dejar solo las ternas.

## Propuestas (fuera de mi alcance)
1. **Pieza común `geometria2.js`**: `NOMBRE_DATO.D` dice siempre «la diagonal mayor» (y `d`, «menor») aunque la D dada sea la
   menor, y la línea de la mitad escribe «la mitad de el lado»; los he arreglado en `2e-pitagoras`, pero lo bueno es
   arreglarlo en la pieza (otras prácticas pueden usarla: CUE).
2. **Pieza común, contexto `marco-cuadro`**: acotar el hueco (9 cm o más de lado, razón 2 como mucho), como hace ahora
   `2e-areas` por su cuenta (`creible4`).
3. **Copias « 2» versionadas** (como dijeron la 79 y la 76): en este tema, 16 ficheros en `2e-pitagoras`, `2e-semejanza`,
   `2e-medir-y-localizar` y `2e-leelo-geo` (`estilos 2.css`, `index 2.html`, `practica 2.js`, `textos 2.js`). Que la 84 los borre
   todos de una vez con rutas explícitas.
4. «eje X» / «eje x»: la app dice «eje X» en español y la infografía `movimientos-en-el-plano`, «eje x». No lo he cambiado (lo
   usan también prácticas de FUN); si se quiere igualar, es una pasada por todas las de 2.º.
5. `_comun/graficas.js` (`plano`): un halo blanco (`paint-order: stroke`) en los rótulos de los ejes, para que no los tape una
   figura o una recta (ya lo propuso la 79).
6. `_comun/estilos.css`: `vertical-align: top` en las cuentas de `.pasos-ayuda` (o que no sean `inline-block`), para que el número
   de cada paso quede en su primer renglón.
