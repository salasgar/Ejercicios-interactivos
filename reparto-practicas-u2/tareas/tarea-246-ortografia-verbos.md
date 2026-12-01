# Tarea 246 · Bloque «Ortografía: los verbos» (`ortografia-verbos`, id 99, 7 ejercicios con tres niveles): -bir o -vir (la idea de Juan Luis: «ser_ir» con los botones b y v), -aba / iba / tuve, g o j en los verbos, la letra que cambia (busqué, empecé, leyó), la tilde de los verbos, ¿cuál es la forma? (cuatro botones: cogiste, cogistes, cojiste, cojistes) y escribe el verbo (teclear «anduve»)

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: **245 LISTA** (lee su ENTREGA) · Disparo: MANUAL (sesión atendida) · **Sin plazo de aula**; es la primera en prioridad de las cuatro de contenido (es el ejercicio que Juan Luis pidió por su nombre)
Duración esperada: 1 h 30 min (tiempo de sesión, no de persona; los bloques 135-139 tardaron 20-35 min con cuatro ejercicios, y casi todos se reabrieron: el tiempo de más es para leer cada ítem con todas las opciones puestas) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/246-ortografia-verbos/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/ortografia-verbos/*` (sustituye el esqueleto de la 245), `tests/practicas-ortografia-verbos.test.js` (nuevo)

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
   printf 'sesión: %s\ntarea: 246\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/246--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/246--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 246 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/246--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

La ortografía que depende de **conjugar**: las letras y las tildes que el alumno falla cuando escribe formas verbales.
`ortografia-letras` (65) ya trabaja b/v y g/j en palabras sueltas, con ocho o diez verbos; aquí el verbo es el tema.
Siete ejercicios, de más fácil a más difícil (los tres últimos formatos son idea de Juan Luis, del 1-12):

1. **¿-bir o -vir?** · *Spanish spelling: verbs ending in -bir and -vir*. **Es el ejercicio que describió Juan Luis el
   1-12, tal cual: una palabra con un hueco, «ser_ir», y dos botones, uno con una «b» y otro con una «v».** La mecánica es
   la del ejercicio 2 de `ortografia-letras` (`montarLetras` en su `practica.js`: copia el patrón aquí, no lo importes).
   La regla: los verbos acabados en -bir se escriben con b, menos **hervir, servir y vivir** y sus compuestos. Como con
   infinitivos solo no hay 16 ítems equilibrados por nivel, entran las formas conjugadas (la b y la v se conservan):
   nivel 1, infinitivos frecuentes y sus formas más corrientes (escribir, recibir, subir, prohibir, describir; vivir,
   servir, hervir; escribe, recibo, sube, vive, sirve, vivimos); nivel 2, formas conjugadas y compuestos (escribía,
   recibió, subieron, prohibido, describiendo; sirvió, hirviendo, viviremos, convivir, sobrevivir, revivir, inscribir,
   suscribir); nivel 3, verbos menos frecuentes y derivados (percibir, concebir, exhibir, transcribir, sucumbir, cohibir,
   inhibir, prescribir; malvivir, desvivirse; recibidor, escribiente, servidor, superviviente, hervidor). En las palabras
   con dos b/v (vivir, convivir, sobrevivir) el hueco es **solo** el de la terminación («vi_ir»). `idError`:
   `v-por-b-en-bir`, `b-por-v-en-vir`.
2. **-aba, iba, tuve** · *…: b and v in verb forms*. Frase corta con una forma verbal con hueco y los botones b / v:
   el pretérito imperfecto en -aba (cantaba, estábamos, jugaban) y el de ir (iba, íbamos); los pretéritos en -uve (tuve,
   estuvo, anduvimos) y sus compuestos (mantuvo, obtuvo, detuvo, sostuvo, contuvo: nivel 2-3); haber, saber, caber, deber
   y beber con b (había, hubo, sabía, debía, cabe); el presente de ir con v (voy, vas, vamos, vaya). Nivel 3: hubiera,
   tuviera, estuviese, anduvieron, retuvo. La frase hace falta porque hay formas que con la otra letra son otra palabra
   (tuvo / tubo, iba / IVA, cabe / cave, había / avía, vaya / baya, graba / grava, vota / bota): **la frase tiene que
   hacer imposible la otra** («Luis tu_o fiebre», nunca «El tu_o…»). `idError`: `v-por-b-en-aba`, `v-por-b-en-iba`,
   `b-por-v-en-uve`, `v-por-b-en-haber`, `b-por-v-en-ir`.
3. **g o j en los verbos** · *…: g and j in verbs*. Palabra o frase corta con hueco y los botones g / j: verbos en -ger y
   -gir (coger, proteger, escoger, recoger, elegir, corregir, dirigir, fingir, exigir, surgir) y sus formas (coge,
   elige, corrigió, dirigía); la j ante a y o en esos mismos verbos (cojo, coja, elijo, corrijo, protejo, dirija); los
   verbos en -jar y -jear (trabajar, viajar, dibujar, dejar, bajar, empujar, cojear, canjear) y sus formas con e
   (trabajé, viajemos, dibujen); los pretéritos con j (dije, dijeron, trajo, trajeron, conduje, tradujo, produjeron).
   Nivel 3: tejer y crujir (las dos excepciones), sumergir, emerger, converger, restringir, rugir, deduje, redujo,
   introdujo, distrajo, contrajeron. Al menos la mitad de los ítems de cada nivel son **frases** con la forma conjugada
   («¿Ayer co_iste el autobús n.º 33?»), no palabras sueltas. `idError`: `j-por-g-en-ger-gir`, `g-por-j-ante-a-o`, `g-por-j-en-jar`,
   `g-por-j-en-preterito`.
4. **La letra que cambia** · *…: letters that change when you conjugate*. Frase con hueco y dos (o tres) formas:
   c → qu (busqué, saqué, toqué, expliqué, practiqué: mala «buscé»), g → gu (llegué, pagué, jugué, apagué: «llegé»),
   z → c (empecé, crucé, almorcé, organicé, lancé: «empezé»), y la i que pasa a y entre vocales (leyó, cayó, oyó, creyó,
   construyó, huyó, leyendo, oyendo, cayendo, incluyó, destruyeron: malas «leió», «oió», «leiendo»). Nivel 3: averigüé
   (mala «averigué»), sigo / consigo / distingo (mala «siguo»), venzo / convenzo / cuezo (mala «venco»), yendo (mala
   «llendo»: está en la ampliación, ejercicio 2; con otras frases). **Ninguna mala puede ser una palabra que exista**
   salvo que la frase la haga imposible: «cayó / calló» y «haya / halla» solo si de verdad no cabe la otra, y mejor no.
   `idError`: `c-por-qu`, `g-por-gu`, `z-por-c`, `i-por-y`, `ll-por-y`, `sin-dieresis`, `gu-sobrante`.
5. **La tilde de los verbos** · *…: accents in verb forms*. Frase con hueco y dos botones (la forma con tilde y sin ella,
   o con la tilde en otra sílaba): el pretérito (llegó, salió, comí, estudié, terminó, empezó); el imperfecto y el
   condicional en -ía (tenía, sabía, hacía, quería, podría, sería); el futuro (estudiaré, vendrás, irá, haréis; y
   «haremos», «iremos» sin tilde); los monosílabos verbales, que **no** llevan (fue, fui, dio, vio, da, va, ve, di, vi,
   ten, pon, haz: malas «fué», «dió», «vió»); está / esta, estás / estas, esté / este, sé / se, dé / de en frases que
   fuerzan el verbo o el no verbo. Nivel 3: hiatos (reír, oír, sonríe, actúa, continúa, envío, confío, prohíbe, reúne),
   las formas en -áis / -éis (estudiáis, tenéis, habéis) y las de vosotros sin tilde (visteis, fuisteis, deis, veis,
   sois). **Casi todas las formas sin tilde son otra palabra** (llego, estudie, termino, tenia, sabia, hacia, seria,
   continua, esta): cada frase tiene que hacer **imposible** la otra por la persona y el tiempo («Ayer Ana _ tarde al
   instituto» → llegó: «llego» no concuerda con Ana ni con ayer) y el test lo apoya exigiendo en cada ítem un campo
   `fuerza` que diga qué lo impide (`'sujeto'`, `'tiempo'`, `'sintaxis'`). `idError`: `sin-tilde-preterito`,
   `sin-tilde-ia`, `sin-tilde-futuro`, `tilde-en-monosilabo`, `sin-tilde-hiato`, `tilde-de-mas`, `tilde-diacritica-verbo`.
6. **¿Cuál es la forma?** · *…: pick the right verb form*. Idea de Juan Luis del 1-12: «¿Ayer _____ el autobús n.º 33?»
   con **cuatro botones**: «cogiste», «cogistes», «cojiste», «cojistes». Cada ítem cruza **dos errores** (2 × 2): una
   letra y una terminación, o una forma regularizada y una terminación (`montarHueco` con cuatro opciones barajadas).
   Nivel 1, la letra × la -s de más en la 2.ª persona del pretérito: cogiste (cogistes, cojiste, cojistes), elegiste,
   recogiste, hiciste (hicistes, iciste, icistes), estuviste (estuvistes, estubiste, estubistes), tuviste, viniste,
   dijiste (dijistes, digiste, digistes), trajiste, hablaste (hablastes, ablaste, ablastes). Nivel 2, la forma irregular ×
   la -s de más: anduviste (anduvistes, andaste, andastes), condujiste (condujistes, conduciste, conducistes),
   tradujiste, supiste (supistes, sabiste, sabistes), pusiste (pusistes, poniste, ponistes), quisiste, cupiste. Nivel 3,
   la 3.ª persona del plural, con tres malas reales aunque no salgan de un cruce exacto: dijeron (dijieron, digeron,
   decieron), trajeron (trajieron, tragieron, traeron), condujeron (conducieron, condujieron, condugeron), anduvieron
   (andaron, andubieron, andubieron), y «hubo» impersonal (hubieron, huvo, huvieron). **Las tres malas tienen que ser
   formas que un alumno escribe de verdad y ninguna puede ser una palabra que exista** (nada de «cubo» por «cupo»). La
   explicación dice los dos porqués. `idError`: `s-de-mas-en-preterito`, `letra-en-forma-verbal`, `forma-regularizada`,
   `dos-errores` (cuando la elegida tiene los dos).
7. **Escribe el verbo** · *…: type the verb form*. También de Juan Luis: «Hoy no he andado casi nada, pero ayer _____ un
   montón» y el alumno **escribe** «anduve» (`montarEscribir` sin `mala`, con el hueco y, cuando la frase no lo diga ya,
   el infinitivo en `pista`). La frase fija **la persona y el tiempo** sin dejar otra salida (sujeto explícito o una
   primera mitad que lo fije, y un «ayer», «mañana», «ahora»). Nivel 1, pretéritos muy frecuentes y con cambio de letra
   (llegué, empecé, busqué, hice, dije, fui, tuve, estuve, puse, vine, pude); nivel 2, irregulares (anduve, conduje,
   traje, supe, quise, cupo, durmió, pidió, leyó, cayó, oyó, hizo); nivel 3, los difíciles (tradujeron, anduvieron,
   satisfizo, deshizo, previó, cupieron, redujo, hubo impersonal, yendo). **Una sola respuesta posible**: nada de
   imperfecto de subjuntivo (-ra / -se valen las dos), ni de vosotros / ustedes, ni frases donde quepan dos tiempos
   («ayer comía / comí»): si caben dos, `validas` las lleva las dos o la frase se cambia. `idError`:
   `forma-regularizada` (andé, conducí), `letra-en-forma-verbal`, `falta-tilde`, `otro-tiempo`, `otra`.

   Los tres formatos que propuso Juan Luis para la conjugación quedan así: el hueco de **una letra** en la forma
   conjugada dentro de una frase («¿Ayer co_iste el autobús n.º 33?», botones g y j) es el del ejercicio 3, que lleva
   **frases** además de palabras sueltas (al menos la mitad de cada nivel); los cuatro botones, el 6; y escribir, el 7.

## Siguiente paso

1. Lee la ENTREGA de la 245 y `docs/practicas-ortografia.md` (§2, §3, §6); `practicas/ortografia-letras/logica.js`
   y `practica.js` (el formato compacto de sus bancos, `'2|bir|escri_ir|b'`, y `montarLetras`), y
   `practicas/ortografia-tildes/logica.js` y `practicas/ortografia-ampliacion/logica.js` (para no repetir sus ítems).
2. `ls practicas/ortografia-verbos/`: sustituye el esqueleto empezando por `logica.js` y su test en verde (la lista
   negra primero).

## Qué hay que hacer

1. **`logica.js`**: siete bancos puros con `nivel` en cada ítem, la explicación ligada a la palabra (la regla y el verbo
   del que viene: «“sirvió” es de servir, una de las tres excepciones con v: hervir, servir y vivir») y la función de
   ayuda del «No lo sé» de cada ejercicio; la `LISTA_NEGRA` copiada de `docs/practicas-ortografia.md` §6.
2. **`practica.js` y `textos.js`**: como `ortografia-letras` y `ortografia-palabras`; la introducción de cada ejercicio,
   en dos o tres líneas, da la regla (en el 1, la regla y las tres excepciones).
3. **Test**: forma de cada ítem; ≥ 16 ítems por nivel y ejercicio; equilibrio (ningún botón > 60 % por nivel: en el 1
   obliga a muchas formas de vivir, servir y hervir); nunca por encima del nivel (≥ 3000 por ejercicio y nivel); lista
   negra; `idError` con el patrón; explicación con la buena en `<b>`; ninguna palabra ni frase repetida de
   `ortografia-letras`, `ortografia-tildes`, `ortografia-palabras`, `ortografia-ampliacion` ni `ortografia` (importa sus
   bancos); en el 1, el hueco es la b/v de la terminación o de la raíz del verbo declarado y la letra buena sale de una
   tabla `VERBOS_BIR_VIR` (el test recalcula la letra a partir del verbo); en el 5, el campo `fuerza`; en el 6, cuatro opciones distintas por ítem, una sola buena, y cada mala con su `idError`
   (≥ 12 ítems por nivel: tiene cuatro opciones); en el 7, `buena` y `validas` no vacías ni iguales a ninguna forma de la
   tabla `ERRORES` de la ampliación usada como buena, la frase con un marcador de tiempo de una lista (`ayer`, `mañana`,
   `anoche`, `ahora`, `el lunes pasado`…) y ninguna forma en -ra / -se como respuesta (≥ 16 por nivel).

## Datos de entrada

- `$R/salidas/245-base-ortografia-gramatica/ENTREGA.md`, `docs/practicas-ortografia.md`, `practicas/_comun/nivel.js`,
  `practicas/_comun/ortografia.js`, los `logica.js` de los otros bloques (solo lectura).
- Para dudas: `dle.rae.es` (conjugación de cada verbo: el DLE la trae entera) y `rae.es/dpd/` (solo lectura).

## Cómo saber que ha terminado

- `node --test tests/practicas-comun.test.js tests/practicas-ortografia-verbos.test.js` en verde y `npm test` sin fallos en tus ficheros.
- En local, los siete ejercicios en los tres niveles (`?nivel=`), a 375 px y en ancha; un ítem acertado y uno fallado en
  cada uno; «No lo sé» en cada uno.
- La ENTREGA lleva los recuentos por nivel y lo descartado con su motivo.

## Trampas conocidas

- **Voseo, criterio estricto** (decisión de Juan Luis del 9-11): un ítem de tildes se quita si en voseo es la misma
  palabra con otra tónica (*cuídate* / cuidate, *cómetelo* / comételo). Por eso **ningún imperativo con pronombre
  pegado** entra en el ejercicio 5.
- Monosílabos sin tilde desde 2010 que **no** son ítem (lista negra): guie, crie, lio, rio, fio, hui, fie y sus formas.
  «fue, fui, dio, vio» sí valen como ítem: nunca han llevado tilde en la norma vigente.
- «hervir», «servir» y «vivir» son las únicas excepciones de uso; «mover», «volver», «llover» no acaban en -vir y no son
  de este ejercicio (el alumno las confunde: pueden salir en la explicación, no como ítem del 1).
- «prohibir»: prohíbe, prohíbo llevan tilde (hiato): en el 1 se enseñan ya con su tilde y el hueco en la b.
- «tejer» y «crujir» son las únicas excepciones corrientes de -ger / -gir; «mujer» no es verbo.
- **Reabierta del 1-12, por dos cosas que el test no veía** (s-20261201T190309-9ec52a26): (1) en el 7, «el domingo» a secas
  vale también para el que viene (caben *vendré* y *vengo*), y un hecho sin límite admite el imperfecto (*cruzaba*, *iba*,
  *traía*); ahora el marcador es solo de pasado y cada frase lleva un límite o una segunda acción («dos veces», «y se la comió
  entera»). Con «querer» no hay manera: el imperfecto cabe casi siempre. (2) «La b se queda en todas sus formas» es falso
  para haber, saber, caber y escribir (*he*, *sé*, *cupe*, *escrito*): se dice «cuando suena la b, se escribe b». Antes de
  escribir «todas sus formas» en una explicación, buscar el participio y el presente de yo.
- **Segunda reabierta, 2-12** (s-20261201T225608-c9188a09): una segunda acción («y acertó», «y fallé el penalti»), «por fin» y
  «por primera vez» **no impiden el imperfecto, lo favorecen** (*preveía*, *distraía*, *traían*). Valen los límites de `LIMITES`
  (en diez minutos, durante, dos veces, seguidas, tres horas, entero, de repente, en cuanto). Si no hay manera de ponerle un
  límite, el imperfecto va en `validas` («Traía» también vale aquí); con «traer» casi siempre hace falta. El test exige una
  de las tres cosas y pone un tope de seis a `SIN_LIMITE`.
- La ampliación (68), ejercicio 2, ya enfrenta anduve / andé, conduje / conducí, dijiste / dijistes… **eligiendo** entre
  dos: aquí se cruzan dos errores (6) o se escribe (7), con frases distintas (el test de repetidas lo vigila).
- En el 7, el teclado del móvil propone la palabra: no se puede evitar del todo (lo dice la ENTREGA de la 245).
- «dijeron», «trajeron» sin i: la mala «dijieron» no cabe en un ejercicio de g/j; si la quieres, es del 4 con tres formas.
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
- (s-20261201T173055-7cf41572, al cerrar) **Muchos de los infinitivos que pedía esta ficha ya están sueltos en «Las letras»**
  (escribir, recibir, subir, prohibir, describir, hervir, servir, «ser_ir» incluido) y vivir/convivir salen en sus bancos o reglas:
  el test de repetidas (que recorre todas las cadenas de los otros bloques) los rechaza. En el 1 van formas conjugadas.
- En el 5, la forma con tilde no puede ser la buena siempre: hacen falta monosílabos, haremos, diacríticos no verbales
  (esta camiseta, se llama) y subjuntivos sin tilde (gane / gané) para que quede entre el 40 y el 60 % por nivel.
- En el 7, querer, caber, tener y estar admiten el imperfecto en casi cualquier frase de estado: hechos acabados («tuve un
  accidente», «por fin», «tres veces») o el imperfecto en `validas`.
- Las reglas del 5 no deben poner de ejemplo la propia palabra del ítem («llegó … como llegó o comí»).
- En los aciertos la base pasa sola al siguiente (no hay `#siguiente`): un script de clics que lo espere se queda colgado.
- `?probar=1&nivel=N` entra sin código con el nivel forzado: así se prueban los tres niveles con clics.

## Prohibido (propio de esta tarea)

- Tocar otras prácticas, `practicas/_comun/*`, `catalogo.js`, `portada.js`, `tareas.js` o los docs. `disponible: true` lo pone la 250.
- Un ítem cuya mala sea una forma que la RAE admite o una palabra que quepa en la frase.
- Cambiar el número de ejercicios (7) o su orden; las mecánicas de los ejercicios 1, 6 y 7 son de Juan Luis.

## Salida esperada

- `practicas/ortografia-verbos/*` y `tests/practicas-ortografia-verbos.test.js` comiteados, con `npm test` sin fallos en tus ficheros.
- `reparto-practicas-u2/salidas/246-ortografia-verbos/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`.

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
el mensaje «Tarea 246, a medias», escribe `$R/hechos/notas/<sid>-traspaso-246.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/246--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo. **Esta tarea es larga a propósito y está pensada para que una
sesión pueda parar entre dos ejercicios**: cada ejercicio es un módulo propio y la
siguiente sesión sigue por el primero que falte.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/246--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-ortografia-verbos.test.js` en verde y `npm test` sin fallos en tus ficheros (un fallo en un fichero ajeno con
   reclamo vivo no es tuyo: anótalo en la terminada). Prueba la práctica en el navegador con `npm run servir` y
   http://localhost:8080/practicas/ortografia-verbos/ (los módulos ES no cargan abriendo el fichero), con «Probar
   sin código» (nunca el código de un alumno ni AJJN), en una ventana estrecha (375 px) y en una ancha,
   y haz al menos un ítem de **cada ejercicio y de cada nivel** acertando y fallando (`?nivel=3` fuerza
   el nivel en «Probar sin código»), y pulsa «No lo sé» en cada ejercicio. La práctica no sale en la portada (está con
   `disponible: false` hasta su tarea de publicación): se entra por la URL.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Práctica ortografia-verbos: -bir y -vir, -aba e iba, g o j, la letra que cambia y la tilde de los verbos" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/246-ortografia-verbos/ENTREGA.md` (ficheros entregados, hash, URL local, qué hay en cada uno de los
   siete ejercicios y en cada nivel con sus recuentos, lo descartado por doble forma válida con su fuente, decisiones y
   propuestas, cómo probarlo en 1 minuto) y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/246--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/246--<sid>.md` con hasta dónde llegaste, la línea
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
