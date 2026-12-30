# Tarea 04 · Revisar los tipos de 2.º de septiembre contra las reglas de hoy

Actualizado: 2026-12-30
Precondición: tarea 01 LISTA (para citar ids de 2.º) · Disparo: automático (el lanzador puede abrirla sola)
Espera: 01
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/04-revision-tipos-septiembre/`
Ficheros que toca: `docs/revision-tipos-2eso.md` (nuevo). No toca código.

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista
`$R/hechos/`. `git fetch origin && git status -sb`; `date -u`. Comprueba en el disco (`git fetch origin` antes) que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para sin reclamar. **Si lo que vas a tocar tiene cambios sin
comitear, es de otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 04\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+120M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/04--$sid.md && git add $R/hechos/reclamos/04--$sid.md && git commit -m "P2E 04: reclamo" -- $R/hechos/reclamos/04--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^04--'
```
Con un reclamo vivo más antiguo de la 04, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, **regenera `_ESTADO.md` entero** (filas contra `hechos/` y la hora real; banda de las fichas),
comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación.

## Objetivo
En septiembre de 2026 se escribieron tipos de ejercicio de 2.º en `src/ejercicios/` con el modelo antiguo; ningún
alumno los ha usado (`docs/pendiente-2eso.md`). Esta tarea dice, de cada uno, qué se puede aprovechar como generador
para las prácticas de 2.º y qué incumple las reglas que han ido saliendo en 1.º.

## Qué hay que hacer
1. Para cada tipo (`potencias`, `operaciones_racionales`, `proporcionalidad`, `porcentajes`, `ecuaciones_primer_grado`,
   `polinomios`, `ecuaciones_segundo_grado`, `sistemas_ecuaciones`, `estadistica`, `teorema_pitagoras`): qué ids de
   `docs/inventario-2eso.tsv` cubre; cada regla de «Reglas de contenido comunes» de `reparto-practicas-u2/proyecto.md`
   y de `CLAUDE.md` (distractores inequívocamente falsos, realismo de **todos** los números con un script que los
   cuente, una sola pregunta por respuesta, feedback ligado al error, «No lo sé», la trampa de `construirOpciones`),
   cumple o no y dónde; y un veredicto: aprovechar tal cual, aprovechar con cambios (cuáles) o descartar.
2. `docs/revision-tipos-2eso.md` con una sección por tipo y una tabla final. Los scripts de recuento, en la carpeta de salida.
3. Hallazgos fuera de estos criterios, aparte, como decisiones para la tarea 05.
4. `salidas/04-revision-tipos-septiembre/ENTREGA.md` y marcador.

## Datos de entrada (solo lectura)
- `src/ejercicios/*.js`, `tests/distractores.test.js`, `docs/inventario-2eso.tsv`, `reparto-practicas-u2/proyecto.md`, `CLAUDE.md`.

## Salida esperada
`docs/revision-tipos-2eso.md`; scripts de recuento y `ENTREGA.md` con marcador en `salidas/04-revision-tipos-septiembre/`.

## Cómo saber que ha terminado
Los diez tipos revisados con veredicto; `ENTREGA.md`.

## Al terminar
`npm test` en verde (**mira su código de salida**) si has tocado código o tests; `hechos/terminadas/04--<sid>.md` con la
duración real y el hash del commit; `CERRADA` en tu reclamo; tablón regenerado; un commit con rutas explícitas y
`git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Dile a Juan Luis lo que
necesite saber (preguntas de fondo, si las hay), la foto del momento y las frases de las LIBRES. Si paras:
`hechos/fallos/04--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Trampas conocidas
- `<2º>` (ver `proyecto.md`) está en iCloud con espacios y tildes: comillas siempre. Es solo lectura para esta tarea.
- `construirOpciones` toma los distractores en orden y se planta en tres (`CLAUDE.md`).

## Prohibido
- Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore o escribir en Firestore de producción; bucles de lectura contra Firestore (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
- Arreglar los tipos aquí: es una revisión; los cambios irán en las prácticas que dé de alta la 05.
