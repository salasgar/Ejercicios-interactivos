# Tarea 286 · Revisar los ejercicios de la unidad 8 (línea F de la mejora, repartida)

Actualizado: 2026-12-23 (alta de s-20261223T184212-a838d26f, por el «Sí a todo» de Juan Luis del 23-12-2026)
Precondición: ninguna · Disparo: automático
Espera: nada
Prioridad: baja
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/286-revision-app-u8/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `practicas/<slug>/` y `tests/practicas-<slug>.test.js` de estas prácticas, y ninguna más: clasifica-angulo, angulo-que-falta, unidades-superficie, perimetro-o-area, hipotenusa-o-cateto, pitagoras-figura, nombra-poligono, nombre-mas-preciso, elementos-circunferencia, que-movimiento, errores8.
Puede ir a la vez que las otras dos de 284, 285 y 286: no comparten ficheros.

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`.
Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 286\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/286--$sid.md && git add $R/hechos/reclamos/286--$sid.md && git commit -m "PU2 286: reclamo" -- $R/hechos/reclamos/286--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^286--'
```
Con un reclamo vivo más antiguo de la 286, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
Los alumnos aún no la ven (`disponible: false`): eso no se cambia. `cuenta-ejes` y `leelo8` ya están revisadas.
1. El procedimiento es el de `REVISION-APP.md` («Cómo se revisa una práctica» y «Lista de trabajo»), en
   `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/`: qué se mira, qué se arregla y qué solo se propone.
2. Práctica a práctica. Un commit por práctica arreglada, con rutas explícitas y `npm test` en verde (**mira su código de salida**).
3. De cada práctica, su fila de la tabla de `REVISION-APP.md` al acabarla: cambia **solo tu fila**, con un reemplazo exacto desde el shell (hay otras
   sesiones en la misma tabla), y comitéala en el repositorio de los apuntes con ruta explícita.
4. Lo que pida su decisión (diseño, qué se pregunta, gusto), a la ENTREGA y en una línea en «Esperan tu sí» de `comun/MEJORA-FIN-DE-SEMANA.md`.
5. Si no llegas a todas: `hechos/fallos/286--<sid>.md` con `parada por: sesión agotada`; la siguiente sigue por la primera fila `pendiente`.

## Trampas conocidas
- Chrome sin pantalla siempre en `try/finally` con `kill`, uno cada vez, y con **perfil y puerto propios** (`--user-data-dir` en tu carpeta temporal, no el
  8000 ni el 9222 por defecto): puede haber otras dos revisiones en marcha. Al final, comprobar que no queda ninguno **tuyo**. Capturas en `/tmp/revision-app/u8/`.
- Con la máquina muy cargada, Chrome no arranca (21-12, carga 20): espera y reintenta, no lo des por fallo de la app.
- Un fallo de `practicas/_comun/` afecta a todas: no se toca aquí; se anota en la ENTREGA.
- (286, 23-12) Dos Chrome con el mismo puerto de depuración se cruzan: el script se conecta al de otra sesión y las capturas
  salen de otra práctica. Puerto propio **por cada ejecución** (`PUERTO=…`), no solo por sesión.
- (286, 23-12) El `http.server` local corta conexiones (`ERR_CONNECTION_RESET`) y la primera carga se queda en «Cargando…»:
  repetir esa pasada, no es un fallo de la app. Y mirar que `index.html` enlace el `estilos.css` de la práctica: dos no lo hacían.
- Duración real de la 286: ≈ 37 min (estimada 90).

## Al terminar
`npm test` sin fallos y todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/286--<sid>.md` con la duración real; `CERRADA`; tablón; un
commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`); foto del momento.

## Prohibido
- Las «Caza el error» (`errores6`, `errores7`, `errores8`): solo se anota lo que se vea (las revisa Juan Luis), salvo un fallo de pantalla.
- Cambiar qué pide un ejercicio, su objetivo de puntos, su orden o `disponible`. Nombres de alumnos en ningún sitio: el repositorio es público.
- `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
