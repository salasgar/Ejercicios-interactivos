# Tarea 245 · Base de la segunda ampliación de la ortografía: cuatro bloques nuevos en el catálogo (99 `ortografia-verbos`, 100 `ortografia-textos`, 101 `gramatica-concordancia`, 102 `gramatica-usos`; esqueletos), la sección pasa a llamarse «Ortografía y gramática», y tres piezas comunes nuevas (`montarEscribir`, teclear la palabra; `montarPuntuar`, tocar dónde van las comas y los puntos; `montarHuecos`, varios huecos a la vez)

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: ninguna · **no en paralelo con nada que toque `practicas/_comun/catalogo.js`, `practicas/_comun/ortografia.js`, `docs/practicas-ortografia.md` o `tests/practicas-ortografia-comun.test.js`** (mira los reclamos vivos: las publicaciones de la U7, 227-231, tocan `catalogo.js`) · Disparo: MANUAL (sesión atendida) · **Sin plazo de aula** (ningún ★ depende de esto: el plan de ★ está completo hasta el 21-6); mientras no esté LISTA, no puede empezar ninguna de 246-251
Duración esperada: 1 h (tiempo de sesión, no de persona; la 134, que hizo esto mismo con cinco bloques y los niveles, tardó ~80 min) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/245-base-ortografia-gramatica/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/_comun/catalogo.js` (cuatro filas nuevas, 99-102, con `disponible: false`, y el `titulo` de la sección `ortografia`), `practicas/_comun/ortografia.js` (solo añadir `montarEscribir`, `montarPuntuar`, `montarHuecos`, sus estilos y sus textos de `TXO`), `practicas/ortografia-verbos/*`, `practicas/ortografia-textos/*`, `practicas/gramatica-concordancia/*`, `practicas/gramatica-usos/*` (esqueletos nuevos), `docs/practicas-ortografia.md` (§1, §3, §4 y §6), `tests/practicas-ortografia-comun.test.js`, `README.md` (filas de los bloques)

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
   printf 'sesión: %s\ntarea: 245\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/245--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/245--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 245 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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
7. Idempotencia: comprueba si los ficheros de «Ficheros que toca» ya existen o ya tienen
   parte del trabajo (de una sesión caída) antes de empezar. Si es así, léelos y continúa desde ahí.

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/245--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Dejar sitio a los cuatro bloques nuevos que Juan Luis pidió el 1-12 («un ejercicio tipo test para la ortografía de los
verbos terminados en "vir" y en "bir". Otro de gramática para trabajar los errores típicos de concordancia. Seguro que se
ocurren muchos más») y las dos mecánicas que aún no existen, para que las tareas de contenido (246-249) toquen solo su
carpeta y quepan las cuatro a la vez. El diseño completo, con el porqué de cada decisión, está en `proyecto.md`, «Alta
del 1-12: tareas 245-252».

| id | slug | Nombre (es / en) | Ejercicios | Tarea |
|---|---|---|---|---|
| 99 | `ortografia-verbos` | Ortografía: los verbos / Spanish spelling: verbs | 7 | 246 |
| 100 | `ortografia-textos` | Ortografía: corrige el texto / Spanish spelling: fix the text | 4 | 247 |
| 101 | `gramatica-concordancia` | Gramática: la concordancia / Spanish grammar: agreement | 4 | 248 |
| 102 | `gramatica-usos` | Gramática: así se dice / Spanish grammar: say it right | 3 | 249 |

Los cuatro: `unidad: 3, transversal: true, seccion: 'ortografia', disponible: false`, `idioma: 'es'`. El **id de la
sección no cambia** (`'ortografia'`: lo guardan los navegadores de los alumnos para recordar si la abrieron); cambia su
`titulo` a `{ es: 'Ortografía y gramática', en: 'Spanish spelling and grammar' }`.

## Siguiente paso

1. Lee `docs/practicas-ortografia.md` entero, `practicas/_comun/ortografia.js`, `practicas/_comun/nivel.js` y la
   ENTREGA de la 134 (`$R/salidas/134-base-ortografia/ENTREGA.md`); `git show --stat 43a2c00` enseña qué ficheros
   creó la 134 para cada esqueleto.
2. Comprueba en `catalogo.js` que los ids 99-102 siguen libres (`grep -o "id: [0-9]*" practicas/_comun/catalogo.js | sort -t' ' -k2 -n | tail -3`:
   el 1-12 el último era el 98). Si alguno está cogido, usa los cuatro siguientes libres y dilo en la ENTREGA y en
   una nota (`$R/hechos/notas/<sid>-ids.md`): las fichas 246-251 citan 99-102.

## Qué hay que hacer

1. **Catálogo**: las cuatro filas, detrás de la 68, y el título de la sección. `nEjercicios`: 7, 4, 4, 3.
2. **Esqueletos**: cada carpeta con `index.html`, `practica.js` (sus N ejercicios como `enConstruccion(<tarea>)`, con el
   `nombre` y el `detalle` definitivos en `{ es, en }` de la tabla de ejercicios de `proyecto.md`), `textos.js`,
   `logica.js` (vacío, con el comentario de cabecera) y `estilos.css`, igual que dejó la 134 los suyos.
3. **`montarEscribir(contenedor, api, { antes, mala, despues, buena, validas, explicacion, idError, etiqueta })`**: pinta
   la frase con la palabra `mala` marcada (subrayado ondulado rojo), un `<input type="text">` y «Comprobar». **`mala` es
   opcional**: sin ella, la frase lleva un hueco («Ayer _____ un montón») y, si el ítem trae `pista` (el infinitivo:
   «andar»), se enseña entre paréntesis tras la frase; es la forma que pidió Juan Luis el 1-12 para escribir la forma
   conjugada (tarea 246, ejercicio 7). El campo
   lleva `autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"` (si no, el móvil corrige por el
   alumno). Acierta si lo escrito, tras `trim()`, colapsar espacios y `normalize('NFC')`, es **exactamente** `buena` o una
   de `validas` (mayúsculas y tildes cuentan). Vacío no se comprueba (el botón no responde). Al fallar, llama una vez a
   `api.responder` con `respuesta` = lo escrito (recortado a 40 caracteres) y `error` = `idError(escrito)`; por defecto,
   `sin-cambiar` si dejó la mala, `solo-falta-tilde` o `tilde-de-mas` si coincide con la buena sin contar tildes,
   `solo-mayuscula` si coincide sin contar mayúsculas, y si no, el `idError` del ítem. La corrección enseña la buena en
   verde en el sitio de la mala. Intro envía.
4. **`montarPuntuar(contenedor, api, { palabras, signos, explicacion, idError, etiqueta })`**: `palabras` es la lista de
   palabras del texto **sin** las comas ni los puntos que hay que poner (los demás signos van pegados a su palabra);
   `signos` es `{ índice: ',' | '.' }`: tras qué palabra va cada signo. Entre palabra y palabra hay un hueco que se puede
   tocar (≥ 28 px de ancho al tacto, con un punto gris tenue); tocarlo pone o quita el signo del ítem (`,` o `.`; un ítem
   lleva un solo tipo, que se deduce de `signos`; si `signos` está vacío, el tipo lo dice `tipo: ',' | '.'`). Con `.`,
   la palabra siguiente se pinta con mayúscula mientras el punto esté puesto. «Comprobar» acierta solo si el conjunto de
   huecos marcados coincide (`conjuntoIgual`); se puede comprobar sin marcar ninguno. La corrección pinta en verde los
   bien puestos y los que faltaban, y tacha en rojo los que sobran. `error` por defecto: `falta-<coma|punto>`,
   `sobra-<coma|punto>` o `falta-y-sobra-<…>`; `respuesta`: los índices marcados, separados por guiones.
4 bis. **`montarHuecos(contenedor, api, { partes, huecos, explicacion, idError, etiqueta })`** (pedida por Juan Luis el
   1-12 para las palabras con dos b/v; la usa la tarea 253): una palabra o frase con **varios huecos a la vez**.
   `partes` son los trozos de texto entre huecos (uno más que huecos) y `huecos` es `[{ opciones, buena }]`. Cada hueco
   lleva debajo su pareja de botones (≥ 44 px); al tocar uno, la letra se escribe en su hueco y se puede cambiar.
   «Comprobar» se activa cuando todos están rellenos y acierta solo si todos coinciden. La corrección pinta cada hueco en
   verde o en rojo con la buena al lado. `error` por defecto: `hueco-1`, `hueco-2`… si falla uno solo, `varios-huecos` si
   falla más de uno (el ítem puede dar su propio `idError(puestas)`); `respuesta`: la palabra tal como la dejó el alumno.
   Exporta `compararHuecos(puestas, huecos)` para el test.
5. **`TXO`**: los textos de las piezas nuevas («Escribe bien la palabra marcada», «Toca donde falta una coma», «Toca donde
   falta un punto», «Si no falta ninguna, pulsa Comprobar»). Estilos en `ESTILOS`, a 375 px sin scroll horizontal.
6. **`docs/practicas-ortografia.md`**: §1 (título de la sección, los cuatro bloques, por qué la gramática entra ahora:
   lo pidió Juan Luis el 1-12), §3 (las dos piezas en la tabla), §4 (filas nuevas, copiadas de `proyecto.md`; el párrafo
   «Fuera» pierde la concordancia, «si tendría» y el dequeísmo, y conserva leísmo fino, división silábica, extranjerismos
   y latinismos) y §6 (apartado nuevo «Gramática: lo que nunca es distractor», copiado de `proyecto.md`).
7. **Tests** en `tests/practicas-ortografia-comun.test.js`: las cuatro filas del catálogo (campos, `seccion`, no
   publicadas), que cada esqueleto declara tantos ejercicios como `nEjercicios`, y la lógica pura que saques de las dos
   piezas (exporta `compararEscrito(escrito, { buena, validas, mala })` y `compararSignos(marcados, signos)` para poder
   probarlas sin DOM).
8. **README.md**: las cuatro filas, como «en construcción».

## Datos de entrada

- `docs/practicas-ortografia.md`, `practicas/_comun/*.js`, `practicas/ortografia-palabras/` como modelo de bloque, la
  ENTREGA de la 134 y `proyecto.md`, «Alta del 1-12» (solo lectura, salvo lo que declaras).

## Cómo saber que ha terminado

- `npm test` en verde.
- En local, las cuatro URL (`http://localhost:8080/practicas/<slug>/`) pintan «Este ejercicio todavía no está» en cada
  ejercicio, y la portada **no** las enseña (no están publicadas) pero la sección se titula «Ortografía y gramática».
- Las dos piezas probadas con clics en una página de prueba que **no se comitea** (o en un ejercicio de esqueleto
  temporal que retiras): teclear bien, mal, sin cambiar, solo sin tilde; poner comas de más, de menos y ninguna; a 375 px.

## Trampas conocidas

- La 229 (U7, semana 3) tenía reclamo vivo el 1-12 y toca `catalogo.js`: no empieces con un reclamo vivo de una tarea de
  publicación; mira `hechos/reclamos/` con la hora real.
- `tests/practicas-ortografia-comun.test.js` tiene una lista `PUBLICADOS`: las cuatro nuevas **no** van en ella.
- En iOS, `autocapitalize="off"` necesita además `autocorrect="off"`; el teclado predictivo sigue enseñando sugerencias y
  no se puede quitar: no pasa nada, pero dilo en la ENTREGA.
- No cambies la firma ni el comportamiento de `montarHueco`, `montarElegir`, `montarTocar` ni `montarDosPasos`: los usan
  seis prácticas publicadas. Solo se añade.
- (245, 1-12) Una práctica nueva en el catálogo, aunque no esté publicada, tiene que cumplir dos tests que esta ficha no
  nombraba: la lista fija de `tests/practicas-comun.test.js` y `tests/practicas-no-lo-se.test.js` (`explicacion` o
  `sinAyuda` en todos los ejercicios). Por eso `enConstruccion` lleva ahora un `sinAyuda` provisional: quien escriba el
  ejercicio lo sustituye entero y pone `explicacion`.
- (245, 1-12) Prueba con clics: la salida de un script que lanza Chrome headless va a un fichero, nunca a `| head` (corta
  el script antes de su `finally` y deja Chrome vivo). El `http.server` de Python corta a veces una conexión en la
  primera carga: hay que volver a cargar la página. Si se sirve desde otra carpeta con enlaces, hace falta también `divisores/`.

## Prohibido (propio de esta tarea)

- Escribir ítems de ningún bloque (son de 246-249) o poner `disponible: true` (es de 250-251).
- Cambiar el `id` de la sección, los ids, slugs u orden de las prácticas existentes, o los umbrales de `nivel.js`.
- Tocar `practicas/portada.js` o `vista-tareas.js` salvo que el título de la sección no salga de `SECCIONES` (si hay que
  tocarlos, decláralo en la terminada).

## Salida esperada

- Los ficheros de «Ficheros que toca» comiteados con `npm test` en verde, y
  `reparto-practicas-u2/salidas/245-base-ortografia-gramatica/ENTREGA.md` (hash, ficheros, la firma exacta de las dos
  piezas con un ejemplo de uso de cada una, los ids definitivos, cómo probarlo en 1 minuto) con su marcador.

## Reglas de contenido de la ortografía (copia de `proyecto.md`, «Reglas de contenido de la ortografía»; lo común no se lee, por eso va aquí)

Las reglas comunes 4 (regla de oro), 8 (feedback ligado al ítem) y 9 (realismo) de `proyecto.md` valen igual. Y además:

1. **Solo español.** `idioma: 'es'` en `arrancar`; `nombre` y `detalle` de cada ejercicio en `{ es, en }` (el `en`
   empieza por «Spanish spelling: …», como en `practicas/ortografia/textos.js`): los usan la portada y la tarea semanal.
2. **Regla de oro, versión ortografía.** Ninguna opción puede ser también correcta. **Nunca** como hueco ni como distractor
   dos formas que la RAE admita las dos (la lista «Lo que nunca es distractor» de `proyecto.md`; cópiala al test como lista
   negra). Si la forma correcta depende del sentido, el contexto de la frase tiene que **forzar una sola** lectura; si no se
   consigue, la frase se descarta o va como «¿qué frase dice esto?» (el patrón de los ejercicios 7 y 8 de `ortografia`).
   Al añadir una frase, léela con todas las opciones puestas.
3. **Tres niveles por ejercicio**, con `nivel: 1 | 2 | 3` en cada ítem del banco y `elegirDeNivel` de
   `practicas/_comun/nivel.js` (tarea 134): **1** = lo que todo alumno de 1.º ESO tiene que dominar y lo que más falla en
   sus textos; **2** = el resto de lo que marca 1.º ESO; **3** = más allá de 1.º ESO (lo de 2.º-3.º: excepciones, cultismos,
   reglas finas), siempre con una sola respuesta defendible. Cada nivel con **≥ 16 ítems** (≥ 12 si el ejercicio es de tocar
   piezas o tiene tres o más opciones) y **equilibrado**: ningún botón acierta más del 60 % de las veces dentro de su nivel.
   El test lo comprueba por fuerza bruta (≥ 3000 ítems por ejercicio con `sesion` simulada en cada nivel) y comprueba
   también que el generador **nunca da un ítem de nivel superior** al que dice `nivelDe(sesion)`.
4. **Frases de la vida del instituto y de casa**, cortas (≤ 14 palabras), con nombres de persona **inventados** (nunca de
   alumnos reales: lo vigila `tests/sin-nombres-de-alumnos.test.js` cuando la carpeta de datos está) y sin datos reales;
   nada ofensivo ni que ridiculice a nadie. El realismo de la regla 9 vale para las situaciones.
5. **Feedback ligado al ítem**: la regla aplicada a **esa** palabra o frase («“lápiz” es llana, lá-piz, y acaba en z, que no
   es n ni s: lleva tilde»), con la forma buena en `<b>` y, tras un fallo, la buena a la vista en el hueco o tachando la mala
   (como hace `montarRevision` de `ortografia`). Nunca una regla genérica sola.
6. **`error` de `api.responder`**: identificador corto y **estable por confusión**, no por frase (`v-por-b`,
   `sin-tilde-llana`, `mayuscula-en-mes`): minúsculas, cifras y guiones, ≤ 40 caracteres (patrón `^[a-z0-9-]{1,40}$`);
   `respuesta`: lo que puso el alumno. Es lo que el panel agrupa en «Qué falla más».
7. **Palabras de uso en 1.º ESO** (nada raro ni técnico salvo en el nivel 3 y con su explicación); las de Matemáticas, del
   vocabulario de las unidades del curso (números naturales, divisibilidad, enteros, fracciones, decimales, álgebra,
   proporcionalidad, geometría).
8. **Dudas**: `dle.rae.es`, el Diccionario panhispánico de dudas (`rae.es/dpd/`) y `fundeu.es`, solo lectura. Lo que la RAE
   admita de dos maneras, fuera; lo dudoso, fuera; lo que un libro de texto viejo diga distinto que la Ortografía de 2010
   (guion, solo, demostrativos), fuera.
9. **Gramática, solo en los bloques `gramatica-*`** (tareas 248 y 249), y solo lo que su ficha nombra, con su lista
   «Gramática: lo que nunca es distractor» (en `proyecto.md`, «Alta del 1-12», y copiada en esas fichas). En los bloques
   `ortografia-*`, nada de gramática; y en ninguno, separación silábica a final de línea.

## Si la sesión se alarga

Señales: releer un fichero que ya leíste porque no recuerdas lo que decía, respuestas
claramente más lentas, aviso de límite de sesión. Con una señal, termina esta tarea y no
encadenes otra (ámbar). Con varias, a mitad de esta tarea (rojo): no apures, deja el
código en un estado coherente (los tests que tengas, en verde; un ejercicio a medias se
queda como esqueleto «En construcción», nunca registrado a medias), commitea tus rutas con
el mensaje «Tarea 245, a medias», escribe `$R/hechos/notas/<sid>-traspaso-245.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/245--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/245--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `npm test` en verde (un fallo en un fichero ajeno con reclamo vivo no es tuyo: anótalo en la terminada). `npm run servir`
   y las comprobaciones con clics de «Cómo saber que ha terminado», con «Probar sin código» (nunca el código de un alumno
   ni AJJN), a 375 px y en ancha.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Ortografía y gramática: base de los bloques 99-102 y piezas de teclear y de puntuar" -- <rutas>`.
   Apunta el hash (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/245-base-ortografia-gramatica/ENTREGA.md` y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/245--<sid>.md`: hash del commit, ficheros (lo que dice
   `git show --stat`, no lo que crees), número de tests propios en verde, hora y
   **duración real** (de `abierto:` a ahora), y propuestas pendientes si las hay.
5. Añade `CERRADA` a tu reclamo (línea propia que empieza por esa palabra).
6. Choques encontrados → `$R/hechos/incidencias/<sid>.md`.
7. `git fetch origin`, relista `$R/hechos/` **ahora** y regenera `$R/_ESTADO.md` entero
   (o retoque de tus filas y del registro si hay otras sesiones en el árbol): todas las filas,
   el registro con una línea por fichero de `terminadas/`, banda y «encadenable» recopiadas
   de las fichas, leyenda de bandas de `proyecto.md`. Anota qué tareas pasan de BLOQUEADA a
   PENDIENTE. Si tu duración real difiere mucho de la estimada, díselo al usuario.
8. Vuelca abajo, en «Trampas conocidas» de esta ficha, lo que hayas aprendido por las
   malas (es lo único de la ficha que editas, además de la duración).
9. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/` (por sid), tu
   carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y `git push origin main`. Si el
   push se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez desde
   `hechos/` (no lo fusiones a mano) y vuelve a comitear y empujar.
10. Dile al usuario la **foto del momento** en tres líneas («EN CURSO: … · LIBRES ahora: … ·
    BLOQUEADAS: …»), sacada de la lectura de `hechos/` del paso 7, y después, **solo para las
    LIBRES**, las frases de arranque de `proyecto.md` literales, en bloques de cita, una por
    sesión que quepa a la vez, con la tarea o la cadena, la banda traducida y el nombre de
    sesión delante.
11. Decide si encadenas (solo en verde: misma banda, tarea corta, sin esperas; si tu frase
    de arranque nombra la cadena, encadenas por defecto) o paras. Si encadenas, «Antes de
    empezar» entero otra vez, con reclamo nuevo, y di el nombre nuevo que te toca.

Si paras sin terminar: `$R/hechos/fallos/245--<sid>.md` con hasta dónde llegaste, la línea
`parada por: sesión agotada | avería | mal cortada`, y `ABANDONADA` en tu reclamo.

## Prohibido (común a todo el reparto)

- Editar ficheros que no estén en «Ficheros que toca»: ni `divisores/`, ni
  `practicas/_comun/` (salvo las tareas de base —01, 79, 98, 122 y, en la ortografía, la 134— y
  las de publicación —93-96, 109-111, 115, 117-120, 130-131 y, en la ortografía, 140-142, 196 y 250-251—, y la base del 1-12 (245), cada
  una en lo que declara), ni `css/estilos.css`, ni `README.md` (salvo las de base y publicación),
  ni `firestore.rules` ni `src/firebase.js` (salvo 01), ni fichas ajenas, ni nada de la carpeta
  de apuntes de iCloud. Si la base te falta algo, se propone en la terminada; no se parchea.
- `git add .`, `git add -A`, `git commit -a`, o un `add` separado del `commit`. El índice
  es compartido con otras sesiones del mismo árbol.
- Editar el código con `sed -i` o heredocs desde el shell: el candado de sesiones solo
  ve Edit/Write, y así otra sesión no sabe que el fichero está en uso. El código se edita
  con las herramientas de edición; `hechos/` sí se escribe desde el shell (un escritor).
- Reescribir un fichero de `hechos/` (solo `>>`), editar un reclamo ajeno, o regenerar el
  tablón de memoria sin relistar `hechos/`.
- Dependencias nuevas (npm, CDN): la app no tiene build y solo carga KaTeX y Firebase por
  CDN; las prácticas no usan ni siquiera KaTeX.
- Las reglas de contenido de la ortografía (sección propia de esta ficha y «Reglas de contenido
  de la ortografía» en `proyecto.md`): dos formas que la RAE admita, nunca como hueco ni como
  distractor; una sola respuesta defendible por ítem; frases con nombres inventados.
