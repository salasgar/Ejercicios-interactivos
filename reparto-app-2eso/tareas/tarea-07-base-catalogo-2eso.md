# Tarea 07 · Base de las prácticas de 2.º: catálogo, destrezas, esqueletos y test de cobertura

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 01, 02, 03 y 05 LISTAS · Disparo: automático (el lanzador puede abrirla sola)
Espera: 01, 03, 05
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/07-base-catalogo-2eso/`
Ficheros que toca: `practicas/_comun/catalogo.js` (71 filas nuevas, ids 117-187, con su comentario), `practicas/_comun/registro.js` (`DESTREZAS` de las 71), `practicas/portada.js` (sus descripciones, si la portada las lleva por práctica), `practicas/_comun/destrezas-2eso.js` (nuevo: `REPASO_1O`), los 71 esqueletos `practicas/2e-*/` (nuevos), `tests/practicas-2eso-cobertura.test.js` (nuevo)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 07\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/07--$sid.md && git add $R/hechos/reclamos/07--$sid.md && git commit -m "P2E 07: reclamo" -- $R/hechos/reclamos/07--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^07--'
```
Con un reclamo vivo más antiguo de la 07, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/07--$sid.md`) al acabar cada paso grande.

## Objetivo
Dejar dadas de alta las 71 prácticas de 2.º del plan (`docs/practicas-2eso.md`, §4, tabla «Catálogo») para que sus 62
fichas (13-74) puedan ir en paralelo sin tocar ningún fichero común (lección del 8-10 en PU2: un fichero común no se
reparte entre sesiones en paralelo). Es lo que la 257 fue para la unidad 8 de 1.º, sin la pieza común (las piezas de 2.º
son las fichas 08-12).

## Qué hay que hacer
1. **Catálogo**: las 71 filas de la tabla del §4, tal cual (id, slug, `ruta: '<slug>/'`, unidad 21-29, nombre es/en,
   `nEjercicios`), todas con `disponible: false`, después de la última de 1.º y antes de la plantilla, con un comentario
   que diga de dónde salen. **Ninguna fila de 1.º cambia.** `cursoDePractica` las da de 2.º por la unidad.
2. **Destrezas**: en `DESTREZAS` de `registro.js`, cada slug con sus ids (§4, tabla «Ejercicios»; Léelo y Caza el error,
   con el id de vocabulario o de errores de su tema), con un comentario como los de cada unidad de 1.º.
3. **`practicas/_comun/destrezas-2eso.js`** (nuevo): `REPASO_1O`, los 13 ids que practican prácticas de 1.º tal cual
   (§5, tabla de cobertura, filas «1.º:»), con sus slugs de 1.º; y, si lo necesitas para el test, la lista de ejercicios
   de cada práctica de 2.º con sus ids.
4. **Esqueletos**: `practicas/<slug>/` para las 71, copiados de la plantilla (o de los esqueletos de la 257), que cargan,
   declaran sus ejercicios con los títulos del §4 en los dos idiomas y enseñan «En preparación». La ficha de cada práctica
   los sustituye.
5. **Portada**: si `portada.js` lleva una descripción por práctica (como en la U8), las de las 71, cortas, en los dos idiomas.
6. **`tests/practicas-2eso-cobertura.test.js`**: todo id practicable de `docs/inventario-2eso.tsv` sale en `DESTREZAS` de
   una práctica de 2.º o en `REPASO_1O` (y los slugs de `REPASO_1O` existen en el catálogo); ningún id de 2.º fuera del
   TSV; cada práctica de 2.º tiene su carpeta y su fila; la tabla de cobertura de `docs/practicas-2eso.md` casa con
   `DESTREZAS` + `REPASO_1O`. Rómpelo tres veces a propósito y comprueba que falla.
7. `tests/practicas-cursos.test.js` (de la 03) en verde: slugs `2e-` de 30 caracteres como mucho, `DESTREZAS` dentro del TSV.

## Chrome
La portada sin código y con un código de prueba de 1.º, **igual** que antes (compara con `git archive HEAD`, como la 03);
`?curso=2` sin código sigue sin enseñar prácticas de 2.º (están `disponible: false`); un esqueleto abierto por su URL carga.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/07-base-catalogo-2eso/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/07--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/07--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Escribir la lógica de ninguna práctica. Cambiar una fila de 1.º, `UNIDADES`, `CURSOS` o la plantilla.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
