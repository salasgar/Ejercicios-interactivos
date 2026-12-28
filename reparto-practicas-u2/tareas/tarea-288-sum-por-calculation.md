# Tarea 288 · «Sum» solo para las sumas, en las quince prácticas en inglés

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Precondición: 287 · Disparo: automático
Espera: 287
Prioridad: baja
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/288-sum-por-calculation/` (`ENTREGA.md` y su marcador)
Ficheros que toca: los textos en inglés de `parentesis-enteros`, `jerarquia-enteros`, `coloca-enteros`, `signos-producto`, `dos-signos`, `leelo3`, `leelo4`, `suma-resta`, `coloca-decimales`, `constructor`, `exponente`, `expresion`, `jerarquia`, `errores` y `errores1`, con sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 288\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+120M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/288--$sid.md && git add $R/hechos/reclamos/288--$sid.md && git commit -m "PU2 288: reclamo" -- $R/hechos/reclamos/288--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^288--'
```
Con un reclamo vivo más antiguo de la 288, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
«Calculation» en general; «expression» cuando es una expresión («Expression A», «What is it worth?»); «sum», solo cuando de verdad es una suma. Búscalo con un script en todas las prácticas, por si hay más. Que dentro de cada práctica se use siempre la misma palabra.

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/288--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/288--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.

## Trampas conocidas
- (s-20261228T183223-231fcd92) La lista de quince prácticas salió de contar «sum» a secas: nueve solo tenían sumas de verdad
  («the sum of the digits», «square of a sum»…). Lo que manda es el español: «cuenta» → no es «sum»; «suma» → sí.
- En Chrome, los clics al azar no sacan corrección en los ejercicios de tocar signos (`parentesis-enteros` 1): pulsar
  «No lo sé» (`#no-lo-se`) pinta la explicación entera en todos. Y `pkill -f` con el nombre de un guion mata también a sus
  variantes («…-288.mjs» casó con «…-288-nolose.mjs»): matar por PID.
