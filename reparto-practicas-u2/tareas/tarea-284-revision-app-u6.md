# Tarea 284 · Revisar los ejercicios de la unidad 6 (línea F de la mejora, repartida)

Actualizado: 2026-12-23 (alta de s-20261223T184212-a838d26f, por el «Sí a todo» de Juan Luis del 23-12-2026)
Precondición: ninguna · Disparo: automático
Espera: nada
Prioridad: baja
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/284-revision-app-u6/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `practicas/<slug>/` y `tests/practicas-<slug>.test.js` de estas prácticas, y ninguna más: traduce, valor-numerico, terminos-semejantes, es-solucion, transposicion, resuelve, parentesis-algebra, denominadores, problemas-ecuaciones, errores6, leelo6.
Puede ir a la vez que las otras dos de 284, 285 y 286: no comparten ficheros.

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`.
Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 284\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/284--$sid.md && git add $R/hechos/reclamos/284--$sid.md && git commit -m "PU2 284: reclamo" -- $R/hechos/reclamos/284--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^284--'
```
Con un reclamo vivo más antiguo de la 284, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
Sale en clase el 1-2: es la primera de las tres.
1. El procedimiento es el de `REVISION-APP.md` («Cómo se revisa una práctica» y «Lista de trabajo»), en
   `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/`: qué se mira, qué se arregla y qué solo se propone.
2. Práctica a práctica. Un commit por práctica arreglada, con rutas explícitas y `npm test` en verde (**mira su código de salida**).
3. De cada práctica, su fila de la tabla de `REVISION-APP.md` al acabarla: cambia **solo tu fila**, con un reemplazo exacto desde el shell (hay otras
   sesiones en la misma tabla), y comitéala en el repositorio de los apuntes con ruta explícita.
4. Lo que pida su decisión (diseño, qué se pregunta, gusto), a la ENTREGA y en una línea en «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md`.
5. Si no llegas a todas: `hechos/fallos/284--<sid>.md` con `parada por: sesión agotada`; la siguiente sigue por la primera fila `pendiente`.

## Trampas conocidas
- Chrome sin pantalla siempre en `try/finally` con `kill`, uno cada vez, y con **perfil y puerto propios** (`--user-data-dir` en tu carpeta temporal, no el
  8000 ni el 9222 por defecto): puede haber otras dos revisiones en marcha. Al final, comprobar que no queda ninguno **tuyo**. Capturas en `/tmp/revision-app/u6/`.
- Con la máquina muy cargada, Chrome no arranca (21-12, carga 20): espera y reintenta, no lo des por fallo de la app.
- Un fallo de `practicas/_comun/` afecta a todas: no se toca aquí; se anota en la ENTREGA.
- (284, 23-12) El primer `Page.navigate` de cada pasada da `ERR_CONNECTION_RESET` con `python3 -m http.server`: es el servidor, no la app.
- (284, 23-12) El feedback no está en el ítem sino en `practica.js`/`textos.js`/`ayuda.js`: para leerlo de todas las respuestas, importar
  `practica.js` en Node con `base.js` cambiado por un stub (`module.register` con un `resolve` propio) o copiarlo a `/tmp` con imports
  absolutos y exportar sus funciones internas (`/tmp/revision-app/u6/exponer.mjs`).
- (284, 23-12) Un test viejo puede pedir justo lo que se quiere quitar (el de la 191 en `transposicion`): se adapta conservando su intención.

## Al terminar
`npm test` sin fallos y todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/284--<sid>.md` con la duración real; `CERRADA`; tablón; un
commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`); foto del momento.

## Prohibido
- Las «Caza el error» (`errores6`, `errores7`, `errores8`): solo se anota lo que se vea (las revisa Juan Luis), salvo un fallo de pantalla.
- Cambiar qué pide un ejercicio, su objetivo de puntos, su orden o `disponible`. Nombres de alumnos en ningún sitio: el repositorio es público.
- `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
