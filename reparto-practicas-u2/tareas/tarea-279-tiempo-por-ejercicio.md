# Tarea 279 · Medir cuánto tardan los alumnos en cada ejercicio (tiempo activo, guardado con el progreso) y sacarlo en el informe

Actualizado: 2026-12-08 (alta por encargo de Juan Luis del 8-12; ver `proyecto.md`, «Alta del 8-12: tarea 279»)
Precondición: ningún reclamo vivo sobre los «Ficheros que toca» (a 8-12 no había ninguno EN CURSO; las 259-270 de la U8 trabajan en sus carpetas y en `catalogo.js`/`registro.js`, que esta tarea no toca) · `git status --short practicas/_comun/base.js practicas/_comun/contador.js practicas/_comun/nube.js herramientas tests` vacío · Disparo: MANUAL · Plazo: sin fecha; cuanto antes, porque solo se mide lo que se haga desde que esté publicada
Duración esperada: 2 h 30 min (tiempo de sesión, no de persona) · Banda de modelo: ALTO (toca el núcleo de la app de los alumnos, `base.js` y la fusión de `nube.js`: un error aquí pierde progreso y es caro de detectar) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/279-tiempo-por-ejercicio/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca):
- en el repositorio: `practicas/_comun/base.js`, `practicas/_comun/contador.js`, `practicas/_comun/nube.js`, `herramientas/informe-actividad.mjs`, sus tests (`tests/practicas-contador-reto.test.js` o uno nuevo `tests/practicas-tiempo.test.js`, `tests/practicas-nube.test.js`, `tests/herramientas-informe.test.js`, o los que correspondan), `docs/practicas-guia-profesor.md` (un párrafo);
- **fuera del repositorio**, solo si hace falta: `~/.claude/lanzador/notas_tarea_app.mjs` (no está en git: se edita allí, no se copia al repo);
- **solo leer**: `firestore.rules` (límite de tamaño de `estado`), `practicas/profesor-hoy.js`.

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×). **Este fichero es la fuente de la banda**; la
tabla de bandas de `proyecto.md` la traduce al menú de hoy (ALTO = el modelo más capaz, esfuerzo alto).

## Antes de empezar

