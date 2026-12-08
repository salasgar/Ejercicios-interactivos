# Tarea 257 · Base de la unidad 8: catálogo, portada, destrezas y `_comun/geometria.js` (figuras en SVG generadas desde los datos del ítem, comprobaciones exactas, ternas del acta, errores típicos, contextos con su cota)

Actualizado: 2026-12-07 (alta de la coordinadora del reparto de la unidad 8, s-20261207T110100-8460df8b, el día de la firma F0 y **con el acta de la 02 de la U8 delante**, a partir de la ficha 211 de la unidad 7, con sus trampas)
Precondición: **tarea 04 del reparto de la unidad 8 LISTA** (existe `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/figuras/LISTA-DE-FIGURAS.md`: la lista de figuras con sus parámetros, que es el contrato común del papel y de la app; míralo en `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/hechos/terminadas/`) · F0 del reparto de la U8 firmada (lo está desde el 7-12-2026) · no en paralelo con otra tarea que toque `catalogo.js`, `portada.js` o `registro.js` (cualquier publicación viva: míralo en `hechos/` y en `.claude/sesiones/`) · Disparo: MANUAL (sesión atendida) · **Plazo: vie 29-1 (ideal; las trece prácticas van detrás y el paquete 1 se publica antes del mié 21-4); límite vie 5-3**
Duración esperada: 2 h (tiempo de sesión, no de persona) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/257-base-unidad8/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/_comun/geometria.js` (nuevo), `practicas/_comun/catalogo.js` (trece filas, ids 103-115, y la unidad 8 en `UNIDADES`, con su comentario), `practicas/portada.js` (siete bloques y trece descripciones de la U8), `practicas/_comun/registro.js` (`DESTREZAS` de la U8 y su comentario), `practicas/_comun/estilos.css` (solo clases nuevas con prefijo `geo-`, si las figuras las necesitan), `practicas/_comun/proporcion.js` y `tests/practicas-proporcion.test.js` (**solo** para añadir `ha` como unidad de superficie, sinónimo exacto de `hm²`, si no está; nada más de ese fichero), `practicas/<slug>/` de los trece slugs (solo el esqueleto: `index.html` y `practica.js`), `docs/practicas-unidad8.md` (nuevo, §7), `tests/practicas-geometria.test.js` (nuevo), `tests/practicas-comun.test.js` (lista del catálogo y total de ejercicios de la U8), `tests/practicas-semana.test.js` (`UNIDADES`, `unidadActual` el 25-4 y el 26-4, y el test de los bloques), `tests/practicas-registro.test.js` (leer también la tabla de la U8), `tests/practicas-editor.test.js` (`tareasPorUnidad` cuenta las unidades) y, solo si hace falta, `tests/practicas-espacio.test.js`

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×, mínimo
45 min), el plazo tras el cual otra sesión puede relevarte si te cortas. **Este fichero es
la fuente de la banda**: el tablón la copia de aquí cada vez que se regenera. La banda
dice con qué modelo conviene abrir la sesión; la tabla de bandas de `proyecto.md` la
traduce al menú de hoy (ALTO = Opus 5.5, esfuerzo Alto; MEDIO = Sonnet 5.5, esfuerzo Medio).

## Antes de empezar

Todas las rutas son relativas a la raíz del repositorio
(`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`.

1. Lee `$R/proyecto.md` y `$R/_ESTADO.md` enteros, y **lista `$R/hechos/`**
   (`ls $R/hechos/*/`): la carpeta manda sobre la tabla. Resuelve lo que no cuadre antes de
   coger nada (tabla de rastros contradictorios en el tablón, «Antes de hacer nada»).
2. `date -u` para saber la hora de verdad. `git fetch origin && git status -sb` para saber
   si hay commits que traer (`git pull --rebase origin main` si los hay; los ficheros de
   otras sesiones a medias no estorban porque tocan rutas distintas).
3. Abre tu reclamo generando el sid **en el mismo comando** (probado en este Mac):
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -d '+MINUTOS minutes' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v+MINUTOSM +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 257\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/257--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/257--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 257 con `abierto:` más antiguo (o igual y sid menor), añade a tu
   reclamo una línea `CEDIDA a <sid del otro>` y elige otra tarea.
5. Si el reclamo que encuentras está caducado (RELEVABLE en el tablón), relévalo con la
   línea `releva a: <sid anterior>` **en tu propio reclamo**; el suyo no se toca. Después
   mira qué dejó hecho: `ls practicas/`, `git log --oneline -5`, `git status -sb`, y la
   carpeta de salida. Lo que haya con tests en verde se hereda y se dice en la terminada;
   lo que no, se rehace.
6. Si ganas, **regenera `$R/_ESTADO.md` entero** (todas las filas contra `hechos/` y la
   hora real; banda y «encadenable» recopiadas de las fichas) antes de empezar, y sigue
   con la tarea hasta cerrarla o soltarla; **no termines el turno para pedir confirmación**.
   Si hay otras sesiones en el árbol (`.claude/sesiones/`), retoque de tus filas y del registro, no regeneración completa.
7. Idempotencia: comprueba si `practicas/<tu slug>/` o tu test ya existen (de una sesión
   caída) antes de crearlos. Si existen, léelos y continúa desde ahí.

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/257--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Preparar lo común para las trece prácticas de la **unidad 8, Geometry** (tareas 258-270), de forma que ninguna de ellas tenga
que escribir en un fichero común y puedan ir las trece en paralelo (lección del 8-10: «un fichero común con candado no se reparte
entre sesiones en paralelo»). Es lo que la 98 fue para la unidad 4, la 122 para la 5, la 144 para la 6 y la 211 para la 7: lee la
ficha y la ENTREGA de la 211, que es el molde más reciente (`practicas/_comun/proporcion.js`, unas 1300 líneas, y
`tests/practicas-proporcion.test.js` son lo que hay que calcar en forma: módulo puro, cabecera con la API, errores con nombre que
devuelven `null`, `distractores`, `NO_ES_ERROR`, `huellaCaso`, `CONTEXTOS` con su cota).

**Lo nuevo de esta unidad es la figura.** Hasta la U7 una práctica era texto y números; aquí casi todos los ítems llevan un dibujo,
y la trampa propia de la unidad (regla 1 de abajo) es que **la figura y los datos digan lo mismo y que la figura exista**. Por eso
la primera pieza es `practicas/_comun/geometria.js`: **toda figura de la app es un SVG generado desde los números del ítem**, con
las mismas figuras y los mismos parámetros que `figuras_u8.py` en el papel (`LISTA-DE-FIGURAS.md`, de la tarea 04 del reparto de la
U8, es el contrato: mismos nombres de figura, mismos parámetros, mismas comprobaciones). Ninguna práctica dibuja por su cuenta.

La unidad se da del **lun 26-4 al vie 4-6-2027** en **seis paquetes** y dos bloques que solo existen por dentro (A · La medida,
paquetes 1-3, final el vie 14-5; B · Figuras planas y movimientos, paquetes 4-6, final el vie 4-6), y la app lleva **seis tareas
semanales** (26-4, **mar 4-5**, 10-5, 17-5, 24-5 y 31-5). «Semana N» en la portada quiere decir «paquete N».

El catálogo de la unidad 8 (acta de la 02 de la U8, «Prácticas de la app por paquete»):

| id | slug | nombre (es / en) | nEjercicios | paquete (bloque de la portada) | destrezas | tarea |
|---|---|---|---|---|---|---|
| 103 | `clasifica-angulo` | Clasifica el ángulo / Classify the angle | 3 | 1 | `U8-1C-04` | 258 |
| 104 | `angulo-que-falta` | El ángulo que falta / The missing angle | 4 | 1 | `U8-1C-07`, `U8-1C-08` (y `U8-1C-13` en el ej. 4, propuesta) | 259 |
| 105 | `unidades-superficie` | Unidades de superficie / Units of area | 4 | 2 | `U8-2C-02`, `U8-2C-03` | 260 |
| 106 | `perimetro-o-area` | ¿Perímetro o área? / Perimeter or area? | 3 | 2 | `U8-2A-03` | 261 |
| 107 | `hipotenusa-o-cateto` | ¿Hipotenusa o cateto? / Hypotenuse or leg? | 3 | 3 | `U8-3C-01`, `U8-3A-03` | 262 |
| 108 | `pitagoras-figura` | Pitágoras en la figura / Pythagoras in the shape | 4 | 3 | `U8-3C-02`, `U8-3C-06`, `U8-3C-07` | 263 |
| 109 | `nombra-poligono` | Nombra el polígono / Name the polygon | 3 | 4 | `U8-4C-01` | 264 |
| 110 | `nombre-mas-preciso` | El nombre más preciso / The most precise name | 4 | 4 | `U8-4C-12` | 265 |
| 111 | `elementos-circunferencia` | Elementos de la circunferencia / Parts of a circle | 3 | 5 | `U8-5C-01` | 266 |
| 112 | `que-movimiento` | ¿Qué movimiento es? / Which transformation? | 3 | 5 | `U8-5C-11` (y `U8-5C-12` en el ej. 3, propuesta) | 267 |
| 113 | `cuenta-ejes` | Cuenta los ejes / Count the lines of symmetry | 3 | 6 | `U8-6C-03` | 268 |
| 114 | `errores8` | Caza el error / Spot the mistake | 3 | toda la unidad (se publica con el paquete 3) | los errores típicos de la columna `nota` | 269 |
| 115 | `leelo8` | Léelo en inglés / Say it in English | 4 | toda la unidad (se publica con el paquete 1) | vocabulario y lectura de la unidad | 270 |

Son **44 ejercicios** (3 + 4 + 4 + 3 + 3 + 4 + 3 + 4 + 3 + 3 + 3 + 3 + 4). Las once primeras las eligió Juan Luis por su nombre
(acta, punto r y «Prácticas de la app por paquete»); los slugs, los ids del catálogo, el número de ejercicios y lo marcado como
propuesta son de la coordinadora (el acta la deja ajustar los ids de destreza «siempre que la práctica siga siendo la misma»).

Sin práctica, a propósito (reparto del punto r del acta: la app lleva las figuras simples y repetibles y los contextos de una sola
figura): medir y dibujar con el transportador, las áreas con fórmula (triángulo, rombo, trapecio, círculo), las figuras
compuestas, Pitágoras de varios pasos, la clasificación de triángulos, los trapecios, la semejanza, dibujar la trasladada, la
girada o la simétrica en cuadrícula, los frisos y los mosaicos: son del papel. Si al escribir el §7 de `docs/practicas-unidad8.md`
ves una nuclear que cabría bien en una práctica existente como ejercicio extra, **propónlo en la ENTREGA**; no lo añadas.

## Siguiente paso

1. Lee la ficha de la tarea 211 (`tareas/tarea-211-base-unidad7.md`) y su `salidas/211-base-unidad7/ENTREGA.md` (la tabla de la API de `proporcion.js` es el formato de la tuya) y, por encima, las de la 144, la 122 y la 98: son el molde exacto (esqueletos, bloques, `DESTREZAS`, docs §7, tests, trampas de `UNIDADES`). Lee `practicas/_comun/proporcion.js` (la forma del módulo, y **lo que ya trae y aquí se reutiliza**: `Cantidad` con unidades de longitud y de superficie y su factor exacto, `mismoValor`, `cambiarUnidad` con sus pasos, `leerCantidad` y `deTexto`, `aTexto` y `aHtml` con el espacio fino, `redondear`, `huella`), `practicas/_comun/fracciones.js` (`Fraccion`), `practicas/_comun/decimales.js`, `practicas/_comun/piezas.js`, `practicas/_comun/procedimiento.js` (las columnas de «Caza el error») y `docs/no-lo-se.md`. Mira cómo dibujan hoy `practicas/_comun/dibujo-fracciones.js` y `recta-enteros.js` (SVG desde datos: el estilo de la casa).
2. Lee **entero** el acta `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8-revision.md` (los 27 puntos, «Cotas de realismo aprobadas», «Notación aprobada» y «Prácticas de la app por paquete»), el inventario aprobado `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8.tsv` (88 destrezas; de ahí salen los ids de cada práctica y los errores típicos, columna `nota`) y **`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/figuras/LISTA-DE-FIGURAS.md`** con `figuras_u8.py` al lado (qué figuras hay, con qué parámetros y qué `assert` lleva cada una).
3. Lee por encima las fichas 258-270 (`tareas/tarea-258-…` a `tarea-270-…`): lo que cada práctica va a pedir a `geometria.js`. Si una pide algo que aquí no está, entra en la base y se dice en la ENTREGA; si pide algo que no se sostiene, se dice también.
4. `git status -sb` y `git log --oneline -3 -- practicas/_comun/ practicas/portada.js`: si hay cambios sin commit en esos ficheros que no son tuyos, no los pises y avisa. `grep -n "unidad: 8\|unidad: 9\|<= 7\|n: 8" tests/*.test.js` **antes de empezar** (lección de la 211: los tests que usan «una unidad que no existe» se rompen al añadir una).

## Qué hay que hacer

1. **`practicas/_comun/geometria.js`** (nuevo, puro, **sin DOM**: las figuras se devuelven como cadena SVG; con la API en la cabecera, como `proporcion.js`), con su test `tests/practicas-geometria.test.js`. Dos capas que no se mezclan: **los datos de la figura** (enteros o `Fraccion`: lados, ángulos en grados enteros, vértices en una cuadrícula) y **el dibujo** (coordenadas en coma flotante, solo para pintar). Todo lo que se comprueba o se compara se hace con la primera. Piezas:
   - **Las figuras**, una función por figura de `LISTA-DE-FIGURAS.md`, con sus mismos nombres y parámetros en lo posible, que valida sus datos (lanza un error con nombre si la figura no existe) y devuelve `{ svg, alt, datos }`: `angulo({ grados, giro, valor, letra, marca })` (con su arco; el recto, con cuadradito; el llano y el completo, con su arco), `rectasQueSeCortan({ grados, giro, rotulos })`, `llanoPartido({ partes, rotulos })`, `paralelasYSecante({ grados, giro, rotulos })` (las dos paralelas, con la misma pendiente exacta y su marca), `triangulo({ lados | angulos, giro, reflejo, rotulos, altura })`, `trianguloRectangulo({ catetos, giro, reflejo, rotulos })` (cumple Pitágoras exactamente; cuadradito), `rectangulo({ base, altura, giro, diagonal, rotulos, marcas })`, `paralelogramo({ tipo, …, giro, marcas })` (cuadrado, rectángulo, rombo y romboide, con rayitas de lados iguales y cuadraditos), `poligono({ n, tipo: 'regular' | 'irregular' | 'concavo', giro, semilla })`, `circulo({ resaltado, elementos, rotulos })` (centro, radio, diámetro, cuerda, arco; la línea o el interior), `cuadricula({ ancho, alto, figuras, eje, centro })` (como mucho 12 por 8; figuras de cuadros con vértices en los cruces), `letraDePalo(letra)` y `conEje(figura, recta)` (una recta punteada sobre cualquier figura). Opciones comunes: `giro` (en grados; las figuras salen giradas), `reflejo`, `resaltar`, `idioma` (para el `alt` y los rótulos con coma o punto) y `ancho` (el SVG lleva `viewBox` y se adapta al contenedor; se lee a 375 px: rótulos de 12 px o más, nada pegado al borde, los rótulos no se pisan).
   - **A escala y coherente** (regla 1): un lado rotulado 8 no se dibuja más corto que uno rotulado 5; los ángulos, con su valor (±1°); los rótulos, de los datos (`aHtml` de `proporcion.js` para las medidas con unidad; el grado, pegado: `90°`; el ángulo, **con gorro**: `rotuloAngulo('A')` → `Â`, `rotuloAngulo('ABC')` con el gorro sobre la B; `∠` nunca). **`alt`**: el texto alternativo en el idioma del ítem, que describe lo que se ve (figura, rótulos, marcas) y **nunca el dato que se pide** (lo que la práctica marque como `oculto`).
   - **Comprobaciones exactas** (con enteros o `Fraccion`; sin `Math.sqrt` ni `Math.sin` para decidir nada): `existeTriangulo(a, b, c)`, `sumanAngulos(lista, total)`, `esRectangulo(a, b, c)`, **`TERNAS`** y `esTerna(a, b, c)` con el criterio del acta (3-4-5, 5-12-13, 8-15-17 y 7-24-25 y sus múltiplos enteros y por 0,1 y por 0,5 **con hipotenusa hasta 20, 25, 30, 40, 50 o 100**; fuera 20-21-29 y 9-40-41, y fuera 10-24-26 o 16-30-34, cuya hipotenusa no está admitida), `raizExacta(n)` (por tabla o por búsqueda entera; `null` si no es cuadrado perfecto), `claseAngulo(grados)`, `clasesCuadrilatero(datos)` (**inclusiva**: devuelve el conjunto de nombres que valen y `nombreMasPreciso`), `claseTrianguloPorLados` (**exclusiva**: isósceles es exactamente dos lados iguales), `nombrePoligono(n, idioma)` (y `NOMBRES_VALIDOS`: octógono y octágono), `elementoCirculo(datos)`, `perimetro`, `area` (rectángulo, cuadrado; `π` como `314/100` cuando el enunciado dice 3,14), y los movimientos en cuadrícula con enteros: `trasladar(fig, dx, dy)`, `girar(fig, centro, 90 | 180 | 270, sentido)`, `reflejar(fig, eje)`, `tipoDeMovimiento(original, imagen)` (por la orientación: segundo camino de las prácticas), **`ejesDeSimetria(figura)`** (calculado: reflejando la figura y comparando; para los regulares, por `n`) y `tieneSimetriaDeGiro`. **`FIGURAS_ASIMETRICAS`**: el banco de figuras de cuadros sin ningún eje ni simetría de giro (L, bandera, F, P…), comprobado por el test.
   - **Los errores típicos** de la regla 6, cada uno como función con nombre que da el resultado equivocado con los datos del ítem, y la tabla `ERRORES_TIPICOS[id]` = `{ fn, devuelve, ejemplo, nombre: { es, en } }` como la de `proporcion.js` (el id vale como `error` de `api.responder`). Los ids, **con la columna `nota` del inventario delante** y los que piden las fichas 258-270: `llano-por-obtuso`, `recto-por-agudo`, `contiguo-por-opuesto`, `opuesto-por-contiguo`, `restar-de-360`, `restar-de-90`, `restar-solo-uno`, `contiguo-por-correspondiente`, `superficie-por-diez`, `un-solo-salto`, `subir-por-bajar`, `hecto-como-cien`, `perimetro-por-area`, `area-por-perimetro`, `unidad-cambiada`, `medio-perimetro`, `olvidar-entre-dos` (el triángulo), `sumar-sin-cuadrados`, `olvidar-la-raiz`, `doble-por-cuadrado`, `sumar-buscando-cateto`, `restar-los-lados`, `sumar-los-lados`, `area-por-diagonal`, `el-lado-de-abajo`, `el-mas-largo-sin-angulo-recto`, `rombo-por-cuadrado-girado`, `rectangulo-por-romboide`, `diametro-por-cuerda`, `cuerda-por-arco`, `radio-por-diametro`, `simetria-por-giro-180`, `traslacion-por-simetria`, `sentido-contrario`, `contar-diagonales-rectangulo`, `olvidar-diagonales-cuadrado`, `cuadrilatero-180`. **Cada función devuelve `null` cuando da lo mismo que la respuesta correcta, cuando no se aplica o cuando su resultado no es exacto.**
   - **`NO_ES_ERROR`** (lo que nunca es distractor ni fallo): la misma medida en otra unidad cuando no se pide la unidad (`2 m²` y `20 000 cm²`), `90°` y «recto», octógono y octágono, *centre* y *center*, *anticlockwise* y *counterclockwise*, *right triangle* y *right-angled triangle*, un nombre verdadero de una figura cuando no se pide el más preciso, `x² = 15² − 9²` y `x² + 9² = 15²`. **`distractores([[id, …args], …], correcta)`** (sin los `null`, sin lo que valga lo mismo que la correcta y sin dos iguales entre sí, **por `mismoValor`, que distingue la dimensión**: `12 cm` y `12 cm²` son distintas) y `hayEquivalentes(lista)`.
   - **`huellaCaso(tipo, datos)`**, sobre el caso **normalizado por valor y por figura** de la regla 11: la misma figura girada o reflejada da la misma huella; «rectángulo de 6 por 4» y «de 4 por 6», también; «escalera de 5 m con el pie a 3 m» y «triángulo rectángulo de hipotenusa 5 y cateto 3», también; 3-4-5 y 6-8-10 son dos casos. Con la `huella` FNV-1a de siempre (la de `proporcion.js`; el test lo comprueba).
   - **`CONTEXTOS`**: el banco de contextos de **una sola figura**, cada uno con **su cota aprobada en el acta** (regla 9 de abajo: habitación, aula, campo de fútbol, pista de baloncesto, parcela o huerto, baldosa, folio, pantalla, escalera, árbol, cometa, rueda, pizza, plaza, tablero o mesa, rampa o cable), con la forma de los de `proporcion.js` (`id`, figura, unidades, `rango`, el enunciado en los dos idiomas con la palabra inglesa no matemática aclarada entre paréntesis), `generarDatos(contexto, rng)` y `dentroDeCota(contexto, datos)`. Para Pitágoras, `ternasDe(contexto)`: las ternas de `TERNAS` que caben en su cota (**si a un contexto le quedan menos de tres, no entra**). Los personajes, de una lista `NOMBRES` inventada (ningún nombre de alumno: lo vigila `tests/sin-nombres-de-alumnos.test.js`).
2. **Test** de `geometria.js`: una tabla de 40 casos a mano (los ejemplos del inventario de las destrezas con práctica, entre otros); cada figura, con 500 juegos de datos al azar: el SVG es XML bien formado, sin `NaN` ni `undefined`, con `viewBox`, con todos los rótulos dentro del lienzo, y **los datos dibujados son los del ítem** (los vértices que salen en el SVG, medidos con tolerancia, dan los lados a escala y los ángulos a ±1°); las figuras imposibles lanzan su error; `esTerna` y `TERNAS` contra una lista escrita a mano (con las admitidas y las excluidas); `clasesCuadrilatero` con la tabla inclusiva; `ejesDeSimetria` contra la tabla de la ficha 268; los movimientos, de ida y vuelta (girar 90° cuatro veces, reflejar dos, trasladar y deshacer) y `tipoDeMovimiento` con cada uno; cada error típico con su ejemplo y distinto del correcto cuando no devuelve `null`; `distractores` sin iguales; `huellaCaso` con las parejas de la regla 11; `CONTEXTOS`: todos con cota, los dos idiomas completos, sin `×`, y 500 juegos de datos por contexto dentro de su cota; ningún `alt` contiene el dato marcado como `oculto`.
3. **Catálogo** (`practicas/_comun/catalogo.js`): las trece filas de la tabla de arriba, `unidad: 8`, **`disponible: false`**, en ese orden, después de las de la U7 (84-98) y antes de la plantilla (id 31). Los ids 103-115 están libres a 7-12 (el mayor en uso es el 102, `gramatica-usos`: `grep -o "id: [0-9]*" practicas/_comun/catalogo.js | sort -k2 -n | tail -3`; compruébalo al reclamar y, si otra tarea ha tomado alguno, usa los trece siguientes libres, en el mismo orden, y dilo en la ENTREGA con la tabla nueva). Y en `UNIDADES`, detrás de la 7, `{ n: 8, desde: '2027-04-26', titulo: { es: 'Geometría', en: 'Geometry' } }`, con su fecha añadida al comentario de encima.
4. **Un esqueleto por práctica**: `practicas/<slug>/` para los trece slugs, con `index.html` y `practica.js`, calcados de los que dejó la 211 (`git log --diff-filter=A --oneline -- practicas/razones/practica.js` da el commit; unas 25 líneas): cargan, declaran su `slug` y sus `nEjercicios` con los nombres de los ejercicios de cada ficha (258-270) y enseñan «Este ejercicio está en preparación». Cada ejercicio del esqueleto lleva `sinAyuda: 'Esqueleto en preparación: la explicación la escribe la tarea NNN.'` (`tests/practicas-no-lo-se.test.js` carga todas las filas del catálogo y exige `explicacion` o `sinAyuda`). **Desde que esta tarea esté LISTA, cada carpeta es de su tarea (258-270)**; escríbelo en la ENTREGA.
5. **Portada** (`practicas/portada.js`): siete bloques de la unidad 8, `unidad: 8`, detrás de los de la U7 (con el comentario «Unidad 8 (PU2, tarea 257): cada práctica sale en su bloque cuando su tarea de publicación la publica (271-276)»): «Semana 1 · Ángulos y perímetros» / «Week 1 · Angles and perimeters»: `clasifica-angulo`, `angulo-que-falta`; «Semana 2 · Áreas y unidades de superficie» / «Week 2 · Areas and units of area»: `unidades-superficie`, `perimetro-o-area`; «Semana 3 · Teorema de Pitágoras» / «Week 3 · Pythagoras’ theorem»: `hipotenusa-o-cateto`, `pitagoras-figura`; «Semana 4 · Polígonos, triángulos y cuadriláteros» / «Week 4 · Polygons, triangles and quadrilaterals»: `nombra-poligono`, `nombre-mas-preciso`; «Semana 5 · Círculo, semejanza y movimientos» / «Week 5 · Circles, similarity and transformations»: `elementos-circunferencia`, `que-movimiento`; «Semana 6 · Simetría, frisos y mosaicos» / «Week 6 · Symmetry, friezes and tessellations»: `cuenta-ejes`; «Para toda la unidad · Errores y vocabulario» / «For the whole unit · Mistakes and vocabulary»: `errores8`, `leelo8`. Y una línea de `DESCRIPCION` por práctica, en los dos idiomas, sacada de la ficha de su tarea: **sin fracciones con barra, sin guion delante de una cifra y sin `×`** (los tests de la portada lo comprueban con `/-\d|×|\d\/\d/`). Añade a `tests/practicas-semana.test.js` el test de los bloques de la U8, calcado del de la U7.
6. **Destrezas** (`practicas/_comun/registro.js`, `DESTREZAS`, y el comentario de encima): las de la unidad 8 con los ids completos del inventario aprobado (**ni `U8-1C-09`, ni `U8-4C-10`, ni `U8-5C-04`: no existen**), y **`docs/practicas-unidad8.md`** con su §7 («Qué práctica cubre qué destreza de la unidad 8», mismas columnas que el de la unidad 7, una fila por destreza del inventario —las 88—, también las que no tienen práctica, con sus apartados «Lo que este reparto añade a las fichas» y «Destrezas de la unidad 8 sin práctica», que aquí es largo a propósito: di de cada nuclear sin práctica si es del papel por el punto r del acta); añade `[8, 'practicas-unidad8.md']` a la lista que recorre `tests/practicas-registro.test.js`. El resto del documento lo escriben las tareas de publicación: deja los apartados con «Por escribir (tareas 271-276)».
7. **`tests/practicas-comun.test.js`**: la lista del catálogo con las trece filas nuevas, detrás de las de la U7 y antes de `[31, 'plantilla', 2]`, y el bloque de la unidad (`CATALOGO.filter(p => p.id >= 103 && p.id <= 115)`: todas `unidad === 8`, no transversales y **44 ejercicios** en total).
8. **Los tests que cuentan unidades**: en `tests/practicas-semana.test.js`, `UNIDADES.map(u => u.n)` pasa a `[1, 2, 3, 4, 5, 6, 7, 8]` y se añaden `unidadActual('2027-04-25') === 7` y `unidadActual('2027-04-26') === 8`; en `tests/practicas-editor.test.js`, la lista de `tareasPorUnidad` gana un elemento; y lo que haya salido en el `grep` del paso 4 de «Siguiente paso».

## Datos de entrada

- El acta `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8-revision.md` (léela entera), el inventario aprobado `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8.tsv`, la secuenciación `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/secuenciación-unidad8.pdf` y `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/proyecto.md` (reglas de contenido, notación y cotas, ya corregidas con el acta).
- **`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/figuras/`** (tarea 04 del reparto de la U8): `LISTA-DE-FIGURAS.md` y `figuras_u8.py`. Solo lectura: el contrato de las figuras. Si una figura de la lista no se puede calcar en SVG tal cual, dilo en la ENTREGA con el porqué; no cambies la lista.
- `reparto-practicas-u2/tareas/tarea-258-clasifica-angulo.md` a `tarea-270-leelo8.md`: lo que cada práctica va a pedir a `geometria.js`.
- `tareas/tarea-211-base-unidad7.md` y `salidas/211-base-unidad7/ENTREGA.md`, `practicas/_comun/proporcion.js`, `tests/practicas-proporcion.test.js` y `docs/practicas-unidad7.md` (el molde más reciente); las bases 144, 122 y 98; `practicas/_comun/dibujo-fracciones.js` y `recta-enteros.js` (cómo se dibuja hoy en SVG).
- **Material de otros cursos de Juan Luis** (un vistazo; no es obligatorio usarlo): `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/` (unidad de geometría, con la numeración antigua) y la nota de inventario de ese material en `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/hechos/notas/` (si existe): cantera de contextos, con números nuevos y pasados por las cotas. **Nunca sus 14 figuras de examen con sus números** (acta, punto r).

## Cómo saber que ha terminado

- `npm test` sin fallos (el árbol entero: con los esqueletos, todas las filas cargan, también en `tests/practicas-no-lo-se.test.js`).
- `node --test tests/practicas-geometria.test.js` en verde, con la tabla a mano y los 500 juegos de datos por figura.
- **Una hoja de muestra** tuya (no comiteada; se sirve desde el scratchpad): todas las figuras de la lista, con dos o tres juegos de datos cada una, giradas, en los dos idiomas, **a 375 px y en ventana ancha**, y una captura de cada ancho mirada con calma: nada se pisa, nada se sale, los rótulos se leen, las marcas (cuadradito, rayitas, flechas de paralelas, arcos) se distinguen. Si el permiso automático deniega el navegador, dilo en «No comprobado» de la ENTREGA y la primera práctica que cierre (o la 271) lo mira.
- En local, la portada no enseña nada nuevo (todo `disponible: false`; la U8 no llega hasta el 26-4).

## Trampas conocidas (257)

- **La unidad 8 no aparece en la portada hasta el 26-4** (`UNIDADES.desde`): para verla antes en local, pásale a `unidadActual` una fecha de prueba o mira `bloquesPublicados(CATALOGO, 8)` en la consola.
- (211) **Añadir la U7 rompió dos tests de `practicas-semana` que la lista de la 144 no traía**: `erroresTareas` usaba una unidad «que no existe» y «portada: los bloques de la unidad 2…» exigía `b.unidad <= 6`. Aquí: el `grep` del paso 4 de «Siguiente paso», antes de empezar. `practicas-espacio` usa `{ n: 7 }` como unidad inexistente desde antes de la U7: su ejemplo no prueba lo que quería; si se puede, pásalo a `n: 9` y dilo.
- (U6, tarea 144; 211) Si otra sesión tiene reservado `catalogo.js`, haz antes todo lo demás (`geometria.js`, esqueletos, docs) y deja el catálogo para el final del commit.
- (U6, tarea 144) Para probar en el navegador sin dejar nada en el árbol compartido: servir una carpeta del scratchpad con enlaces a `practicas/`, `css/`, `src/`, `divisores/` y `herramientas/`; Chrome guarda en caché los módulos: `fetch(url, { cache: 'reload' })`. Sin la extensión: Chrome headless con perfil propio (`--user-data-dir=<scratchpad>/perfil`), **matando el proceso al acabar** (un headless huérfano bloquea el Chrome normal). En este Mac no hay `timeout`. `--screenshot` sale antes de que cargue la base: `--virtual-time-budget=15000`.
- (211) El lanzador abre esta sesión sin nadie: el permiso automático **denegó levantar un servidor local con Chrome headless**. No se insiste: se dice en la ENTREGA y lo hace la tarea de publicación, que es con clics. **Aquí pesa más que en la U7, porque la figura solo se ve en el navegador**: si te pasa, deja la hoja de muestra lista en el scratchpad y dilo bien visible.
- (U6, tarea 144) En zsh una variable con varias rutas no se parte en palabras: `F=(a b c); git commit -m "…" -- "${F[@]}"`. Los ficheros nuevos, `git add -- rutas` antes.
- (211) `Fraccion` usa enteros seguros de `Number`: los cuadrados de 100 (10 000) y las superficies en cm² caben de sobra; no metas km² a mm².
- (211) `distractores` compara todo en el mismo espacio: aquí, **valor y dimensión** (`40 m` y `40 m²` son dos opciones; `2 m²` y `20 000 cm²`, una).
- El eje `y` del SVG va hacia abajo: «sentido horario» es el que ve el alumno en la pantalla. Fíjalo en el test con un caso a mano y que `girar` lo documente en su cabecera.
- Un polígono regular no tiene vértices enteros (salvo el cuadrado): sus datos son `{ n, radio, giro }` y lo exacto es `n`; no intentes comprobar sus lados con enteros.
- Los rótulos que se pisan son el fallo más probable de una figura girada: coloca cada rótulo hacia fuera de la figura (en la bisectriz exterior del vértice o en la normal del lado) y que el test mida la distancia mínima entre cajas de texto.
- Duración real de la 211 en la U7: 34 min de 1 h 30 min, con un subagente que leyó las fichas en paralelo. Esta base es mayor por las figuras (cada una con su validación y su texto alternativo): la estimación sube a 2 h.
- (257, 8-12) **Duración real: 1 h 54 min**, con un subagente que resumió las fichas 258-270. Las fichas pedían 35 errores típicos y tres figuras (cuadrilátero por ángulos, cuadrado partido, polígono generado) que esta ficha no listaba: en una base nueva, **lee antes lo que piden las prácticas** y cuenta con ello.
- (257) En JS, `o.rotulo ?? true` convierte `rotulo: null` en `true`: para «sin rótulo» hay que mirar `'rotulo' in o`. El test no lo vio; la hoja de muestra, sí.
- (257) **Un nombre de opción no puede servir para dos cosas**: `ancho` era el número de cuadros de la cuadrícula y el ancho máximo en px, y las cuadrículas salían de 12 px. El de px es `anchoMax`.
- (257) **Chrome headless sí funcionó** esta vez (sin servidor: una página estática con los SVG dentro, en el scratchpad; `--window-size` no baja de unos 500 px, así que para mirar a 375 px se pone el `body` a 351 px). Mirar la hoja encontró seis fallos de dibujo que los tests no veían (marcas que se pisan, rótulos pegados a un lado, elementos del círculo amontonados): **las figuras se miran, no basta con medirlas**.
- (257) En `paralelasYSecante`, `cuadrilatero` y las demás, las rayitas de lados iguales van en el centro del lado y las flechas de paralelas a un tercio: si se cambia una, que no vuelvan a coincidir.

## Prohibido (propio de esta tarea)

- Escribir ninguna práctica de verdad (solo los esqueletos) o poner `disponible: true`.
- Cambiar lo que hacen hoy `leerNumero`, `campoNumero`, `fracciones.js`, `decimales.js`, `algebra.js`, `proporcion.js` (salvo añadir `ha`), `procedimiento.js`, el catálogo de las unidades 1-7, la ortografía o `tabla-propiedades`, o sus bloques.
- Decidir, comprobar o comparar con coma flotante (`Math.sqrt`, `Math.atan2`, `toFixed`): enteros y fracciones exactas; la coma flotante, solo para las coordenadas del dibujo.
- Una figura que no valida sus datos, sin texto alternativo, con un `alt` que da la respuesta, o dibujada «a ojo» sin salir de los números.
- Meter en la base lo que el acta deja fuera (construcciones con compás, sector circular, `P · a / 2`, volumen, Tales, coordenadas en los movimientos), una terna de fuera del acta, *trapezoid* o `∠`.
- Un contexto sin cota, o una dependencia nueva (ni D3, ni una librería de SVG: cadenas y ya).

## Salida esperada

- Los ficheros de «Ficheros que toca» comiteados, con `npm test` sin fallos.
- `reparto-practicas-u2/salidas/257-base-unidad8/ENTREGA.md` (hash, ficheros, **la API de `geometria.js` en una tabla**, la lista de figuras con sus parámetros y su correspondencia con `LISTA-DE-FIGURAS.md`, la lista de errores típicos con su ejemplo, `TERNAS`, la tabla de contextos con sus cotas y las ternas que caben en cada uno, la tabla slug → ids de destreza de cada práctica, el traspaso de titularidad de las carpetas a las tareas 258-270, qué no se pudo comprobar en el navegador y cómo probarlo en 1 minuto) y su marcador `ENTREGA.md.ok-<sid>`.

## Reglas de contenido de la unidad 8 (copia de `proyecto.md` de su reparto y del acta; lo común no se lee, por eso va aquí)

Las reglas 2-4 y 8-9 de la lista de la unidad 2 (signos `·` y `:`, inglés, regla de oro, feedback, realismo) valen igual.
La fuente es `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/proyecto.md` («Reglas de contenido comunes», corregidas con el acta el 7-12-2026) y **el acta**
`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8-revision.md` (tarea 02 de aquel reparto; **firma F0 puesta el 7-12-2026**: 27 puntos decididos por
Juan Luis, «Cotas de realismo aprobadas», «Notación aprobada» y «Prácticas de la app por paquete»). **Si esta copia y el acta
discrepan, manda el acta.** Al contrario que en la U7, **aquí nada es «propuesta hasta el acta»: el alta se hizo con el acta
delante**. Lo único que Juan Luis no decidió, y que cada ficha marca como propuesta: los nombres de las seis tareas del panel
(277), los generadores de la app principal (278) y en qué práctica entran las paralelas (`U8-1C-13`: ejercicio 4 de la 259).
El inventario aprobado es `…/8. Geometry/inventario-unidad8.tsv` (**88 destrezas, 41 nucleares**; columnas `id`, `semana`,
`sesion`, `parte`, `descripcion_es`, `descripcion_en`, `dificultad`, `nuclear`, `tipo_test`, `figura`, `objetivo`, `ejemplo`,
`nota`; la `nota` trae los errores típicos de cada destreza). **Ids que no existen**: `U8-1C-09` (es `U8-4C-14`), `U8-4C-10` y
`U8-5C-04`.

**Calendario de la unidad**: del **lun 26-4 al vie 4-6-2027**, 23 clases (lun, mar, jue y vie; el lun 3-5 es festivo) en **seis
paquetes** y dos bloques que solo existen por dentro (hacia fuera es una sola «UD 8. Geometría»): **bloque A · La medida**
(paquetes 1-3; examen final A el vie 14-5) y **bloque B · Figuras planas y movimientos** (paquetes 4-6; final B el vie 4-6).
«Semana N» en la portada quiere decir «paquete N».

| Paquete | Sesiones (día) | Qué entra | Tarea semanal de la app (lunes 8:00 → jueves 23:59) |
|---|---|---|---|
| 1 | 1 (lun 26-4), 2 (mar 27-4), 3 (jue 29-4); prueba 1 el vie 30-4 | 1: recta, semirrecta y segmento; paralelas, secantes y perpendiculares; el ángulo: elementos, nombre (con gorro), medir y dibujar con el transportador, clasificar. 2: complementarios y suplementarios; opuestos por el vértice; **ángulos entre paralelas cortadas por una secante** (correspondientes y alternos internos); suma de los ángulos del triángulo; el ángulo que falta y el exterior. 3: perímetro de un polígono; longitud de la circunferencia y del semicírculo (`π ≈ 3,14`); problemas; «¿es creíble?» | lun 26-4 → jue 29-4 |
| 2 | 5 (mar 4-5), 6 (jue 6-5); prueba 2 el vie 7-5 | 5: el área contando cuadrados; unidades de superficie (de 100 en 100, la hectárea); rectángulo, cuadrado, paralelogramo y triángulo. 6: rombo (y sus diagonales), trapecio y círculo, solo con su fórmula; figuras compuestas sin lado oblicuo; área y perímetro en cuadrícula; problemas | **mar 4-5** → jue 6-5 |
| 3 | 8 (lun 10-5), 9 (mar 11-5), 10 repaso (jue 13-5); **final A el vie 14-5** | 8: Pitágoras: catetos e hipotenusa; la hipotenusa; con decimales de una terna; ¿es rectángulo?; la idea con áreas. 9: el cateto; Pitágoras en rectángulo, rombo, triángulo con dos lados iguales y trapecio rectángulo; área y perímetro con Pitágoras; problemas; la cuadrícula con lado oblicuo | lun 10-5 → jue 13-5 |
| 4 | 12 (lun 17-5), 13 (mar 18-5), 14 (jue 20-5); prueba 4 el vie 21-5 | 12: polígonos: elementos, nombres, diagonales; cóncavos y convexos; regulares; reto `(n − 2) · 180°`; el área del polígono regular partiéndolo en triángulos (no nuclear). 13: triángulos por sus lados (exclusiva) y por sus ángulos; desigualdad triangular; el lado que falta con el perímetro. 14: cuadriláteros (inclusiva; el nombre más preciso); diagonales; tipos de trapecio; el ángulo que falta en un cuadrilátero (360°); en cualquier posición | lun 17-5 → jue 20-5 |
| 5 | 16 (lun 24-5), 17 (mar 25-5), 18 (jue 27-5); prueba 5 el vie 28-5 | 16: circunferencia y círculo: elementos; radio y diámetro; posiciones de una recta. 17: congruentes y semejantes (sin cálculo); ampliar y reducir en cuadrícula; planos y maquetas. 18: traslación y giro (90° o 180°, sentido dicho) en cuadrícula, sin coordenadas; reconocer y describir | lun 24-5 → jue 27-5 |
| 6 | 20 (lun 31-5), 21 (mar 1-6), 22 repaso (jue 3-6); **final B el vie 4-6** | 20: simetría axial: la simétrica respecto de un eje vertical u horizontal; reconocer; ejes de simetría. 21: frisos (reconocer y continuar) y mosaicos (qué polígonos regulares teselan y por qué) | lun 31-5 → jue 3-6 |

1. **La trampa propia de la unidad: la figura y los datos tienen que decir lo mismo, y la figura tiene que existir.** En la app
   toda figura es un **SVG generado desde los números del ítem** con `practicas/_comun/geometria.js` (tarea 257), que dibuja lo
   mismo que `figuras_u8.py` en el papel (`8. Geometry/figuras/LISTA-DE-FIGURAS.md` es el contrato). Lo que se **comprueba** va
   con enteros o `Fraccion` (nunca coma flotante): el triángulo existe (cada lado menor que la suma de los otros dos); los
   ángulos de un triángulo suman 180°; un triángulo rotulado como rectángulo cumple Pitágoras **exactamente**; dos paralelas se
   dibujan con la misma inclinación exacta y el contiguo y el dado suman 180°; lo dibujado está **a escala entre sí** (un lado
   rotulado 8 no se dibuja más corto que uno rotulado 5) y los ángulos con su valor (±1°). La coma flotante, solo para las
   coordenadas de dibujo. **Lo que se pregunta no puede sacarse mirando o midiendo la figura** si se pide calcular, y **todo lo
   que el enunciado nombra está rotulado en ella**. Cada figura lleva su **texto alternativo** (`aria-label`, en el idioma del
   ítem, que describe lo que se ve **sin dar la respuesta**) y se lee a 375 px.
2. **Clasificar es la segunda trampa: las clases de figuras se contienen unas a otras** (acta, punto l). **Cuadriláteros,
   definición inclusiva**: el cuadrado es rectángulo y rombo; paralelogramo = dos pares de lados paralelos; trapecio =
   **exactamente un par**; las preguntas piden **«el nombre más preciso»**. **Triángulos por sus lados, la exclusiva**:
   isósceles = exactamente dos lados iguales (el equilátero no es isósceles). **Ninguna pregunta de elegir enfrenta una figura
   con la clase que la contiene** (con un cuadrado dibujado, «rectángulo» y «rombo» no son distractores salvo que se pida el
   nombre más preciso; con un diámetro resaltado, «cuerda» no es distractor). Lo mismo con «polígono regular» (el cuadrado lo
   es; el rombo y el rectángulo, no) y con el ángulo recto (no es agudo ni obtuso; el de 180° es llano, no obtuso). **Se
   clasifica por las marcas** (rayitas de lados iguales, flechas de lados paralelos, cuadradito del ángulo recto), **nunca por
   la posición**: las figuras salen giradas.
3. **Una misma medida tiene muchas escrituras, y todas son la misma respuesta**: `2 m²` y `20 000 cm²`; `1 ha` y `10 000 m²`;
   `90°` y «un ángulo recto»; `√25` y `5`. Ninguna opción puede valer lo mismo que otra: se compara **por valor y por
   dimensión** (`mismoValor` de `_comun/proporcion.js`, que ya trae las unidades de longitud y de superficie con su factor
   exacto; `12 cm` y `12 cm²` son dos opciones **distintas**, y esa es justo la confusión perímetro-área que hay que evaluar).
   Lo que teclea el alumno se lee sin `eval` y se acepta en cualquier escritura del valor (`0,45`, `0.45`, `,45` no). **`π ≈
   3,14`** dicho en cada enunciado (3.14 en inglés); resultados con dos decimales como mucho.
4. **Nada que no se haya dado**: cada ejercicio respeta la columna `sesion` de sus destrezas (tabla de arriba). Ningún área ni
   unidad de superficie antes de la sesión 5; ningún Pitágoras antes de la 8; en el bloque A, de los nombres de figuras solo los
   de Primaria (triángulo, cuadrado, rectángulo, círculo, rombo, trapecio) y, desde la sesión 1, equilátero, isósceles y
   escaleno (punto c); «paralelogramo», desde la 5. **Fuera de la unidad**: construcciones con regla y compás (salen del
   curso), sector circular, la fórmula `P · a / 2` del polígono regular (va por triángulos, no nuclear), volumen, Tales y razón
   de semejanza con cálculo, ángulos en la circunferencia, coordenadas y composición en los movimientos, rectas y puntos
   notables (salvo la altura), grados, minutos y segundos. **Sin calculadora**: en Pitágoras, solo ternas 3-4-5, 5-12-13,
   8-15-17 y 7-24-25 y sus múltiplos (también por 0,1 y por 0,5) **con hipotenusa reconocible: hasta 20, 25 y las decenas
   redondas 30, 40, 50 y 100**; fuera 20-21-29 y 9-40-41; ninguna raíz no exacta. `x² = 25` se resuelve como «¿qué número al
   cuadrado da 25?», no despejando. El giro, de 90° o 180° alrededor de un vértice y **con el sentido dicho siempre**; la
   simetría, respecto de un eje vertical u horizontal; la traslación, con cuadros y dirección.
5. **Notación en pantalla** (acta, punto o): puntos con mayúscula; el ángulo **con gorro en los dos idiomas** (`Â`, `ABC` con
   el gorro sobre la B: lo pinta `geometria.js`; en inglés se lee «angle A»; `∠` no se usa); grados pegados al número (`90°`);
   catetos `a` y `b`, hipotenusa `c` (nunca `h`, que es la altura), `a² + b² = c²`; `P`, `A`, `b`, `h`, `r`, `d`, `D` y `d`;
   producto con `·`, nunca `×`; la unidad separada del número con espacio de no separación y **siempre detrás del resultado,
   al cuadrado en el área** (`12 cm²`, `2 ha`); coma decimal en español y punto en inglés; espacio fino desde las cinco cifras
   (`20 000`). Inglés **británico**: *trapezium* (**nunca *trapezoid*, ni como distractor**; el cuadrilátero sin lados
   paralelos, *irregular quadrilateral*), *acute-angled / right-angled / obtuse-angled* (nunca «acutangle»), *rhomboid*,
   *centre*, *metre*, *anticlockwise*, *line of symmetry*.
6. **Regla de oro**: todo distractor, inequívocamente falso, y cada uno sale de un **error típico** de la columna `nota` del
   inventario, generado desde los números del ítem por una función con nombre de `ERRORES_TIPICOS` (base 257) que devuelve
   `null` cuando coincide con la correcta. Los de la unidad: confundir perímetro y área (y cambiarles la unidad); olvidar el
   `: 2` del triángulo; de 10 en 10 en la superficie (y «hecto» = 100 en la hectárea); en Pitágoras, sumar sin elevar al
   cuadrado, olvidar la raíz, **sumar cuando se busca un cateto**, tomar un cateto por la hipotenusa (o «el lado de abajo»);
   en los ángulos, confundir complementario y suplementario, restar de 360° en el triángulo, dar al opuesto por el vértice (o
   al correspondiente entre paralelas) el valor del contiguo, llamar obtuso al llano; en la clasificación, juzgar por la
   posición (un cuadrado girado «es un rombo»); en el círculo, llamar diámetro a cualquier cuerda y confundir arco y cuerda;
   en los movimientos, llamar simetría a un giro de 180° y el sentido contrario; en los ejes, contar las diagonales del
   rectángulo (4) u olvidar las del cuadrado (2).
7. **Parejas válidas, que nunca se enfrentan**: *right triangle* / *right-angled triangle*; *center* / *centre*;
   *counterclockwise* / *anticlockwise*; *line of symmetry* / *axis of symmetry* / *mirror line*; *rotation* / *turn*;
   *reflection* / *flip*; *translation* / *slide*; *height* / *altitude*; «octógono» / «octágono»; «romboide» /
   «paralelogramo» cuando la figura es un romboide; circunferencia / perímetro del círculo; `2πr` / `πd`; «Pythagoras'
   theorem» / «Theorem of Pythagoras» / «Pythagorean theorem».
8. **Inglés sencillo**; la palabra no matemática que decide la respuesta se aclara entre paréntesis (*fence* (valla), *ladder*
   (escalera), *tile* (baldosa), *lawn* (césped), *frame* (marco), *wall* (pared), *rope* (cuerda)). El enunciado no puede ser
   ambiguo: «la diagonal» de un rombo (¿cuál?), «gira la figura 90°» (¿en qué sentido y alrededor de qué punto?).
9. **Realismo** (regla de Juan Luis del 16-10): la situación tiene que ser posible y **todos** los números que pueda sacar el
   generador, creíbles **y geométricamente posibles**. Cotas aprobadas (acta), una por contexto y con su `assert`: habitación,
   de 2 a 8 m de lado; aula, de 6 a 10 m; campo de fútbol, de 90 a 120 m por de 45 a 90 m; pista de baloncesto, 28 por 15 m;
   parcela o huerto, de 10 a 200 m de lado (en hectáreas, de 0,1 a 50 ha); baldosa, de 20 a 60 cm; folio, 21 por 29,7 cm;
   pantalla por la diagonal (móvil, de 14 a 17 cm; televisor, de 80 a 190 cm); escalera de mano, de 2 a 6 m, con el pie a 0,5-2
   m de la pared y nunca más lejos que alta; árbol, de 2 a 30 m; cometa, cuerda de 10 a 50 m; rueda de bici, de 50 a 70 cm de
   diámetro; pizza, de 20 a 50 cm; plaza o rotonda, de 20 a 60 m; tablero o mesa, de 60 a 200 cm; pintura, de 8 a 12 m² por
   litro (pared de 2,2 a 3 m de alto); césped o suelo, de 5 a 60 € el m²; **valla, de 3 a 40 € el metro**; plano, escala de
   1 : 50 a 1 : 200; rampa o cable de un poste, de 2 a 20 m; figura sin contexto, lados de 2 a 30 cm; **en cuadrícula, como
   mucho 12 por 8 cuadros y los vértices en los cruces**; ángulos en grados enteros de 5° a 175°, **a 5° o más de 90° y de 180°
   salvo que sean justo 90° o 180°**. Personajes con nombres inventados de la lista `NOMBRES` de la base (lo vigila
   `tests/sin-nombres-de-alumnos.test.js`). **Reparto con el papel** (punto r): la app lleva las figuras simples y repetibles
   (ángulo con su arco, rectángulo, triángulo con altura, rombo con diagonales, círculo, cuadrícula pequeña con una figura, eje
   de simetría) y los contextos de una sola figura; las figuras compuestas, Pitágoras de varios pasos y el dibujo en
   cuadrícula grande son del papel. Nunca las 14 figuras de examen de su material con sus números.
10. **Feedback ligado al error**, con los números del ítem («110° es el ángulo de al lado: el opuesto por el vértice mide lo
    mismo, 70°»), y la figura del ítem delante.
11. **Casos fijos** (frases, contextos, números, **figuras**) que no copien los de las hojas, los exámenes semanales ni los
    dos finales de la U8: los de las hojas se excluyen en claro; los de los exámenes, por huella FNV-1a del caso **normalizado
    por valor y por figura** (el mismo triángulo girado o reflejado es el mismo caso; «rectángulo de 6 por 4» y «de 4 por 6»,
    también; 3-4-5 y 6-8-10 son dos casos), calculada fuera del repositorio, **nunca en claro** (el repositorio es público).
12. **Aritmética exacta**: enteros y `Fraccion` de `_comun/fracciones.js`; `π` es `314/100` cuando el enunciado dice 3,14; una
    raíz se acepta solo si el radicando es un cuadrado perfecto; si algo pide redondear, la mitad hacia arriba (el `redondear`
    de la base), nunca `toFixed`. Cada resultado se comprueba en el test **por un segundo camino**.

## Si la sesión se alarga

Señales: releer un fichero que ya leíste porque no recuerdas lo que decía, respuestas
claramente más lentas, aviso de límite de sesión. Con una señal, termina esta tarea y no
encadenes otra (ámbar). Con varias, a mitad de esta tarea (rojo): no apures, deja el
código en un estado coherente (los tests que tengas, en verde; lo que no funcione, sin
registrar en `practica.js`), commitea tus rutas con el mensaje «Tarea 257, a medias», escribe
`$R/hechos/notas/<sid>-traspaso-257.md` con el estado exacto (qué está hecho, qué falta, qué
has descubierto, en qué orden seguir), `$R/hechos/fallos/257--<sid>.md` con
`parada por: sesión agotada` y la ruta de esa nota, y `ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/257--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, una colección nueva en Firestore) y esta tarea no es de
banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en tu terminada
y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-<tu slug>.test.js` en verde y
   `npm test` sin fallos en tus ficheros (un fallo en un fichero ajeno con reclamo vivo no
   es tuyo: anótalo en la terminada). Prueba la práctica en el navegador con
   `npm run servir` y http://localhost:8080/practicas/<slug>/ (los módulos ES no cargan
   abriendo el fichero), en una ventana estrecha (375 px) y en una ancha, en español y en
   inglés, y haz al menos un ítem de cada ejercicio acertando y fallando.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "<qué>" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/257-base-unidad8/ENTREGA.md` (ficheros entregados, hash, URL local, qué
   ejercicios tiene y qué destrezas cubre, cotas de realismo, cómo probarlo en 1 minuto) y su marcador vacío
   `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/257--<sid>.md`: hash del commit, ficheros (lo que dice
   `git show --stat`, no lo que crees), número de tests propios en verde, hora y
   **duración real** (de `abierto:` a ahora), y propuestas pendientes si las hay.
5. Añade `CERRADA` a tu reclamo (línea propia que empieza por esa palabra).
6. Choques encontrados → `$R/hechos/incidencias/<sid>.md`.
7. `git fetch origin`, relista `$R/hechos/` **ahora** y regenera `$R/_ESTADO.md` (entero si
   no hay otras sesiones en el árbol; si las hay, retoque de tus filas y del registro):
   banda y «encadenable» recopiadas de las fichas, leyenda de bandas de `proyecto.md`. Anota qué
   tareas pasan de BLOQUEADA a PENDIENTE. Si tu duración real difiere mucho de la estimada,
   díselo al usuario.
8. Vuelca abajo, en «Trampas conocidas» de esta ficha, lo que hayas aprendido por las
   malas (es lo único de la ficha que editas, además de la duración).
9. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/` (por sid), tu
   carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y `git push origin main`. Si el
   push se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez desde
   `hechos/` (no lo fusiones a mano) y vuelve a comitear y empujar. **Nunca si `main` lleva
   commits ajenos sin empujar**: incidencia y díselo al usuario.
10. Dile al usuario la **foto del momento** en tres líneas («EN CURSO: … · LIBRES ahora: … ·
    BLOQUEADAS: …»), sacada de la lectura de `hechos/` del paso 7, y después, **solo para las
    LIBRES**, las frases de arranque de `proyecto.md` literales, en bloques de cita, una por
    sesión que quepa a la vez, con la tarea o la cadena, la banda traducida y el nombre de
    sesión delante.
11. Decide si encadenas (solo en verde: misma banda, tarea corta, sin esperas; si tu frase
    de arranque nombra la cadena, encadenas por defecto) o paras. Si encadenas, «Antes de
    empezar» entero otra vez, con reclamo nuevo, y di el nombre nuevo que te toca.

Si paras sin terminar: `$R/hechos/fallos/257--<sid>.md` con hasta dónde llegaste, la línea
`parada por: sesión agotada | avería | mal cortada`, y `ABANDONADA` en tu reclamo.

## Prohibido (común a todo el reparto)

- Editar ficheros que no estén en «Ficheros que toca»: ni `divisores/`, ni
  `practicas/_comun/` (salvo la tarea 01; en cada unidad, su base y sus tareas de publicación; cada una en lo que declara), ni `css/estilos.css`, ni `README.md` (salvo
  01 y 18), ni `firestore.rules` ni `src/firebase.js` (salvo 01), ni fichas ajenas, ni
  nada de la carpeta de apuntes de iCloud. Si la base te falta algo, se propone en la
  terminada; no se parchea.
- `git add .`, `git add -A`, `git commit -a`, o un `add` separado del `commit`. El índice
  es compartido con otras sesiones del mismo árbol.
- Editar el código con `sed -i` o heredocs desde el shell: el candado de sesiones solo
  ve Edit/Write, y así otra sesión no sabe que el fichero está en uso. El código se edita
  con las herramientas de edición; `hechos/` sí se escribe desde el shell (un escritor).
- Reescribir un fichero de `hechos/` (solo `>>`), editar un reclamo ajeno, o regenerar el
  tablón de memoria sin relistar `hechos/`.
- Dependencias nuevas (npm, CDN): la app no tiene build y solo carga KaTeX y Firebase por
  CDN; las prácticas no usan ni siquiera KaTeX (exponentes con `<sup>`; las fracciones con
  `htmlFraccion`).
- Las reglas de contenido de la unidad 8 (en esta ficha, en `proyecto.md` de su reparto y en el acta): `×` en vez de `·`; `eval` o coma
  flotante para comprobar o comparar (`Math.sqrt`, `toFixed`; la coma flotante, solo para las coordenadas de dibujo); una figura que
  no sale de los datos del ítem, que los contradice, que no existe (lados imposibles, ángulos que no suman 180°) o de la que se puede
  sacar la respuesta midiendo; algo de una sesión posterior a la de la destreza (ningún área antes de la sesión 5, ningún Pitágoras
  antes de la 8) o de fuera de la unidad (construcciones con compás, sector circular, `P · a / 2`, volumen, Tales, coordenadas en
  los movimientos); una terna de fuera del acta (20-21-29, 9-40-41) o una raíz no exacta; *trapezoid* o `∠`; un contexto sin su
  cota; distractores que puedan ser verdad, y en especial **una figura enfrentada a la clase que la contiene** (un cuadrado y
  «rectángulo»; un diámetro y «cuerda») o **dos opciones que valen lo mismo** (`2 m²` y `20 000 cm²`; `1 ha` y `10 000 m²`), que
  son dos respuestas correctas; casos de examen en claro en el repositorio; un nombre de alumno real.
