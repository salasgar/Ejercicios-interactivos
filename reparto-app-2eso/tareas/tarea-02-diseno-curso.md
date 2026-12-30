# Tarea 02 · Diseño técnico: el curso en la app y los pendientes de 1.º

Actualizado: 2026-12-30
Precondición: ninguna · Disparo: automático (el lanzador puede abrirla sola)
Espera: nada
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/02-diseno-curso/`
Ficheros que toca: `docs/diseno-curso-2eso.md` (nuevo). No toca código.

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista
`$R/hechos/`. `git fetch origin && git status -sb`; `date -u`. Esta tarea no tiene precondición. **Si lo que vas a tocar tiene cambios sin
comitear, es de otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 02\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+120M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/02--$sid.md && git add $R/hechos/reclamos/02--$sid.md && git commit -m "P2E 02: reclamo" -- $R/hechos/reclamos/02--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^02--'
```
Con un reclamo vivo más antiguo de la 02, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, **regenera `_ESTADO.md` entero** (filas contra `hechos/` y la hora real; banda de las fichas),
comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación.

## Objetivo
Decidir **cómo** la app sabe de qué curso es cada alumno o grupo, qué prácticas ve cada curso y cómo se le asignan
prácticas de 1.º a un alumno de 2.º con las Matemáticas de 1.º pendientes, sin cambiar nada para los alumnos de 1.º. Que
haya una sola app con campo de curso ya está decidido (`proyecto.md`); esta tarea decide el cómo y la 03 lo aplica.

## Qué hay que hacer
1. Leer cómo funcionan hoy la entrada por código, los grupos, el catálogo, las tareas y el panel (`practicas/_comun/`,
   `src/config.js`, `src/firebase.js`, `firestore.rules`, `docs/practicas-guia-profesor.md`, `docs/decisiones-motor.md`).
2. `docs/diseno-curso-2eso.md`: dónde se guarda el curso (grupo, alumno o código) y por qué; cómo filtra el menú y el
   panel; cómo se marca a un alumno de 2.º como pendiente de 1.º y qué ve (las prácticas de 1.º, sus tareas, su informe);
   cómo se mantiene todo oculto para los alumnos hasta septiembre de 2027; qué pasa con los datos de 1.º de este curso
   (nada: compatibles hacia atrás, sin migración); si hacen falta cambios en `firestore.rules` y cuáles (escritos, no
   publicados); **la lista exacta de ficheros que tocará la tarea 03 y los tests que escribirá**; y las alternativas
   descartadas con su porqué.
3. Las decisiones técnicas se toman aquí y se explican (regla de Juan Luis). Solo lo que sea de fondo para él (por ejemplo,
   si un pendiente tiene que ver su nota de 1.º) va como **pregunta** al final del documento y en el mensaje de cierre;
   la 03 hace lo demás sin esperar.
4. `salidas/02-diseno-curso/ENTREGA.md` (resumen de una pantalla) y marcador `ENTREGA.md.ok-<sid>`.

## Datos de entrada (solo lectura)
- El código de `practicas/_comun/`, `src/`, `firestore.rules`; `docs/`. La memoria del proyecto no: lo que haga falta saber está en `docs/` y en `CLAUDE.md`.

## Salida esperada
`docs/diseno-curso-2eso.md`; `salidas/02-diseno-curso/ENTREGA.md` y su marcador.

## Cómo saber que ha terminado
El documento con las nueve partes del punto 2 y la lista de ficheros de la 03; `ENTREGA.md`.

## Al terminar
`npm test` en verde (**mira su código de salida**) si has tocado código o tests; `hechos/terminadas/02--<sid>.md` con la
duración real y el hash del commit; `CERRADA` en tu reclamo; tablón regenerado; un commit con rutas explícitas y
`git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Dile a Juan Luis lo que
necesite saber (preguntas de fondo, si las hay), la foto del momento y las frases de las LIBRES. Si paras:
`hechos/fallos/02--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Trampas conocidas
- `<2º>` (ver `proyecto.md`) está en iCloud con espacios y tildes: comillas siempre. Es solo lectura para esta tarea.
- `docs/decisiones-motor.md` explica por qué el motor es como es: no se propone rehacer lo que ya decidió.

## Prohibido
- Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore o escribir en Firestore de producción; bucles de lectura contra Firestore (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
