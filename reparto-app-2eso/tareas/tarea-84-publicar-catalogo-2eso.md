# Tarea 84 · Publicar en el catálogo las prácticas de 2.º revisadas (`disponible: true`)

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: las nueve revisiones LISTAS (75, 76, 77, 78, 79, 80, 81, 82, 83) · Disparo: automático (el lanzador puede abrirla sola)
Espera: 75, 76, 77, 78, 79, 80, 81, 82, 83
Duración esperada: 45 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/84-publicar-catalogo-2eso/`
Ficheros que toca: `practicas/_comun/catalogo.js` (solo el `disponible` de las filas de 2.º)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 84\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+90M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/84--$sid.md && git add $R/hechos/reclamos/84--$sid.md && git commit -m "P2E 84: reclamo" -- $R/hechos/reclamos/84--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^84--'
```
Con un reclamo vivo más antiguo de la 84, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/84--$sid.md`) al acabar cada paso grande.

## Objetivo
Poner `disponible: true` a las prácticas de 2.º que las revisiones 75-83 dejaron **APROBADAS** en su ENTREGA (y a las
reabiertas que hayan vuelto a cerrar y a pasar su revisión). Con 2.º apagado no lo ve ningún alumno (diseño, §6); sirve
para que Juan Luis las vea en `practicas/?curso=2` y para la activación (85).

## Qué hay que hacer
1. Lee las nueve ENTREGAs de revisión y `hechos/reabiertas/`: la lista de APROBADAS.
2. Cambia solo su `disponible`, en un commit. `npm test` en verde; `tests/practicas-cursos.test.js` sigue diciendo que 2.º
   está apagado.
3. Chrome: la portada sin código y con un código de 1.º, **igual** que antes; `?curso=2` sin código enseña las nueve
   unidades de 2.º con sus prácticas.
4. ENTREGA: cuántas, cuáles no y por qué.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/84-publicar-catalogo-2eso/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/84--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/84--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Encender `CURSOS[1].activo` (eso es la 85, con firma). Tocar filas de 1.º.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
