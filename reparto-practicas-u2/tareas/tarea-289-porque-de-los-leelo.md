# Tarea 289 · El porqué de los «Léelo en inglés», igual en toda la familia

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Precondición: 288 · Disparo: automático
Espera: 288
Prioridad: baja
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/289-porque-de-los-leelo/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `leelo`, `leelo1` a `leelo8` (las que existan), con sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 289\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+120M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/289--$sid.md && git add $R/hechos/reclamos/289--$sid.md && git commit -m "PU2 289: reclamo" -- $R/hechos/reclamos/289--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^289--'
```
Con un reclamo vivo más antiguo de la 289, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
1. El porqué de cada distractor, siempre en segunda persona: «has leído…» / «you read…». Nada de tercera persona sin sujeto.
2. Sin ejemplos fijos que no sean los del ítem («3x − 2 no es 2 − 3x»).
3. `leelo4`, «¿Qué pide?»: el dinero, como mucho 300 €, y lo gastado, 250 € como tope, como en `fraccion-de`.

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/289--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/289--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.

## Trampas conocidas
- (s-20261228T194111-9ca087b3) Los nombres de error de `_comun` (`ERRORES_TIPICOS`) no se tocan: la segunda persona se pone al pintar, con `enSegunda` de cada `logica.js`, no en el catálogo.
- (s-20261228T194111-9ca087b3) En Chrome, el emparejar de `leelo4` solo saca un par de contrarios en algunos ítems: hacen falta unos 40 intentos (`CASOS=leelo4:1 INTENTOS=40 BUSCA='contrari|opposite'` con el script de clics). Y el primer caso de cada pasada lo corta el servidor local al arrancar (`ERR_CONNECTION_RESET`): pon uno de calentamiento delante.
