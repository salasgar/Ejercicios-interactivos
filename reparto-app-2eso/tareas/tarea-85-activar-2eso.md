# Tarea 85 · Activar 2.º para los alumnos (septiembre de 2027)

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 06 y 84 LISTAS, firma F1 de `autorizaciones.md` y las reglas de Firestore publicadas por Juan Luis · Disparo: MANUAL (sesión atendida, con Juan Luis delante)
Espera: 06, 84, firma F1, Juan Luis: reglas de Firestore publicadas
Duración esperada: 120 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/85-activar-2eso/`
Ficheros que toca: `practicas/_comun/catalogo.js` (`CURSOS[1].activo`), `tests/practicas-cursos.test.js` (el test del interruptor), `docs/practicas-guia-profesor.md` (apartado de cursos y pendientes)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 85\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+240M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/85--$sid.md && git add $R/hechos/reclamos/85--$sid.md && git commit -m "P2E 85: reclamo" -- $R/hechos/reclamos/85--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^85--'
```
Con un reclamo vivo más antiguo de la 85, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/85--$sid.md`) al acabar cada paso grande.

## Objetivo
Lo que el diseño llama «encenderlo» (`docs/diseno-curso-2eso.md`, §6): que los alumnos marcados de 2.º vean lo suyo.
**Necesita la firma F1** de `reparto-app-2eso/autorizaciones.md` y que Juan Luis haya publicado las reglas
(`herramientas/probar-reglas.mjs` en verde con las comprobaciones de «Códigos de los alumnos»).

## Qué hay que hacer
1. Comprobar la firma y las reglas (`node herramientas/probar-reglas.mjs`); si falta algo, parar sin tocar nada.
2. `CURSOS[1].activo = true` y el test del interruptor cambiado **en el mismo commit**.
3. La guía del profesor (`docs/practicas-guia-profesor.md`): cómo se marca el curso y los pendientes, las tres vistas del
   panel, la unidad 20, el bloque de 1.º de la portada.
4. Con Juan Luis: marcar a sus alumnos de 2.º (y los pendientes) desde el panel, generar los códigos que falten, y las
   fechas de las unidades de 2.º en el editor si ya hay temporización (ficha 86).
5. Chrome: un código de prueba de 2.º y uno de 1.º, a 375 y 1200 px; el panel con las tres vistas.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/85-activar-2eso/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/85--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/85--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Activar sin la firma F1 o sin las reglas publicadas. Publicar las reglas (lo hace Juan Luis).
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
