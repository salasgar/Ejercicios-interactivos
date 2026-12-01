# Tarea 252 · Diagnóstico: qué faltas de ortografía, gramática y puntuación cometen de verdad los alumnos (registro de fallos de las prácticas de ortografía y correos de alumnos desde el 23-10), sin nombres; y qué le falta a la sección para cubrirlas

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: ninguna (independiente de 245-251; si llega antes que la 247 o las publicaciones, la usan) · Disparo: MANUAL (sesión atendida) · **Sin plazo**; es más útil cuanto más ★ de ortografía se hayan hecho (el primero fue en la U3 · 1)
Duración esperada: 1 h (tiempo de sesión, no de persona; el análisis del 23-10 de ~40 correos fue una parte de una sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/252-diagnostico-faltas/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): ninguno del código. Solo `reparto-practicas-u2/salidas/252-diagnostico-faltas/` (ENTREGA sin nombres) y, **fuera de git**, la carpeta de datos del curso para lo que lleve nombres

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
   printf 'sesión: %s\ntarea: 252\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/252--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/252--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 252 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/252--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

La sección de ortografía se montó con el currículo, los libros y una muestra pequeña (el 23-10: ~40 correos de 28
alumnos). Desde la U3 hay un ejercicio ★ de ortografía cada semana y la app guarda el `error` de cada fallo. Esta tarea
contesta con datos a tres preguntas: **qué confusiones fallan más** en lo que ya hay, **qué faltas cometen al escribir
que la sección todavía no trabaja**, y **qué alumnos necesitan más apoyo** (esto último, fuera de git). Su ENTREGA es
la que usa la coordinadora para dar de alta ejercicios nuevos o reabrir bloques.

## Siguiente paso

1. Lee `docs/practicas-ortografia.md`, `herramientas/informe-actividad.mjs` y `herramientas/cache-lecturas.mjs` (cómo
   se lee la actividad de las prácticas con la cuenta lectora y cómo se evita repetir lecturas) y `practicas/profesor.js`
   (el apartado «Qué falla más» del panel: de qué colección sale y con qué campos).
2. Comprueba dónde está hoy la carpeta de datos del curso con nombres (la que usa `tests/sin-nombres-de-alumnos.test.js`:
   lee el test para ver la ruta) y que existe.

## Qué hay que hacer

1. **Registro de fallos de la app**: los fallos de las prácticas `ortografia` y `ortografia-*`, agrupados por práctica,
   ejercicio e `error` (recuento de fallos y de alumnos distintos). **Una sola pasada de lectura**, con la caché de
   `herramientas/cache-lecturas.mjs` si sirve; nada de bucles ni de releer por alumno (la cuota de Firestore se agotó el
   18-11 por eso). Si la lectura no se puede hacer con lo que hay (permisos, cuota), no se fuerza: se dice y se sigue con
   el punto 2.
2. **Lo que escriben**: los correos de alumnos de 1.º desde el 23-10-2026 (conector de Gmail, solo lectura; no se marca
   nada como leído ni se contesta). De cada uno, las faltas, clasificadas con los `idError` de la sección cuando
   existan y con una etiqueta nueva cuando no. Sin copiar textos enteros: la falta y la palabra o construcción.
3. **Cruce**: tabla de confusiones ordenada por frecuencia, con tres columnas: cuántos alumnos la cometen al escribir,
   cuántos la fallan en la app, y dónde se trabaja (bloque y ejercicio, o «no se trabaja»).
4. **Propuestas** (para la coordinadora, no se ejecutan aquí): ejercicios o ítems que faltan, con el bloque donde irían;
   ítems o ejercicios que casi nadie falla (candidatos a dejar de ser ★) y los que falla casi todo el mundo (candidatos
   a explicarse en clase o a tener un nivel 1 más fácil).
5. **Lo que lleva nombres** (qué alumno comete qué) va a la carpeta de datos del curso, fuera de git, en un fichero
   `ortografia-diagnostico-<fecha>.md`; la ENTREGA del reparto solo dice que existe y dónde.

## Datos de entrada

- `herramientas/*.mjs`, `practicas/profesor.js`, `docs/practicas-ortografia.md` (solo lectura).
- El correo de clase por el conector de Gmail (solo lectura).
- El análisis del 23-10 no está en el repositorio; sus conclusiones, en `docs/practicas-ortografia.md` §4 y en
  `proyecto.md`, «Tareas 134-143».

## Cómo saber que ha terminado

- La ENTREGA tiene la tabla del cruce, las propuestas y el tamaño de la muestra (cuántos fallos, cuántos correos,
  cuántos alumnos), **sin un solo nombre, apellido, correo ni código de alumno**: `npm test` (que incluye
  `tests/sin-nombres-de-alumnos.test.js`) en verde con la ENTREGA ya escrita.

## Trampas conocidas

- **El repositorio es público**: ningún nombre, ni en la ENTREGA ni en la terminada ni en un latido. Si una frase de un
  correo identifica a alguien, no se cita.
- Classroom no expone por la API los comentarios de los alumnos: la fuente de texto libre son los correos.
- Con pocos datos no se concluye: si un `error` tiene menos de 5 alumnos, se lista como «orientativo».
- Los códigos de prueba (AJJN y los de las cuentas de prueba) no son alumnos: fuera del recuento.
- Los correos que un alumno escribe desde el móvil de su madre o su padre son de un adulto: si no está claro quién
  escribe, fuera.
- (1-12, sesión de la 252) **También al revés**: hay padres y madres que escriben desde la cuenta del alumno. Mira quién
  firma y quién habla, no solo la dirección. Y `alu.murciaeduca.es` incluye a Bachillerato: cruza con la lista de 1.º.
- (1-12) Conector de Gmail: una búsqueda puede devolver 50 hilos y dejar el resto sin dar página siguiente (compara con
  `resultCountEstimate` y parte las fechas). Un hilo completo con fotos puede ocupar miles de tokens por los
  identificadores de los adjuntos; `MINIMAL` ocupa mucho menos, pero corta el texto hacia los 200 caracteres: dilo en los
  límites. En tandas de 10: con unas 20 a la vez falló una («Too many concurrent requests»). Casi ningún hilo con adjunto
  lleva texto del alumno.
- (1-12) Fallos: cuenta primero con una agregación y filtra por `practica IN […]`: son 234 documentos, no la colección
  entera. El registro no dice cuántos alumnos han hecho cada ejercicio: eso sale del progreso.
- (1-12) El test de nombres usa `git ls-files`: un fichero sin versionar no se comprueba. Usa un índice temporal
  (`GIT_INDEX_FILE`) o una copia limpia con `git add`, nunca el índice compartido.

## Prohibido (propio de esta tarea)

- Tocar código, bancos o docs: esta tarea solo mide y propone. Dar de alta tareas (es de la coordinadora).
- Escribir en Firestore, en Gmail o en Classroom; leer en bucle; usar datos de alumnos para nada que no sea este recuento.
- Poner nombres en nada versionado.

## Salida esperada

- `reparto-practicas-u2/salidas/252-diagnostico-faltas/ENTREGA.md` (sin nombres) y su marcador, y el fichero con nombres
  fuera de git.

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
el mensaje «Tarea 252, a medias», escribe `$R/hechos/notas/<sid>-traspaso-252.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/252--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/252--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `npm test` en verde con la ENTREGA ya escrita (el test de nombres la lee).
2. No hay commit de código: esta tarea no toca ninguno.
3. Escribe `$R/salidas/252-diagnostico-faltas/ENTREGA.md` y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/252--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/252--<sid>.md` con hasta dónde llegaste, la línea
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
