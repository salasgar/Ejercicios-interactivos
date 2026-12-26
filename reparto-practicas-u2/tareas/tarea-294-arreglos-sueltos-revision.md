# Tarea 294 · Cuatro arreglos sueltos de la revisión de la app: `semaforo`, `jerarquia-enteros` y `razones`

Actualizado: 2026-12-26 (alta pedida por Juan Luis el 26-12-2026: lo «anotado» de la revisión de la línea F que no cambia el diseño y no recoge ninguna de las 287-293)
Precondición: 288 · Disparo: automático
Espera: 288
Prioridad: media
Plazo: 2027-02-14 20:00
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/294-arreglos-sueltos-revision/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `semaforo`, `jerarquia-enteros` y `razones`, con sus tests (la 288 toca antes los textos en inglés de `jerarquia-enteros`: por eso la espera)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 294\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/294--$sid.md && git add $R/hechos/reclamos/294--$sid.md && git commit -m "PU2 294: reclamo" -- $R/hechos/reclamos/294--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^294--'
```
Con un reclamo vivo más antiguo de la 294, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
Un commit por práctica. El porqué de cada punto, en la fila de la práctica de
`~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.
1. `semaforo`, ej. 3: la trampa sale siempre de cinco números (12, 36, 60, 84, 108) y se repite enseguida. Más números con
   la misma trampa, generados y no escritos a mano, comprobando con un script que cada uno la cumple.
2. `jerarquia-enteros`: en «−5² + 2», quien toca la potencia y elige −25 recibe «Una base positiva da siempre un resultado
   positivo», que es verdad pero no es su error. Que reciba el feedback de `menos-en-la-base`, que la práctica ya tiene
   redactado y hoy solo usa como trampa del resultado final. Busca si el mismo caso sale en otras prácticas con potencias
   de enteros y anótalo en `ENTREGA.md` (sin tocarlas).
3. `razones`, ej. 2: el m.c.d. llega a primos como 31 o 47 («93 mL de zumo y 217 mL de agua»), imposibles de encontrar en
   1.º. Que el factor común se pueda sacar con los criterios del curso: sin primos mayores que 11, contado con un script
   sobre 20 000 ítems. Mantén las cotas de realismo que puso la revisión (clase de 30 como mucho, receta).
4. `razones`, ej. 3: el feedback de «un término desviado» dice «Un solo término cambia en 1» y no dice cuál. Que lo diga,
   con los números del ítem.
Al acabar cada práctica, su fila de `REVISION-APP.md` pasa de «anotado» a «arreglado» con el commit (es un fichero del
repositorio de los apuntes: commit allí, con ruta explícita).

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).
- Si no llegas a todas, `parada por: sesión agotada`, y la siguiente sigue por la primera sin hacer.

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/294--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/294--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.
