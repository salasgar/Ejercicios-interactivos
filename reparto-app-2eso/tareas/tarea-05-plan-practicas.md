# Tarea 05 · Plan de las prácticas de 2.º y alta de sus fichas

Actualizado: 2026-12-30
Precondición: tareas 01, 02 y 04 LISTAS · Disparo: automático (el lanzador puede abrirla sola)
Espera: 01, 02, 04
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/05-plan-practicas/`
Ficheros que toca: `docs/practicas-2eso.md` (nuevo), `reparto-app-2eso/tareas/tarea-06-*.md` en adelante (nuevas), `reparto-app-2eso/proyecto.md` (solo se **añade** una sección al final), `reparto-app-2eso/_ESTADO.md`

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista
`$R/hechos/`. `git fetch origin && git status -sb`; `date -u`. Comprueba en el disco (`git fetch origin` antes) que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para sin reclamar. **Si lo que vas a tocar tiene cambios sin
comitear, es de otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 05\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/05--$sid.md && git add $R/hechos/reclamos/05--$sid.md && git commit -m "P2E 05: reclamo" -- $R/hechos/reclamos/05--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^05--'
```
Con un reclamo vivo más antiguo de la 05, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, **regenera `_ESTADO.md` entero** (filas contra `hechos/` y la hora real; banda de las fichas),
comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación.

## Objetivo
Con el inventario (01), el diseño del curso (02) y la revisión de los tipos (04), decidir qué prácticas tendrá 2.º y dar
de alta una ficha por práctica (o por pareja de prácticas cortas) en este reparto, para que el lanzador las vaya abriendo.
Esta sesión hace de coordinadora: no produce ninguna práctica.

## Qué hay que hacer
1. `docs/practicas-2eso.md`: la lista de prácticas, cada una con sus ids de `docs/inventario-2eso.tsv`, su interacción
   (tocar, arrastrar, construir, no solo tipo test), lo que reutiliza (prácticas de 1.º, tipos de septiembre según la 04,
   piezas de `practicas/_comun/`) y su orden. Primero las de los contenidos esenciales; que entre todas cubran todos los
   ids del inventario que se pueden practicar en la app. Sin semanas.
2. Una ficha por práctica, numeradas desde la 06, con el formato de las fichas 01-05 (cabecera con «Espera:», banda,
   duración de sesión, ficheros que toca —sin compartir ninguno entre dos fichas que puedan ir a la vez—, reclamo
   comiteado, reglas de contenido, tests, Chrome, «Prohibido»). Las prácticas quedan **ocultas** para los alumnos
   (lo que diga el diseño de la 02).
3. Añadir a `proyecto.md` una sección «Alta del <fecha>: tareas 06-NN» con el porqué del corte y el orden. Regenerar el tablón.
4. Comprobar con `python3 ~/.claude/lanzador/pendientes.py --reparto P2E` que ninguna ficha sale «SIN ENTENDER».
5. `salidas/05-plan-practicas/ENTREGA.md` (cuántas prácticas, cuántas fichas, cobertura) y marcador.

## Datos de entrada (solo lectura)
- `docs/inventario-2eso.*`, `docs/diseno-curso-2eso.md`, `docs/revision-tipos-2eso.md`, `docs/practicas-*.md` de 1.º, `practicas/`.

## Salida esperada
`docs/practicas-2eso.md`, las fichas nuevas, la sección añadida a `proyecto.md`, el tablón; `ENTREGA.md` y marcador.

## Cómo saber que ha terminado
Todas las fichas nuevas entendidas por `pendientes.py`; cobertura de los ids practicables completa en `docs/practicas-2eso.md`; `ENTREGA.md`.

## Al terminar
`npm test` en verde (**mira su código de salida**) si has tocado código o tests; `hechos/terminadas/05--<sid>.md` con la
duración real y el hash del commit; `CERRADA` en tu reclamo; tablón regenerado; un commit con rutas explícitas y
`git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Dile a Juan Luis lo que
necesite saber (preguntas de fondo, si las hay), la foto del momento y las frases de las LIBRES. Si paras:
`hechos/fallos/05--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Trampas conocidas
- `<2º>` (ver `proyecto.md`) está en iCloud con espacios y tildes: comillas siempre. Es solo lectura para esta tarea.
- `pendientes.py` lee la cabecera hasta el primer `##`: la línea «Espera:» tiene que estar ahí, una sola vez.

## Prohibido
- Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore o escribir en Firestore de producción; bucles de lectura contra Firestore (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
- Escribir el código de ninguna práctica (eso es de las fichas que das de alta). Reescribir lo que ya hay en `proyecto.md`.
