# Tarea 86 · Temporización de 2.º en la app: semanas, fechas de las unidades y plantilla de tareas

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 84 LISTA y la temporización de 2.º decidida por Juan Luis con el departamento · Disparo: automático (el lanzador puede abrirla sola)
Espera: 84, Juan Luis: temporización de 2.º decidida
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/86-temporizacion-2eso/`
Ficheros que toca: `docs/inventario-2eso.tsv` (columna `semana` nueva, al final), `docs/inventario-2eso.md`, `practicas/_comun/catalogo.js` (`numero` y `desde` de `UNIDADES_2`), `practicas/_comun/tareas.js` o el fichero de la plantilla (`TAREAS_2`), y sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 86\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/86--$sid.md && git add $R/hechos/reclamos/86--$sid.md && git commit -m "P2E 86: reclamo" -- $R/hechos/reclamos/86--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^86--'
```
Con un reclamo vivo más antiguo de la 86, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/86--$sid.md`) al acabar cada paso grande.

## Objetivo
Cuando Juan Luis diga la temporización de 2.º (la consensúa con el departamento; se quita «Juan Luis: …» de la línea
«Espera:» cuando la diga), colocar en semanas lo que hoy no tiene semana: la columna `semana` del inventario (sin
cambiar ningún id), el `numero` y el `desde` de cada unidad de `UNIDADES_2` (diseño, §3.1) y la plantilla de tareas
semanales de 2.º (`TAREAS_2`, diseño §3.3), con las prácticas de `docs/practicas-2eso.md` en la semana de sus destrezas.

## Qué hay que hacer
1. La temporización, donde la haya dejado Juan Luis (pregúntale la ruta si no está en `proyecto.md`).
2. `semana` en el TSV, `numero` y `desde` en `UNIDADES_2`, `TAREAS_2` como `TAREAS` de 1.º (ids libres, sin pisar las de 1.º).
3. Tests: `tests/inventario-2eso.test.js` y `tests/practicas-cursos.test.js` ampliados (semanas dentro del curso, el
   orden de las unidades casa con los requisitos entre temas: FUN-01 antes de SIS-09 y de GEO-24).
4. Chrome: `?curso=2` sin código enseña las unidades en su orden y con sus fechas.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/86-temporizacion-2eso/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/86--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/86--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Renumerar un id del inventario. Encender 2.º.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
