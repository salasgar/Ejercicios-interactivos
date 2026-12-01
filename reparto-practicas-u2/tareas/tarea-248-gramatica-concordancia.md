# Tarea 248 · Bloque «Gramática: la concordancia» (`gramatica-concordancia`, id 101, 4 ejercicios con tres niveles): el sujeto y el verbo, el / la y los adjetivos, cuando el sujeto se esconde, y la frase de respuesta de un problema

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: **245 LISTA** (lee su ENTREGA) · Disparo: MANUAL (sesión atendida) · **Sin plazo de aula**; tercera en prioridad (es el otro ejercicio que Juan Luis pidió por su nombre: «los errores típicos de concordancia»)
Duración esperada: 1 h (tiempo de sesión, no de persona; la gramática tiene más dobles formas válidas que la ortografía: cuenta con cotejar en el DPD) · real: unos 30 min, sin el DPD · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/248-gramatica-concordancia/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/gramatica-concordancia/*` (sustituye el esqueleto de la 245), `tests/practicas-gramatica-concordancia.test.js` (nuevo)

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
   printf 'sesión: %s\ntarea: 248\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/248--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/248--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 248 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/248--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Los errores de concordancia que Juan Luis ve en lo que escriben sus alumnos de 1.º ESO, sobre todo en las frases de
respuesta de los problemas. Hasta el 1-12 la gramática estaba fuera de la app (salvo las impersonales de haber en la
ampliación); desde ese día entra, con una condición más dura que la de la ortografía: **solo errores que la norma da por
incorrectos sin matices** (lista «Gramática: lo que nunca es distractor», abajo). Cuatro ejercicios:

1. **El sujeto y el verbo** · *Spanish grammar: subject and verb*. Frase con hueco y dos botones, singular y plural (o
   dos personas): nivel 1, sujeto pegado al verbo («Los alumnos de 1.º _ examen»: tienen / tiene), sujeto con «y» («Ana
   y Luis _ tarde»: llegaron / llegó), «mi hermano y yo» + nosotros, colectivos **sin** complemento en plural («La gente
   _ que…»: dice / dicen; «Mi familia _»; «El equipo _»); nivel 2, un complemento con otro número entre el sujeto y el
   verbo, con núcleo **no colectivo** («La puerta de las aulas _ abierta», «El precio de las entradas _», «Los deberes
   de Lengua _ largos»), «cada uno de…» + singular, «todo el mundo» + singular; nivel 3, sujetos largos con una oración
   de relativo en medio, «tú y yo» + nosotros, «ni Ana ni yo»… **no** (lista negra). `idError`: `verbo-singular-sujeto-plural`,
   `verbo-plural-sujeto-singular`, `verbo-plural-con-colectivo`, `persona-equivocada`, `concuerda-con-el-complemento`.
2. **El, la y los adjetivos** · *…: articles and adjectives*. Hueco con dos botones: nivel 1, género y número del
   adjetivo lejos del nombre («Las camisetas del equipo son _»: rojas / rojos) y nombres que engañan (el problema, el
   mapa, el tema, el día, el idioma, el planeta, la mano, la foto, la moto: «el problema es muy _»); nivel 2, los
   femeninos con á tónica (el agua, el aula, el área, el hacha, el hambre, el águila: «El agua está _»: fría / frío;
   «El aula _»: nueva / nuevo; y el artículo: «_ agua del grifo»: el / la), plurales («las aguas», «las aulas»), y un
   adjetivo para dos nombres («el libro y el cuaderno _»: nuevos / nuevo); nivel 3, los demás determinantes ante esas
   palabras («_ agua»: esta / este; «_ hambre»: mucha / mucho; «la misma aula», «toda el área»), nombres invariables en
   plural (los martes, las crisis, los paraguas) y «medio» y «bastantes / bastante» solo si el DPD lo da sin matices.
   `idError`: `genero-del-adjetivo`, `numero-del-adjetivo`, `genero-de-problema-mapa`, `adjetivo-masculino-con-agua`,
   `la-ante-a-tonica`, `este-ante-a-tonica`.
3. **Cuando el sujeto se esconde** · *…: when the subject hides*. Hueco con dos botones: nivel 1, el sujeto detrás del
   verbo con gustar, doler, faltar, sobrar, quedar, pasar («Me _ las Matemáticas»: gustan / gusta; «_ dos ejercicios»:
   faltan / falta; «Me _ los pies»; «_ un euro»: sobra / sobran); nivel 2, «se me _ los deberes» (olvidaron / olvidó),
   «¿Cuánto _ estas zapatillas?» (cuestan), preguntas con el sujeto al final, «es la una» / «son las dos»; nivel 3, los
   impersonales, que **no** concuerdan: haber («_ muchos alumnos»: había / habían; «_ dos exámenes»: hubo / hubieron;
   frases distintas de las de la ampliación, ejercicio 2) y hacer («_ dos años»: hace / hacen). `idError`:
   `verbo-singular-sujeto-pospuesto`, `verbo-plural-sujeto-pospuesto`, `haber-en-plural`, `hacer-en-plural`, `son-la-una`.
4. **La frase de respuesta** · *…: the answer sentence*. Un problema de Matemáticas de dos líneas **con su resultado ya
   dado**, y tres frases de respuesta (`montarElegir`): una bien escrita y dos con un error de concordancia cada una
   (verbo: «Cada amigo reciben 4 caramelos», «Sobra 3 euros»; unidad: «La mesa mide 2 metro», «Tarda 1 horas»; género
   o artículo: «La área mide 20 metros cuadrados», «Las dos tercios»; determinante: «Cada uno de los grupos tienen»). Las
   tres dicen el mismo número: el alumno no calcula, lee. Nivel 1, verbo y unidad; nivel 2, sujetos pospuestos y género;
   nivel 3, respuestas de dos apartados («Cada caja lleva 6 botellas y sobran 2»). Es el ejercicio que lleva la
   concordancia a clase de Matemáticas: los contextos son los de las hojas del curso (repartos, m.c.d. y m.c.m., enteros,
   fracciones, decimales, proporcionalidad). `idError`: `respuesta-verbo`, `respuesta-unidad`, `respuesta-genero`.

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

## Siguiente paso

1. Lee la ENTREGA de la 245 y `docs/practicas-ortografia.md` (§2, §3, §6, con el apartado de gramática); el ejercicio 2
   de `practicas/ortografia-ampliacion/logica.js` (las impersonales de haber: no repitas frases) y
   `practicas/ortografia-palabras/practica.js` como modelo de ejercicio de hueco.
2. `ls practicas/gramatica-concordancia/`: sustituye el esqueleto empezando por `logica.js` y su test en verde (la lista
   negra primero).

## Qué hay que hacer

1. **`logica.js`**: cuatro bancos puros con `nivel`, la explicación ligada a la frase (**quién** es el sujeto y con qué
   concuerda: «el sujeto es “los deberes”, plural: <b>son</b> largos; “de Lengua” solo dice de qué son»), los `idError` y
   la ayuda del «No lo sé» de cada ejercicio (el truco: buscar el sujeto preguntando «¿quién?» al verbo; cambiar el
   sujeto de número y ver si el verbo cambia). `LISTA_NEGRA` con la de la ortografía y `LISTA_NEGRA_GRAMATICA` con
   patrones para lo de arriba que se deje detectar (colectivo + «de» + plural, «%», decimales con unidad, «ni… ni»,
   «junto con», «uno de los que», «mayoría», «resto», «mitad», «grupo de», «montón de», «un aula», «una aula»…).
2. **`practica.js` y `textos.js`**: nombre y detalle en `{ es, en }` (el inglés empieza por «Spanish grammar: …»). La
   introducción de cada ejercicio explica la idea en dos líneas con un ejemplo.
3. **Ejercicio 4, realismo** (regla de Juan Luis del 16-10, CLAUDE.md del repositorio): cada situación tiene que ser
   posible y sus números creíbles; es un banco fijo, así que se revisa ítem a ítem y el resultado que da el ítem tiene que
   ser **el correcto** del problema (el test recalcula los que sean de una operación: cada ítem lleva `cuenta`, por
   ejemplo `{ op: 'div', a: 24, b: 6, cociente: 4, resto: 0 }`, y el test la comprueba). Números naturales; si el
   resultado es 1, la unidad en singular («1 hora»); ningún decimal con unidad.
4. **Test**: forma; ≥ 16 ítems por nivel en 1-3, ≥ 12 en 4; equilibrio (≤ 60 % por botón y nivel: que no acierte siempre
   el plural); nunca por encima del nivel; las dos listas negras sobre todas las frases y opciones; `idError` con el
   patrón; explicación con la buena en `<b>`; en 4, las malas difieren de la buena en una sola palabra y las cuentas
   cuadran; ninguna frase repetida de otros bloques.

## Datos de entrada

- `$R/salidas/245-base-ortografia-gramatica/ENTREGA.md`, `docs/practicas-ortografia.md`, `practicas/_comun/*.js` (solo lectura).
- Para el ejercicio 4: los contextos de `src/ejercicios/contextos_mcd_mcm.js` y las hojas del curso como inspiración
  (no copies enunciados: frases propias y cortas).
- Para dudas: el DPD (`rae.es/dpd/`: «concordancia», «el», «agua», «haber», «hacer», «mayoría», «cada») y la *Nueva
  gramática básica*; solo lectura. Lo que el DPD matice, fuera.

## Cómo saber que ha terminado

- `node --test tests/practicas-comun.test.js tests/practicas-gramatica-concordancia.test.js` en verde y `npm test` sin fallos en tus ficheros.
- En local, los cuatro ejercicios en los tres niveles, a 375 px y en ancha; acertando y fallando; «No lo sé» en cada uno.
- La ENTREGA lleva los recuentos por nivel y **lo descartado por doble concordancia admitida, con la entrada del DPD**.

## Trampas conocidas

- «La mayoría de los alumnos aprobó / aprobaron»: las dos. Por eso en el ejercicio 1 los colectivos van **sin**
  complemento en plural («La gente dice», nunca «La gente del pueblo dicen» como única mala si hay un «de» + plural que
  la justifique: «la gente» no es cuantificador y sigue siendo singular, pero no lo pongas a prueba).
- «el agua» es femenino: «el agua fría», «esta agua», «mucha agua», «toda el agua». El artículo «el» solo va
  **inmediatamente** delante del nombre: «la fría agua», «la misma aula». «un aula» y «una aula» valen las dos.
- «Hubieron fiestas» es incorrecto; «hubieron terminado» (auxiliar) es correcto y rarísimo: no lo uses.
- «Son la una» está mal y «Es la una» bien; «Son las doce» bien. «Hoy es 3 de mayo» / «estamos a 3 de mayo»: sin ítem.
- En el ejercicio 4, «El perímetro es / son 12 cm» es doble concordancia admitida: las frases de respuesta llevan verbos
  no copulativos (mide, recibe, cuesta, sobran, tarda, hay, quedan) o el verbo copulativo con sujeto y atributo del mismo
  número.
- «Cada uno de los grupos tiene»: singular (DPD, «cada»); compruébalo el día que lo escribas.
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
- (s-20261201T173055-ef1e980a, al cerrar) **El clasificador de permisos de Claude Code denegó el `curl` a `rae.es/dpd/`**, y
  la denegación vale también para los otros caminos al mismo sitio. Por eso el cotejo se hizo de memoria y la ENTREGA marca con ⚑
  lo que la 250 tiene que cotejar desde Chrome. Si hay que volver a cotejar, que la sesión empiece por Chrome.
- **Equilibrio**: si en un nivel la buena es siempre la misma forma, el alumno acierta sin leer. Pasa con el artículo delante
  de á tónica (siempre «el») y con haber y hacer (siempre en singular). Contrapartidas: «la arena», «la harina» (idError nuevo,
  `el-ante-a-atona`) y verbos con el sujeto detrás que sí concuerdan (ocurrir, existir, pasar, faltar, llegar).
- **La base pone la explicación detrás de «No es correcto.»**: no puede empezar en minúscula (««área» es…»). Lo vigila el test.
  Y la explicación también tiene que concordar: «La palabra «agua» es femenino» estaba mal; ahora dice «El nombre…».
- Otras dobles lecturas que salieron al leer los ítems: un sujeto singular seguido de «con» («el chocolate con churros»
  admite a veces el plural); «salieron normal», con «normal» como adverbio coloquial; y la mala que vale si cambia el sujeto
  («En mi barrio ha abierto muchas tiendas», si el sujeto es «él»).
- (s-20261201T190259-8442a754, reabierta del 1-12) **«Cada uno de los grupos preparan» no es incorrecto**: el DPD («cada») prefiere el
  singular, pero sin ⊗. La trampa de arriba («compruébalo el día que lo escribas») se escribió de memoria y no se comprobó. Ahora se usa
  «cada» + nombre («cada aula tiene / tienen»), y un test impide que el verbo tras «cada uno de» cambie entre la buena y la mala.
  Tampoco valen como mala los adjetivos que también son adverbios («son igual», «salieron normal»): la mala tiene que ser una forma que
  no pueda ser adverbio («distinta»).

## Prohibido (propio de esta tarea)

- Tocar otras prácticas, `practicas/_comun/*`, `catalogo.js`, los docs. `disponible: true` lo pone la 250.
- Un ítem de algo que el DPD admita, matice o dé por variante regional; leísmo, dequeísmo y «si tendría» (son de la 249).
- Cambiar el número de ejercicios (4) o su orden.

## Salida esperada

- `practicas/gramatica-concordancia/*` y `tests/practicas-gramatica-concordancia.test.js` comiteados, con `npm test` sin fallos en tus ficheros.
- `reparto-practicas-u2/salidas/248-gramatica-concordancia/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`.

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
el mensaje «Tarea 248, a medias», escribe `$R/hechos/notas/<sid>-traspaso-248.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/248--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo. **Esta tarea es larga a propósito y está pensada para que una
sesión pueda parar entre dos ejercicios**: cada ejercicio es un módulo propio y la
siguiente sesión sigue por el primero que falte.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/248--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-gramatica-concordancia.test.js` en verde y `npm test` sin fallos en tus ficheros (un fallo en un fichero ajeno con
   reclamo vivo no es tuyo: anótalo en la terminada). Prueba la práctica en el navegador con `npm run servir` y
   http://localhost:8080/practicas/gramatica-concordancia/ (los módulos ES no cargan abriendo el fichero), con «Probar
   sin código» (nunca el código de un alumno ni AJJN), en una ventana estrecha (375 px) y en una ancha,
   y haz al menos un ítem de **cada ejercicio y de cada nivel** acertando y fallando (`?nivel=3` fuerza
   el nivel en «Probar sin código»), y pulsa «No lo sé» en cada ejercicio. La práctica no sale en la portada (está con
   `disponible: false` hasta su tarea de publicación): se entra por la URL.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Práctica gramatica-concordancia: sujeto y verbo, el/la y adjetivos, el sujeto que se esconde, la frase de respuesta" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/248-gramatica-concordancia/ENTREGA.md` (ficheros entregados, hash, URL local, qué hay en cada uno de los
   cuatro ejercicios y en cada nivel con sus recuentos, lo descartado por doble forma válida con su fuente, decisiones y
   propuestas, cómo probarlo en 1 minuto) y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/248--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/248--<sid>.md` con hasta dónde llegaste, la línea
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
