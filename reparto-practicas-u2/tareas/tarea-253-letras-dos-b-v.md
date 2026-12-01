# Tarea 253 · Ejercicio 5 de «Ortografía: las letras» (`ortografia-letras`, id 65): «Dos veces b o v», las palabras más comunes con dos b, dos v o una de cada (vivir, beber, volver, verbo, bravo), con los dos huecos a la vez y los botones b / v debajo de cada uno

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: **245 LISTA** (lee su ENTREGA: la pieza `montarHuecos`) · **no en paralelo con nada que toque `catalogo.js`** ni `practicas/ortografia-letras/` (mira los reclamos vivos) · Disparo: MANUAL (sesión atendida) · **Mejor antes del lun 26-4** (U8 · 1, ★ «b o v»: puede ir esa semana como «a elegir»)
Duración esperada: 40 min (tiempo de sesión, no de persona; un ejercicio con un banco de palabras sueltas; la 136 hizo cuatro en 20 min) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/253-letras-dos-b-v/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/ortografia-letras/logica.js`, `practica.js`, `textos.js` (solo añadir el ejercicio 5, **al final**), `tests/practicas-ortografia-letras.test.js` (solo añadir), `practicas/_comun/catalogo.js` (solo `nEjercicios: 5` en la fila 65), `docs/practicas-ortografia.md` (§1, §4 y §7: el ejercicio nuevo), `README.md` (la fila del bloque)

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
   printf 'sesión: %s\ntarea: 253\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/253--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/253--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 253 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/253--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Idea de Juan Luis del 1-12: «Otro ejercicio puede ser de las palabras más comunes que tienen dos "b", o dos "v" o una "b"
y una "v"». Propuso dos mecánicas (cuatro botones «b y b», «b y v», «v y b», «v y v»; o un hueco detrás de otro, cada uno
con sus botones b y v) y la coordinadora eligió, explicándoselo, **la segunda con los dos huecos a la vista**: la palabra
sale con sus dos huecos («_i_ir»), cada hueco tiene debajo sus botones b / v, el alumno ve la palabra entera antes de
pulsar «Comprobar», y el registro dice **cuál** de las dos letras falló. Los cuatro botones obligan a traducir la
palabra a una etiqueta abstracta («v y b»), que es una dificultad que no es de ortografía, y no dejan ver la palabra
escrita. Si Juan Luis prefiere otra cosa al probarlo, se cambia el `montar`; el banco vale igual.

El ejercicio va **al final** de `ortografia-letras` (posición 5: el progreso se guarda por posición y la práctica está
publicada desde el 9-11), con sus tres niveles:

- **Nivel 1**, las de todos los días: vivir, beber, volver, bebé, bebida, barba, bombilla, biblioteca, bombero, vivo,
  viva, vivienda, verbo, bravo, breve, burbuja, bobo, víbora, envolver, devolver, revolver…
- **Nivel 2**, el resto de uso en 1.º: vocabulario, observar, obvio, bienvenido, visible, variable, vibrar, vestíbulo,
  vagabundo, vertebrado, bóveda, absolver, convivir, bárbaro, babosa, bebedero, bombón, bisabuelo, sobrevivir (tres
  huecos: vale, la pieza admite varios)…
- **Nivel 3**, más allá: subvención, benévolo, verbena, vislumbrar, vocablo, bivalvo, convivencia, objetivo,
  subjuntivo, adverbio, proverbio, vívido…

Las listas son un punto de partida: **cada palabra se comprueba en el DLE** y tiene que tener **al menos dos** b/v.

## Siguiente paso

1. Lee la ENTREGA de la 245 (`montarHuecos`), `docs/practicas-ortografia.md` (§2, §3, §6), y de
   `practicas/ortografia-letras/` el ejercicio 2 («b o v»): su banco `BV`, sus `REGLAS`, su `practica.js` y su test.
2. `node --test tests/practicas-ortografia-letras.test.js` en verde antes de tocar nada.

## Qué hay que hacer

1. **`logica.js`**: banco `DOS_BV` con `nivel`, la palabra con los huecos marcados (formato compacto como el de `BV`:
   `'1|_i_ir|vv'`), y la explicación ligada a la palabra, con la regla de cada letra cuando la haya («“vivir” lleva
   <b>v</b> las dos veces: es una de las tres excepciones de los verbos en -bir, con hervir y servir»; «“biblioteca”
   empieza por bibl-, que siempre va con <b>b</b>, y delante de l va b») y, si no hay regla, dicho así («“víbora” no
   sigue ninguna regla: hay que recordarla»). `generarDosBV`, `explicacionDosBV`, `idErrorDosBV`, `ayudaDosBV` (la ayuda
   del «No lo sé»).
2. **`practica.js` y `textos.js`**: el ejercicio 5, registrado detrás del 4, con `nombre` y `detalle` en `{ es, en }`
   («Dos veces b o v» / «Spanish spelling: words with two b's or v's») y la introducción.
3. **`catalogo.js`**: `nEjercicios: 5` en la fila 65. Nada más.
4. **Test** (añadido al del bloque): forma; ≥ 16 palabras por nivel; cada palabra con ≥ 2 huecos; **equilibrio por
   combinación** (de bb, bv, vb y vv, ninguna pasa del 40 % en su nivel ni baja del 10 %) y por hueco (b y v entre el
   40 % y el 60 % en cada posición); nunca por encima del nivel; ninguna palabra que exista con otra combinación de
   letras (lista de parejas: bobina / bovina, bacilo / vacilo, baca / vaca, bello / vello, sabia / savia, rebelar /
   revelar, grabar / gravar…: fuera); ninguna palabra del banco `BV` del ejercicio 2; lista negra; `idError` con el patrón.
5. **Docs y README**: el ejercicio 5 en las tablas (§1, §4, §7 con sus recuentos).

## Datos de entrada

- `$R/salidas/245-base-ortografia-gramatica/ENTREGA.md`, `practicas/_comun/ortografia.js`, `practicas/ortografia-letras/*`.
- `dle.rae.es` para cada palabra (solo lectura).

## Cómo saber que ha terminado

- `node --test tests/practicas-comun.test.js tests/practicas-ortografia-letras.test.js tests/practicas-ortografia-comun.test.js` en verde y `npm test` sin fallos en tus ficheros.
- En local, `http://localhost:8080/practicas/ortografia-letras/`: los ejercicios 1-4 siguen igual y el 5 funciona en
  los tres niveles, a 375 px y en ancha, acertando, fallando un hueco y fallando los dos; «No lo sé».

## Trampas conocidas

- **La práctica está publicada**: desde tu push los alumnos ven el ejercicio 5. No lo registres en `practica.js` ni
  cambies el catálogo hasta tener el banco entero y el test en verde; y relee el banco palabra a palabra antes del commit.
- El progreso va por posición: el ejercicio nuevo solo puede ir **al final**. No reordenes ni toques los 1-4.
- Homófonos con b/v: una palabra que con otra letra sea otra palabra no vale aquí, porque va sin frase.
- `idError`: `hueco-1-v-por-b`, `hueco-2-b-por-v`… estable por posición y letra, y `varios-huecos` si falla más de uno.
- En JavaScript, `\\b` no sirve con vocales con tilde.
- El «No lo sé»: `explicacion: item => ayudaDosBV(DOS_BV[item.i])`, como los otros cuatro ejercicios del bloque.

## Prohibido (propio de esta tarea)

- Tocar los ejercicios 1-4, sus bancos o sus tests; otras prácticas; `practicas/_comun/*` salvo la línea del catálogo.
- Meter el ejercicio como ★ de ninguna tarea semanal (lo decide Juan Luis).

## Salida esperada

- Los ficheros de «Ficheros que toca» comiteados con `npm test` en verde, y
  `reparto-practicas-u2/salidas/253-letras-dos-b-v/ENTREGA.md` (hash, recuentos por nivel y por combinación, palabras
  descartadas y por qué, cómo probarlo en 1 minuto, y la propuesta de en qué semana ofrecerlo) con su marcador.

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
el mensaje «Tarea 253, a medias», escribe `$R/hechos/notas/<sid>-traspaso-253.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/253--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/253--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-ortografia-letras.test.js tests/practicas-ortografia-comun.test.js` en verde y `npm test` sin fallos en tus ficheros. `npm run servir` y
   http://localhost:8080/practicas/ortografia-letras/ con «Probar sin código» (nunca el código de un alumno ni AJJN), a
   375 px y en ancha: el ejercicio 5 en los tres niveles (`?nivel=`) y un ítem de cada uno de los otros cuatro.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Ortografía, las letras: ejercicio 5, dos veces b o v" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/253-letras-dos-b-v/ENTREGA.md` y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/253--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/253--<sid>.md` con hasta dónde llegaste, la línea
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
