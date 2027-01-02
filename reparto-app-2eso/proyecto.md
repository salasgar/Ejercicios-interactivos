# FICHA DEL PROYECTO — La app para 2.º ESO (reparto P2E), curso 2027-28

Este fichero **no se regenera nunca**. Guarda lo que el tablón (`_ESTADO.md`) no puede guardar. Montado el 2026-12-30
por la sesión que firma `hechos/notas/` (banda ALTO; nombre de sesión «P2E Coordinadora T01-T05 (ALTO)»).

## Qué se construye y por qué

Juan Luis da 2.º ESO (bilingüe) en 2027-28 y la temporización de 2.º está **sin decidir** (la consensúa con el
departamento). El 30-12-2026 le propuse preparar ya en la app lo que no depende de ella: prácticas por **destreza**, con
identificadores sin semana y con sus requisitos, para colocarlas en la semana que toque cuando haya temporización; y
poder asignar prácticas de 1.º a los alumnos de 2.º con las Matemáticas de 1.º pendientes. Respondió «Sí a todo», con
prioridad baja. Ese mismo día pidió cubrir **todo lo que el decreto obliga a impartir**: los saberes de 2.º del Decreto
235/2022, copiados literal en
`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/2º ESO/apuntes-2eso-bilingue/comun/saberes-2eso-decreto.md`.

Antes de empezar se lee también `docs/pendiente-2eso.md` (lo que quedó de septiembre) y `docs/decisiones-motor.md`.

Las cinco primeras tareas:

| Tarea | Qué | Espera |
|---|---|---|
| 01 | Inventario de destrezas de 2.º, por tema, con sus requisitos y su test | nada |
| 02 | Diseño técnico: el curso en la app y los pendientes de 1.º | nada |
| 03 | Implementar el curso y los pendientes de 1.º | 02 |
| 04 | Revisar los tipos de 2.º de septiembre (`src/ejercicios/`) contra las reglas de hoy | 01 |
| 05 | Plan de las prácticas de 2.º y alta de sus fichas en este reparto | 01, 02, 04 |

## Decisiones tomadas al montar (no se rediscuten)

- **Una sola app para los dos cursos**, este repositorio, con un campo de curso. Decisión técnica mía (Juan Luis pide que
  las técnicas las decida y explique): se comparte la base, el contador, el panel y los códigos, y las prácticas de 1.º
  quedan a mano para los pendientes. Cómo se guarda el curso lo decide la tarea 02.
- **Prácticas por unidad del modelo de 1.º** (`practicas/`, con su base, contador, «No lo sé», «Caza el error»), no los
  tipos sueltos de `src/ejercicios/`. Los tipos de septiembre se aprovechan como generadores donde sirvan (tarea 04).
- **Identificadores sin semana**: `2E-<TEMA>-NN`, con los mismos nueve temas que el reparto SEG de infografías y hojas
  (`mat/2º ESO/apuntes-2eso-bilingue/reparto-2eso/`): `ENT` Integers, powers and roots · `FRD` Fractions and decimals ·
  `PRO` Proportionality and percentages · `ALG` Algebra and equations · `SIS` Systems of equations · `FUN` Functions ·
  `GEO` Plane geometry · `CUE` Solid shapes · `EST` Statistics. Cuando haya temporización se añade la semana en una
  columna, sin cambiar los ids.
- **Lo que los alumnos de 1.º tienen hecho no se toca**: ids de práctica y de ejercicio, puntos, progreso, códigos.
  Todo cambio es compatible hacia atrás (un alumno sin curso es de 1.º).
- **El decreto manda en la cobertura**; los contenidos esenciales del departamento solo dicen qué es lo mínimo.

## Dónde está cada cosa

