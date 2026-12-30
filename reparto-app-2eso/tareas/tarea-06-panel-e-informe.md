# Tarea 06 · Bloque B del curso: el panel y el informe por vista

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 03 LISTA · Disparo: automático (el lanzador puede abrirla sola)
Espera: 03
Duración esperada: 120 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/06-panel-e-informe/`
Ficheros que toca: `src/firebase.js`, `practicas/profesor.html`, `practicas/profesor.js`, `practicas/profesor-tareas.js`, `practicas/profesor-hoy.js`, `herramientas/informe-actividad.mjs` y sus tests (`tests/practicas-editor.test.js`, `tests/practicas-resultados.test.js` o `tests/practicas-hoy-tiempos.test.js`, ampliados)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 06\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+240M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/06--$sid.md && git add $R/hechos/reclamos/06--$sid.md && git commit -m "P2E 06: reclamo" -- $R/hechos/reclamos/06--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^06--'
```
Con un reclamo vivo más antiguo de la 06, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/06--$sid.md`) al acabar cada paso grande.

## Objetivo
El **bloque B** de `docs/diseno-curso-2eso.md` (§9 y §10, «Bloque B: panel e informe»), que la 03 dejó para una tarea
propia (`hechos/notas/s-20261230T173524-879d8786.md`: léela entera, trae la ficha propuesta y las trampas). El panel
lo usa Juan Luis cada día con 1.º: **sin `?previa=2` y con 2.º apagado tiene que ser exactamente el de hoy.**

## Qué hay que hacer
Lo del §10, bloque B, con las funciones ya hechas y probadas de `practicas/_comun/cursos.js` (`VISTAS`, `vistaPorId`,
`alumnoEnVista`, `unidadesDeVista`, `tareaEnVista`, `practicasDeVista`, `marcaDelCodigo`): usarlas, no duplicarlas.
- `src/firebase.js`: `crearCodigos(lista, { curso })` (sin el campo si es 1) y `cambiarMarcaCurso(codigo, { curso, pendientes })`.
- Panel: selector de vista (1.º, 2.º, Pendientes de 1.º) solo con 2.º activo o `?previa=2` (con el aviso «2.º en
  preparación: los alumnos no lo ven»); en «Mis alumnos», columnas Curso y Pendiente de 1.º, curso al generar y cambio en
  bloque; resultados, retrasos, «Qué falla más», «Asignar tareas», «Hoy» y CSV filtrados por la vista;
  `tareasPorUnidad(config, vista)`, ejercicios ofrecidos por curso y plantilla por curso (en 2.º, desactivada).
- `herramientas/informe-actividad.mjs --vista 1|2|p1` (por defecto 1: lo de hoy).
- Las escrituras de curso fallan con «permiso denegado» hasta que Juan Luis publique las reglas: frase clara (§8).

## Tests y Chrome
Los del §10 («Tests que escribe», filas del bloque B): `tareasPorUnidad(config)` sin vista igual que hoy; vista `2` con
las nueve de 2.º; `p1` con la 20; filas y columnas por vista; un pendiente sale en `2` y en `p1`, nunca en `1`;
`tareaVigente` por vista. **Antes y después en Chrome** (como la 03): el panel con las cuentas de prueba A y B
(memoria: «Cuentas de prueba A y B»), sin `?previa=2` **igual** que antes del cambio (texto y secciones, 375 y 1280 px);
con `?previa=2`, el selector y las vistas. Un código con `curso: 2` escrito antes de tiempo **no desaparece** de la vista
de 1.º mientras 2.º esté apagado.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/06-panel-e-informe/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/06--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/06--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Cambiar lo que ve Juan Luis en el panel sin `?previa=2`. Publicar las reglas. Tocar `catalogo.js`, `cursos.js` o las prácticas.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
