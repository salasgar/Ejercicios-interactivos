# Tarea 251 · Revisión con clics, **lectura de todos los ítems** y publicación de «Ortografía: corrige el texto» (`ortografia-textos`, 100) y «Gramática: así se dice» (`gramatica-usos`, 102); propuesta para Juan Luis de dónde entran sus ejercicios en las tareas semanales

Actualizado: 2026-12-01 (alta de la coordinadora s-20261201T144803-356b7c13; encargo de Juan Luis del 1-12: «la sección de ortografía de los ejercicios interactivos debe seguir creciendo», con gramática y puntuación)
Precondición: **245, 247 y 249 LISTAS** · **250 LISTA o PARCIAL** (va antes por `catalogo.js` y los docs) · **no en paralelo con nada que toque `catalogo.js`** (mira los reclamos vivos) · Disparo: MANUAL (sesión atendida) · **Sin plazo de aula**: cuanto antes se publique, antes pueden practicar por su cuenta desde la portada
Duración esperada: 1 h (la primera pasada, 12 min; la segunda, unos 25; la tercera, 16 min; tiempo de sesión, no de persona; la 141 tardó ~35 min con dos bloques y la 196 ~25 min con tres; aquí se lee cada ítem) · Banda de modelo: ALTO · Encadenable con: 250 (antes)
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/251-publicar-ortografia-6/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/_comun/catalogo.js` (solo `disponible` de las filas 100 y 102), `docs/practicas-ortografia.md` (§5 y §7), `README.md` (filas), `tests/practicas-ortografia-comun.test.js` (solo la lista `PUBLICADOS`); y, solo para recortes de ≤ 5 ítems por bloque, `practicas/ortografia-textos/logica.js` y `practicas/gramatica-usos/logica.js` (declarándolo)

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
   printf 'sesión: %s\ntarea: 251\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/251--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/251--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 251 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/251--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Que lo que vean los alumnos no tenga **ni un ítem con dos respuestas defendibles**. Quien escribió los bloques (247 y
249) no puede revisarse a sí mismo: esta tarea lee los bancos enteros con ojos nuevos, los prueba con clics y publica
lo que pase. Y deja escrita, para que Juan Luis decida, la propuesta de dónde entra cada ejercicio en las tareas
semanales.

## Siguiente paso

1. Lee las ENTREGA de la 247 y la 249, `docs/practicas-ortografia.md` entero y, en `proyecto.md`, «Alta del 1-12:
   tareas 245-252» (la tabla de ejercicios, las listas negras y la propuesta de ★).
2. `node --test tests/practicas-ortografia-textos.test.js tests/practicas-gramatica-usos.test.js` en verde antes de empezar.

## Qué hay que hacer

1. **Lee todos los ítems** de `practicas/ortografia-textos/logica.js` y `practicas/gramatica-usos/logica.js`, uno a uno y con **cada opción
   puesta en la frase**. Para cada ítem, tres preguntas: ¿la buena es correcta sin discusión?, ¿cada mala es incorrecta
   sin discusión **en esa frase** (no es otra palabra que quepa, ni una variante admitida, ni una recomendación)?, ¿la
   explicación dice la regla aplicada a esa palabra o frase? Lo dudoso se coteja en el DLE y el DPD (desde Chrome; ver
   trampas) y se anota con su fuente.
2. **Decide por bloque**: hasta 5 ítems dudosos, se quitan aquí (comprobando que el nivel no baja del mínimo del test) y
   se publica; más de 5, o un fallo de mecánica, **no se publica**: `$R/hechos/reabiertas/247--<sid>.md` (o
   `249--<sid>.md`) con la lista de ítems y el motivo de cada uno, y la terminada de esta tarea empieza por `PARCIAL`.
3. **Clics**: `npm run servir`, cada ejercicio en los tres niveles (`?nivel=`), a 375 px y en ancha, acertando y
   fallando, y «No lo sé». En el móvil de verdad si puedes; si no, dilo.
4. **Publica** lo que pase: `disponible: true` en su fila del catálogo, el slug en `PUBLICADOS` del test común, la fila
   del README y el §7 de `docs/practicas-ortografia.md` (fecha, ejercicios, ítems por nivel).
5. **Propuesta para Juan Luis** en la ENTREGA y en el §5 de los docs (marcada como propuesta): dónde entra cada
   ejercicio. El punto de partida es el de `proyecto.md`: el plan de ★ está completo hasta el 21-6 y no se desplaza; los
   ejercicios nuevos entran como **«a elegir»** de la tarea semanal en la que el ★ trata lo mismo, y pasan a ★ el curso
   que viene. «Corrige el texto» es repaso de todo: sus cuatro ejercicios encajan en junio (las dos últimas semanas) y como «a elegir» de cualquier semana desde que el alumno haya hecho los ★ de letras y tildes; «Así se dice» es casi todo de 2.º-3.º: propón si alguno de sus niveles 1 vale como «a elegir» en 1.º o si el bloque entero se ofrece como la ampliación (decisión del 13-11: «a elegir» de la U8). Di también cuáles ves demasiado difíciles para ser nunca ★ en 1.º.
6. **Hallazgos fuera de criterio**, aparte del veredicto: lo que hayas visto que no estaba entre lo que había que mirar
   (un ejercicio que aburre, una explicación que no se entiende a los doce años, un nivel 1 demasiado difícil).

## Datos de entrada

- Las ENTREGA de la 247 y la 249; `docs/practicas-ortografia.md`; `proyecto.md`; las ENTREGA de la 140, la 141 y la
  196 como modelo de lo que se entrega (`$R/salidas/196-publicar-ortografia-4/ENTREGA.md`).
- `$R/salidas/252-diagnostico-faltas/ENTREGA.md` si existe: qué faltas cometen de verdad, para ordenar la propuesta.

## Cómo saber que ha terminado

- `npm test` en verde; la portada en local enseña en «Ortografía y gramática» lo publicado y no lo reabierto.
- La ENTREGA tiene: el veredicto por bloque, los ítems quitados con su motivo y su fuente, los recuentos finales por
  nivel, la propuesta de tareas semanales y los hallazgos fuera de criterio.

## Trampas conocidas

- **rae.es devuelve 403 a WebFetch y a los subagentes**: el DPD se lee desde Chrome. Abrir una entrada cualquiera
  (`https://www.rae.es/dpd/fregar`) y, desde esa pestaña, `fetch('/dpd/' + encodeURIComponent(voz))` con DOMParser y
  recortar el texto entre «2.ª edición» y «Real Academia Española y Asociación». Al acabar, cierra tus pestañas.