Rutas relativas a la raíz del repositorio (`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`. Las
sesiones de este reparto trabajan en ese árbol, no en un worktree (regla de git del 16-11 en `CLAUDE.md`).

1. Lee `$R/proyecto.md` («Alta del 8-12: tarea 279»), `$R/_ESTADO.md`, y lista `$R/hechos/` (`ls $R/hechos/*/`): la carpeta manda
   sobre la tabla. Lee también las ENTREGAS de la 210 (caché y lecturas) y de la 209 (informe con reto).
2. `date -u`. `git fetch origin && git status -sb`; si hay commits que traer, `git pull --rebase origin main` (nunca `--autostash`).
   Comprueba que `git status --short` de los «Ficheros que toca» sale **vacío**; si no, es trabajo de otra sesión: no reclames.
3. Reclama, con el sid generado **en el mismo comando** (el `git add` hace falta: el fichero es nuevo):
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -v+300M +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 279\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/279--$sid.md && git add $R/hechos/reclamos/279--$sid.md && git commit -m "PU2 279: reclamo" -- $R/hechos/reclamos/279--$sid.md && echo $sid
   ```
4. `sleep 30 && ls $R/hechos/reclamos/ | grep '^279--'`. Si hay otro reclamo vivo de la 279 con `abierto:` más antiguo, añade
   `CEDIDA a <sid del otro>` al tuyo y para. Uno caducado se releva con `releva a: <sid>` en tu reclamo.
5. Si ganas, regenera `$R/_ESTADO.md` entero con el guion más reciente de `$R/hechos/notas/` (`*-regenerar-tablon.py`) y sigue
   hasta cerrar o soltar; no termines el turno para pedir confirmación.

Latidos con `printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/279--<sid>.md`. A tu reclamo solo se añade.

## Por qué (8-12)

Una familia le escribió a Juan Luis que su hija tiene muchas tareas. Él preguntó si se puede medir cuánto tardan los alumnos en los
ejercicios interactivos y si hay ejercicios que lleven mucho más o mucho menos tiempo que el resto. **Hoy no se puede**: por cada
ejercicio la app guarda puntos, objetivo, vidas, racha, aciertos, fallos, rápidos, reinicios, terminado, día, repeticiones, ayudas y
respuestas en inglés, y el documento solo lleva `actualizado` (la hora de la última subida). No hay ninguna hora por respuesta.

Lo único medible hoy es el número de respuestas hasta terminar (aciertos + fallos). Con la caché del 8-12 (92 ejercicios con 12 o más
alumnos que los han terminado; sin los códigos de prueba): mediana 11 respuestas por ejercicio, de 7 a 17. Los que piden más:
`potencias-enteros` 3 (17), `fichas-de-pablo` 5 (16), `divisores` 6 (16), `divisiones` 1 (15,5). Pero una respuesta de «toca V o F»
y una de «escribe la factorización» no cuestan lo mismo: el número de respuestas no dice el tiempo. Eso es lo que falta.

## Qué hay que hacer

1. **Un campo nuevo por ejercicio, `seg`: segundos de trabajo activo hasta terminarlo.** Entero, se acumula, empieza en 0
   (`contador.js`, el estado inicial de cada ejercicio).
   - **Qué cuenta**: el tiempo entre que se enseña un ítem (o la respuesta anterior) y cada respuesta, **con un tope por respuesta**
     (propuesto: 120 s; si lo cambias, di por qué). Un alumno que deja la pestaña abierta y se va no puede sumar media hora.
   - **Qué no cuenta**: el tiempo con la página oculta (`document.visibilityState === 'hidden'`, evento `visibilitychange`), y lo que
     se haga **después de terminar** el ejercicio (las repeticiones en modo práctica, `actual.practica`): lo que se quiere saber es
     cuánto cuesta terminarlo. Los reinicios por quedarse sin vidas **sí** cuentan: son parte de lo que le ha costado.
   - Leer las intros, las explicaciones del «No lo sé» y las ayudas cuenta dentro del tope de la respuesta siguiente. Decide si hace
     falta algo más y escríbelo.
   - Dónde: `base.js`, junto a `anotarRespuesta` y `registrarSuma` (hacia la línea 905). **No añade ninguna escritura**: se guarda con
     `guardar()` y sube con el `subir()` que ya hay (cada 5 respuestas o al terminar). Ninguna lectura extra de Firestore.
2. **Fusión (`nube.js`)**: `seg` es un acumulado; va en `ACUMULADOS` (el máximo de los dos), como `fallos` o `reinicios`. Test.
3. **Tamaño**: `firestore.rules` exige `estado.size() < 4000`. Comprueba con un test que la práctica con más ejercicios
   (`ortografia`, 11), con todos los campos llenos y valores grandes, sigue por debajo con `seg`. Las reglas no se tocan.
4. **Datos viejos**: los ejercicios guardados antes de esta tarea no llevan `seg`. **No es 0**: es «no medido». En todo lo que lea
   `seg` (informe, notas), un ejercicio sin el campo, o terminado con `seg` 0, no entra en las medias. Y un ejercicio que se
   terminó antes de publicar esto y se retoma no debe sumar tiempo como si fuera nuevo: si ya estaba `terminado`, no se mide.
5. **Informe (`informe-actividad.mjs`)**: una opción `--tiempos` (o la que decidas; documentada en la cabecera) que, para la tarea o
   tareas pedidas, saque:
   - por ejercicio de la tarea: cuántos alumnos lo han terminado con `seg` medido, la **mediana en minutos** y el percentil 75;
   - por tarea: la mediana del tiempo total de quien la ha terminado entera;
   - los ejercicios que tardan **más del doble o menos de la mitad** de la mediana de los ejercicios de esa tarea (es lo que preguntó
     Juan Luis: cuáles llevan mucho más o mucho menos que el resto);
   - los alumnos (por número, nunca por nombre en el repo) que tardan más del doble de la mediana en la tarea: pueden ser los que
     necesitan ayuda.
   Con `--json`, lo mismo en el JSON. Usa la caché de la 210: **ninguna lectura nueva de Firestore** por esto.
6. **Guía del profesor**: un párrafo en `docs/practicas-guia-profesor.md` sobre qué mide `seg` y qué no (tope por respuesta, pestaña
   oculta, solo hasta terminar, sin datos de antes de la fecha de publicación).
7. **Tests** (`npm test`): el tope por respuesta, la pausa con la página oculta, que no suma tras terminar, la fusión por máximo,
   el tamaño, los datos sin `seg`, y las cuentas del informe (mediana, p75, ejercicios fuera de rango) con datos inventados.

## Trampas conocidas

- **Cuota de Firestore** (memoria `cuota-firestore-sin-bucles`): nada de probar en bucle contra la nube. Una sola pasada real del
  informe, con la caché; los tests con `fetch` simulado.
- **El progreso de los alumnos no se puede romper.** Un `estado` que no se pueda leer, o una fusión que baje un acumulado, pierde
  trabajo. Prueba la fusión con documentos viejos (sin `seg`) contra nuevos, en los dos sentidos.
- **No toques el código de resultado de la tarea** (`codigos.js`): `seg` no viaja en él.
- **Códigos de prueba**: al probar en local, 60-63 (7NPD, KTFN, XY4Z, B5YN); nunca AJJN ni 1-51. El informe ya los excluye: que siga.
- Ningún nombre de alumno en ningún fichero del repo, tampoco en los tests ni en los ejemplos (el repo es público).
- Las tareas 259-270 de la U8 escriben prácticas nuevas que usan `base.js`: tu cambio no debe pedirles nada. Si una práctica llama
  a la API de otra forma (`api.sumar`, `intentoFallido`…), comprueba que también mide.

- **Vistas al hacerla (9-12, s-20261209T002155-efd5be4c)**: (1) poner `seg: 0` en `ejercicioNuevo` haría que todo progreso
  viejo cargado (`{ ...nuevo, ...guardado }`) saliera con `seg: 0` y distinto del de la nube: una escritura de más por alumno y
  práctica al entrar, y «no medido» indistinguible de 0. Por eso `seg` se crea en la primera respuesta de un ejercicio sin
  empezar (`medible`). (2) Con `?probar=1` no se guarda nada: para ver `seg` en el navegador, entrar con un código de prueba y
  bloquear `*googleapis.com*` (CDP `Network.setBlockedURLs`): la app sigue «sin red» y guarda solo en `localStorage`. La
  pantalla tarda unos 10 s en pasar de «Cargando…» con la red bloqueada. (3) En `semaforo`, tocar un número solo lo marca: la
  respuesta es «Comprobar». (4) Un test de la 205 buscaba la línea literal `actual.sesion = sumar(…)`.
- **Duración real**: unos 16 min de sesión para 2 h 30 min estimadas.

## Al terminar

1. Los tests de tus ficheros en verde y `npm test` sin fallos en tus ficheros.
2. Commit **solo de los «Ficheros que toca» del repositorio**: `git commit -m "Tiempo activo por ejercicio (seg) y --tiempos en el informe (tarea 279)" -- <rutas>`.
3. `$R/salidas/279-tiempo-por-ejercicio/ENTREGA.md` + marcador vacío `ENTREGA.md.ok-<sid>`: lo hecho, hash, cómo se probó, el tope
   elegido y por qué, y **la fecha desde la que hay datos** (la de la publicación). Propón a Juan Luis cuándo mirar el primer informe
   (cuando una tarea semanal entera se haya hecho con esto publicado).
4. `$R/hechos/terminadas/279--<sid>.md` (hash, `git show --stat`, tests, hora y **duración real**); `CERRADA` en tu reclamo.
5. `git fetch origin`, relista `$R/hechos/` y regenera `$R/_ESTADO.md` con el guion.
6. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/`, tu carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y
   `git push origin main` desde este árbol. Si se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez y repite.
7. Dile a Juan Luis la foto del momento.
