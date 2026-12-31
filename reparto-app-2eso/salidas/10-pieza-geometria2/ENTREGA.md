# ENTREGA · Tarea 10 · Pieza común de 2.º: `practicas/_comun/geometria2.js`

Sesión `s-20261230T233841-72b86b36` («P2E T10 (ALTO)», Opus 5.5, abierta por el lanzador, sin nadie delante),
2026-12-30/31, de 23:38 a 00:32 UTC (54 min). Commit de la pieza: `d1a7a0ed`. `npm test`: **4026/4026, código de salida 0**
(`tests/practicas-geometria2.test.js`: 23 tests).

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/_comun/geometria2.js` (nuevo, 1864 líneas) | la pieza: raíces no exactas y Pitágoras (también dentro de figuras), ángulos de polígonos, polígonos regulares con apotema, desigualdad triangular, congruencia (qué datos determinan un triángulo), círculo, arco, sector y corona, 9 plantillas de figuras compuestas, semejanza, Tales y escalas, mapa con cuadrícula, 11 figuras en SVG, 47 errores típicos, distractores, huella y 27 contextos con su cota. **La API, en su cabecera** |
| `tests/practicas-geometria2.test.js` (nuevo, 23 tests) | casos a mano; 3000 casos al azar con semilla fija por familia, recalculados por otro camino; figuras; lo que lanza; errores; huella; contextos y cotas |
| `reparto-app-2eso/salidas/10-pieza-geometria2/muestra.mjs` | escribe la hoja de muestra (48 figuras) en `/tmp/geo2-muestra/index.html` |

No se ha tocado nada más: ni `geometria.js`, `fracciones.js` ni `proporcion.js` (se importan), ni el catálogo, ni las
prácticas, ni `src/`. Nada de lo nuevo lo enlaza ninguna página: los alumnos no ven nada.

## Cómo probarlo en 1 minuto

```
node --test tests/practicas-geometria2.test.js
node reparto-app-2eso/salidas/10-pieza-geometria2/muestra.mjs && open /tmp/geo2-muestra/index.html
```

## La API, por grupos (el detalle, en la cabecera del fichero)

| Grupo | Funciones y constantes |
|---|---|
| De 1.º (reexportado) | `exacto`, `PI` (3,14), `raizExacta`, `ErrorGeometria`, `existeTriangulo`, `esRectangulo`, `esTerna`, `TERNAS`, `medidaTexto`, `rotuloAngulo`, `nombrePoligono`, `ejesDeSimetria`, `poligonoRegular` (figura), `areaPoligono`, `NOMBRES` |
| Raíces | `raizAproximada(q, cifras)` (redondeo decidido con enteros: valor, truncada, entre qué enteros, exacta) · `decimales` · `valorarAproximacion` + `ACEPTABLES` · `leerRaiz('√52')` |
| Pitágoras | `pitagoras({ a, b, c, incognita, cifras, unidad })` → `{ resultado, cuadrado, exacta, aproximada, pasos }` · `pitagorasEnFigura(tipo, datos)` (11 tipos: diagonales, alturas de isósceles, equilátero y trapecio, lado y diagonal del rombo, apotemas) con `pasosPrevios`, `ambiguo`, `redondeoIntermedio` · `TIPOS_FIGURA_PITAGORAS` |
| Polígonos | `sumaAngulos`, `anguloInterior`, `anguloCentral`, `ladosDesdeInterior`, `ladosDesdeSuma`, `angulosPoligono(n)` (con pasos), `N_ANGULO_ENTERO` · `apotemaRegular`, `apotemaCoherente`, `areaRegular` · `trio(a, b, c)` (triángulo, degenerado o imposible) |
| Congruencia | `determinaTriangulo({ a, b, c, A, B, C })` → `{ determina, criterio: LLL \| LAL \| ALA \| AAL \| LLA \| AAA, existe, motivo, dudoso }` · `CRITERIOS` · `sonIguales` |
| Círculo | `areaCirculo`, `areaSemicirculo`, `longitudCirc`, `longitudArco`, `areaSector`, `perimetroSector`, `areaCorona` (todas `{ resultado, pasos }`) |
| Compuestas | `PLANTILLAS` (L, U, casa, ventana, pista, marco, agujero, bocado, flecha) · `compuesta(plantilla, params, { unidad })` → área por piezas, perímetro por el contorno, piezas y cortes de cada descomposición (sumar y restar), pasos · `FORMULAS` (las fórmulas cerradas, el otro camino) |
| Semejanza | `razonSemejanza`, `sonSemejantes`, `ladoQueFalta`, `tales`, `talesTriangulo` (también con el tramo B′B), `perimetroSemejante`, `areaSemejante`, `escalaPlano` |
| Mapa | `nombreCasilla`, `leerCasilla`, `recorrido`, `recorridoATexto`, `aplicarRecorrido`, `MAX_MAPA` (6 × 7) |
| Figuras | `trianguloPitagoras`, `figuraPitagoras`, `circular` (sector, arco, corona, semicírculo), `figuraCompuesta` (con `descomposicion` para el feedback), `semejantes` (copia girada o dada la vuelta), `talesRectas`, `talesTriangulos`, `sombras`, `trianguloDatos`, `mapa` (con `casillas` para tocar) · `LETRA`, `letraPx`, `casillaPx`, `anchoTexto`, `ANCHO_375` |
| Errores | `ERRORES_TIPICOS` (47) · `NO_ES_ERROR` (10) · `distractores` |
| Huella | `huella`, `normalizarCaso`, `huellaCaso` |
| Contextos | `CONTEXTOS` (27) · `contexto` · `contextosDe(familia)` · `generarCaso` · `dentroDeCota` · `enunciado` |

## Qué usa cada práctica

| Práctica (ficha) | Lo que le sirve de aquí |
|---|---|
| `2e-pitagoras` (39) | ej. 1: `esRectangulo`, `TERNAS` y `trianguloPitagoras` sin incógnita; ej. 2: `pitagoras` con `cifras: 1`, `trianguloPitagoras`, `valorarAproximacion` + `leerRaiz` para leer lo tecleado; ej. 3: `pitagorasEnFigura` + `figuraPitagoras` (evitar los `ambiguo`); ej. 4: contextos de la familia `pitagoras` (escalera, rampa, pantalla, móvil, cometa, campo, cable-poste, puerta); errores `cateto-sumando`, `hipotenusa-restando`, `sin-raiz`, `sumar-lados`, `doble-en-vez-de-cuadrado`, `truncar`, `mitad-olvidada`, `diagonales-enteras` |
| `2e-areas` (40) | ej. 1: `area` y `perimetro` de 1.º (geometria.js); ej. 2: `apotemaRegular`, `areaRegular`, `figuraPitagoras` tipo `apotema-hexagono` / `apotema-regular` y `poligonoRegular` de 1.º; ej. 3: funciones del círculo y `circular`; ej. 4: `compuesta`, `figuraCompuesta` (con `descomposicion` en el feedback) y los contextos `compuesta`; errores de áreas, del círculo y de compuestas |
| `2e-semejanza` (41) | ej. 1: `razonSemejanza` + `semejantes`; ej. 2: `ladoQueFalta`; ej. 3: `tales`, `talesTriangulo`, `talesRectas`, `talesTriangulos`; ej. 4: contextos `sombra-*`, `plano`, `mapa`, `maqueta-*`, `foto` y la figura `sombras`; ej. 5: `perimetroSemejante`, `areaSemejante`, contexto `plano-superficie`; errores `razon-al-reves`, `proporcion-al-reves`, `sumar-la-diferencia`, `razon-k-en-areas`, `razon-k2-en-perimetros`, `tramo-por-lado`, `tales-cruzado`, `escala-al-reves`, `escala-sin-cambiar-unidad` |
| `2e-angulos-y-triangulos` (62) | ej. 1: `angulosPoligono`, `N_ANGULO_ENTERO`; ej. 2: `trio`; ej. 3: `determinaTriangulo`, `CRITERIOS`, `sonIguales`, `trianguloDatos`; errores `suma-con-n`, `suma-siempre-360`, `suma-por-interior`, `central-por-interior`, `degenerado-es-triangulo`, `compara-uno-cualquiera`, `tres-angulos-determinan`, `lla-como-lal` |
| `2e-medir-y-localizar` (63) | ej. 1: `cambiarUnidad` de proporcion.js y los errores de unidades de geometria.js (no se repiten aquí); ej. 5: `mapa`, `nombreCasilla`, `leerCasilla`, `recorrido`, `recorridoATexto`. Ejs. 2-4 (estimar, conjeturas, precisión) son de contenido de la práctica: aquí solo `areaSemejante` (¿si se duplica el lado…?) y `decimales` |
| `2e-movimientos` (64) | casi todo es de `graficas.js` (09); de aquí, `ejesDeSimetria` (reexportado de 1.º) |

## Decisiones (técnicas, de la pieza)

1. **El redondeo de las raíces se decide con enteros** (BigInt): k es el redondeado a `cifras` decimales si
   (2k − 1)² ≤ 4·s²·q < (2k + 1)². `Math.sqrt` solo da la semilla del método de Newton y se corrige con enteros. La
   mitad, hacia arriba, como `redondear` de proporcion.js. Las infografías de 2.º usan √8 ≈ 2,83 (centésimas) y la
   ficha pide décimas: `cifras` es un parámetro (1 por defecto; el contexto `puerta` usa 2).
2. **Regla de oro en Pitágoras no exacto.** `valorarAproximacion` separa lo que nunca puede darse por malo
   (`ACEPTABLES`: la raíz exacta √52, el redondeo pedido y el bien redondeado con más cifras, 7,21 por 7,2) de lo que
   es un error con nombre (`truncada`, `sin-raiz`, `menos-cifras`). `leerRaiz` lee √52 tecleado.
3. **Doble redondeo**: en la diagonal del rombo, redondear la mitad y doblarla puede no dar lo mismo que redondear al
   final (√31 · 2: 5,6 · 2 = 11,2 frente a 11,1). `pitagorasEnFigura` lo marca con `ambiguo`; esos casos no se
   preguntan o se aceptan los dos. Lo mismo vale para cualquier práctica que encadene una raíz redondeada.
4. **Congruencia sin trampas**: AAL determina (el tercer ángulo sale de 180°); AAA no (semejantes); LLA determina
   cuando el lado opuesto al ángulo es el mayor. El test cuenta por fuerza bruta (ley del seno) los triángulos que
   salen en 3000 casos LLA. Un LLA que determina **no** puede ser la opción falsa de «¿lo determina?».
5. **Perímetro de figuras con hueco**: `marco` y `agujero` tienen `perimetro: null` (¿se cuenta el borde de dentro?
   ambiguo): solo se pregunta su área.
6. **Área y perímetro de las compuestas por caminos distintos**: el área sale de las piezas (y las dos
   descomposiciones, sumando y restando, tienen que dar lo mismo o `compuesta` lanza); el perímetro, de recorrer el
   contorno arista a arista (los lados oblicuos, exactos con una terna o lanza). El test los cruza con `FORMULAS`
   (las fórmulas cerradas) y con el contorno en coma flotante y el π de verdad.
7. **Errores con el mismo nombre**: había `sumar-en-vez-de-restar` y `restar-en-vez-de-sumar` en Pitágoras y en
   compuestas, y el segundo pisaba al primero sin avisar. Los de compuestas conservan el nombre que da la ficha; los
   de Pitágoras son `cateto-sumando` y `hipotenusa-restando`.
8. **El dibujo**: un lienzo propio como el de geometria.js (que no exporta el suyo): el dibujo cabe en 260 × 200 y los
   rótulos (15 unidades) se colocan por fuera y sin pisarse; a 375 px, 12 px o más (el test lo mide en todas). El
   mapa tiene la rosa de los vientos arriba a la izquierda y 6 columnas como mucho: con la rosa a la derecha o 7
   columnas la casilla medía 38,8 px y no llegaba a los 44 de la zona de toque.
9. **Inglés**: los enunciados evitan «a {medida}» delante de un número («a 8 m ladder» sería «an»): «a ladder 8 m
   long». El test lo vigila.

## Contextos y sus cotas (comprobadas por `dentroDeCota` por otro camino y por el test en los extremos)

| Contexto | Cota |
|---|---|
| `escalera` | 2-8 m; pie 0,5-2,5 m; lo alto, 2,5 veces el pie o más (la de 1.º) |
| `rampa` | 1-12 m; sube 0,1-1,5 m; pendiente del 4 % al 20 % |
| `pantalla` | televisor 16 : 9 (alto/ancho 0,55-0,58), 50-160 cm de ancho (23"-73") |
| `movil` | 6,5-7,8 × 14-16,5 cm |
| `cometa` | cuerda 10-50 m; altura de 0,8 a 4 veces la distancia |
| `campo` | fútbol, 90-120 × 45-90 m (reglamento), ancho 0,5-0,75 del largo |
| `cable-poste` | poste 3-12 m; el cable llega al suelo a 0,2-1 vez la altura del poste |
| `puerta` | 1,9-2,2 × 0,6-1 m, a las centésimas |
| `sombra-arbol`, `-edificio`, `-farola` | poste 1-3 m, persona 1,5-1,9 m, palo 0,8-2 m; árbol 3-30 m, edificio 6-60 m, farola 3-10 m; la sombra, de 0,5 a 3 veces la altura, igual para los dos (la misma hora) |
| `plano` | 1 : 50, 1 : 100, 1 : 200; 2-15 m de verdad; 1-25 cm en el plano |
| `mapa` | 1 : 10 000 a 1 : 200 000; 1-20 cm; 0,2-40 km |
| `maqueta-coche` | 1 : 18, 1 : 24, 1 : 43; el coche, 3,5-5 m |
| `maqueta-edificio` | 1 : 100, 1 : 200, 1 : 500; 8-120 m |
| `foto` | 9 × 13, 10 × 15, 13 × 18, 15 × 20 cm; k de 1,5 a 3; la copia, 60 cm como mucho |
| `plano-superficie` | habitación de 2,5-8 m por lado (1 : 3 como mucho), 1 : 50 o 1 : 100 |
| `parcela-L`, `habitacion-L`, `patio-U` | 20-60 m, 4-9 m y 10-24 m; lo que falta, del 25-30 % al 60-70 % de cada lado |
| `fachada` | 6-16 m de ancho, 3-8 de alto; tejado de una terna, pendiente de 0,4 a 1 |
| `ventana` | 60-160 cm de ancho, alto de 0,8 a 2,5 veces el ancho |
| `pista` | rectas de 80-100 m, diámetro 60-74 m (vuelta de unos 340-440 m) |
| `marco-cuadro` | 20-80 cm, borde igual de 2-8 cm |
| `jardin-fuente` | 8-30 m, fuente de 1-4 m de radio a 1 m del borde como poco |
| `chapa-bocado` | 20-60 cm, radio 5-15 cm y hasta la mitad del lado |
| `senal-flecha` | cuerpo 30-80 × 8-20 cm; punta de una terna que sobresale 4 cm por lado |

Además, en todos: el resultado redondeado de Pitágoras no coincide con un dato (la rampa de 2,5 m que daba 2,5 m), las
compuestas dan como mucho dos decimales (1905,015 cm² no es una medida) y su caja no pasa de 1 : 4. En 3000 casos por
contexto, ningún caso sale más del 10 % de las veces y hay al menos 12 distintos.

## Tests (23) y roturas a propósito

Cada familia contra casos a mano y contra 3000 al azar con semilla fija, por otro camino: las raíces contra sus
cuadrados (exacto) y contra la coma flotante; Pitágoras y sus figuras contra `Math.hypot` y las coordenadas; los
ángulos de los polígonos ida y vuelta (n → ángulo → n); la desigualdad triangular contra `existeTriangulo` de 1.º; LLA
contando por fuerza bruta (ley del seno) cuántos triángulos salen; las compuestas, 3000 por plantilla, cruzando las
piezas, `FORMULAS` y el contorno en coma flotante con el π de verdad; semejanza y Tales por el producto cruzado; el mapa
ida y vuelta; figuras al azar de cada clase (SVG bien formado, rótulos dentro y sin pisarse, **12 px o más a 375 px**,
texto alternativo sin la respuesta, y lo que tiene que lanzar); cada error típico con un caso en que se aplica y otro en
que da lo mismo (null); 3000 casos por contexto (dentro de la cota, ningún caso más del 10 %, al menos 12 distintos,
enunciados sin huecos en los dos idiomas, y un caso con el resultado cambiado tiene que quedar fuera de la cota) y los
extremos de cada cota mirados aparte.

**22 roturas hechas una a una y las 22 detectadas** (después se restauró el fichero y se comprobó byte a byte con
`filecmp`): redondear truncando · la hipotenusa sin elevar un cateto · la altura del isósceles sin la mitad · `ambiguo`
siempre falso · el ángulo interior mal · el degenerado como triángulo · LLA con dos lados iguales · AAA que determina ·
el sector entre 100 · una pieza de la L mal · el arco del bocado de 180° · letra de 11 · el texto alternativo sin
comprobar · los rótulos sin evitar choques · las razones de Pitágoras sin mirar · sombras de más de 3 veces sin cota ·
la escalera tumbada · la huella con textos sin leer · errores sin quitar el que da lo mismo · distractores repetidos ·
casillas del mapa pequeñas · el resultado de Pitágoras sin comprobar en la cota.

## Chrome

`muestra.mjs` → `/tmp/geo2-muestra/index.html` y `375.html` (48 figuras: los dos triángulos de Pitágoras, las 11
figuras de Pitágoras, sector de 60° y de 250°, arco, corona, semicírculo, las 10 compuestas de los contextos enteras y
descompuestas, tres parejas de semejantes, Tales con rectas y con triángulos, dos de sombras, dos de datos del triángulo
y el mapa con un camino; varias en inglés). **Miradas en Chrome headless a 375 px y a 1200 px**, figura por figura
(Chrome en macOS no abre ventanas de menos de unos 500 px: `375.html` fija el cuerpo a 375 px para verlo de verdad).
Lo que se vio y se arregló:
- el rombo rotulaba **media diagonal** con la medida de la diagonal entera (se leía que la mitad medía 16): ahora las
  dos diagonales llevan una línea de cota por fuera;
- el sector de 250° dibujaba el arco del ángulo pequeño (110°) con el rótulo «250°»: el arco barre ya los grados dados;
- en la corona, el «5 cm» pisaba la circunferencia de dentro: va al final del radio, por fuera;
- en la L, la U y el marco, las medidas del entrante o del hueco caían dentro de la figura: van en el hueco;
- la pista y la flecha, con líneas de cota (el diámetro; la base y el largo de la punta);
- el texto alternativo hablaba de «líneas a trazos» en el marco descompuesto, que no tiene;
- en las semejantes dadas la vuelta, las letras B y B′ se tocaban: más separación;
- el mapa: a 375 px la casilla medía 38,8 px con 7 columnas y la rosa a la derecha (ver Decisiones, 8).
Letra mínima de la muestra: 13,3 px a 375 px (la flecha). Las capturas se quedan en `/tmp` (no se comitean); ningún
Chrome headless propio quedó vivo.

## Lo que no hace (y quién lo hará)

- El lienzo, como el de 1.º, evita que los rótulos se pisen entre sí pero **no que toquen las líneas**: en
  `talesRectas` un rótulo puede rozar una paralela a trazos (se lee igual). Si una práctica lo necesita, que elija el
  ángulo de las rectas.
- La flecha es la figura más apretada (13,3 px a 375): sus medidas de la punta van juntas arriba a la derecha.
- Las explicaciones de «No lo sé», los textos de cada ejercicio, `CASOS_HOJA` y `HUELLAS_EXAMEN`: de cada práctica
  (la pieza da `pasos` en cada cuenta y `huellaCaso`).
- Las estimaciones, conjeturas y precisión de `2e-medir-y-localizar` (ejs. 2-4) son de contenido: no hay pieza que
  las genere. Los movimientos con coordenadas están en `graficas.js` (09).
- No se han mirado las hojas de 2.º del reparto SEG para los casos reservados: la carpeta `Plane geometry/` solo
  tiene infografías y la hoja de repaso «antes de empezar»; lo harán las prácticas.
