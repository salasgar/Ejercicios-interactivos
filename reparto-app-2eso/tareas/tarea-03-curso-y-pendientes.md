# Tarea 03 · Implementar el curso en la app y los pendientes de 1.º

Actualizado: 2026-12-30
Precondición: tarea 02 LISTA (su diseño dice qué se toca) · Disparo: automático (el lanzador puede abrirla sola)
Espera: 02
Duración esperada: 120 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/03-curso-y-pendientes/`
Ficheros que toca: **los que fije la lista de `docs/diseno-curso-2eso.md`** (tarea 02), más sus tests en `tests/`. Si esa lista nombra un fichero que otra tarea viva de PU2 tenga reclamado, se espera a que cierre.

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista
`$R/hechos/`. `git fetch origin && git status -sb`; `date -u`. Comprueba en el disco (`git fetch origin` antes) que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para sin reclamar. **Si lo que vas a tocar tiene cambios sin
comitear, es de otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 03\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+240M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/03--$sid.md && git add $R/hechos/reclamos/03--$sid.md && git commit -m "P2E 03: reclamo" -- $R/hechos/reclamos/03--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^03--'
```
Con un reclamo vivo más antiguo de la 03, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, **regenera `_ESTADO.md` entero** (filas contra `hechos/` y la hora real; banda de las fichas),
comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación.

## Objetivo
Aplicar el diseño de la tarea 02: la app distingue 1.º y 2.º y permite asignar prácticas de 1.º a alumnos de 2.º
pendientes, con todo lo de 2.º oculto para los alumnos hasta que Juan Luis diga.

## Qué hay que hacer
1. Leer `docs/diseno-curso-2eso.md` y su `ENTREGA.md`. Antes de tocar un fichero: `git diff --quiet -- <ruta>` y que
   ningún reclamo vivo de `reparto-practicas-u2/hechos/reclamos/` lo tenga en sus «Ficheros que toca».
2. Tests primero: uno que falle sin el cambio por cada comportamiento nuevo, y uno que demuestre que un alumno o grupo
   sin curso se comporta exactamente como hoy.
3. El cambio, con lo de 2.º desactivado para los alumnos (la marca que diga el diseño). Si hacen falta reglas de Firestore
   nuevas, se dejan escritas en `firestore.rules` **solo si son compatibles con las publicadas**; si no, en
   `docs/diseno-curso-2eso.md` como pendiente de publicar con Juan Luis, y la función que las necesita, apagada.
4. Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con perfil y puerto propios, `try/finally` y
   `kill`: una práctica de 1.º con un código de 1.º sigue igual; el panel sigue igual.
5. `salidas/03-curso-y-pendientes/ENTREGA.md` (qué se ha hecho, cómo se activa lo de 2.º, qué queda para cuando se
   publiquen reglas) y marcador.

## Datos de entrada (solo lectura)
- `docs/diseno-curso-2eso.md` y `salidas/02-diseno-curso/ENTREGA.md`; el código que nombren.

## Salida esperada
El código y los tests de la lista del diseño; `salidas/03-curso-y-pendientes/ENTREGA.md` y su marcador.

## Cómo saber que ha terminado
`npm test` en verde con los tests nuevos; la comprobación en Chrome hecha; nada visible para los alumnos; `ENTREGA.md`.

## Al terminar
`npm test` en verde (**mira su código de salida**) si has tocado código o tests; `hechos/terminadas/03--<sid>.md` con la
duración real y el hash del commit; `CERRADA` en tu reclamo; tablón regenerado; un commit con rutas explícitas y
`git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Dile a Juan Luis lo que
necesite saber (preguntas de fondo, si las hay), la foto del momento y las frases de las LIBRES. Si paras:
`hechos/fallos/03--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Trampas conocidas
- `<2º>` (ver `proyecto.md`) está en iCloud con espacios y tildes: comillas siempre. Es solo lectura para esta tarea.
- Lo que llega a `main` se publica en GitHub Pages: un fallo en la base lo ven todos los alumnos de 1.º al momento.

## Prohibido
- Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore o escribir en Firestore de producción; bucles de lectura contra Firestore (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
- Activar lo de 2.º para los alumnos. Tocar ficheros que no estén en la lista del diseño.
