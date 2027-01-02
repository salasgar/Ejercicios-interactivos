# Tarea 277 · Montar en el panel de la app las seis tareas semanales de la unidad 8, con Juan Luis delante (Claude en Chrome)

Actualizado: 2026-12-07 (alta de la coordinadora del reparto de la unidad 8, s-20261207T110100-8460df8b, el día de la firma F0 y **con el acta de la 02 de la U8 delante**, a partir de la ficha 232 de la unidad 7, con sus trampas)
Actualizado: 2026-12-30 (coordinadora s-20261230T091356-1df0b22e, con el sí de Juan Luis). **Manda sobre el cuerpo de la ficha**: la 271-276 cerraron sin publicar ninguna de las trece prácticas, y el editor del panel solo enseña las publicadas. Las publican la **295** (paquetes 1-2 y `leelo8`), la **296** (3-4 y `errores8`) y la **297** (5-6), y **las propuestas que valen son las de sus ENTREGA**, no las de la 271-276 (la 297 trae la tabla con las seis). La idea es montar las seis en una sola sesión; si el mié 21-4 faltara la 296 o la 297, se montan las que haya y se vuelve.
Precondición: 295, 296 y 297 LISTAS · **Juan Luis delante**, con Chrome abierto, la extensión de Claude conectada y su sesión de Google iniciada en el panel · Disparo: MANUAL (sesión atendida) · **Plazo: mié 21-4 para la primera tarea (la tarea 50 del reparto de la U8 programa Classroom con estas tareas; la primera sale el lun 26-4 a las 8:00); después, por paquetes: jue 29-4 (la del mar 4-5), jue 6-5 (la del 10-5), jue 13-5 (la del 17-5), jue 20-5 (la del 24-5) y jue 27-5 (la del 31-5)**
Espera: 295, 296, 297
Duración esperada: 1 h (tiempo de sesión, no de persona) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/277-tareas-u8-panel/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): — (ninguno: solo su carpeta de salida; las tareas se crean en el panel, en Firestore, a través del editor)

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
   printf 'sesión: %s\ntarea: 277\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/277--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/277--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 277 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/277--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Calcada de la 116 (U3), la 121 (U4), la 132 (U5), la 160 (U6) y la 232 (U7, 2-12): con Juan Luis delante y Claude en Chrome, crear en el editor de tareas del panel **las seis tareas semanales de la U8** que proponen las ENTREGA de la 295, la 296 y la 297, y dejar sus ids en la ENTREGA para la **tarea 50 del reparto de la U8** (Classroom; firma F16 de aquel reparto). Una por paquete (acta de la 02 de la U8, «Prácticas de la app por paquete», punto 9), con salida el lunes a las 8:00 —**la del paquete 2, el martes 4-5: el lunes 3-5 es festivo**— y entrega el jueves a las 23:59; 100 puntos cada una.

| Tarea semanal | `desde` → `hasta` | Propuesta en | Prácticas del paquete | Nombre (propuesta) |
|---|---|---|---|---|
| 1 | lun 26-4 → jue 29-4 (`2027-04-26` → `2027-04-29`) | 295 | `clasifica-angulo`, `angulo-que-falta`, `leelo8` | «U8 · 1» |
| 2 | mar 4-5 → jue 6-5 (`2027-05-04` → `2027-05-06`) | 295 | `unidades-superficie`, `perimetro-o-area` | «U8 · 2» |
| 3 | lun 10-5 → jue 13-5 (`2027-05-10` → `2027-05-13`) | 296 | `hipotenusa-o-cateto`, `pitagoras-figura`, `errores8` | «U8 · 3» |
| 4 | lun 17-5 → jue 20-5 (`2027-05-17` → `2027-05-20`) | 296 | `nombra-poligono`, `nombre-mas-preciso` | «U8 · 4» |
| 5 | lun 24-5 → jue 27-5 (`2027-05-24` → `2027-05-27`) | 297 | `elementos-circunferencia`, `que-movimiento` | «U8 · 5» |
| 6 | lun 31-5 → jue 3-6 (`2027-05-31` → `2027-06-03`) | 297 | `cuenta-ejes` | «U8 · 6» |

