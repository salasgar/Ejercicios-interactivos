# Tarea 281 · Versión breve de las tareas semanales para los alumnos marcados (menos ejercicios, misma nota sobre 100)

Actualizado: 2026-12-11 (nota «Añadido el 11-12»; alta por encargo de Juan Luis del 10-12; ver `proyecto.md`, «Alta del 10-12: tarea 281»)
Precondición: ningún reclamo vivo sobre los «Ficheros que toca» · `git status --short practicas/_comun/tareas.js practicas/semana.js practicas/vista-tareas.js practicas/portada.js practicas/resultados.js practicas/profesor.js practicas/profesor-tareas.js practicas/profesor-hoy.js herramientas firestore.rules` vacío · Disparo: MANUAL · **Plazo: lun 14-12** (empieza la unidad 4 y la tarea de su semana 1 vence el jue 17-12; si no llega al 14, que esté antes del 17)
Duración esperada: 3 h (tiempo de sesión, no de persona) · Banda de modelo: ALTO (toca cómo se calcula la nota de una tarea en la página del alumno, en el panel y en el paso a Classroom: un error aquí cambia notas sin que nadie lo vea) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/281-version-breve/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca):
- en el repositorio: `practicas/_comun/tareas.js`, `practicas/_comun/nube.js` (solo la lectura y la escritura de `asignaciones`), `practicas/semana.js`, `practicas/vista-tareas.js`, `practicas/portada.js`, `practicas/resultados.js`, `practicas/profesor.js`, `practicas/profesor-tareas.js`, `practicas/profesor-hoy.js`, `practicas/profesor.html` (la casilla), `herramientas/informe-actividad.mjs`, `firestore.rules` (una clave más en `asignaciones`), sus tests (`tests/practicas-semana.test.js`, `tests/practicas-nube.test.js`, `tests/herramientas-informe.test.js`, los del panel que correspondan, o uno nuevo `tests/practicas-breve.test.js`), `docs/practicas-guia-profesor.md` (un apartado);
- en la carpeta de los apuntes (`ruta("apuntes")` de `comun/rutas.py`): `comun/gestion/notas_tarea_app.mjs` y lo que en `comun/gestion/` calcule la nota de una tarea de la app para pasarla a Classroom (commit aparte, en ese repositorio, con rutas explícitas).

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×), el plazo tras el cual otra sesión puede relevarte
si te cortas. **Este fichero es la fuente de la banda**: el tablón la copia de aquí cada vez que se regenera.

## Antes de empezar

