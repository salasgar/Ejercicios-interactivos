# Tarea 247 · Bloque «Ortografía: corrige el texto» (`ortografia-textos`, id 100, 4 ejercicios con tres niveles): caza la falta (tocar la palabra mal escrita), escríbela bien (teclear), pon las comas y los puntos, y el mensaje (todas las faltas de un mensaje corto)

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: **245 LISTA** (lee su ENTREGA: la firma de `montarEscribir` y `montarPuntuar`) · Disparo: MANUAL (sesión atendida) · **Sin plazo de aula**; segunda en prioridad
Duración esperada: 1 h 15 min (tiempo de sesión, no de persona; cuatro ejercicios, dos con mecánica nueva; los bloques 135-139 tardaron 20-35 min) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/247-ortografia-textos/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/ortografia-textos/*` (sustituye el esqueleto de la 245), `tests/practicas-ortografia-textos.test.js` (nuevo)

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
   printf 'sesión: %s\ntarea: 247\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/247--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/247--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 247 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/247--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Los otros bloques son de **reconocer**: se le enseña al alumno dónde está la duda y elige entre dos. Aquí tiene que
**encontrar** la falta y **escribir** la forma buena, que es lo que hace (o no hace) cuando redacta un correo o una
respuesta de examen. Es el bloque que une todo lo demás: sus faltas son las de los otros bloques. Cuatro ejercicios:

1. **Caza la falta** · *Spanish spelling: spot the mistake*. Una frase; el alumno toca la palabra mal escrita, o
   «Ninguna» (`montarTocar` con `ninguna: true`; una sola falta por frase; entre el 20 % y el 30 % de las frases de cada
   nivel, sin falta). Al corregir, la explicación da la buena y la regla. Nivel 1, faltas gordas de letras y de h
   («haver», «tanbién», «a echo», «hiba», «enpezar», «ací»); nivel 2, tildes de palabras frecuentes y homófonos que la
   frase fuerza («dificil», «exámen», «halla venido», «ay tres»); nivel 3, frases más largas y faltas finas (junto o
   separado, mayúsculas de meses y días, tildes de hiato, «a parte» por «aparte» donde solo vale una).
2. **Escríbela bien** · *…: write it correctly*. Una frase con una palabra marcada como mal escrita; el alumno la teclea
   bien (`montarEscribir`). Nivel 1, palabras muy frecuentes (haber, también, iba, yendo, empezar, así, hacer, hecho,
   hay, a ver: con `validas` cuando proceda); nivel 2, tildes (matemáticas, difícil, después, lápiz, fácil, último,
   número, también, día, examen sin tilde: «exámen» → examen); nivel 3, el vocabulario del curso de Matemáticas y palabras
   cultas (múltiplo, divisible, exponente, raíz, décima, perímetro, proporción, porcentaje, paréntesis, isósceles,
   fracción, numerador). La palabra marcada **no** va al principio de la frase salvo que la mayúscula sea lo que se pide.
3. **Pon las comas y los puntos** · *…: add the commas and full stops* (`montarPuntuar`). Nivel 1, comas de enumeración
   y de vocativo (una o dos por frase); nivel 2, incisos y aposiciones, conectores entre comas (es decir, por ejemplo,
   sin embargo al principio de frase), la coma antes de «pero», y frases a las que **no** les falta ninguna (sujeto largo
   + verbo: no se separan; ≥ 20 %); nivel 3, textos de dos o tres frases sin puntos (se toca donde va el punto y la
   palabra siguiente se pone en mayúscula) y frases con comas de varios tipos. **Solo comas obligatorias**: cada hueco de
   la frase tiene que ser o coma obligatoria o coma imposible; si en algún hueco la coma es opcional (complemento
   circunstancial corto antepuesto, coma ante «y» en oraciones largas, incisos que pueden ir sin comas), la frase se
   reescribe o se descarta.
4. **El mensaje** · *…: fix the message*. Un mensaje de dos o tres líneas como los que escribe un alumno de 1.º a un
   profesor o a un compañero (dudas de deberes, avisos, quedadas), con varias faltas: el alumno toca **todas**
   (`montarTocar` con `multiple: true`) y la corrección enseña el mensaje entero bien escrito, con cada cambio en negrita
   y su porqué en una línea. Nivel 1, tres faltas gordas; nivel 2, cuatro, con tildes; nivel 3, cinco, con una palabra
   bien escrita que parece falta (un «esta» sin tilde bien puesto, un «porque» junto correcto). Los signos de puntuación
   y los ¿ ¡ que faltan no se tocan aquí (solo palabras): el mensaje mal escrito lleva la puntuación correcta.

## Siguiente paso

1. Lee la ENTREGA de la 245, `docs/practicas-ortografia.md` (§2, §3, §6), `practicas/_comun/ortografia.js`
   (`montarTocar`, `montarEscribir`, `montarPuntuar`) y los `logica.js` de los seis bloques publicados: las faltas de
   este bloque salen de sus `idError` (lo que ya se enseña), con **frases nuevas**.
2. `ls practicas/ortografia-textos/`: sustituye el esqueleto empezando por `logica.js` y su test en verde.

## Qué hay que hacer

1. **`logica.js`**: cuatro bancos puros. Ejercicios 1 y 4: cada ítem con `nivel`, `palabras` (el texto ya partido),
   `faltas: [{ i, buena, regla, error }]` (vacío si no hay falta) y la explicación; ejercicio 2: `antes`, `mala`,
   `despues`, `buena`, `validas`, `regla`, `error`; ejercicio 3: `palabras`, `signos`, `tipo`, `regla`. La ayuda del «No
   lo sé» de cada uno (qué mirar: «lee cada palabra despacio; fíjate en las h, las b y v y las tildes»), sin dar la
   respuesta del ítem.
2. **`practica.js`, `textos.js`, `estilos.css`**: el mensaje del ejercicio 4 se pinta como un bocadillo de chat o un
   correo corto (solo CSS propio); a 375 px sin scroll horizontal.
3. **Test**: forma; ≥ 16 ítems por nivel en 1 y 2, ≥ 12 en 3 y 4; en 1, entre el 20 % y el 30 % sin falta por nivel; en
   3, ≥ 20 % sin signos que poner en los niveles 2 y 3; nunca por encima del nivel; `idError` con el patrón; lista negra
   aplicada a **todas** las palabras de todas las frases (no solo a las faltas: una frase «sin falta» con un «sólo» sería
   discutible); cada `mala` distinta de su `buena` y de todas las `validas`; ninguna `mala` de 1, 2 y 4 está en una lista
   `PALABRAS_QUE_EXISTEN` que construyes con las buenas de todos los bancos de ortografía (si una mala es palabra
   válida, el ítem lleva `fuerza` con el motivo por el que la frase la hace imposible); ninguna frase repetida de otros
   bloques; en 4, el número de faltas por nivel (3, 4, 5).

## Datos de entrada

- `$R/salidas/245-base-ortografia-gramatica/ENTREGA.md`, `docs/practicas-ortografia.md`, `practicas/_comun/*.js`, los
  `logica.js` de los bloques de ortografía (solo lectura). Si la 252 (diagnóstico) está LISTA, su ENTREGA dice qué faltas
  cometen de verdad los alumnos: úsala para elegir las del nivel 1.

## Cómo saber que ha terminado

- `node --test tests/practicas-comun.test.js tests/practicas-ortografia-textos.test.js` en verde y `npm test` sin fallos en tus ficheros.
- En local, los cuatro ejercicios en los tres niveles, a 375 px (con el teclado del móvil simulado en el 2) y en ancha;
  acertando y fallando; en el 3, comprobar sin marcar nada en una frase sin comas; «No lo sé» en cada uno.

## Trampas conocidas

- Una frase «sin falta» tiene que ser inatacable: nada de la lista negra, ninguna coma opcional, ningún leísmo, ninguna
  mayúscula discutible (asignaturas, «el Instituto»). Si dudas, ponle una falta gorda o quítala.
- En el ejercicio 1, **dos palabras no pueden ser candidatas**: en «Ana a echo los deberes» hay dos faltas; cada frase
  lleva una sola y el test cuenta.
- En el ejercicio 2, formas que la RAE admite de dos maneras van en `validas` o, mejor, no son ítem (lista negra).
  «a ver» se teclea con espacio: la comparación colapsa espacios pero no los quita.
- Los mensajes del ejercicio 4 no ridiculizan a nadie: nombres inventados, tono normal, faltas corrientes; nada de
  jerga de chat exagerada («xq», «tb», «k»): eso es de `ortografia-puntuacion`, ejercicio 4.
- La coma del vocativo, la de significado y la de sujeto-verbo ya tienen ejercicio en `ortografia` (6, 7 y 11) y la de
  enumeración en `ortografia-puntuacion` (2): mismas reglas, frases distintas (el test de repetidas lo vigila).
- **rae.es devuelve 403 a WebFetch y a los subagentes**: el DPD se lee desde Chrome (Claude in Chrome). Lo rápido: abrir
  una entrada cualquiera (`https://www.rae.es/dpd/fregar`) y, desde esa pestaña, `fetch('/dpd/' + encodeURIComponent(voz))`
  con DOMParser y recortar el texto entre «2.ª edición» y «Real Academia Española y Asociación». La herramienta corta la
  salida hacia los 1000 caracteres. fundeu.es no se deja leer. Al acabar con el navegador, cierra tus pestañas.
- En JavaScript, `\b` no sirve con vocales con tilde ni con ñ (`/\btú\b/` falla): usar `(^|[\s¿¡])tú\s`.
- El test de frases repetidas: importa los bancos de los otros bloques de ortografía (`practicas/ortografia*/logica.js`
  y los de `practicas/ortografia/`) y comprueba que ninguna frase tuya está ya en ellos.
- Historia del reparto: las tildes (135) se reabrieron cuatro veces y las palabras (138) y la ampliación (139) una, casi
  siempre por lo mismo: **una «mala» que resultó ser otra palabra o construcción válida** (*medico*, *triunfo*, *jamas*;
  «conque» donde cabía «con que»). Antes de dar un ítem por bueno, léelo con cada opción puesta y pregúntate si alguien
  podría defenderla.
- El «No lo sé» (tareas 171-194): cada ejercicio declara `explicacion: item => ayuda(banco[item.i])`; el patrón está en
  `practicas/ortografia-palabras/practica.js` y `logica.js` (`ayudaJuntas`…). Sin `explicacion`, el botón no tiene qué decir.
- (Aprendido al hacerla, s-20261201T173050-4cfe5753, 1-12.) **Una aposición explicativa no siempre obliga a la coma.**
  Tras un nombre propio al principio («Ana, la delegada, …») se lee también como vocativo; tras un nombre común con
  posesivo («mi abuela, la madre de mi padre»), también como especificativa, porque hay dos abuelas. Lo mismo con una
  aposición al final («Ha llamado Marta, la profesora»). Valen las que solo se leen de una manera: «mi perro, un
  labrador…», «el cuadrado, un polígono…».
- Las frases del 1 y el 4 se escriben con las marcas de `leerTexto`: `[mala|buena|idError|fuerza]` y `{palabra|nota}`.
  Así la frase se lee de un vistazo y el test comprueba la `fuerza` contra `PALABRAS_QUE_EXISTEN`. La explicación de las
  tildes sale de `SILABAS`, y el test comprueba que la clase coincide con el `idError`. «País» es un hiato que **además**
  cumple la regla de las agudas: la explicación del hiato no puede decir siempre «aunque no la pidan las reglas
  generales».
- En el CSS de un bloque, no toques `background` ni `border` de los botones de `montarTocar` corregidos. Con
  `:not(:disabled)` basta. Si no, «bien» (verde relleno) y «falta» (borde de puntos) se ven iguales.
- Si la buena lleva mayúscula solo porque empieza la frase (¿Hay…?, Por qué…), la regla la nombra en minúscula
  (`enLaRegla`). Los nombres propios y las fiestas, no.
- (Reabierta del 1-12, arreglada por s-20261201T192136-de9132d1.) **En el ejercicio 3, «sin signos» siempre es una
  respuesta posible**, así que hay que leer cada frase también sin comas y con cada punto movido. Un **vocativo** con un
  verbo que vale también para «él» se lee como sujeto («Lucía cierra la ventana», «Sube ya Pablo»): el verbo tiene que
  ser solo de «tú» (has, tienes, date, te has dejado, ¿vienes?). En los **puntos**, el complemento que queda junto al
  corte («toda la tarde», «a las cuatro», «este mes») puede pasar a la frase siguiente, y una «y» admite un punto
  delante: la primera frase tiene que acabar en algo que no pueda empezar la segunda (un complemento directo: «hay doce
  ordenadores»). Probado hueco a hueco en los 11 de puntos.
- **Conectores**: el DPD solo *recomienda* la coma tras «sin embargo», «no obstante» y «por ejemplo» (entradas
  propias). Ninguno puede ser ítem. «Es decir» sí, entre dos comas. El test lo vigila.
- **«Navidad»** como temporada admite la minúscula (DPD): no vale como falta de mayúscula. Y **«en todas sus formas»**
  casi nunca es verdad en un verbo irregular (*saber* → *supe*): en las NOTAS, «como X e Y».

## Prohibido (propio de esta tarea)

- Tocar otras prácticas, `practicas/_comun/*` (si a una pieza le falta algo, se propone en la terminada), `catalogo.js`, los docs. `disponible: true` lo pone la 251.
- Una coma opcional como obligatoria o como error; una frase «sin falta» discutible.
- Cambiar el número de ejercicios (4) o su orden.

## Salida esperada

- `practicas/ortografia-textos/*` y `tests/practicas-ortografia-textos.test.js` comiteados, con `npm test` sin fallos en tus ficheros.
- `reparto-practicas-u2/salidas/247-ortografia-textos/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`.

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
el mensaje «Tarea 247, a medias», escribe `$R/hechos/notas/<sid>-traspaso-247.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/247--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo. **Esta tarea es larga a propósito y está pensada para que una
sesión pueda parar entre dos ejercicios**: cada ejercicio es un módulo propio y la
siguiente sesión sigue por el primero que falte.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/247--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-ortografia-textos.test.js` en verde y `npm test` sin fallos en tus ficheros (un fallo en un fichero ajeno con
   reclamo vivo no es tuyo: anótalo en la terminada). Prueba la práctica en el navegador con `npm run servir` y
   http://localhost:8080/practicas/ortografia-textos/ (los módulos ES no cargan abriendo el fichero), con «Probar
   sin código» (nunca el código de un alumno ni AJJN), en una ventana estrecha (375 px) y en una ancha,
   y haz al menos un ítem de **cada ejercicio y de cada nivel** acertando y fallando (`?nivel=3` fuerza
   el nivel en «Probar sin código»), y pulsa «No lo sé» en cada ejercicio. La práctica no sale en la portada (está con
   `disponible: false` hasta su tarea de publicación): se entra por la URL.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Práctica ortografia-textos: caza la falta, escríbela bien, pon las comas y los puntos, el mensaje" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/247-ortografia-textos/ENTREGA.md` (ficheros entregados, hash, URL local, qué hay en cada uno de los
   cuatro ejercicios y en cada nivel con sus recuentos, lo descartado por doble forma válida con su fuente, decisiones y
   propuestas, cómo probarlo en 1 minuto) y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/247--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/247--<sid>.md` con hasta dónde llegaste, la línea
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