**Cómo se llaman las seis lo decide Juan Luis aquí**, antes de guardar la primera (el acta no se lo preguntó): la propuesta («U8 · 1» a «U8 · 6», con el título que traiga cada ENTREGA detrás) hace que cuadren con los paquetes del papel. Lo que decida vale para las seis y se escribe en la ENTREGA (lo lee la tarea 50 de la U8). Cada tarea lleva los ★ y los «a elegir» de su propuesta (el plan A, o el que toque según lo publicado ese día) y **su ★ de ortografía, el que diga esa ENTREGA**; si allí es una propuesta marcada como tal, **se le pregunta a Juan Luis al montar la tarea** y lo que diga se anota. El campo `reto` se deja vacío salvo que él pida uno.

## Siguiente paso

Lee `salidas/232-tareas-u7-panel/ENTREGA.md` (el precedente más reciente: cómo se montaron varias de una vez y cómo es la tabla para Classroom) y `salidas/160-tareas-u6-panel/ENTREGA.md`; y las propuestas de la 295, la 296 y la 297. Comprueba en `catalogo.js` de `origin/main` que las prácticas de la propuesta están con `disponible: true` y con `curl` que GitHub Pages ya las sirve. Si Juan Luis no está delante con el panel abierto, no reclames.

## Qué hay que hacer

1. Con las herramientas de Claude en Chrome, en el editor del panel (`https://salasgar.github.io/Ejercicios-interactivos/practicas/profesor.html`, su cuenta, su espacio): mira primero qué tareas hay ya en la unidad 8 (ninguna a medias ni duplicada); después, una tarea por cada propuesta cerrada, con sus campos (título en los dos idiomas, `desde`, `hasta`, ★, «a elegir», `nElegir`; obligatoria y para todos: la casilla «solo para algunos alumnos», sin marcar). Se le enseña el resumen a Juan Luis y **confirma cada una antes de guardar**; se guarda una sola vez.
2. Lee de vuelta las tareas creadas tras recargar (id, título, fechas, ejercicios marcados, `nElegir`, puntos) y compáralas con la propuesta; abre `…/practicas/semana.html?t=<id>` de cada una y mira el plazo y los recuentos, sin empezar ningún ejercicio. Cierra la pestaña al terminar.
3. `salidas/277-tareas-u8-panel/ENTREGA.md` con la tabla de las tareas (id, título, `desde` → `hasta`, ★, a elegir, `nElegir`, puntos, plan), sus enlaces `https://salasgar.github.io/Ejercicios-interactivos/practicas/semana.html?t=<id>`, los nombres que eligió Juan Luis, el ★ de ortografía de cada una y lo que quedó distinto de la propuesta, **en una tabla «Para la tarea 50 del reparto de la U8»** como la de la 232 (id, enlace, visible desde, plazo, recuentos para la descripción): las tareas no están en `tareas.js` y el script de Classroom toma los datos de ahí. Díselo a Juan Luis: la tarea 50 de la U8 (Classroom) ya puede reclamarse con su firma F16 (para las tareas que existan).
4. Si faltan paquetes por publicar, la tarea queda A MEDIAS con su nota (qué tareas faltan y de qué publicación dependen) y se vuelve con reclamo nuevo; en cada vuelta, la ENTREGA se amplía, no se reescribe.

## Datos de entrada

- `salidas/295-…`, `296-…` y `297-…/ENTREGA.md` (propuestas, con su ★ de ortografía; las de la 271-276, solo como historia); `salidas/196-publicar-ortografia-4/ENTREGA.md` y `comun/CALENDARIO-CURSO-2026-27.md` de los apuntes (de dónde salen esos ★); `salidas/232-…`, `160-…`, `132-…`, `121-…` y `116-…` (precedentes); `docs/practicas-guia-profesor.md`.

## Cómo saber que ha terminado

Las seis tareas en el panel con los campos de su propuesta, leídas de vuelta, con sus ids, sus enlaces y sus nombres en la ENTREGA y la tabla para la tarea 50 de la U8 (si faltan paquetes, la tarea queda A MEDIAS con su nota y se vuelve).

## Trampas conocidas