- Las publicaciones de la ortografía del 9-11 reabrieron cuatro de cinco bloques: es lo normal, no un fracaso. Lo que
  más se coló: una mala que era otra palabra válida, frases que caducan con el año, y una explicación con una regla que
  no era la de ese ítem.
- La portada enseña la sección desde ya: lo que publiques, los alumnos lo ven al momento.
- La tabla del calendario de los apuntes (`comun/CALENDARIO-CURSO-2026-27.md`) **no se edita desde este reparto**.
- Editar las tareas semanales del panel es de Juan Luis (o de la tarea del panel de cada unidad): aquí solo se propone.
- **En «pon los signos», prueba otras puntuaciones, y también «ninguno»** (s-20261201T190112-c727461b): «Lucía cierra la ventana.» está bien sin coma, y
  un complemento junto al corte («este mes», «toda la tarde») puede ir con cualquiera de las dos frases. Compruébalo con `compararSignos`.
- **El DPD de memoria engaña: la 2.ª edición cambió cosas** («deber de» de obligación, admitido). Lee la entrada del verbo además de la regla
  general (*dar(se)*, § 5: «me da miedo que / de que»). Cuando dos entradas no digan lo mismo (*acordar* y *queísmo*; *sin embargo* y *coma2*), el
  ítem es dudoso. Si una voz da la página de presentación («tiene como fin dar respuesta…»), no es una entrada: prueba otra (*obstante*).
- **Que el DPD no condene la forma mala también cuenta**: el bloque solo admite errores que el DPD dé por incorrectos. «Como si sería» suena mal, pero
  en lo leído del DPD no hay un ⊗ para eso (el de «si» es para la condición). Comprueba la entrada **antes** de preparar la publicación (s-20261201T231539-84bb9285).
- **La buena también se coteja, no solo la mala**: «A Lucía se le ve…» era la buena, y el DPD («leísmo», § 4f) dice que con un femenino lo normal es «la».
- **Voseo también en los mensajes**: *avisame* es la forma de «vos» de *avísame*, como *cuidate*. Busca los imperativos con pronombre entre las faltas por falta de tilde.
- **Suma los recuentos por nivel** en vez de copiar el total de la pasada anterior: 197 y 220 estaban mal.
- Trampas de los clics (servidor local y puertos de Chrome): las de la ficha de la 250.
- **«El ítem no cambia» en el guion de clics de la 247 no es un fallo de la práctica**: la base puede sacar el mismo ítem dos veces seguidas, y el guion
  espera a que cambie el texto. Repite esa combinación antes de reabrir nada (s-20261202T000007-55b6dc57: repetida 3/3, bien).
- **En los guiones de clics, lo que va dentro de `ev(\`…\`)` corre en la página**: una constante del guion (`BANCO[n - 1]`) hay que interpolarla con `${…}`;
  si no, sale «BANCO is not defined» en todas las combinaciones.

## Prohibido (propio de esta tarea)

- Reescribir ítems o añadir nuevos (más allá de quitar ≤ 5 por bloque): eso es de la reabierta de su tarea.
- Publicar un bloque con un ítem del que dudes; tocar las tareas semanales, el panel o el calendario de los apuntes.
- Usar el código de un alumno o AJJN para probar.

## Salida esperada

- El catálogo, el test común, el README y los docs comiteados con `npm test` en verde, y
  `reparto-practicas-u2/salidas/251-publicar-ortografia-6/ENTREGA.md` con su marcador.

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
el mensaje «Tarea 251, a medias», escribe `$R/hechos/notas/<sid>-traspaso-251.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/251--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/251--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `npm test` en verde. `npm run servir` y la portada en local: la sección enseña lo publicado.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Ortografía y gramática: publicadas ortografia-textos y gramatica-usos" -- <rutas>` (ajusta el mensaje a lo
   que de verdad publiques). Apunta el hash (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/251-publicar-ortografia-6/ENTREGA.md` y su marcador vacío `ENTREGA.md.ok-<sid>`. Si no publicas alguno, la
   terminada empieza por `PARCIAL` y dice qué reabierta espera.
4. Escribe `$R/hechos/terminadas/251--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/251--<sid>.md` con hasta dónde llegaste, la línea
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