| Qué | Dónde |
|---|---|
| Reglas del repositorio | `CLAUDE.md` (distractores, realismo, git desde este árbol, nombres de alumnos nunca) |
| Reglas de contenido de las prácticas | `reparto-practicas-u2/proyecto.md`, «Reglas de contenido comunes a todas las prácticas» (las diez valen igual aquí) |
| Prácticas, base y registro de destrezas de 1.º | `practicas/`, `practicas/_comun/` (`catalogo.js`, `registro.js`, `tareas.js`, `codigos.js`, `nube.js`) |
| Tipos de 2.º de septiembre | `src/ejercicios/` (`potencias`, `operaciones_racionales`, `proporcionalidad`, `porcentajes`, `ecuaciones_primer_grado`, `polinomios`, `ecuaciones_segundo_grado`, `sistemas_ecuaciones`, `estadistica`, `teorema_pitagoras`) |
| Reglas de Firestore | `firestore.rules` (publicarlas es aparte: nunca desde una tarea sin Juan Luis) |
| Saberes del decreto | `<2º>/apuntes-2eso-bilingue/comun/saberes-2eso-decreto.md` |
| Contenidos del departamento | `<2º>/Temporalización, contenidos y contenidos esenciales 2º ESO.pdf` |
| Propuesta del 28-12 e inventario de materiales | `<2º>/Preparación curso 2027-28/` (Excel, hoja «Reutilizable de 1.º») |
| Material de 2.º de otros cursos | `<2º>/1. Números enteros…`, `<2º>/T4. …` a `<2º>/T8. …`, `<2º>/Overleaf/` |

`<2º>` = `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/2º ESO` (fuera del repositorio:
solo lectura; la fila P2E del lanzador la conecta con `dirs`).

## Git (regla de Juan Luis del 16-11, `CLAUDE.md`)

Se escribe, se comitea y se empuja desde este mismo árbol. Rutas explícitas: `git commit -m "P2E NN: …" -- rutas`; nunca
`git add .`, `-A`, `commit -a`, `stash`, `--autostash` ni `reset --hard`. El reclamo se escribe, se comitea y se vuelve a
mirar en la misma orden (ver las fichas). Si el push se rechaza: `git pull --rebase origin main`; si no se puede por
ficheros ajenos a medias, se anota en `hechos/incidencias/` y se sigue el punto 2 de `CLAUDE.md`. **Lo que llega a `main`
se publica en GitHub Pages**: nada a medio hacer que vean los alumnos; lo de 2.º, oculto hasta que se diga.

## Bandas de modelo

Copiado de la skill `reparto` (`referencias/modelos.md`, comprobado el 2026-12-08) el 2026-12-30.

| Banda | Modelo | Esfuerzo | Para qué |
|---|---|---|---|
| ALTO | Opus 5.6 | Alto | 01, 02, 03 y 05: diseñar, decidir y tocar la base que usan los alumnos de 1.º |
| MEDIO | Sonnet 5.6 | Medio | 04: revisar código contra reglas escritas |
| BAJO | Haiku 5.5 | Medio | (ninguna) |

**Puesto al día el 2027-01-02** (Juan Luis dijo la gama): ALTO = Opus 5.6, MEDIO = Sonnet 5.6, BAJO = Haiku 5.5. Las
fichas y las filas del tablón que lleven un número anterior se leen con esta tabla.

## Automatismos activos

Solo el lanzador (`~/.claude/lanzador/`, fila `P2E` de `config.json`, alta del 30-12-2026, prioridad baja,
`max_a_la_vez` 2).

## Frase de arranque para una sesión nueva

> `P2E T<NN> (<BANDA>)` — Trabaja en el reparto de `reparto-app-2eso/` del repositorio Ejercicios-interactivos
> (conecta también `mat/2º ESO/`). He abierto esta sesión con un modelo de banda <BANDA> (<modelo>, esfuerzo
> <esfuerzo>), y el nombre de esta sesión es el que encabeza este mensaje. Lee `CLAUDE.md`, `proyecto.md` y
> `_ESTADO.md`, lista la carpeta `hechos/`, reclama la tarea NN siguiendo el protocolo del tablón, dime en tu primer
> mensaje qué tarea has reclamado —o por qué no has podido— y con qué identificador de sesión, y sigue con ella hasta
> cerrarla o soltarla sin esperar confirmación.

