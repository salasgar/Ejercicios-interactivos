# Tarea 01 · Inventario de destrezas de 2.º, por tema, con requisitos y test

Actualizado: 2026-12-30
Precondición: ninguna · Disparo: automático (el lanzador puede abrirla sola)
Espera: nada
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/01-inventario-destrezas/`
Ficheros que toca: `docs/inventario-2eso.tsv`, `docs/inventario-2eso.md`, `tests/inventario-2eso.test.js` (nuevos)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` y `$R/_ESTADO.md`, y lista
`$R/hechos/`. `git fetch origin && git status -sb`; `date -u`. Esta tarea no tiene precondición. **Si lo que vas a tocar tiene cambios sin
comitear, es de otra sesión: no reclames y dilo.** Reclama, comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 01\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/01--$sid.md && git add $R/hechos/reclamos/01--$sid.md && git commit -m "P2E 01: reclamo" -- $R/hechos/reclamos/01--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^01--'
```
Con un reclamo vivo más antiguo de la 01, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, **regenera `_ESTADO.md` entero** (filas contra `hechos/` y la hora real; banda de las fichas),
comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación.

## Objetivo
La columna vertebral de 2.º, como el inventario único de cada unidad de 1.º (`docs/coordinacion-unidad1.md`), pero **sin
semana**: una fila por destreza evaluable, con su id `2E-<TEMA>-NN`, los saberes del decreto que trabaja y lo que hay que
saber antes. De ella salen las prácticas (tarea 05) y, cuando haya temporización, su colocación en semanas.

## Qué hay que hacer
1. Leer `<2º>/apuntes-2eso-bilingue/comun/saberes-2eso-decreto.md` entero, los contenidos y esenciales del departamento
   (`pdftotext -layout`), `<2º>/Preparación curso 2027-28/fuentes/uni.tex` y la hoja «Reutilizable de 1.º» del Excel.
2. `docs/inventario-2eso.tsv` con columnas: `id` · `tema` · `descripcion_es` · `description_en` · `saberes` (códigos del
   decreto, separados por espacios) · `esencial` (sí/no) · `requiere` (ids de 2.º separados por espacios, o vacío) ·
   `repasa_1o` (ids de destrezas de 1.º de `practicas/_comun/registro.js` que hay que traer sabidas) · `dificultad` (1-3) ·
   `practica_1o` (ids del catálogo de 1.º que ya la practican tal cual o casi, o vacío) · `notas`.
   Destrezas del tamaño de las de 1.º (una cosa que se pueda preguntar en un ítem). Los nueve temas de `proyecto.md`.
   Los repasos de 1.º que el decreto mete en 2.º (combinadas, m.c.d./m.c.m. como herramienta) también llevan fila.
3. `docs/inventario-2eso.md`: cómo se lee, la tabla de cobertura (cada saber de A-E con sus ids, o por qué no se
   practica en la app: los transversales y los de construir con programas) y los saberes del departamento que son
   esenciales.
4. `tests/inventario-2eso.test.js` (con el mismo corredor que los demás tests de `tests/`): ids únicos y con el formato;
   todo `requiere` apunta a un id que existe; los requisitos no forman ningún ciclo; todo saber de A-E aparece en alguna
   fila o en la lista de transversales del `.md`; todo `practica_1o` existe en `practicas/_comun/catalogo.js` y todo
   `repasa_1o` en `registro.js`. Que falle si se rompe cualquiera (pruébalo rompiéndolo una vez).
5. `salidas/01-inventario-destrezas/ENTREGA.md` con las cifras (filas por tema, esenciales, sin práctica de 1.º) y las
   preguntas de fondo para Juan Luis, si las hay; marcador `ENTREGA.md.ok-<sid>`.

## Datos de entrada (solo lectura)
- `<2º>/apuntes-2eso-bilingue/comun/saberes-2eso-decreto.md` (manda), `<2º>/Temporalización, contenidos y contenidos esenciales 2º ESO.pdf`.
- `<2º>/Preparación curso 2027-28/` (propuesta e inventario del 28-12), material de 2.º de otros cursos.
- `practicas/_comun/registro.js`, `practicas/_comun/catalogo.js`, `docs/coordinacion-unidad1.md`, `docs/pendiente-2eso.md`.

## Salida esperada
`docs/inventario-2eso.tsv`, `docs/inventario-2eso.md`, `tests/inventario-2eso.test.js`; `salidas/01-inventario-destrezas/ENTREGA.md` y su marcador.

## Cómo saber que ha terminado
El TSV con filas en los nueve temas; `npm test` en verde con el test nuevo dentro; la tabla de cobertura sin un saber de A-E sin fila ni razón; `ENTREGA.md`.

## Al terminar
`npm test` en verde (**mira su código de salida**) si has tocado código o tests; `hechos/terminadas/01--<sid>.md` con la
duración real y el hash del commit; `CERRADA` en tu reclamo; tablón regenerado; un commit con rutas explícitas y
`git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Dile a Juan Luis lo que
necesite saber (preguntas de fondo, si las hay), la foto del momento y las frases de las LIBRES. Si paras:
`hechos/fallos/01--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Trampas conocidas
- `<2º>` (ver `proyecto.md`) está en iCloud con espacios y tildes: comillas siempre. Es solo lectura para esta tarea.
- Los ids de 1.º llevan semana (`U7-2A-06`); los de 2.º **no**: nada de semanas ni de unidades numeradas.

## Prohibido
- Nombres de alumnos en ningún sitio: el repositorio es público. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore o escribir en Firestore de producción; bucles de lectura contra Firestore (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