- (30-12) **LISTA no quiere decir publicada**: la 271-276 estaban LISTAS y las trece prácticas, con `disponible: false`. Antes de reclamar, mira `catalogo.js` de `origin/main`, y que ningún ejercicio de la propuesta esté en `ocultos`.
- Claude en Chrome necesita la pestaña activa y visible; el editor de tareas del panel es el de la tarea 67: si falla, reabierta de la 67 y plan B (él teclea, la sesión dicta).
- (U4, 121) Se puede montar solo el paquete 1 y volver: dilo en la ENTREGA y deja la tarea A MEDIAS con su nota; cada vuelta, reclamo nuevo.
- (U6, 160, 18-11) La extensión de Chrome puede caerse a mitad de un formulario; al reconectarse, la pestaña se recarga y el formulario se pierde. Antes de rellenarlo otra vez, mira en la lista de la unidad qué tareas hay guardadas, para no duplicar ninguna. Rellenar y guardar con un solo `javascript_tool` sobre los controles del propio editor (`[data-nueva]`, `#f-es`, `select[data-ej="slug/n"]`, `#f-nelegir`, `#f-guardar`) es rápido. Solo se pulsa «Guardar» si `#f-avisos` está vacío y salen las marcas esperadas.
- (U6, 160) Si se monta un paquete nada más publicarse sus prácticas, el editor puede seguir con el `catalogo.js` viejo (caché de 10 min de GitHub Pages): `curl` hasta ver `disponible: true`, `fetch(url, {cache: 'reload'})` y recarga **antes** de abrir el editor.
- (U6, 160) El editor guarda los ejercicios en el orden del catálogo, no en el de la propuesta: se anota como desviación de orden y ya está.
- La tarea del paquete 2 empieza en **martes** (mar 4-5; el lun 3-5 es festivo): revisa `desde` al leerla de vuelta («desde 04-05 · plazo 06-05»). La del paquete 6 acaba en junio (`2027-06-03`).
- (U7, 232, 2-12) **«Editar» carga la tarea de la nube y tarda**: espera, en bucle, a que `#f-es` tenga valor. Al pulsar `#f-guardar` el formulario desaparece: todo lo que se quiera comprobar se lee **antes** de pulsar.
- (U7, 232, 2-12) Montar varias tareas seguidas con una función en la página que rellena, comprueba y guarda (y, si algo no cuadra, pulsa «Cancelar» y se para) salió sin tropiezos. La página del alumno se puede mirar sin empezar nada con un `iframe` oculto a `semana.html?t=<id>`.
- (U7, 232, 2-12) Las preguntas a Juan Luis pueden tardar horas: estira `caduca:` antes de preguntar.
- (U6/U7, 232) Si se cambia una tarea ya publicada en Classroom, el recuento de su descripción queda viejo: se avisa a Juan Luis, sin tocar Classroom.
- (U8, 277, 2-1) **Mientras el editor está abierto, la lista de la unidad desaparece del DOM** (no hay `h3` «Unidad N»): para saber si se guardó, espera a que falte `#f-es` **y** a que la lista tenga el título nuevo; leer la lista antes de pulsar «Guardar» revienta el script.
- (U8, 277, 2-1) **La versión breve automática sigue el orden del catálogo**, no el de la propuesta: son los `ceil((★ + nElegir) / 2)` primeros ★ (con 8 + 2, cinco), así que los repasos de unidades anteriores que vayan delante en el catálogo entran antes que lo de la semana y el ★ de ortografía no entra nunca. Enseña a Juan Luis la breve de cada tarea (el párrafo `#f-breve` la dice) y márcala a mano (`input[data-breve="slug/n"]`) donde no valga.
- Al terminar el trabajo en el navegador, cierra tus pestañas (`tabs_close_mcp`): el grupo «Claude» de Chrome no lo puede cerrar ninguna otra sesión (regla de Juan Luis del 12-11).

## Prohibido (propio de esta tarea)

- Tocar código, `tareas.js` o Firestore directamente.
- Crear una tarea con el código de un alumno o con AJJN.
- Guardar una tarea sin el sí de Juan Luis.

## Salida esperada

- `reparto-practicas-u2/salidas/277-tareas-u8-panel/ENTREGA.md` (ids, enlaces, nombres, diferencias) y su marcador. Sin commit de código.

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
registrar en `practica.js`), commitea tus rutas con el mensaje «Tarea 277, a medias», escribe
`$R/hechos/notas/<sid>-traspaso-277.md` con el estado exacto (qué está hecho, qué falta, qué
has descubierto, en qué orden seguir), `$R/hechos/fallos/277--<sid>.md` con
`parada por: sesión agotada` y la ruta de esa nota, y `ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/277--<sid>.md` con `parada por: mal cortada`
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
3. Escribe `$R/salidas/277-tareas-u8-panel/ENTREGA.md` (ficheros entregados, hash, URL local, qué
   ejercicios tiene y qué destrezas cubre, cotas de realismo, cómo probarlo en 1 minuto) y su marcador vacío
   `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/277--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/277--<sid>.md` con hasta dónde llegaste, la línea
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
