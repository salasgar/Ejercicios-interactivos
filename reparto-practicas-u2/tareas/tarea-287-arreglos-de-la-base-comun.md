# Tarea 287 · Arreglos en la base común de la app

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Precondición: sin cambios git: practicas/_comun/* · Disparo: automático
Espera: sin cambios git: practicas/_comun/*
Prioridad: media
Plazo: 2027-01-24 20:00
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/287-arreglos-de-la-base-comun/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `practicas/_comun/` (proporcion.js, geometria.js, aritmetica.js y lo que pinta el dinero y el feedback) y el `index.html` de `problemas-proporcion`, con sus tests

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 287\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/287--$sid.md && git add $R/hechos/reclamos/287--$sid.md && git commit -m "PU2 287: reclamo" -- $R/hechos/reclamos/287--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^287--'
```
Con un reclamo vivo más antiguo de la 287, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
1. El «€» no se queda solo en la línea siguiente: espacio duro entre el número y el «€» en toda la app.
2. Al acertar no sale «¡Bien! Correcto: …» / «Correct! Correct: …»: una sola vez.
3. El criterio del 11 con números de tres cifras no dice «las de lugar par suman 2» de una sola cifra (`criterio`, `aritmetica.js`).
4. `proporcion.js`: singular con 1 («1 kg de fresas cuesta») y raciones creíbles en la tortilla (ni 12 huevos para 3 ni 2 para 12).
5. `geometria.js`: la escalera, con lo alto al menos 2,5 veces el pie. Con ternas exactas solo salen siete: si se repiten demasiado, otro contexto además.
6. `problemas-proporcion`: falta el `<link>` a su `estilos.css`.

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).
- Hay otra sesión con cambios vivos en `practicas/_comun/` (26-12): por eso la espera. La batería entera de tests, no solo los de una práctica.

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/287--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/287--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.

## Trampas conocidas
- (s-20261227T121839-9e4f189d) Entre el número y la unidad (`1 kg`) la app ya pone un espacio duro: una búsqueda con espacio normal en un test no encuentra nada y da el test por bueno. Usar `\s`.
- Las plantillas en inglés tienen «How much do {c} cost?»: una regla general «{k} cost → costs» lo convierte en «How much do 1 kg costs?». La general no actúa detrás de «do».
- Un fichero de test nuevo no entra con `git commit -- ruta` (no está en el índice): `git add ruta && git commit -- rutas`.
- La cota de la tortilla sola (1-2 huevos por persona) deja un 79 % de «N huevos para N personas»: cuenta siempre el espacio entero de casos, no solo los extremos.

## Duración real
≈ 23 min de reloj (abierto 12:18Z, cerrada 12:41Z del 27-12); estimada 90 min.