Rutas relativas a la raíz del repositorio (`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`. Las
sesiones de este reparto trabajan en ese árbol, no en un worktree (regla de git del 16-11 en `CLAUDE.md`).

1. Lee `$R/proyecto.md` («Alta del 10-12: tarea 281»), `$R/_ESTADO.md`, y lista `$R/hechos/` (`ls $R/hechos/*/`): la carpeta manda
   sobre la tabla. Lee también el diseño de las tareas v2 (`$R/salidas/45-diseno-tareas-v2/DISENO.md`, la parte de `asignaciones`) y las ENTREGAS de la 205 (retos: es el último cambio de `estadoTarea`) y de la 210 (lecturas y caché).
2. `date -u`. `git fetch origin && git status -sb`; si hay commits que traer, `git pull --rebase origin main` (nunca `--autostash`).
   Comprueba que `git status --short` de los «Ficheros que toca» sale **vacío**; si no, es trabajo de otra sesión: no reclames.
3. Reclama, con el sid generado **en el mismo comando** (el `git add` hace falta: el fichero es nuevo):
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -v+360M +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 281\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/281--$sid.md && git add $R/hechos/reclamos/281--$sid.md && git commit -m "PU2 281: reclamo" -- $R/hechos/reclamos/281--$sid.md && echo $sid
   ```
4. `sleep 30 && ls $R/hechos/reclamos/ | grep '^281--'`. Si hay otro reclamo vivo de la 281 con `abierto:` más antiguo, añade
   `CEDIDA a <sid del otro>` al tuyo y para. Uno caducado se releva con `releva a: <sid>` en tu reclamo.
5. Si ganas, regenera `$R/_ESTADO.md` entero con el guion más reciente de `$R/hechos/notas/` (`*-regenerar-tablon.py`) y sigue
   hasta cerrar o soltar; no termines el turno para pedir confirmación.

Latidos con `printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/281--<sid>.md`. A tu reclamo solo se añade.

## Por qué (10-12)

Juan Luis habló el 10-12 con la orientadora: el plan de actuación de un alumno pide no sobrecargarlo de tareas («evitar una carga
excesiva de deberes, limitándolos a lo más significativo»). Decidió que **dos alumnos** (los de la versión breve del examen final;
quiénes son está en `<datos_curso>/adaptaciones-examenes.md` y **no se escribe en este repositorio**, que es público) tengan
material distinto en todas las tareas: hojas más cortas, un Forms con la mitad de preguntas y, en la app, esto: «si entran con su
código, que les aparezcan solamente los imprescindibles y que les puntúe como si los hicieran todos». Preguntó si había que cambiar
la app para que cada ejercicio les diera más puntos.

No hace falta tocar los puntos de los ejercicios: una tarea ya vale 100 puntos **tenga los ejercicios que tenga** (`puntosSobreCien`
reparte los 100 entre los que cuentan). Basta con que, para un alumno marcado, la tarea tenga menos ejercicios: con 5, cada uno
pesa 20. Mismo enlace, misma tarea de Classroom, misma columna en el panel, y 100 = hecha ([[tarea-app-sin-100-es-pendiente]] sigue
valiendo tal cual).

## Añadido el 11-12 (no cambia el diseño)

- **Desde la tarde del 10-12 es un solo alumno**, no dos (segunda decisión de Juan Luis ese día; quién, en
  `<datos_curso>/adaptaciones-tareas-breves.json`). Donde esta ficha dice «los dos alumnos», léase «los alumnos marcados»: el
  mecanismo es el mismo para uno que para varios.
- **Vale también para las tareas ya vencidas que no ha hecho** (Juan Luis, 11-12, tras reunirse con la familia y la orientadora):
  al marcarlo, las tareas de la U2 y la U3 de su panel le salen en versión breve y lo que haga cuenta sobre 100. Comprueba que el
  reparto por defecto funciona con ellas y **amplía la tabla del punto 9 a las tareas de la U2 y la U3**, no solo de la U4 a la U8.
  Los días de retraso los sigue midiendo la app; qué se hace con ellos lo decide él.
- **Tarea 283** (alta del 11-12, espera a esta): una sola pregunta por respuesta. Añadirá una lista de ejercicios de varios pasos
  que la versión breve no lleva; deja `tareaPara` fácil de filtrar (que el reparto por defecto sea una función pequeña y probada).
- **Urge**: Juan Luis habla con el alumno el lun 14-12 para explicarle sus tareas, y los repartos están en pausa hasta ese día a
  las 13:00 (`~/.claude/lanzador/config.json`).

## Qué hay que hacer (diseño decidido por la sesión del alta; lo técnico no se le vuelve a preguntar a Juan Luis)

1. **La marca del alumno** va en su documento de asignaciones, `practicas-espacios/<uid>/asignaciones/<código>`: un campo nuevo
   `breve: true` (ausente = no). Lo escribe solo el profesor desde el panel y el alumno ya lo lee con su código (`leerAsignacion`),
   así que no hay lectura nueva. `firestore.rules`: añadir `breve` a `hasOnly([...])` y exigir `bool` si está. **Las reglas las
   publica Juan Luis**: dale el enlace de la consola y la ruta absoluta de `firestore.rules` (memoria `publicar-reglas-firestore`).
   Mientras no estén publicadas, guardar la marca dará permiso denegado: el panel tiene que decirlo con una frase clara.
2. **Qué ejercicios lleva la versión breve de una tarea.** Campo opcional `breve` en la tarea: lista de `[slug, n]`, subconjunto
   de su `estrella`, en su orden, como mucho la mitad (redondeada hacia arriba) de los que cuentan (`estrella.length + nElegir`) y
   al menos 2. Si la tarea no lo declara, **por defecto** son los primeros ⌈(★ + nElegir)/2⌉ de `estrella` (con 6 ★ y 4 a elegir,
   los 5 primeros ★). Así funciona con todas las tareas que ya existen, también con las de los demás profesores, sin editar nada.
   `erroresTareas` valida el campo (subconjunto de ★, tope, sin repetidos); `configDeJSON`/`configAJSON` lo conservan.
3. **Una sola función** en `tareas.js`, p. ej. `tareaPara(tarea, { breve })`, que devuelve la tarea tal cual o su versión breve
   (`estrella` = los de `breve`, `elegir: []`, `nElegir: 0`, sin `reto`). **Todo** lo que hoy llama a `estadoTarea(tarea, …)` para
   un alumno concreto pasa antes por ahí: la página de la semana, la portada, `vista-tareas.js`, `resultados.js` (panel: notas,
   retrasos, «hoy»), `herramientas/informe-actividad.mjs` y `notas_tarea_app.mjs` de los apuntes. Búscalos con
   `grep -rn "estadoTarea\|puntosSobreCien"` en los dos repositorios; el que se quede sin pasar por ahí dará a ese alumno 50/100 con
   la tarea hecha, que es justo el fallo caro de ver.
4. **Página del alumno** (`semana.js`, portada): con la marca, solo salen esos ejercicios, sin la lista de elegir ni el reto, y el
   marcador va sobre 100 con ellos. Sin texto que lo señale como «adaptada» (nada de «versión breve» a la vista del alumno: es su
   tarea y ya). Lo que tuviera hecho de antes en esos ejercicios cuenta; lo hecho en los que ya no ve no se borra (sigue en
   `progreso-tareas`), solo deja de contar. La práctica libre no cambia.
5. **Panel**: en la tabla de asignaciones, una casilla por alumno «Versión breve» (columna aparte de las tareas), que se guarda en
   el mismo documento sin pisar `tareas` (ojo con `asignacionesParaGuardar`: hoy reescribe el documento con `tareas` y `actualizado`).
   En las vistas de resultados, la nota del alumno marcado se calcula con su versión y lleva una marca discreta (p. ej. «(b)» con
   `title="versión breve"`). El editor de tareas enseña y deja editar `breve` (o, como mínimo, no lo pierde al guardar).
6. **Código de resultado de la tarea** (20 caracteres, respaldo): se sigue calculando sobre la tarea completa; no se toca. Dilo en la
   ENTREGA (de ese código no sale la nota de un alumno marcado; el respaldo de ellos es la nube).
7. **Tests**: `tareaPara` (por defecto y con `breve` declarado; tope; tarea con menos de 4 que cuentan), `estadoTarea` sobre la
   versión breve (100 con todos hechos, proporción a medias), que la marca sobrevive a guardar asignaciones, reglas (si hay test de
   reglas), informe y `notas_tarea_app.mjs` con un alumno marcado. **Códigos y nombres inventados** (regla de `CLAUDE.md`).
8. **Docs**: un apartado en `docs/practicas-guia-profesor.md` («Alumnos con menos ejercicios»): para qué es, cómo se marca, qué ve
   el alumno, cómo se elige qué ejercicios lleva.
9. **Propuesta de qué ejercicios lleva cada tarea de Juan Luis** (en la ENTREGA, tabla por tarea de la U4 a la U8 que ya esté
   montada en su panel; la plantilla de `tareas.js` sirve de referencia): criterio, uno por destreza nuclear de la semana, el más
   básico, y nunca un «Léelo» largo ni un ejercicio de escribir mucho (uno de los dos alumnos tiene disgrafía y dislexia). Si el
   reparto por defecto (los primeros ★) ya cumple el criterio en una tarea, se dice y no se toca. Lo que haya que cambiar se aplica
   en su panel (editor de tareas) **con Juan Luis delante** o lo aplica él; no bloquea el cierre.
10. **Publicación**: es código de la app (GitHub Pages): al subirlo queda publicado. Antes, clics de verdad (headless a 375 y 1200 px)
    con un código de prueba marcado y otro sin marcar ([[codigos-de-prueba-app]], [[cuentas-prueba-a-b]]): la tarea del marcado enseña
    solo sus ejercicios y llega a 100; la del otro no cambia nada. Después, **pídele a Juan Luis** que publique las reglas y que
    marque a los dos alumnos en el panel (o hazlo con él delante): hasta entonces nada cambia para nadie.

## Trampas conocidas

- **Compatibilidad**: un documento de asignaciones sin `breve`, o un alumno sin documento, es un alumno normal. Una tarea sin
  `breve` usa el reparto por defecto. Nada de esto puede cambiar la nota de los otros 49 alumnos ni de los alumnos de otros
  profesores: pruébalo con una copia de datos reales si la hay en `<datos_curso>/copias-firestore/` (solo lectura, y sin sacar
  nombres de esa carpeta).
- **La tarea 1** (`progresoPorPractica`) y las tareas de repaso sin plazo: la versión breve vale igual; que `tareaPara` no rompa
  `progresoPorPractica`.
- **`asignada`** (tarea obligatoria solo para los marcados en `tareas`) es otra cosa: no mezclar las dos marcas.
- **Cuota de Firestore** ([[cuota-firestore-sin-bucles]]): ni una lectura más por alumno; la marca viaja en el documento que ya se lee.
- **Retrasos y `diaEntrega`**: con menos ejercicios, «cumplida» llega antes; el día de entrega es el del último de los suyos.
- **El informe diario** (`informe-actividad.mjs`) y el recordatorio semanal de tareas sin terminar leen la nota: con la versión
  breve a medias, lo que falta son solo sus ejercicios.
- **Nombres**: ni en el código, ni en los tests, ni en la ENTREGA, ni en el mensaje de commit. «Los dos alumnos de la versión breve».

- **(14-12, al cerrarla)** `notas_tarea_app.mjs` no está en los apuntes sino en `~/.claude/lanzador/`; en `comun/gestion/`
  no hay nada que calcule notas de la app.
- **(14-12)** `guardarAsignacion` de `src/firebase.js` hace `setDoc` del documento entero: quien guarde la asignación tiene
  que pasar también la marca, o la borra. Por eso entró `src/firebase.js` en el commit.
- **(14-12)** En zsh, `git add $F` con `F="a b c"` no parte las rutas: usar un array (`F=(a b c)`).
- **(14-12)** Para probar páginas con código en Chrome sin ventana sin tocar la nube: CDP `Fetch.enable` sobre
  `*googleapis.com*` y contestar desde el guion (con CORS completo para los OPTIONS de las escrituras), y esperas de ~8 s.

## Al terminar

1. Los tests de tus ficheros en verde y `npm test` sin fallos en tus ficheros.
2. Commit **solo de los «Ficheros que toca» del repositorio**: `git commit -m "Versión breve de las tareas para los alumnos marcados (tarea 281)" -- <rutas>`, y `git push origin main` desde este árbol. En los apuntes, commit aparte de `comun/gestion/…` con rutas explícitas.
3. `$R/salidas/281-version-breve/ENTREGA.md` + marcador vacío `ENTREGA.md.ok-<sid>`: lo hecho, hashes, cómo se probó, la tabla del
   punto 9 y **lo que le queda a Juan Luis**: publicar las reglas (enlace + ruta) y marcar a los dos alumnos en el panel.
4. `$R/hechos/terminadas/281--<sid>.md` (hash, `git show --stat`, tests, hora y **duración real**); `CERRADA` en tu reclamo.
5. `git fetch origin`, relista `$R/hechos/` y regenera `$R/_ESTADO.md` con el guion.
6. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/`, tu carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y
   `git push origin main` desde este árbol. Si se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez y repite.
7. Dile a Juan Luis la foto del momento y los dos pasos que le tocan.

## Añadido el 11-12 (tarde): las tareas pasadas llevan fecha nueva

Decisión de Juan Luis del 11-12-2026: al alumno de la versión breve, las tareas de la app que tiene sin entregar de las
unidades 2 y 3 se le reparten entre las semanas siguientes (calendario en la carpeta de datos del curso, «Atención a la
diversidad», plan de tareas del alumno; termina en marzo de 2027) y se califican según esa **nueva fecha de entrega**,
no según el plazo original. En Classroom cada una será una tarea nueva solo para él («… (versión reducida)»), que crea otra
sesión. Lo que esta tarea tiene que garantizar: (1) que la versión breve existe también para las tareas de semanas ya
cerradas de la U2 y la U3; (2) que la nota y el retraso de un alumno marcado se pueden calcular respecto de una fecha de
entrega propia (por alumno y tarea), no solo respecto del plazo común; si eso no cabe aquí, proponer la ficha que lo haga
y decirlo en el tablón. Sin nombres en el repositorio.
