# Tarea 293 · Dos ejercicios nuevos de la U8: ¿se puede construir el triángulo?, y ¿llega?, ¿cabe?

Actualizado: 2026-12-26 (alta de s-20261226T200806-9434c669, por el «Te doy el sí a todas las propuestas» de Juan Luis del 26-12-2026)
Actualizado: 2026-12-30 (coordinadora s-20261230T091356-1df0b22e, con el sí de Juan Luis: ya no espera a la 277, sino a la 295, y va **antes** de publicar las dos prácticas que toca, que es la 296; plazo, del 20-4 al 10-4)
Precondición: 287 y 295 LISTAS (la 295 comparte `catalogo.js`) · Disparo: automático
Espera: 287, 295
Prioridad: baja
Plazo: 2027-04-10 20:00
Duración esperada: 120 min (tiempo de sesión) · Banda de modelo: ALTO (Opus 5.5, esfuerzo Alto) · Encadenable con: 296
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/293-ejercicios-nuevos-u8/` (`ENTREGA.md` y su marcador)
Ficheros que toca: `nombre-mas-preciso` y `hipotenusa-o-cateto`, con sus tests; `practicas/_comun/catalogo.js` (solo `nEjercicios` de esas dos, si cambia) y sus filas de `docs/practicas-unidad8.md` y de `DESTREZAS` en `practicas/_comun/registro.js`

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-practicas-u2`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`. **Si lo que vas a tocar tiene cambios sin comitear, es de
otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 293\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+240M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/293--$sid.md && git add $R/hechos/reclamos/293--$sid.md && git commit -m "PU2 293: reclamo" -- $R/hechos/reclamos/293--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^293--'
```
Con un reclamo vivo más antiguo de la 293, `CEDIDA` en el tuyo y para. Si ganas, tablón al día y sigue hasta cerrar o soltar.

## Qué hay que hacer
D8.9 y D8.7 de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/IDEAS-DE-LA-WEB.md`, «Notas de entrada para la app»: cotas, reparto (un tercio de cada caso) y errores con nombre. Va **antes** de la 296, que revisa, coteja con el papel y publica estas dos prácticas ya con lo nuevo: deja en la ENTREGA qué ejercicios e ítems son nuevos, sus cotas y sus errores con nombre.

El porqué de cada punto está en «Esperan tu sí» de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/MEJORA-FIN-DE-SEMANA.md` y en la fila de cada práctica de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/comun/REVISION-APP.md`.

## Reglas
- Un test que falle sin el cambio; `npm test` en verde (**mira su código de salida**). Realismo de **todos** los números que pueda sacar el generador, contados con un script.
- Mirarlo en Chrome sin pantalla a 375 y 1280 px, en español y en inglés, con `try/finally` y `kill`, y con perfil y puerto propios.
- Lo que los alumnos ya tienen hecho no se pierde: ids de ejercicio, puntos y progreso guardado no cambian. Una sola pregunta por respuesta (regla 10 de `proyecto.md`).

## Al terminar
Todo subido; `ENTREGA.md` y marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/293--<sid>.md` con la duración real; `CERRADA`; tablón; un commit con rutas explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`,
nunca `--autostash`); foto del momento. Si paras: `hechos/fallos/293--<sid>.md` con `parada por: …` y `ABANDONADA`.

## Prohibido
Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`. Cambiar `disponible`.

## Trampas conocidas
- (s-20261230T165448-4475e65a) Las cotas de la nota D8.7 (7 escaleras, 25 cajas) usaban ternas que no son del acta (12-35-37, 9-40-41) y diagonales que el acta no admite: con el acta y la escalera de la 287 quedan 2 escaleras libres (la de 2,5 m es del papel) y 7 cajas. Manda el acta.
- (ídem) `trianguloLados` no dibuja un triángulo con un ángulo a menos de 5° de 90° (5-6-8 tiene 87°): los ejemplos fijos con figura, comprobados.
- (ídem) Un test que busque «NaN» sin distinguir mayúsculas en un HTML con SVG falla por «dominant-baseline»: mirar el texto sin las figuras.
- (ídem) `tests/practicas-comun.test.js` fija el número de ejercicios de cada práctica y el total de la U8: un ejercicio nuevo lo cambia.
