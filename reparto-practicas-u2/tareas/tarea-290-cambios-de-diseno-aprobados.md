# Tarea 290 · Cambios de diseño aprobados en doce ejercicios

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Precondición: 289 · Disparo: automático
Espera: 289
Prioridad: media
Plazo: 2027-02-14 20:00
Duración esperada: 150 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/290-cambios-de-diseno-aprobados/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `situaciones`, `combinadas-fracciones`, `signos-producto`, `potencias-enteros`, `imposibles`, `propiedades`, `compara-decimales`, `repartos`, `perimetro-o-area`, `ortografia`, `ortografia-textos` y `ortografia-puntuacion`, con sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 290\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+300M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/290--$sid.md && git add $R/hechos/reclamos/290--$sid.md && git commit -m "PU2 290: reclamo" -- $R/hechos/reclamos/290--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^290--'
```
Con un reclamo vivo más antiguo de la 290, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
Un commit por práctica, en este orden:
1. `situaciones`, ej. 3: cada ítem pide una de las dos cosas (el resultado o la frase), al azar.
2. `combinadas-fracciones`, ej. 3: letra algo menor en las líneas largas por debajo de 420 px, para que el «=» no se quede solo.
3. `signos-producto`, ej. 3, y `potencias-enteros`, ej. 1: sin paréntesis en el primer factor negativo.
4. `imposibles`, ej. 2: las dos multiplicaciones sin el resultado (o solo una hecha), para que compruebe el alumno.
5. `propiedades`, ej. 2: campo para escribir el exponente (`campoNumero`) en vez de 28 toques al «+».
6. `compara-decimales`, ej. 1, caso «ceros»: casi siempre la misma cifra (2,05 y 2,5).
7. `repartos`, ej. 3: «Ese reparto se ha hecho sumando…», porque el alumno solo lo juzga.
8. `perimetro-o-area`, ej. 3: rótulo neutro, «Resultado».
9. `ortografia`, ej. 11: «Lo que más me gusta de las Matemáticas es resolver problemas». `ortografia-textos`, ej. 4: «No te olvides del carné». `ortografia-puntuacion`, ej. 4: en el motivo, «y faltan la mayúscula y los signos».

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).
- Si no llegas a todas, `parada por: sesión agotada`, y la siguiente sigue por la primera sin hacer.

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/290--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/290--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.
