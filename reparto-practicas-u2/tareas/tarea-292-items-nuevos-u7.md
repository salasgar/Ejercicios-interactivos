# Tarea 292 · Dos ítems nuevos de la U7: el reparto al revés y el total desde el complementario

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Precondición: 290 · Disparo: automático
Espera: 290
Prioridad: media
Plazo: 2027-02-26 20:00
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/292-items-nuevos-u7/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `repartos` y `que-porcentaje`, con sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 292\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/292--$sid.md && git add $R/hechos/reclamos/292--$sid.md && git commit -m "PU2 292: reclamo" -- $R/hechos/reclamos/292--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^292--'
```
Con un reclamo vivo más antiguo de la 292, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
En `repartos`, ej. 2, el reparto al revés (U7-2A-06); en `que-porcentaje`, ej. 2, el total desde el complementario (U7-3A-03). Cotas y errores: `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/IDEAS-DE-LA-WEB.md`, «Notas de entrada para la app».

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/292--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/292--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Trampas conocidas
- (s-20261228T212112-f95da2f1) Un ítem difícil que sale «desde el tercer acierto, uno de cada tres» no puede pasar por
  el `sinReservados` de fuera si muchos de sus casos están reservados: cada reintento vuelve a echar la moneda y la
  proporción baja (del 33 % al 28 % en `que-porcentaje`). Se repite dentro de su propio generador.
- Quitados los casos del papel, la clase de 22 y la de 25 se quedan sin ninguna pareja del complementario.
- En Chrome, los ítems nuevos solo salen tras tres aciertos: el script tiene que acertar leyendo el enunciado
  (`hechos/notas/s-20261228T212112-f95da2f1-clics-292.mjs`); «€22.00.» lleva el punto final de la frase.
- `registro.js` y `docs/practicas-unidad7.md` no están en «Ficheros que toca», pero el test de destrezas exige que
  coincidan con las prácticas: se ponen al día los dos (como la 291).

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.
