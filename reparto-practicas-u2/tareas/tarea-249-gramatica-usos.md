# Tarea 249 · Bloque «Gramática: así se dice» (`gramatica-usos`, id 102, **4** ejercicios con tres niveles): formas y construcciones que no valen («me se», «más mejor», «fuistes», «la dije»), «si tuviera» y no «si tendría», ¿que o de que? y ¿con preposición o sin ella? («debes» y no «debes de», al y del, acordarse de, mayor que)

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación; **ampliada el 1-12, con la 245 ya LISTA, con el ejercicio 4**, «¿Con preposición o sin ella?», a partir de una pregunta suya sobre «debe ser / debe de ser», y él dijo «Sí, añádelo así»)
Precondición: **245 LISTA** (lee su ENTREGA) · **el paso 4 de «Qué hay que hacer» (catálogo y tests comunes), no en paralelo con la 253** (mira los reclamos vivos) · Disparo: MANUAL (sesión atendida) · **Sin plazo de aula**; última en prioridad de las cuatro de contenido
Duración esperada: 1 h 15 min (tiempo de sesión, no de persona; es el bloque con más terreno dudoso de todos: cada ítem se coteja en el DPD) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/249-gramatica-usos/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/gramatica-usos/*` (sustituye el esqueleto de la 245, que trae tres ejercicios: el cuarto se añade), `tests/practicas-gramatica-usos.test.js` (nuevo); y, **solo para pasar el bloque de 3 a 4 ejercicios**, una línea en cada uno de estos, que la base dejó fijados en 3: `practicas/_comun/catalogo.js` (`nEjercicios: 4` en la fila 102), `tests/practicas-comun.test.js` (`[102, 'gramatica-usos', 4]` en la lista fija), `tests/practicas-ortografia-comun.test.js` (lo mismo en la lista de las cuatro filas de la 245), `README.md` (la fila 102 de la tabla «en construcción») y `docs/practicas-ortografia.md` (la fila 102 de §1)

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
   printf 'sesión: %s\ntarea: 249\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/249--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/249--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 249 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/249--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Los errores de gramática que se oyen y se leen en 1.º ESO y que **la norma da por incorrectos sin matices**. Cuatro
ejercicios, los cuatro de frase con hueco y dos botones (`montarHueco`):

1. **¿Cómo se dice?** · *Spanish grammar: which one is right?* Nivel 1: el orden de los pronombres («se me ha caído» /
   «me se ha caído»; «se te ve» / «te se ve»), los comparativos («mejor» / «más mejor»; «peor» / «más peor»), la -s de
   la 2.ª persona del pretérito con verbos que **no** estén en la ampliación («viniste» / «vinistes», «fuiste»,
   «comiste», «llegaste», «viste»; allí están dijiste e hiciste), «hemos» / «habemos»; nivel 2: «cuanto más» / «contra
   más», el imperativo de ir («ve a por pan» / «ves a por pan»), el laísmo («le dije a Ana que…» / «la dije»), «delante
   de mí» / «delante mío» y «detrás de ti» / «detrás tuyo» **solo si el DPD lo sigue dando por incorrecto** (mira
   «delante», «detrás» y «posesivos»); nivel 3: pretéritos de subjuntivo mal formados («dijera» / «dijiera», «trajera» /
   «trajiera», «anduviera» / «andara», «condujera» / «conduciera»), «a mí me» sin tilde no (es ortografía), y lo que
   encuentres en el DPD con marca clara de incorrecto y uso real entre chavales. `idError`: `me-se`, `mas-mejor`,
   `s-de-mas-en-preterito`, `habemos`, `contra-mas`, `ves-por-ve`, `laismo`, `delante-mio`, `subjuntivo-mal-formado`.
2. **Si tuviera…** · *…: «si tuviera», not «si tendría»*. Nivel 1: la condición, con el condicional de mala («Si _
   dinero, me compraría una bici»: tuviera / tendría); nivel 2: la otra mitad («Si pudiera, _ contigo»: iría / fuera) y
   los tiempos compuestos («Si lo _ sabido, habría venido»: hubiera / habría); nivel 3: «como si» («como si _ fácil»:
   fuera / sería), «ojalá» («ojalá _ mañana»: viniera / vendría) y la condición real en presente («Si mañana _, nos
   quedamos en casa»: llueve / lloverá). Las formas en -ra y en -se valen las dos: **nunca** son la pareja de opciones;
   usa siempre -ra. `idError`: `condicional-tras-si`, `subjuntivo-en-la-consecuencia`, `habria-tras-si`,
   `condicional-tras-como-si`, `condicional-tras-ojala`, `futuro-tras-si`.
3. **¿Que o de que?** · *…: «que» or «de que»?* Botones «que» y «de que». Nivel 1: verbos de pensar y decir, sin «de»
   (pienso, creo, opino, dijo, me han dicho, resulta, parece, es verdad… que); nivel 2: lo que sí lleva «de» (me acuerdo
   de que, me alegro de que, estoy seguro de que, me di cuenta de que, tengo ganas de que, a pesar de que, el hecho de
   que, en caso de que, es hora de que); nivel 3: parejas que engañan («me alegra que» sin de / «me alegro de que» con
   de; «recuerdo que» / «me acuerdo de que»; «le dije que»; «tengo miedo de que»). La explicación da el truco: cambiar
   la oración por «eso» («pienso eso»; «me acuerdo de eso»). `idError`: `dequeismo`, `queismo`.
4. **¿Con preposición o sin ella?** · *Spanish grammar: with or without the preposition?* Añadido el 1-12. Es la
   misma familia que el 3 (una preposición que sobra, falta o no es la que toca), pero **en ejercicio aparte**: la
   prueba que hace el alumno es otra y el registro de fallos sale más limpio. Dos botones por frase, con la pareja
   propia de cada ítem. Nivel 1: las contracciones («Voy _ parque»: al / a el; «Vengo _ instituto»: del / de el; nunca
   con nombres propios que lleven artículo, «El Escorial», «El Cairo», donde no se contrae) y los verbos más corrientes
   con su preposición («Me acuerdo _ ti»: de / —; «Confío _ ti»: en / de; «Sueño _ ser médico»: con / en; «Me fijé _
   el cartel»: en / —), dando la opción sin preposición como «(nada)» o con la frase entera en el botón, lo que mejor
   quede con la pieza. Nivel 2: **«deber» de obligación** («_ entregar el trabajo el lunes»: Debes / Debes de; «Los
   alumnos _ traer el cuaderno»: deben / deben de), con frases en las que la obligación sea indudable (normas,
   deberes, instrucciones), y las comparaciones, que además son de Matemáticas («5 es mayor _ 3»: que / a; «menor
   que»; frente a «superior a», «inferior a», «igual a», donde la mala es «que» solo si el DPD la da por incorrecta).
   Nivel 3: «recordar algo» / «acordarse de algo» («_ aquel verano»: Recuerdo / Me recuerdo de), «darse cuenta de»,
   «delante de mí» / «delante mío» si el ejercicio 1 no lo ha gastado y el DPD lo da por incorrecto, y lo que encuentres
   en el DPD con marca clara. `idError`: `sin-contraccion`, `deber-de-obligacion`, `mayor-a`, `falta-preposicion`,
   `sobra-preposicion`, `preposicion-equivocada`.

**Gramática: lo que nunca es distractor** (dos construcciones que la norma admite, variantes regionales, o
recomendación y no regla; cópiala al test como lista negra y amplíala con lo que encuentres en el DPD):

- **Colectivos y cuantificadores con «de» + plural**: «la mayoría de los alumnos aprobó / aprobaron», «un grupo de
  amigos vino / vinieron», «el resto de», «la mitad de», «un montón de», «el 20 % de los alumnos», «un tercio de»…
  (concordancia doble admitida). Tampoco «ninguno de nosotros», «uno de los que…», «yo soy de los que…».
- **Sujetos coordinados dudosos**: con «o», «ni… ni», «junto con», «así como», «tanto… como»; y «tú y Ana vais / van»
  (variante regional). «Ana y Luis» + plural y «mi hermano y yo» + 1.ª del plural sí valen: son claros.
- **Verbo copulativo entre singular y plural**: «el perímetro es / son 12 cm», «el resultado es / son 3 kilos», «mi
  problema son las fracciones».
- **Género vacilante o doble**: el / la mar, el / la azúcar, el / la sartén, el / la radio, el / la maratón, el / la
  interrogante, el / la calor en textos antiguos, la médico / la médica, la juez / la jueza; «un aula / una aula»,
  «algún aula / alguna aula» (el DPD admite las dos; **sí** valen como ítem «el agua fría», «esta agua», «mucha hambre»,
  «la misma aula», que no tienen doble forma: compruébalo en el DPD, «agua», «el», antes de usarlos).
- **Colores y aposiciones**: camisetas naranja / naranjas, ojos azul claro, horas punta / horas puntas.
- **Decimales, cero y unidades**: «1,5 litros / litro», «0,5 kilos», «cero grados»: fuera; los ítems con unidades llevan
  números naturales y, si es 1, la unidad en singular.
- **Pasiva refleja e impersonal**: «se venden pisos / se vende pisos», «se necesita(n) camareros».
- **«le» por «les» reduplicado** («le dije a mis padres»): el DPD lo censura pero es general: solo en el nivel 3 y solo si
  el DPD (2.ª ed., «pronombres personales átonos») lo sigue dando por incorrecto el día que lo mires; si matiza, fuera.
- **Leísmo de persona masculino singular** («a Luis le vi»): admitido. El laísmo («la dije») sí es error claro.
- **-ra / -se** (tuviera / tuviese, hubiera / hubiese): las dos valen, nunca como pareja de opciones.
- **«que» / «de que» con doble régimen**: advertir, avisar, informar, dudar, cuidar, antes (de) que, después (de) que,
  con tal (de) que, a condición (de) que, olvidarse (de) que / olvidar que con «se» dudoso.
- **Variantes admitidas**: por tanto / por lo tanto, distinto de / distinto a, diferente de / diferente a, de acuerdo
  con / de acuerdo a, a por, quizá / quizás, dentro / adentro, «más mayor» cuando *mayor* es «de más edad» o «adulto»
  («cuando seas más mayor»), los imperativos con -ros («sentaros») e «iros / idos» (lista de la ortografía).
- **Todo lo que el DPD marque como «se recomienda», «es preferible», «se desaconseja» sin darlo por incorrecto**: fuera.
- **«deber» + infinitivo con sentido de suposición** («Debe ser tarde», «Deben ser las ocho»): la coordinadora cree
  recordar que el DPD (entrada «deber») **lo admite** y que solo da por incorrecto «deber de» con obligación («Debes de
  estudiar más»). **Compruébalo y cópialo en la ENTREGA.** Si es así, el ejercicio 4 solo pregunta en un sentido: frases
  de obligación con «debes» / «debes de». **Nunca** una frase de suposición con «debe» como opción mala. La distinción
  completa (obligación sin «de», suposición con «de») va en la explicación tras responder, no como pregunta.
- **Preposiciones con doble régimen o variación admitida** (ejercicio 4): dividir entre / por, multiplicar por, divisible
  por / entre, igual a / igual que, distinto de / a, diferente de / a, sentarse a / en la mesa, entrar en / a, jugar
  al fútbol / jugar fútbol (América), «en base a», «en relación a», «a nivel de», «de acuerdo a», «a por»: fuera.
  «mayor a» / «menor a»: **solo si el DPD (entrada «mayor») lo da hoy por incorrecto**; si solo lo desaconseja, fuera.

## Siguiente paso

1. Lee la ENTREGA de la 245 y `docs/practicas-ortografia.md` (§2, §3, §6); el ejercicio 2 de
   `practicas/ortografia-ampliacion/logica.js` (tabla `ERRORES`: dijistes, hicistes, haiga, andé, conducí… **ya están
   allí**: ninguno se repite aquí) y `practicas/ortografia-palabras/practica.js` como modelo.
2. Antes de escribir un solo ítem, abre en el DPD las entradas de cada construcción de la lista de arriba y anota en la
   ENTREGA qué dice de cada una (incorrecto / desaconsejado / admitido): **solo las «incorrecto» son ítem**.
3. `ls practicas/gramatica-usos/`: sustituye el esqueleto empezando por `logica.js` y su test en verde.

## Qué hay que hacer

1. **`logica.js`**: cuatro bancos puros con `nivel`, la explicación ligada a la frase, los `idError`, la tabla `USOS`
   (`{ buena, mala, regla, fuente }`, con la entrada del DPD en `fuente`) y la ayuda del «No lo sé»; `LISTA_NEGRA` y
   `LISTA_NEGRA_GRAMATICA` (los verbos de doble régimen del ejercicio 3: advertir, avisar, informar, dudar, cuidar,
   antes que, después que, con tal que; las parejas -ra / -se).
2. **`practica.js` y `textos.js`**: nombre y detalle en `{ es, en }` (el inglés, «Spanish grammar: …»).
3. **Test**: forma; ≥ 16 ítems por nivel y ejercicio; equilibrio (≤ 60 % por botón y nivel; en el 3, «que» y «de que»
   entre el 40 % y el 60 % en los niveles 2 y 3, y en el nivel 1, donde la buena es casi siempre «que», los botones se
   barajan y el test solo exige que haya ≥ 3 ítems con «de que» sacados de lo más claro del nivel 2); nunca por encima
   del nivel; listas negras; `idError` con el patrón; `USOS` completo (cada `fuente` no vacía); ninguna opción acabada
   en -se frente a su -ra; ninguna frase repetida de otros bloques ni ninguna pareja de `ERRORES` de la ampliación.
   Del ejercicio 4: ningún ítem de «deber» cuya buena lleve «de»; ninguna frase de «deber» con marcas de suposición
   («seguramente», «quizá», «supongo», «ser las», «tener unos … años»); ninguna contracción delante de mayúscula.
4. **De 3 a 4 ejercicios**, al final y **en un commit corto**: la base (245, commit f1d539b) dejó el bloque en 3
   ejercicios en cinco sitios, los de «Ficheros que toca». Mira antes los reclamos vivos (`ls $R/hechos/reclamos/`): la
   253 toca `catalogo.js` y `tests/practicas-comun.test.js` en otra línea; si está viva, espera a que cierre o
   `git pull --rebase` justo antes y cambia **solo tu línea** en cada fichero. Después, `npm test` entero. En
   `practica.js`, el cuarto ejercicio va detrás de `TX.dequeismo`, con su entrada nueva en `textos.js`.

## Datos de entrada

- `$R/salidas/245-base-ortografia-gramatica/ENTREGA.md`, `docs/practicas-ortografia.md`, `practicas/_comun/*.js`,
  `practicas/ortografia-ampliacion/logica.js` (solo lectura).
- El DPD (`rae.es/dpd/`: «dequeísmo», «queísmo», «si», «laísmo», «más», «mayor», «contra», «ir», «delante», «detrás»,
  «pronombres personales átonos»), solo lectura.

## Cómo saber que ha terminado

- `node --test tests/practicas-comun.test.js tests/practicas-gramatica-usos.test.js` en verde y `npm test` sin fallos en tus ficheros.
- En local, los cuatro ejercicios en los tres niveles, a 375 px y en ancha; acertando y fallando; «No lo sé» en cada uno.
- La ENTREGA lleva, además de los recuentos, **la tabla de lo consultado en el DPD** (construcción, veredicto, entrada).

## Trampas conocidas

- «Más mayor» es correcto cuando *mayor* significa «de más edad» sin comparar con «que» («cuando seas más mayor»): el
  ítem de comparativos usa «mejor» y «peor», y «mayor que» solo si el DPD lo deja claro.
- El leísmo de persona en masculino singular («a Luis le vi») está admitido: nada de lo / le. El laísmo sí es error.
- «a por» está admitido en España. «Ves» por «ve» (imperativo de ir) es vulgar según el DPD: compruébalo antes de usarlo.
- «antes que / antes de que», «después que / después de que», «con tal que / con tal de que»: valen las dos.
- «informar (de) que», «advertir (de) que», «avisar (de) que», «dudar (de) que»: valen las dos.
- «Si tendría» es propio del norte de España y no de Murcia: aun así entra, porque lo pide el encargo como error típico y
  porque el ejercicio enseña la correlación de tiempos entera.
- El condicional de cortesía y de rumor («yo que tú iría», «según dicen, habría venido») es correcto: fuera de los ítems.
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
- (249, 1-12) **Sin Chrome no hay DPD ni clics**: si la sesión no tiene Claude in Chrome, el `curl` a rae.es y el
  servidor local con Chrome sin ventana pueden quedar denegados por el clasificador de permisos. No se busca otra vía:
  se coteja de memoria, se deja fuera lo dudoso, se marca con ⚑ lo que hay que cotejar y se pasa a la tarea de publicación.
- (249) **`\b` no ve la tilde como letra**, tampoco en las listas negras: `/\ba por\b/` caza «viajaría por» y
  `/inform\w*\s+que/` no caza «informé que». Usar `(^|[\s¿¡])a por` y `[a-záéíóúñ]*` en vez de `\w*`. La copia de la
  lista negra de la 248 que hay en `gramatica-concordancia/logica.js` sigue con el fallo.
- (249) La lista negra de la 248 caza «el médico» (género doble), «Rosa» (color) y «entrar al» o «divisible por»
  aunque la frase no dependa de eso. Elegir otra palabra es más rápido que discutir el patrón.
- (249) **Una mala, un solo error**: «me recuerdo de» + «el nombre» da «de el», que es otro error. El test lo vigila.
- (249) El truco de «eso» en la explicación solo puede afirmar la buena: «sé de eso» y «oí de eso» existen.
- (249, reabierta del 1-12) **Esta ficha se equivocaba con «deber de»**: el DPD («deber», 2b) lo admite también para la
  obligación, y «recordarse de» es variante regional («recordar»). Ni uno ni otro son ítem; los dos están en la lista negra.
  Lo que diga arriba el «Objetivo» sobre ellos no vale (lo corrige la coordinadora).
- (249, reabierta) **«Detrás de «si» nunca va el condicional» es falso**: «No sé si vendrá», «Me preguntó si vendría». La regla
  es solo para el «si» que pone una condición, y así hay que decirla en la explicación.
- (249, reabierta) **La lista negra de colectivos caza la mala**: «la mitad _ área» con «de el» da «la mitad de», y el test la
  tira. Con «del» no salta (no hay `\b` entre «de» y «l»). Mira siempre las dos frases rellenas.
- (249, reabierta) Para llegar a 16 en el ej. 4 sin lo dudoso sirven la contracción con nombres femeninos de a tónica (*al
  aula*, *del agua*: la explicación dice por qué llevan «el») y con «que» (*al que*, *del que*), y los verbos con «en» delante
  de «que» que la 251 cotejó (fijarse, insistir, quedar, confiar).
- (249, segunda reabierta) **«Como si» + condicional no tiene ⊗ en el DPD** («como», § 2.4; «si», § 1.6): el nivel 3 del ej. 2
  ya no lo usa, y un test impide que vuelva. Lo que diga arriba el «Objetivo» sobre «como si» no vale. Para que el nivel 3
  sea más difícil sin salirse de los ⊗ de «si», § 1.1b y 1.1c, sirve poner la condición al final, en negativa o con «yo»
  y «nosotros». La lista negra rechaza «se me olvidó que» aunque vaya sin «que»: «se me hubiera olvidado el móvil» no pasa.
- (249, segunda reabierta) El truco de «eso» suena raro cuando la oración con «que» es el sujeto de «parece» o
  «resulta». En esos ítems, la nota del ítem es la explicación («¿Qué resulta? Que…: es el sujeto», DPD «dequeísmo», § 1b).
- (249, segunda reabierta) Esta sesión editó `logica.js`, `textos.js`, `practica.js` y el test desde el shell (Python),
  y eso va contra «Prohibido»: el candado de sesiones no lo ve. Nadie más los tenía reclamados y no hubo choque, pero se
  editan con Edit/Write.

## Prohibido (propio de esta tarea)

- Tocar otras prácticas, `practicas/_comun/*`, `catalogo.js`, los docs. `disponible: true` lo pone la 251.
- Un ítem de algo que el DPD admita, desaconseje sin condenarlo o dé por variante regional; concordancia (es de la 248).
- Cambiar el número de ejercicios (3) o su orden.

## Salida esperada

- `practicas/gramatica-usos/*` y `tests/practicas-gramatica-usos.test.js` comiteados, con `npm test` sin fallos en tus ficheros.
- `reparto-practicas-u2/salidas/249-gramatica-usos/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`.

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
el mensaje «Tarea 249, a medias», escribe `$R/hechos/notas/<sid>-traspaso-249.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/249--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo. **Esta tarea es larga a propósito y está pensada para que una
sesión pueda parar entre dos ejercicios**: cada ejercicio es un módulo propio y la
siguiente sesión sigue por el primero que falte.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/249--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-gramatica-usos.test.js` en verde y `npm test` sin fallos en tus ficheros (un fallo en un fichero ajeno con
   reclamo vivo no es tuyo: anótalo en la terminada). Prueba la práctica en el navegador con `npm run servir` y
   http://localhost:8080/practicas/gramatica-usos/ (los módulos ES no cargan abriendo el fichero), con «Probar
   sin código» (nunca el código de un alumno ni AJJN), en una ventana estrecha (375 px) y en una ancha,
   y haz al menos un ítem de **cada ejercicio y de cada nivel** acertando y fallando (`?nivel=3` fuerza
   el nivel en «Probar sin código»), y pulsa «No lo sé» en cada ejercicio. La práctica no sale en la portada (está con
   `disponible: false` hasta su tarea de publicación): se entra por la URL.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Práctica gramatica-usos: cómo se dice, si tuviera, que o de que" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/249-gramatica-usos/ENTREGA.md` (ficheros entregados, hash, URL local, qué hay en cada uno de los
   cuatro ejercicios y en cada nivel con sus recuentos, lo descartado por doble forma válida con su fuente, decisiones y
   propuestas, cómo probarlo en 1 minuto) y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/249--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/249--<sid>.md` con hasta dónde llegaste, la línea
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
