# Tarea 283 · Una sola pregunta por respuesta: fuera las repreguntas (regla, repaso de todas las prácticas y arreglo de la U3 y la U4)

Actualizado: 2026-12-11 (alta por encargo de Juan Luis del 11-12; ver `proyecto.md`, «Alta del 11-12: tarea 283»)
Precondición: 281 LISTA (esta tarea usa su `tareaPara` y su campo `breve`) · ningún reclamo vivo de otra tarea sobre las carpetas de práctica que vayas a tocar ni sobre `practicas/_comun/tareas.js` · `git status --short practicas/_comun/tareas.js practicas/_comun/catalogo.js` vacío · Disparo: MANUAL · **Plazo: jue 17-12** para las prácticas de la unidad 4 (ese día se publica la tarea de su semana 2); lo de la unidad 3, antes del 22-12; el resto de unidades no entra en esta tarea
Duración esperada: 3 h (tiempo de sesión, no de persona) · Banda de modelo: ALTO (cambia qué se le pregunta al alumno en ejercicios que cuentan para nota y que tienen progreso guardado; decidir qué repregunta es «realmente necesaria» es criterio, no mecánica) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/283-una-pregunta-por-respuesta/` (`ENTREGA.md`, su marcador y `REPASO.md`, la tabla de todas las prácticas)
Ficheros que toca (ninguna otra tarea en paralelo los toca):
- `practicas/<slug>/{practica.js,logica.js,textos.js,estilos.css}` y `tests/practicas-<slug>.test.js` de las prácticas de la **unidad 3 y la unidad 4** que tengan repreguntas (la lista sale de tu repaso; a 11-12 se sabe de `potencias-enteros`);
- `practicas/_comun/catalogo.js` o `practicas/_comun/tareas.js` (solo la lista de ejercicios de varios pasos y su uso en la versión breve, punto 4) y `tests/practicas-breve.test.js` (o el test que haya dejado la 281);
- `docs/practicas-unidad3.md`, `docs/practicas-unidad4.md` (lo que cambie de cada ejercicio) y `docs/practicas-guia-profesor.md` (una frase).
`proyecto.md` **no** se toca: la regla 10 ya la escribió la sesión del alta.

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×). **Este fichero es la fuente de la banda**: el
tablón la copia de aquí cada vez que se regenera.

## Antes de empezar

Rutas relativas a la raíz del repositorio (`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`. Las
sesiones de este reparto trabajan en ese árbol, no en un worktree (regla de git del 16-11 en `CLAUDE.md`).

1. Lee `$R/proyecto.md` («Reglas de contenido comunes», regla 10, y «Alta del 11-12: tarea 283»), `$R/_ESTADO.md`, lista `$R/hechos/`
   (`ls $R/hechos/*/`): la carpeta manda sobre la tabla. Lee la ENTREGA de la 281 (`$R/salidas/281-version-breve/ENTREGA.md`).
2. `date -u`. `git fetch origin && git status -sb`; si hay commits que traer, `git pull --rebase origin main` (nunca `--autostash`).
   Comprueba que `git status --short` de lo que vayas a tocar sale **vacío**; si no, es trabajo de otra sesión: no reclames.
3. Reclama, con el sid generado **en el mismo comando** (el `git add` hace falta: el fichero es nuevo):
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -v+360M +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 283\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/283--$sid.md && git add $R/hechos/reclamos/283--$sid.md && git commit -m "PU2 283: reclamo" -- $R/hechos/reclamos/283--$sid.md && echo $sid
   ```
4. `sleep 30 && ls $R/hechos/reclamos/ | grep '^283--'`. Si hay otro reclamo vivo de la 283 con `abierto:` más antiguo, añade
   `CEDIDA a <sid del otro>` al tuyo y para. Uno caducado se releva con `releva a: <sid>` en tu reclamo.
5. Si ganas, regenera `$R/_ESTADO.md` entero con el guion más reciente de `$R/hechos/notas/` (`*-regenerar-tablon.py`) y sigue
   hasta cerrar o soltar; no termines el turno para pedir confirmación.

Latidos con `printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/283--<sid>.md`. A tu reclamo solo se añade.

## Por qué (11-12)

Juan Luis se reunió el 11-12 con la familia del alumno de la versión breve y con la orientadora. Además de darle menos ejercicios (281),
pidió esto, con sus palabras: «vamos a evitar las "repreguntas"; me explico: si el ejercicio interactivo le pregunta por el signo de
(−3)² y él contesta que tiene un signo positivo, no le preguntes que cuál es el resultado. Es decir, no le hagas dos preguntas en el
mismo ejercicio. De hecho, para el resto de alumnos, salvo que tú lo veas realmente necesario, también prefiero que sean preguntas más
rápidas de contestar».

O sea, dos cosas: **para ese alumno, nunca dos preguntas en un mismo ítem**; **para todos, preguntas rápidas, y la repregunta solo
donde de verdad haga falta**. El ejemplo existe tal cual: `practicas/potencias-enteros/practica.js` enseña `#paso2` («Ahora calcula el
valor», `TX…valor`) cuando el alumno ya ha elegido el signo, y el punto no llega hasta contestar las dos cosas.

## Qué hay que hacer (diseño decidido por la sesión del alta; lo técnico no se le vuelve a preguntar a Juan Luis)

1. **Definición.** Repregunta = dentro de un mismo ítem, el ejercicio pide una segunda respuesta (otro campo, otros botones, un
   «ahora calcula…») después de la primera y antes de dar el punto. Un ítem de una sola pantalla con una sola respuesta y un solo
   «Comprobar» no lo es, aunque la cuenta tenga varios pasos por dentro.
2. **Repaso de todas las prácticas** (`REPASO.md`): una fila por ejercicio del catálogo que tenga repregunta (slug, n.º, unidad, qué
   pregunta primero, qué pregunta después, destreza de `registro.js` de cada una) y la decisión: **quitar** o **se queda** (con el
   porqué en una frase). Para encontrarlas no basta un grep: `grep -rln "paso2\|fase\|etapa\|hidden" practicas/*/practica.js` da por
   dónde empezar (a 11-12 salen, entre otras, `saltos`, `combinadas-fracciones`, `variacion`, `jerarquia-enteros`, `distributiva`,
   `equivalentes`, `potencias-enteros`, `multiplica-divide-decimales`, `exponente`), pero hay que abrir cada ejercicio y hacerlo.
3. **Criterio de «realmente necesario»** (se queda): el ejercicio cuya destreza **es** el procedimiento en pasos y no tiene sentido
   en uno solo (jerarquía paso a paso, árbol de factores, operaciones combinadas con fracciones línea a línea, diagrama de Venn del
   m.c.d.). **No** es necesario (se quita): «decide el signo y luego calcula», «clasifica y luego justifica», «elige la operación y
   luego haz la cuenta», «¿es divisible? y ¿por qué número?» y parecidos. Al quitar, el ítem pregunta **una** de las dos cosas: la que
   es la destreza del ejercicio según `registro.js` y `docs/`; si las dos lo son, cada ítem pregunta una de las dos, alternando al
   azar con el `rng` (no las dos seguidas). La explicación al fallar y la de «No lo sé» siguen contando el procedimiento entero.
4. **El alumno de la versión breve nunca ve un ejercicio de varios pasos.** Los que «se quedan» van a una lista única
   (`VARIOS_PASOS`, de `[slug, n]`, en `catalogo.js` o `tareas.js`, donde encaje con lo que dejó la 281) y la versión breve los evita:
   el reparto por defecto de `tareaPara` coge los primeros ★ **que no estén en la lista**, y `erroresTareas` rechaza un `breve`
   declarado que lleve uno. Sin lecturas nuevas de Firestore y sin marca en la página de la práctica. Si con eso una tarea se queda
   con menos de 2 ejercicios breves, dilo en la ENTREGA con la tarea y la propuesta (qué ejercicio de un paso la sustituye).
5. **Arregla ya la unidad 3 y la unidad 4** (las prácticas de `unidad: 3` y `unidad: 4` del catálogo): es lo que ese alumno tiene
   pendiente y lo que viene. Para el resto de unidades (1, 2, 5, 6, 7, 8 y ortografía) **no toques código**: deja en la ENTREGA las
   fichas propuestas, una por unidad, con sus ejercicios y la decisión de cada uno, para que la coordinadora las dé de alta.
6. **Tests** de cada práctica tocada: que el ítem tiene una sola respuesta, que las dos variantes salen (si alterna), que la
   corrección y los errores con nombre (`registro.js`) siguen casando; el de la versión breve, que ningún ejercicio de `VARIOS_PASOS`
   entra en la tarea de un alumno marcado. `npm test` entero.
7. **Clics de verdad** (headless a 375 y 1200 px) en cada ejercicio cambiado: un acierto, un fallo y un «No lo sé».

## Trampas conocidas

- **Tareas vivas.** La tarea de la semana 1 de la unidad 4 está abierta hasta el jue 17-12 y hay alumnos con ejercicios a medias. El
  progreso guarda puntos, aciertos y fallos, no el ítem: cambiar cómo se pregunta no rompe lo guardado, pero **no cambies el objetivo
  de puntos ni el número ni el orden de los ejercicios de una práctica** (los `[slug, n]` de las tareas y de los enlaces repartidos).
- **Más rápido no es más fácil.** Al quitar la segunda pregunta, que no quede un ejercicio que se acierta al azar la mitad de las
  veces (signo sí/no): si la pregunta que queda es de dos opciones, no subas el objetivo: alterna con la otra pregunta (punto 3)
  o deja la de calcular. La regla de oro de los distractores sigue valiendo.
- **Registro de fallos y destrezas** (`practicas/_comun/registro.js`, que también tocan otras tareas): si una destreza deja de
  preguntarse en un ejercicio, quítala de su fila y dilo en la ENTREGA; no dejes destrezas huérfanas ni errores con nombre que ya no
  pueden darse. Si `registro.js` tiene un reclamo vivo de otra tarea, deja el cambio como propuesta.
- **El tiempo por ejercicio** (279, `seg`): bajará en los ejercicios cambiados; dilo en la ENTREGA con la fecha, para que nadie lo
  lea como un cambio de los alumnos.
- **Nombres**: ni en el código, ni en los tests, ni en la ENTREGA, ni en el commit. «El alumno de la versión breve».
- Las prácticas nuevas (U8, tareas 259-270 y siguientes) nacen ya con la regla 10: si ves una repregunta en una recién cerrada,
  va al `REPASO.md` como propuesta de reapertura, no la toques.

- **(s-20261215T224649-e6f15d9d, al cerrar)** Los tests de la 281 (`practicas-breve.test.js`) usaban la semana 2 de la plantilla,
  que lleva `arbol` 1 y 2 y `divisiones` 1: con `VARIOS_PASOS` su versión breve cambia. Se probó el reparto de la 281 con una copia
  de esa tarea sin ejercicios de varios pasos. Quien toque `VARIOS_PASOS` lo tiene que tener presente. Y los tests
  `practicas-ayuda-<slug>` comprueban la respuesta de la explicación del «No lo sé»: si cambia lo que se pregunta, cambian ellos.
- **Duración real**: unos 50 min (relevo, sin código heredado), con el repaso de las otras unidades hecho por dos subagentes.

## Al terminar

1. Los tests de tus ficheros en verde y `npm test` sin fallos.
2. Commit **solo de los «Ficheros que toca»**, con rutas explícitas, y `git push origin main` desde este árbol.
3. `$R/salidas/283-una-pregunta-por-respuesta/ENTREGA.md` + marcador vacío `ENTREGA.md.ok-<sid>` y `REPASO.md`: qué se quitó, qué se
   queda y por qué, cómo se probó, y las fichas propuestas para las demás unidades.
4. `$R/hechos/terminadas/283--<sid>.md` (hash, `git show --stat`, tests, hora y **duración real**); `CERRADA` en tu reclamo.
5. `git fetch origin`, relista `$R/hechos/` y regenera `$R/_ESTADO.md` con el guion.
6. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/`, tu carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y
   `git push origin main` desde este árbol. Si se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez y repite.
7. Dile a Juan Luis la foto del momento: qué ejercicios han cambiado y cuáles conservan dos pasos.