Quien cierre o suelte una tarea repite las frases, una por sesión que quepa a la vez, solo para las LIBRES, con la foto
delante (EN CURSO · LIBRES · BLOQUEADAS).

## Nombres de sesión

Abreviatura **`P2E`**. Una tarea, `P2E T<NN> (<BANDA>)`; una cadena, `P2E T<NN>+T<MM> (<BANDA>)`; quien coordina,
`P2E Coordinadora T01-T05 (ALTO)`. La tarea 05 da de alta tareas: su sesión es coordinadora a esos efectos.

## Prioridades

Todo de prioridad baja y sin plazo (septiembre de 2027). Orden: 01 y 02 (en paralelo: no comparten ficheros), 03 y 04,
05. Lo que salga de la 05, en el orden que ella fije.

## Alta del 2026-12-30: tareas 06-86

Dada de alta por la tarea 05 (sesión s-20261230T210837-4a57a89e, «P2E T05 (ALTO)»). El plan entero, con la cobertura de
los 241 ids del inventario, está en `docs/practicas-2eso.md`; su fuente de datos, que escribió las fichas, es
`salidas/05-plan-practicas/plan.py` (y `fichas.py`). Si cambia el plan, se cambia allí: las fichas ya escritas no se pisan.

**Por qué este corte.** Una práctica por grupo de destrezas de un tema (3-5 ejercicios, cada uno una destreza), como en
1.º: 53 de contenido y, por tema, «Léelo en inglés» y «Caza el error» (71 en total, ids 117-187 del catálogo). Los 13 ids
que son repaso puro de 1.º no tienen práctica de 2.º: los practica tal cual una de 1.º, en el bloque de 1.º de la portada.
Para que las fichas de prácticas vayan en paralelo, **nada común se toca desde ellas**: la 07 da de alta las 71 filas del
catálogo, sus destrezas, sus descripciones y sus esqueletos de una vez; las cinco piezas comunes nuevas (08-12:
`polinomios.js`, `graficas.js`, `geometria2.js`, `cuerpos.js`, `estadistica.js`) son ficheros nuevos; las revisiones por
tema (75-83) no tocan el catálogo y la 84 publica todas a la vez. El bloque B del curso (panel e informe) que dejó la 03
es la 06.

**Orden.** 06 y 07 primero (y a la vez: no comparten ficheros), con las piezas 08-12. Después las prácticas con contenidos
esenciales (13-50, por tema en el orden de `UNIDADES_2`), las que no tienen ninguno (51-65), «Léelo» y «Caza el error» de
cada tema (66-74, cuando estén todas las de su tema), la revisión de cada tema (75-83), la publicación en el catálogo
(84), la activación con la firma F1 (85, septiembre de 2027, con Juan Luis delante) y la temporización (86, cuando Juan
Luis la decida con el departamento). ENT, FRD y PRO no esperan pieza: son lo primero que se abre tras la 07.

| Fichas | Qué | Espera | Banda |
|---|---|---|---|
| 06 | Bloque B: el panel y el informe por vista | 03 | ALTO |
| 07 | Base: catálogo, destrezas, esqueletos y test de cobertura | 01, 03, 05 | MEDIO |
| 08-12 | Piezas comunes | 05 | ALTO |
| 13-50 | Prácticas con contenidos esenciales | 07 y su pieza | MEDIO |
| 51-65 | Prácticas sin contenidos esenciales | 07 y su pieza | MEDIO |
| 66-74 | «Léelo en inglés» y «Caza el error» de cada tema | las de su tema | MEDIO |
| 75-83 | Revisión de cada tema | su 66-74 | ALTO |
| 84 | Publicar en el catálogo las revisadas | 75-83 | MEDIO |
| 85 | Activar 2.º | 06, 84, firma F1, reglas publicadas por Juan Luis | ALTO |
| 86 | Temporización de 2.º en la app | 84 y la temporización de Juan Luis | MEDIO |

Nombres de sesión: `P2E T<NN> (<BANDA>)`, como hasta ahora. Las fichas 13-74 son de prácticas: quien las abre no
coordina. La firma F1 está en `autorizaciones.md`, con su línea vacía.
