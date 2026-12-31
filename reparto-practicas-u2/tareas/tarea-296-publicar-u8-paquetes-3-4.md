# Tarea 296 · Volver a revisar y publicar las prácticas de los paquetes 3 y 4 de la unidad 8 (`hipotenusa-o-cateto`, `pitagoras-figura`, `errores8`, `nombra-poligono`, `nombre-mas-preciso`)

Actualizado: 2026-12-30 (alta de la coordinadora s-20261230T091356-1df0b22e, con el sí de Juan Luis del 30-12-2026)
Precondición: 295 LISTA (comparten `catalogo.js` y `docs/practicas-unidad8.md`) · 293 LISTA (añade ejercicios a `hipotenusa-o-cateto` y `nombre-mas-preciso`: se revisan ya con ellos) · no en paralelo con nada que toque `catalogo.js` o `docs/practicas-unidad8.md` · Disparo: automático
Espera: 293, 295
Prioridad: media
Plazo: 2027-04-14 20:00
Duración esperada: 2 h (tiempo de sesión, no de persona; la 296 tardó unas 1 h 15 min con los scripts de la 295 a mano) · Banda de modelo: ALTO · Encadenable con: 297
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/296-publicar-u8-paquetes-3-4/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/_comun/catalogo.js` (solo `disponible` de estas), `docs/practicas-unidad8.md` y, para los arreglos pequeños, las carpetas de `hipotenusa-o-cateto`, `pitagoras-figura`, `errores8`, `nombra-poligono`, `nombre-mas-preciso` en `practicas/` y sus tests `tests/practicas-<slug>.test.js` y `tests/practicas-ayuda-<slug>.test.js`

La caducidad del reclamo sale de la duración esperada (2 ×, mínimo 45 min). **Este fichero es la fuente de la banda** (ALTO = Opus 5.5,
esfuerzo Alto; la tabla está en `proyecto.md`).

## Antes de empezar

Todas las rutas son relativas a la raíz del repositorio
(`/Users/salasgar/Documents/git/Ejercicios-interactivos`). `R=reparto-practicas-u2`.

1. Lee `$R/proyecto.md` y `$R/_ESTADO.md` enteros, y **lista `$R/hechos/`**
   (`ls $R/hechos/*/`): la carpeta manda sobre la tabla. Resuelve lo que no cuadre antes de
   coger nada (tabla de rastros contradictorios en el tablón, «Antes de hacer nada»).
2. `date -u` para saber la hora de verdad. `git fetch origin && git status -sb` para saber
   si hay commits que traer (`git pull --rebase origin main` si los hay; los ficheros de
   otras sesiones a medias no estorban porque tocan rutas distintas).
3. Abre tu reclamo generando el sid **en el mismo comando** (probado en este Mac):
   ```bash
   R=reparto-practicas-u2; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
   caduca=$(date -u -d '+MINUTOS minutes' +%Y-%m-%dT%H:%M:%SZ 2>/dev/null || date -u -v+MINUTOSM +%Y-%m-%dT%H:%M:%SZ)
   printf 'sesión: %s\ntarea: 296\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/296--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/296--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 296 con `abierto:` más antiguo (o igual y sid menor), añade a tu
   reclamo una línea `CEDIDA a <sid del otro>` y elige otra tarea.
5. Si el reclamo que encuentras está caducado (RELEVABLE en el tablón), relévalo con la
   línea `releva a: <sid anterior>` **en tu propio reclamo**; el suyo no se toca. Después
   mira qué dejó hecho: `ls practicas/`, `git log --oneline -5`, `git status -sb`, y la
   carpeta de salida. Lo que haya con tests en verde se hereda y se dice en la terminada;
   lo que no, se rehace.
6. Si ganas, **regenera `$R/_ESTADO.md` entero** (todas las filas contra `hechos/` y la
   hora real; banda y «encadenable» recopiadas de las fichas) antes de empezar, y sigue
   con la tarea hasta cerrarla o soltarla; **no termines el turno para pedir confirmación**.
   Si hay otras sesiones en el árbol (`.claude/sesiones/`), retoque de tus filas y del registro, no regeneración completa.
7. Idempotencia: comprueba si `practicas/<tu slug>/` o tu test ya existen (de una sesión
   caída) antes de crearlos. Si existen, léelos y continúa desde ahí.

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/296--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

**Publicar** las prácticas de abajo. Las revisaron las tareas 273 y 274, que las reabrieron; los fallos se arreglaron, la 286 las repasó y algunas
cambiaron otra vez después (286, 287, 290). Desde entonces nadie las ha vuelto a revisar enteras, y siguen con `disponible: false`: el editor del
panel solo enseña las publicadas, así que sin esto la 277 no puede montar ninguna tarea semanal de la U8.

| Tarea | id | Práctica | Ejercicios | Paquete |
|---|---|---|---|---|
| 262 | 107 | `hipotenusa-o-cateto` | 3 | 3 |
| 263 | 108 | `pitagoras-figura` | 4 | 3 |
| 269 | 114 | `errores8` | 1 visible (el 4) | toda la unidad |
| 264 | 109 | `nombra-poligono` | 3 | 4 |
| 265 | 110 | `nombre-mas-preciso` | 4 (5 si la 293 añade el del triángulo) | 4 |

Y dejar **al día la propuesta de las tareas semanales 3 (lun 10-5 → jue 13-5) y 4 (lun 17-5 → jue 20-5)**, que es lo que lee la 277.

## Siguiente paso

Lee la ENTREGA de la 273 y la de la 274 (qué se encontró y las propuestas), los ficheros de `hechos/reabiertas/` y las últimas terminadas de cada
práctica de la tabla, `salidas/286-revision-app-u8/ENTREGA.md`, las notas `hechos/notas/*cotejo*u8*.md` y `s-20261214T120024-95ef1add-reserva-260-261.md`
(método y criterios del cotejo) y `docs/practicas-unidad8.md`. Después, `git log --oneline -- practicas/<slug>` de cada una: lo cambiado desde su última
revisión. `gh run list --limit 3`: la publicación de Pages, en verde antes de empezar.

## Qué hay que hacer

1. Por cada práctica: `node --test tests/practicas-<slug>.test.js`; navegador con clics (`npm run servir`, «Probar sin código»), sobre una copia de HEAD y en un puerto libre; y, con barridos de 20 000 ítems por ejercicio y aritmética propia (enteros o `BigInt`, nunca coma flotante):
   - **la figura** (regla 1; lo nuevo de esta unidad): sale de `geometria.js` con los datos del ítem; dice lo mismo que el enunciado; existe; está a escala; **lo que se pide no se puede sacar midiendo ni está en el texto alternativo**; y, con capturas a 375 px y en ancho de **cada ejercicio** (no una muestra), se lee: rótulos que no se pisan, marcas que se distinguen, nada cortado;
   - **regla de oro** (reglas 2, 3 y 6): ninguna opción vale lo mismo que otra **por valor y por dimensión** (`2 m²` y `20 000 cm²`; pero `40 m` y `40 m²` sí son distintas), ni la buena con una falsa **ni dos falsas entre sí**; **ninguna figura enfrentada a la clase que la contiene**; cada distractor es un error típico con nombre calculado con los datos del ítem;
   - **nada que no se haya dado** (regla 4): cada práctica respeta la sesión de sus destrezas (tabla de las reglas de contenido, abajo); lo que el acta deja fuera sigue fuera;
   - **realismo** (regla 9): cada contexto con su cota y el test la comprueba; en Pitágoras, solo ternas del acta;
   - **notación** (regla 5) y textos: todas las cadenas del ítem **y las que se calculan al corregir** (feedback, pistas, la tarjeta del «No lo sé», las introducciones), buscando el guion del teclado como signo, `×`, `÷`, `∠`, *trapezoid*, dobles espacios, `m2` sin superíndice, un número de cinco cifras sin su espacio fino;
   - **variedad**: ningún ítem sale en más del 10 % de los de un ejercicio (la misma figura girada es el mismo ítem);
   - **el botón «No lo sé»**: cada ejercicio tiene su `explicacion`; lee a mano las tarjetas de varios ítems por ejercicio e idioma: dicen cómo se hace **ese** ítem, con sus datos y la solución bien;
   - inglés sencillo, británico y sin ambigüedad (reglas 5 y 8).
   Lee los feedbacks de fallo a 375 px, no solo los cuentes.
2. **Cotejo de casos, por valor y por figura** (regla 11), contra **todo** el papel de la U8, que ya existe entero (en `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/`: las seis hojas con
   sus soluciones y sus `figuras-semanaN.json`, los seis exámenes con sus TSV y cuestionarios, y los dos finales con todas sus versiones). Las hojas, en claro; los
   exámenes, por huella calculada fuera del repositorio. **0 coincidencias** con los criterios de las notas de cotejo, también en los ejemplos fijos de las
   introducciones. En la ENTREGA, solo recuentos.
3. Lo propio de esta tarea:
   - **Lo nuevo de la 293** («¿llega?, ¿cabe?» y «¿se puede construir el triángulo?») no lo ha revisado ni cotejado nadie: revisión entera, con su reserva. Lee su ENTREGA.
   - **Pitágoras**: la reserva va por la **opción A de Juan Luis** (el caso es el triángulo con lo que se sabe **y su contexto**), en `hechos/notas/s-20261215T232705-a4e03ac0-cotejo-pitagoras-u8.md` y en las reabiertas `…-reserva-pitagoras.md` de la 262, la 263 y la 269. No se vuelve a decidir.
   - **`errores8`** (de toda la unidad, filtra por fecha): desde el 16-12 (37e2c282, decisión de Juan Luis) **los ejercicios 1, 2 y 3 están ocultos y solo se ve el 4**, «Elige el resultado», posterior a la revisión de la 273: revisión entera, cotejo contra todo el papel de la unidad y el reloj puesto en cada paquete. **No se cambia el formato de «Caza el error» ni se vuelven a enseñar los ocultos**: eso lo decide Juan Luis; lo que no guste, a la ENTREGA.
   - La 287 cambió la escalera de `geometria.js` (lo alto, al menos 2,5 veces el pie): las figuras con escalera, miradas otra vez.
   - A 375 px las flechas dobles de paralelas casi no se distinguen de las simples en `nombre-mas-preciso` (286): si estorba para contestar, no se publica así.
4. **Si algo falla, no se reabre por sistema**: el ir y venir de reabiertas es lo que dejó las trece sin publicar.
   - Arreglo pequeño (textos, estilos, un `<link>`, la lista de reserva, una cota, un feedback; a ojo, menos de 30 min): **lo haces tú**, en su propio commit, con
     un test que falle sin el cambio si es de lógica o de texto, y vuelves a pasar los barridos y las capturas de esa práctica.
   - Arreglo grande, o de `practicas/_comun/`: `hechos/reabiertas/NNN--<sid>-revision.md` con lo exacto (NNN, la tarea de la práctica; si es de la base, propuesta
     en la nota), y esa práctica no se publica.
   - Lo que sea **decisión de Juan Luis** (formato de un ejercicio, el papel): a la ENTREGA, y si no impide usar la práctica, se publica igual.
5. `catalogo.js`: `disponible: true` de las que pasen, y con ellas la línea de su test que exija `disponible: false`, en el mismo commit. `docs/practicas-unidad8.md`: §6 (estado y
   ejercicios) y la línea «**Publicadas** (a <fecha>): …». `npm test` en verde (mira su código de salida), push, `gh run list --limit 3` y `curl` del catálogo de Pages.
6. **La propuesta de las tareas semanales 3 (lun 10-5 → jue 13-5) y 4 (lun 17-5 → jue 20-5)**, en la ENTREGA, con la forma de la 271 (título, fechas, 8 ★ + 2 a elegir = 100 puntos, destreza y sesión de cada ejercicio).
   Comprueba con `catalogo.js` que cada ejercicio existe, está publicado y **no está en `ocultos`**.
   - **Tarea 3**: el plan A de la 273 **ya no vale tal cual**: lleva en «a elegir» `['errores8', 2]` y `['errores8', 3]`, que están ocultos. Pon `['errores8', 4]` en su lugar y, si hace falta otro, uno de los planes B. Si la 293 dejó algo que encaje («¿llega?, ¿cabe?», U8-3A-02, nuclear), propónlo.
   - **Tarea 4**: el plan A de la 274 **ya no vale tal cual**: su ★ `['errores8', 3]` «Corrígelo» está oculto. Pasa a `['errores8', 4]` «Elige el resultado», comprobando qué da con el reloj del 17-5; si no sirve de repaso del examen 4, a `['perimetro-o-area', 2]`. «¿Se puede construir el triángulo?» (U8-4C-09, sesión 13) puede entrar en «a elegir».
   - **La ortografía**: el ★ de cada una está en §5 de `docs/practicas-ortografia.md`; añade también los «a elegir» de ortografía y gramática que esa sección pone en cada tarea de la U8 (aprobados por
     Juan Luis; las propuestas de la 271-276 no los llevan).

## Datos de entrada

- Las ENTREGA de la 273 y 274, la 286 y las de cada práctica; `salidas/257-base-unidad8/ENTREGA.md`; el papel de `~/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/` (solo lectura); el acta
  `inventario-unidad8-revision.md` y `inventario-unidad8.tsv` de esa carpeta; `docs/practicas-ortografia.md` §5; `docs/no-lo-se.md`.

## Cómo saber que ha terminado

Las 5 prácticas de la tabla con `disponible: true` en `origin/main` y servidas por Pages, `npm test` en verde, los recuentos del cotejo en la ENTREGA, las capturas a 375 px de
cada ejercicio miradas y la propuesta de las tareas semanales al día.

**Si queda alguna sin publicar, no escribas la terminada** (el lanzador da por hecha cualquier tarea que la tenga, aunque ponga «PARCIAL», y las siguientes se abrirían):
publica y comitea las que pasen, y cierra con `hechos/fallos/296--<sid>.md` y `ABANDONADA` en tu reclamo, para volver con reclamo nuevo. La línea `parada por:` dice
`sesión agotada` si otra sesión puede seguir ya, o `bloqueada` (y por qué) si espera a una reabierta grande o a Juan Luis.

## Trampas conocidas

- (U4, 117/118) Publicar sin cotejar contra las hojas y los exámenes escritos después obligó a reabrir las siete prácticas de la U4 y a una segunda publicación: aquí la precondición exige la hoja y el examen cerrados.
- `catalogo.js` lo tocan las 293, 295, 296 y 297 (y cualquier otra publicación viva ese día): nunca a la vez; mira `.claude/sesiones/` y `git log -3 -- practicas/_comun/catalogo.js`.
- La portada oculta la U8 hasta el 26-4 (`UNIDADES.desde`): para verla, fecha de prueba en `unidadActual`.
- Con geometría, «el mismo caso» es el mismo caso **normalizado por valor y por figura** (regla 11): el mismo triángulo girado o reflejado, el rectángulo de 6 por 4 y el de 4 por 6, la escalera de 5 m con el pie a 3 m y el triángulo de catetos 3 y 4. La huella se calcula sobre eso (`huellaCaso` de `geometria.js`), no sobre el texto ni sobre el dibujo.
- (U6, tarea 156) Un servidor huérfano de una sesión anterior puede seguir ocupando el puerto con una copia vieja: copia de HEAD nueva y puerto libre cada vez (`lsof -iTCP:<puerto>`).
- (U6, tarea 156) Las reabiertas que arreglan deprisa hay que volver a cotejarlas enteras; `grep` del test contra el TSV del examen antes de publicar (una metió casos de examen en claro en su test al cumplir «la reserva por huella»).
- (U6, tarea 156) El script de clics elige la buena por `opciones[].correcta`; en las prácticas cuyo ítem lleva `correcta` como cadena da falsos «quería bien, salió mal»: mapea el valor al orden de los botones. Aquí, además, hay respuestas que se dan **tocando una figura**: el script tiene que saber tocarla.
- (U6, tarea 156) Una práctica «para toda la unidad» que no filtra por fecha no va en el paquete 1: por eso `leelo8` y `errores8` llevan su condición (arriba, «Objetivo»).
- (U6, tarea 156, 18-11) Antes de revisar, `gh run list --limit 3`. En la regla de oro hay que mirar también las parejas de opciones **falsas** equivalentes entre sí, no solo las «dos buenas».
- (U6, tarea 156) Una publicación no puede publicar lo que se cierre después de ella: lo que aquí quede reabierto lo publica la siguiente de la cadena junto con las suyas. Dilo en la ENTREGA, con el plan B de la tarea semanal.
- (U7, tarea 227, 26-11) Tres sesiones para cerrarla. **Cada barrido que termine, a su reabierta en el mismo paso**, y un latido que diga qué falta por recoger. El `base.js` de la copia de /tmp necesita la línea `globalThis.__item = actual.item` para el script de clics.
- (U7, tarea 227) La notación se lee también en las introducciones y en el paso a paso: el barrido de textos no buscaba «÷» y se escapó; con la captura a 375 px salió a la primera. **Aquí la captura a 375 px es obligatoria en cada ejercicio: es la única forma de ver la figura.**
- (U6, del 14 al 16-11; historia) Se escribe, se comitea con rutas explícitas y se empuja **desde este árbol** (`CLAUDE.md` de la raíz); si `git status -sb` dice «ahead N, behind M», se realinea como dice allí antes de empezar.
- (U8, tarea 276, 23-12) **Figuras sin medidas: el caso es la forma, y con la misma pregunta.** Dos polígonos semejantes (girados, reflejados o a otra escala) son el mismo caso; pero sin mirar la pregunta casi cualquier rectángulo está en algún problema de área del papel. Se coteja «¿cuántos ejes?» con contar o dibujar ejes y «¿es un eje?» con «Which line is a line of symmetry?». Método en `hechos/notas/s-20261223T220326-e3cb1407-cotejo-u8-paquete6.md`.
- (U8, tarea 276) **La introducción, otra vez**: el ejemplo de `cuenta-ejes` era el caso del examen 6 con su respuesta (ya pasó en la 274). Cotejar los ejemplos fijos con el mismo script que los ítems.
- (U8, tarea 276) El script de clics de la 275 (`/tmp/s275/clics.mjs`) apunta «TIEMPO …» en cada orden pasados 15 s aunque haya contestado (el temporizador del `Promise.race` no se cancela): son falsos; los errores de verdad empiezan por `EXC`, `error` o `DIÁLOGO`. El barrido de textos de 60 000 ítems en dos idiomas, con sus SVG, tarda unos 10 min: en segundo plano.
- (U8, tarea 276) **Una publicación que llega al final de la cadena no puede con lo re-cerrado**: trece prácticas no caben en 1 h 15 min, y el mismo día otra tarea (la 286) las estaba cambiando. Lo re-cerrado necesita su propia tarea (ENTREGA de la 276, «Propuestas»).
- (296) El mismo contexto se llama distinto en cada práctica: en `errores8` el triángulo suelto de Pitágoras es «figura»; en
  `hipotenusa-o-cateto` y `pitagoras-figura` es «triangulo», y allí «figura» es el rectángulo. Al copiar una reserva por huella de una
  práctica a otra, se rehace la huella con el contexto de la que la recibe (la 269 no lo hizo y faltaba el 19 % de sus triángulos).
- (296) Las reservas hechas antes de cerrar un examen se quedan cortas: el examen 4 repasa el cateto, y los exámenes 5 y 6 dibujan
  cuadriláteros para clasificar. Antes de publicar, mira la fecha de cada TSV contra la de la reserva.
- (296) «Rótulos que no se pisan» no se ve contando: un detector de cajas de texto contra los trazos del SVG (3000 ítems por
  ejercicio) encontró tres fallos de la base que las capturas de unos pocos ítems no enseñaban (propuesta 1 de la ENTREGA).
- (296, relevo) La sesión que publicó (758e1273) y escribió la ENTREGA se paró en «espero a Pages» y su reclamo caducó sin terminada:
  hizo falta otra sesión solo para comprobar y cerrar. La espera a Pages (8-17 min por publicación) se hace en el mismo turno, con un
  bucle `until` sobre `gh run list`, no terminando el turno; y antes, un latido con todo lo que falta para cerrar.

## Prohibido (propio de esta tarea)

- Escribir un caso de examen en claro (en la ENTREGA, en un test, en un comentario, en una nota).
- Publicar sin haber mirado las figuras en el navegador: si no está disponible, no se publica y se dice.
- Crear o tocar tareas en el panel: eso es la 277, con Juan Luis.

## Salida esperada

- `catalogo.js`, `docs/practicas-unidad8.md` y los arreglos pequeños, comiteados y subidos.
- `reparto-practicas-u2/salidas/296-publicar-u8-paquetes-3-4/ENTREGA.md` (qué se publicó, qué se arregló, recuentos del cotejo, qué figuras se miraron y a qué anchos, la propuesta de las tareas semanales) y su marcador.

## Reglas de contenido de la unidad 8 (copia de `proyecto.md` de su reparto y del acta; lo común no se lee, por eso va aquí)

Las reglas 2-4 y 8-9 de la lista de la unidad 2 (signos `·` y `:`, inglés, regla de oro, feedback, realismo) valen igual.
La fuente es `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/proyecto.md` («Reglas de contenido comunes», corregidas con el acta el 7-12-2026) y **el acta**
`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8-revision.md` (tarea 02 de aquel reparto; **firma F0 puesta el 7-12-2026**: 27 puntos decididos por
Juan Luis, «Cotas de realismo aprobadas», «Notación aprobada» y «Prácticas de la app por paquete»). **Si esta copia y el acta
discrepan, manda el acta.** Al contrario que en la U7, **aquí nada es «propuesta hasta el acta»: el alta se hizo con el acta
delante**. Lo único que Juan Luis no decidió, y que cada ficha marca como propuesta: los nombres de las seis tareas del panel
(277), los generadores de la app principal (278) y en qué práctica entran las paralelas (`U8-1C-13`: ejercicio 4 de la 259).
El inventario aprobado es `…/8. Geometry/inventario-unidad8.tsv` (**88 destrezas, 41 nucleares**; columnas `id`, `semana`,
`sesion`, `parte`, `descripcion_es`, `descripcion_en`, `dificultad`, `nuclear`, `tipo_test`, `figura`, `objetivo`, `ejemplo`,
`nota`; la `nota` trae los errores típicos de cada destreza). **Ids que no existen**: `U8-1C-09` (es `U8-4C-14`), `U8-4C-10` y
`U8-5C-04`.

**Calendario de la unidad**: del **lun 26-4 al vie 4-6-2027**, 23 clases (lun, mar, jue y vie; el lun 3-5 es festivo) en **seis
paquetes** y dos bloques que solo existen por dentro (hacia fuera es una sola «UD 8. Geometría»): **bloque A · La medida**
(paquetes 1-3; examen final A el vie 14-5) y **bloque B · Figuras planas y movimientos** (paquetes 4-6; final B el vie 4-6).
«Semana N» en la portada quiere decir «paquete N».

| Paquete | Sesiones (día) | Qué entra | Tarea semanal de la app (lunes 8:00 → jueves 23:59) |
|---|---|---|---|
| 1 | 1 (lun 26-4), 2 (mar 27-4), 3 (jue 29-4); prueba 1 el vie 30-4 | 1: recta, semirrecta y segmento; paralelas, secantes y perpendiculares; el ángulo: elementos, nombre (con gorro), medir y dibujar con el transportador, clasificar. 2: complementarios y suplementarios; opuestos por el vértice; **ángulos entre paralelas cortadas por una secante** (correspondientes y alternos internos); suma de los ángulos del triángulo; el ángulo que falta y el exterior. 3: perímetro de un polígono; longitud de la circunferencia y del semicírculo (`π ≈ 3,14`); problemas; «¿es creíble?» | lun 26-4 → jue 29-4 |
| 2 | 5 (mar 4-5), 6 (jue 6-5); prueba 2 el vie 7-5 | 5: el área contando cuadrados; unidades de superficie (de 100 en 100, la hectárea); rectángulo, cuadrado, paralelogramo y triángulo. 6: rombo (y sus diagonales), trapecio y círculo, solo con su fórmula; figuras compuestas sin lado oblicuo; área y perímetro en cuadrícula; problemas | **mar 4-5** → jue 6-5 |
| 3 | 8 (lun 10-5), 9 (mar 11-5), 10 repaso (jue 13-5); **final A el vie 14-5** | 8: Pitágoras: catetos e hipotenusa; la hipotenusa; con decimales de una terna; ¿es rectángulo?; la idea con áreas. 9: el cateto; Pitágoras en rectángulo, rombo, triángulo con dos lados iguales y trapecio rectángulo; área y perímetro con Pitágoras; problemas; la cuadrícula con lado oblicuo | lun 10-5 → jue 13-5 |
| 4 | 12 (lun 17-5), 13 (mar 18-5), 14 (jue 20-5); prueba 4 el vie 21-5 | 12: polígonos: elementos, nombres, diagonales; cóncavos y convexos; regulares; reto `(n − 2) · 180°`; el área del polígono regular partiéndolo en triángulos (no nuclear). 13: triángulos por sus lados (exclusiva) y por sus ángulos; desigualdad triangular; el lado que falta con el perímetro. 14: cuadriláteros (inclusiva; el nombre más preciso); diagonales; tipos de trapecio; el ángulo que falta en un cuadrilátero (360°); en cualquier posición | lun 17-5 → jue 20-5 |
| 5 | 16 (lun 24-5), 17 (mar 25-5), 18 (jue 27-5); prueba 5 el vie 28-5 | 16: circunferencia y círculo: elementos; radio y diámetro; posiciones de una recta. 17: congruentes y semejantes (sin cálculo); ampliar y reducir en cuadrícula; planos y maquetas. 18: traslación y giro (90° o 180°, sentido dicho) en cuadrícula, sin coordenadas; reconocer y describir | lun 24-5 → jue 27-5 |
| 6 | 20 (lun 31-5), 21 (mar 1-6), 22 repaso (jue 3-6); **final B el vie 4-6** | 20: simetría axial: la simétrica respecto de un eje vertical u horizontal; reconocer; ejes de simetría. 21: frisos (reconocer y continuar) y mosaicos (qué polígonos regulares teselan y por qué) | lun 31-5 → jue 3-6 |

1. **La trampa propia de la unidad: la figura y los datos tienen que decir lo mismo, y la figura tiene que existir.** En la app
   toda figura es un **SVG generado desde los números del ítem** con `practicas/_comun/geometria.js` (tarea 257), que dibuja lo
   mismo que `figuras_u8.py` en el papel (`8. Geometry/figuras/LISTA-DE-FIGURAS.md` es el contrato). Lo que se **comprueba** va
   con enteros o `Fraccion` (nunca coma flotante): el triángulo existe (cada lado menor que la suma de los otros dos); los
   ángulos de un triángulo suman 180°; un triángulo rotulado como rectángulo cumple Pitágoras **exactamente**; dos paralelas se
   dibujan con la misma inclinación exacta y el contiguo y el dado suman 180°; lo dibujado está **a escala entre sí** (un lado
   rotulado 8 no se dibuja más corto que uno rotulado 5) y los ángulos con su valor (±1°). La coma flotante, solo para las
   coordenadas de dibujo. **Lo que se pregunta no puede sacarse mirando o midiendo la figura** si se pide calcular, y **todo lo
   que el enunciado nombra está rotulado en ella**. Cada figura lleva su **texto alternativo** (`aria-label`, en el idioma del
   ítem, que describe lo que se ve **sin dar la respuesta**) y se lee a 375 px.
2. **Clasificar es la segunda trampa: las clases de figuras se contienen unas a otras** (acta, punto l). **Cuadriláteros,
   definición inclusiva**: el cuadrado es rectángulo y rombo; paralelogramo = dos pares de lados paralelos; trapecio =
   **exactamente un par**; las preguntas piden **«el nombre más preciso»**. **Triángulos por sus lados, la exclusiva**:
   isósceles = exactamente dos lados iguales (el equilátero no es isósceles). **Ninguna pregunta de elegir enfrenta una figura
   con la clase que la contiene** (con un cuadrado dibujado, «rectángulo» y «rombo» no son distractores salvo que se pida el
   nombre más preciso; con un diámetro resaltado, «cuerda» no es distractor). Lo mismo con «polígono regular» (el cuadrado lo
   es; el rombo y el rectángulo, no) y con el ángulo recto (no es agudo ni obtuso; el de 180° es llano, no obtuso). **Se
   clasifica por las marcas** (rayitas de lados iguales, flechas de lados paralelos, cuadradito del ángulo recto), **nunca por
   la posición**: las figuras salen giradas.
3. **Una misma medida tiene muchas escrituras, y todas son la misma respuesta**: `2 m²` y `20 000 cm²`; `1 ha` y `10 000 m²`;
   `90°` y «un ángulo recto»; `√25` y `5`. Ninguna opción puede valer lo mismo que otra: se compara **por valor y por
   dimensión** (`mismoValor` de `_comun/proporcion.js`, que ya trae las unidades de longitud y de superficie con su factor
   exacto; `12 cm` y `12 cm²` son dos opciones **distintas**, y esa es justo la confusión perímetro-área que hay que evaluar).
   Lo que teclea el alumno se lee sin `eval` y se acepta en cualquier escritura del valor (`0,45`, `0.45`, `,45` no). **`π ≈
   3,14`** dicho en cada enunciado (3.14 en inglés); resultados con dos decimales como mucho.
4. **Nada que no se haya dado**: cada ejercicio respeta la columna `sesion` de sus destrezas (tabla de arriba). Ningún área ni
   unidad de superficie antes de la sesión 5; ningún Pitágoras antes de la 8; en el bloque A, de los nombres de figuras solo los
   de Primaria (triángulo, cuadrado, rectángulo, círculo, rombo, trapecio) y, desde la sesión 1, equilátero, isósceles y
   escaleno (punto c); «paralelogramo», desde la 5. **Fuera de la unidad**: construcciones con regla y compás (salen del
   curso), sector circular, la fórmula `P · a / 2` del polígono regular (va por triángulos, no nuclear), volumen, Tales y razón
   de semejanza con cálculo, ángulos en la circunferencia, coordenadas y composición en los movimientos, rectas y puntos
   notables (salvo la altura), grados, minutos y segundos. **Sin calculadora**: en Pitágoras, solo ternas 3-4-5, 5-12-13,
   8-15-17 y 7-24-25 y sus múltiplos (también por 0,1 y por 0,5) **con hipotenusa reconocible: hasta 20, 25 y las decenas
   redondas 30, 40, 50 y 100**; fuera 20-21-29 y 9-40-41; ninguna raíz no exacta. `x² = 25` se resuelve como «¿qué número al
   cuadrado da 25?», no despejando. El giro, de 90° o 180° alrededor de un vértice y **con el sentido dicho siempre**; la
   simetría, respecto de un eje vertical u horizontal; la traslación, con cuadros y dirección.
5. **Notación en pantalla** (acta, punto o): puntos con mayúscula; el ángulo **con gorro en los dos idiomas** (`Â`, `ABC` con
   el gorro sobre la B: lo pinta `geometria.js`; en inglés se lee «angle A»; `∠` no se usa); grados pegados al número (`90°`);
   catetos `a` y `b`, hipotenusa `c` (nunca `h`, que es la altura), `a² + b² = c²`; `P`, `A`, `b`, `h`, `r`, `d`, `D` y `d`;
   producto con `·`, nunca `×`; la unidad separada del número con espacio de no separación y **siempre detrás del resultado,
   al cuadrado en el área** (`12 cm²`, `2 ha`); coma decimal en español y punto en inglés; espacio fino desde las cinco cifras
   (`20 000`). Inglés **británico**: *trapezium* (**nunca *trapezoid*, ni como distractor**; el cuadrilátero sin lados
   paralelos, *irregular quadrilateral*), *acute-angled / right-angled / obtuse-angled* (nunca «acutangle»), *rhomboid*,
   *centre*, *metre*, *anticlockwise*, *line of symmetry*.
6. **Regla de oro**: todo distractor, inequívocamente falso, y cada uno sale de un **error típico** de la columna `nota` del
   inventario, generado desde los números del ítem por una función con nombre de `ERRORES_TIPICOS` (base 257) que devuelve
   `null` cuando coincide con la correcta. Los de la unidad: confundir perímetro y área (y cambiarles la unidad); olvidar el
   `: 2` del triángulo; de 10 en 10 en la superficie (y «hecto» = 100 en la hectárea); en Pitágoras, sumar sin elevar al
   cuadrado, olvidar la raíz, **sumar cuando se busca un cateto**, tomar un cateto por la hipotenusa (o «el lado de abajo»);
   en los ángulos, confundir complementario y suplementario, restar de 360° en el triángulo, dar al opuesto por el vértice (o
   al correspondiente entre paralelas) el valor del contiguo, llamar obtuso al llano; en la clasificación, juzgar por la
   posición (un cuadrado girado «es un rombo»); en el círculo, llamar diámetro a cualquier cuerda y confundir arco y cuerda;
   en los movimientos, llamar simetría a un giro de 180° y el sentido contrario; en los ejes, contar las diagonales del
   rectángulo (4) u olvidar las del cuadrado (2).
7. **Parejas válidas, que nunca se enfrentan**: *right triangle* / *right-angled triangle*; *center* / *centre*;
   *counterclockwise* / *anticlockwise*; *line of symmetry* / *axis of symmetry* / *mirror line*; *rotation* / *turn*;
   *reflection* / *flip*; *translation* / *slide*; *height* / *altitude*; «octógono» / «octágono»; «romboide» /
   «paralelogramo» cuando la figura es un romboide; circunferencia / perímetro del círculo; `2πr` / `πd`; «Pythagoras'
   theorem» / «Theorem of Pythagoras» / «Pythagorean theorem».
8. **Inglés sencillo**; la palabra no matemática que decide la respuesta se aclara entre paréntesis (*fence* (valla), *ladder*
   (escalera), *tile* (baldosa), *lawn* (césped), *frame* (marco), *wall* (pared), *rope* (cuerda)). El enunciado no puede ser
   ambiguo: «la diagonal» de un rombo (¿cuál?), «gira la figura 90°» (¿en qué sentido y alrededor de qué punto?).
9. **Realismo** (regla de Juan Luis del 16-10): la situación tiene que ser posible y **todos** los números que pueda sacar el
   generador, creíbles **y geométricamente posibles**. Cotas aprobadas (acta), una por contexto y con su `assert`: habitación,
   de 2 a 8 m de lado; aula, de 6 a 10 m; campo de fútbol, de 90 a 120 m por de 45 a 90 m; pista de baloncesto, 28 por 15 m;
   parcela o huerto, de 10 a 200 m de lado (en hectáreas, de 0,1 a 50 ha); baldosa, de 20 a 60 cm; folio, 21 por 29,7 cm;
   pantalla por la diagonal (móvil, de 14 a 17 cm; televisor, de 80 a 190 cm); escalera de mano, de 2 a 6 m, con el pie a 0,5-2
   m de la pared y nunca más lejos que alta; árbol, de 2 a 30 m; cometa, cuerda de 10 a 50 m; rueda de bici, de 50 a 70 cm de
   diámetro; pizza, de 20 a 50 cm; plaza o rotonda, de 20 a 60 m; tablero o mesa, de 60 a 200 cm; pintura, de 8 a 12 m² por
   litro (pared de 2,2 a 3 m de alto); césped o suelo, de 5 a 60 € el m²; **valla, de 3 a 40 € el metro**; plano, escala de
   1 : 50 a 1 : 200; rampa o cable de un poste, de 2 a 20 m; figura sin contexto, lados de 2 a 30 cm; **en cuadrícula, como
   mucho 12 por 8 cuadros y los vértices en los cruces**; ángulos en grados enteros de 5° a 175°, **a 5° o más de 90° y de 180°
   salvo que sean justo 90° o 180°**. Personajes con nombres inventados de la lista `NOMBRES` de la base (lo vigila
   `tests/sin-nombres-de-alumnos.test.js`). **Reparto con el papel** (punto r): la app lleva las figuras simples y repetibles
   (ángulo con su arco, rectángulo, triángulo con altura, rombo con diagonales, círculo, cuadrícula pequeña con una figura, eje
   de simetría) y los contextos de una sola figura; las figuras compuestas, Pitágoras de varios pasos y el dibujo en
   cuadrícula grande son del papel. Nunca las 14 figuras de examen de su material con sus números.
10. **Feedback ligado al error**, con los números del ítem («110° es el ángulo de al lado: el opuesto por el vértice mide lo
    mismo, 70°»), y la figura del ítem delante.
11. **Casos fijos** (frases, contextos, números, **figuras**) que no copien los de las hojas, los exámenes semanales ni los
    dos finales de la U8: los de las hojas se excluyen en claro; los de los exámenes, por huella FNV-1a del caso **normalizado
    por valor y por figura** (el mismo triángulo girado o reflejado es el mismo caso; «rectángulo de 6 por 4» y «de 4 por 6»,
    también; 3-4-5 y 6-8-10 son dos casos), calculada fuera del repositorio, **nunca en claro** (el repositorio es público).
12. **Aritmética exacta**: enteros y `Fraccion` de `_comun/fracciones.js`; `π` es `314/100` cuando el enunciado dice 3,14; una
    raíz se acepta solo si el radicando es un cuadrado perfecto; si algo pide redondear, la mitad hacia arriba (el `redondear`
    de la base), nunca `toFixed`. Cada resultado se comprueba en el test **por un segundo camino**.

## Si la sesión se alarga

Señales: releer un fichero que ya leíste porque no recuerdas lo que decía, respuestas
claramente más lentas, aviso de límite de sesión. Con una señal, termina esta tarea y no
encadenes otra (ámbar). Con varias, a mitad de esta tarea (rojo): no apures, deja el
código en un estado coherente (los tests que tengas, en verde; lo que no funcione, sin
registrar en `practica.js`), commitea tus rutas con el mensaje «Tarea 296, a medias», escribe
`$R/hechos/notas/<sid>-traspaso-296.md` con el estado exacto (qué está hecho, qué falta, qué
has descubierto, en qué orden seguir), `$R/hechos/fallos/296--<sid>.md` con
`parada por: sesión agotada` y la ruta de esa nota, y `ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/296--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, una colección nueva en Firestore) y esta tarea no es de
banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en tu terminada
y sigue con lo que no dependa de ello.

## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-comun.test.js tests/practicas-<tu slug>.test.js` en verde y
   `npm test` sin fallos en tus ficheros (un fallo en un fichero ajeno con reclamo vivo no
   es tuyo: anótalo en la terminada). Prueba la práctica en el navegador con
   `npm run servir` y http://localhost:8080/practicas/<slug>/ (los módulos ES no cargan
   abriendo el fichero), en una ventana estrecha (375 px) y en una ancha, en español y en
   inglés, y haz al menos un ítem de cada ejercicio acertando y fallando.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "<qué>" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/296-publicar-u8-paquetes-3-4/ENTREGA.md` (ficheros entregados, hash, URL local, qué
   ejercicios tiene y qué destrezas cubre, cotas de realismo, cómo probarlo en 1 minuto) y su marcador vacío
   `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/296--<sid>.md`: hash del commit, ficheros (lo que dice
   `git show --stat`, no lo que crees), número de tests propios en verde, hora y
   **duración real** (de `abierto:` a ahora), y propuestas pendientes si las hay.
5. Añade `CERRADA` a tu reclamo (línea propia que empieza por esa palabra).
6. Choques encontrados → `$R/hechos/incidencias/<sid>.md`.
7. `git fetch origin`, relista `$R/hechos/` **ahora** y regenera `$R/_ESTADO.md` (entero si
   no hay otras sesiones en el árbol; si las hay, retoque de tus filas y del registro):
   banda y «encadenable» recopiadas de las fichas, leyenda de bandas de `proyecto.md`. Anota qué
   tareas pasan de BLOQUEADA a PENDIENTE. Si tu duración real difiere mucho de la estimada,
   díselo al usuario.
8. Vuelca abajo, en «Trampas conocidas» de esta ficha, lo que hayas aprendido por las
   malas (es lo único de la ficha que editas, además de la duración).
9. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/` (por sid), tu
   carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y `git push origin main`. Si el
   push se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez desde
   `hechos/` (no lo fusiones a mano) y vuelve a comitear y empujar. **Nunca si `main` lleva
   commits ajenos sin empujar**: incidencia y díselo al usuario.
10. Dile al usuario la **foto del momento** en tres líneas («EN CURSO: … · LIBRES ahora: … ·
    BLOQUEADAS: …»), sacada de la lectura de `hechos/` del paso 7, y después, **solo para las
    LIBRES**, las frases de arranque de `proyecto.md` literales, en bloques de cita, una por
    sesión que quepa a la vez, con la tarea o la cadena, la banda traducida y el nombre de
    sesión delante.
11. Decide si encadenas (solo en verde: misma banda, tarea corta, sin esperas; si tu frase
    de arranque nombra la cadena, encadenas por defecto) o paras. Si encadenas, «Antes de
    empezar» entero otra vez, con reclamo nuevo, y di el nombre nuevo que te toca.

Si paras sin terminar: `$R/hechos/fallos/296--<sid>.md` con hasta dónde llegaste, la línea
`parada por: sesión agotada | avería | mal cortada`, y `ABANDONADA` en tu reclamo.

## Prohibido (común a todo el reparto)

- Editar ficheros que no estén en «Ficheros que toca»: ni `divisores/`, ni
  `practicas/_comun/` (salvo la tarea 01; en cada unidad, su base y sus tareas de publicación; cada una en lo que declara), ni `css/estilos.css`, ni `README.md` (salvo
  01 y 18), ni `firestore.rules` ni `src/firebase.js` (salvo 01), ni fichas ajenas, ni
  nada de la carpeta de apuntes de iCloud. Si la base te falta algo, se propone en la
  terminada; no se parchea.
- `git add .`, `git add -A`, `git commit -a`, o un `add` separado del `commit`. El índice
  es compartido con otras sesiones del mismo árbol.
- Editar el código con `sed -i` o heredocs desde el shell: el candado de sesiones solo
  ve Edit/Write, y así otra sesión no sabe que el fichero está en uso. El código se edita
  con las herramientas de edición; `hechos/` sí se escribe desde el shell (un escritor).
- Reescribir un fichero de `hechos/` (solo `>>`), editar un reclamo ajeno, o regenerar el
  tablón de memoria sin relistar `hechos/`.
- Dependencias nuevas (npm, CDN): la app no tiene build y solo carga KaTeX y Firebase por
  CDN; las prácticas no usan ni siquiera KaTeX (exponentes con `<sup>`; las fracciones con
  `htmlFraccion`).
- Las reglas de contenido de la unidad 8 (en esta ficha, en `proyecto.md` de su reparto y en el acta): `×` en vez de `·`; `eval` o coma
  flotante para comprobar o comparar (`Math.sqrt`, `toFixed`; la coma flotante, solo para las coordenadas de dibujo); una figura que
  no sale de los datos del ítem, que los contradice, que no existe (lados imposibles, ángulos que no suman 180°) o de la que se puede
  sacar la respuesta midiendo; algo de una sesión posterior a la de la destreza (ningún área antes de la sesión 5, ningún Pitágoras
  antes de la 8) o de fuera de la unidad (construcciones con compás, sector circular, `P · a / 2`, volumen, Tales, coordenadas en
  los movimientos); una terna de fuera del acta (20-21-29, 9-40-41) o una raíz no exacta; *trapezoid* o `∠`; un contexto sin su
  cota; distractores que puedan ser verdad, y en especial **una figura enfrentada a la clase que la contiene** (un cuadrado y
  «rectángulo»; un diámetro y «cuerda») o **dos opciones que valen lo mismo** (`2 m²` y `20 000 cm²`; `1 ha` y `10 000 m²`), que
  son dos respuestas correctas; casos de examen en claro en el repositorio; un nombre de alumno real.
