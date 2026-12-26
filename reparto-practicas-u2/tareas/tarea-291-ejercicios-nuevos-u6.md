# Tarea 291 · Tres ejercicios nuevos de la U6: cuántas soluciones, cerillas y dos clases de cosas

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Precondición: ninguna · Disparo: automático
Espera: nada
Prioridad: alta
Plazo: 2027-01-31 20:00
Duración esperada: 150 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/291-ejercicios-nuevos-u6/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `resuelve`, `valor-numerico` y `problemas-ecuaciones`, con sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 291\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+300M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/291--$sid.md && git add $R/hechos/reclamos/291--$sid.md && git commit -m "PU2 291: reclamo" -- $R/hechos/reclamos/291--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^291--'
```
Con un reclamo vivo más antiguo de la 291, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
D6.9 «¿Cuántas soluciones?» (en `resuelve`), D6.4 «Cerillas» (en `valor-numerico` y `problemas-ecuaciones`) y D6.11 «Dos clases de cosas» (en `problemas-ecuaciones`), en ese orden. Cotas, reparto de ítems y errores con nombre: `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/IDEAS-DE-LA-WEB.md`,
«Notas de entrada para la app». La unidad empieza el lun 1-2. Al añadir un ejercicio a una práctica con tareas ya creadas, comprueba que el objetivo de puntos y las tareas programadas no cambian. ≥ 8 ítems distintos por ejercicio.

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/291--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/291--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.

## Trampas conocidas
- (s-20261226T230718-3c9e6a42) Un ejercicio nuevo obliga a tocar fuera de las tres carpetas: `nEjercicios` en `_comun/catalogo.js` (y el total de la U6 en `practicas-comun.test.js`) y, si cubre destrezas, `_comun/registro.js` a la vez que el §7 de `docs/practicas-unidad6.md` (el test los compara).
- En zsh, `git commit -- $F` con una variable de texto no se parte en rutas: usar una lista, `F=(a b c)`.
- El servidor local de los clics tarda en arrancar: la primera página falla con `ERR_CONNECTION_RESET` si no se espera.

## Duración real
≈ 30 min de reloj (abierto 23:07Z, cerrada 23:36Z del 26-12), con el contexto ya leído; estimada 150 min.
