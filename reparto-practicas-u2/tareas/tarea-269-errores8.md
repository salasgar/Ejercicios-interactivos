# Tarea 269 · Práctica de la unidad 8 «Caza el error» (errores8)

Actualizado: 2026-12-07 (alta de la coordinadora del reparto de la unidad 8, s-20261207T110100-8460df8b, el día de la firma F0 y **con el acta de la 02 de la U8 delante**, a partir de la ficha 225 (y la 238, el formato en columnas) de la unidad 7, con sus trampas)
Precondición: 257 LISTA · mejor con las hojas y los exámenes ya LISTOS en el reparto de la U8 (es de toda la unidad, pero **se publica con el paquete 3**: las hojas son sus tareas 08-13 y los exámenes, 16, 19, 22, 25, 28 y 31): los que existan, excluye sus casos desde el principio; los que no, dilo en la ENTREGA y lo coteja la publicación (la 273 y, para lo que se escriba después, la de cada paquete) · Disparo: MANUAL (sesión atendida) · **Plazo: vie 19-3 (ideal); límite vie 23-4**
Duración esperada: 1 h 15 min (tiempo de sesión, no de persona) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/269-errores8/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/errores8/*` (sustituye el esqueleto que deja la 257: desde que la 257 está LISTA, la dueña de esa carpeta es esta tarea), `tests/practicas-errores8.test.js` (nuevo), `tests/practicas-ayuda-errores8.test.js` (nuevo: el del botón «No lo sé»)

La duración esperada no es informativa: de ella sale la caducidad del reclamo (2 ×, mínimo
45 min), el plazo tras el cual otra sesión puede relevarte si te cortas. **Este fichero es
la fuente de la banda**: el tablón la copia de aquí cada vez que se regenera. La banda
dice con qué modelo conviene abrir la sesión; la tabla de bandas de `proyecto.md` la
traduce al menú de hoy (ALTO = Opus 5.5, esfuerzo Alto; MEDIO = Sonnet 5.5, esfuerzo Medio).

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
   printf 'sesión: %s\ntarea: 269\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/269--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/269--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 269 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/269--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.

## Objetivo

Práctica **«Caza el error» / «Spot the mistake»** (`errores8`, id 114 del catálogo, 3 ejercicios) para la **unidad 8, Geometry**, que se da del lunes 26-4 al viernes 4-6-2027. Es de toda la unidad y **se publica con el paquete 3** (tarea 273, antes del **jue 6-5**). Tiene que estar LISTA antes del **vie 23-4** (límite), y mejor antes del vie 19-3.

Destrezas: los errores típicos de la unidad (columna `nota` del inventario aprobado y regla 6 de abajo) como resoluciones con un paso mal. El texto exacto de cada una, su sesión, su ejemplo y su `nota` (errores típicos y riesgos) están en el inventario aprobado: léelas antes de escribir nada.

**Es de toda la unidad y filtra por fecha** (`PAQUETES_DESDE` y `paqueteHoy`, como `leelo7`: léelo allí): cada plantilla declara su
`paquete` y su `sesion`, y un ítem solo sale cuando su paquete ya ha empezado. **Se publica con el paquete 3** (tarea 273; propuesta
de la coordinadora: así sirve de repaso antes del final A del vie 14-5, con los errores del bloque A, y los del bloque B van entrando
solos con la fecha), de modo que el día que se publique tiene que tener ítems de sobra solo con los paquetes 1-3. Si al hacerla ves
que con el bloque A no llega a la variedad, dilo en la ENTREGA y la publica la 276.

**Esta práctica la eligió Juan Luis por su nombre** (acta de la 02 de la U8, punto r y «Prácticas de la app por paquete»; firma F0 del 7-12-2026). El diseño de los ejercicios es de la coordinadora, con el acta y el inventario aprobado delante: **donde esta ficha y el acta discrepen, manda el acta**, y se dice en la ENTREGA. Si al hacerla ves que un ejercicio no se sostiene (dos respuestas correctas inevitables, algo de una sesión posterior, una figura que no se lee a 375 px), no lo cambies por tu cuenta: entrégalo como propuesta en la terminada y sigue con lo demás. El número de ejercicios (3) está fijado en el catálogo por la 257; otro número también es propuesta.

Modelo de interfaz: `practicas/errores7/` tal como quedó tras la tarea 238 (el ejercicio 1 **en columnas**, formato M24 decidido por Juan Luis el 22-11) y `practicas/errores3/` (el primer modelo de las columnas); `practicas/_comun/procedimiento.js` (`columnasPulsables`, `reglaEnNegrita`, `LO_CORRECTO`: solo lectura).

## Siguiente paso

1. Lee la ficha de la tarea 01 (§3, el contrato de `arrancar(practica)` y la `api` de `montar`), `docs/no-lo-se.md` (el botón «No lo sé»), **la `ENTREGA.md` de la 257** (`reparto-practicas-u2/salidas/257-base-unidad8/`: la API de verdad) y el módulo que dejó: `practicas/_comun/geometria.js` (las figuras en SVG desde los datos, con su texto alternativo; las comprobaciones exactas; `TERNAS`; `ERRORES_TIPICOS`; `distractores`; `huellaCaso`; `CONTEXTOS` con la cota de cada uno; **los nombres de verdad, los que diga su ENTREGA**). **No lo reescribas ni dibujes por tu cuenta**: si te falta una figura o un parámetro, cópialo en tu `logica.js` y propónlo en la terminada. De `practicas/_comun/proporcion.js` te sirven tal cual `mismoValor`, `deTexto`, `aTexto` y `aHtml` (medidas con unidad).
2. Lee las filas de tus destrezas en el inventario (`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8.tsv`) y lo que el acta dice de ellas (`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8-revision.md`); `practicas/plantilla/` entero y las prácticas modelo que cita el Objetivo; `practicas/_comun/piezas.js` (`elecciones`, `claseCorreccion`: los cuatro estados tras comprobar; `campoNumero`) y cómo ocultan «Comprobar» al responder las prácticas de la U7.
3. `ls practicas/errores8/`: la 257 dejó un esqueleto que carga y declara tus ejercicios. Sustitúyelo empezando por `logica.js` y su test, en verde; después `practica.js` (`montar`) y `textos.js`.
4. Mira qué hojas y exámenes existen ya en `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/` (`hojas-de-ejercicios/hoja-unidad8-semanaN.tex` y sus soluciones; `exámenes-semanales/semana-N/casos-examen-semanaN.tsv`, N de 1 a 6; `examen-final/`): sus casos se excluyen desde el principio (regla 11); los que no existan, dilo en la ENTREGA y los coteja la publicación.

## Qué hay que hacer

**La pieza común a los tres ejercicios es la «resolución de un compañero»**: un problema corto con **la figura del ítem arriba** (de `geometria.js`) y su resolución en tres o cuatro líneas (el planteamiento, la cuenta, el resultado con su unidad), una operación por línea. **Cada resolución con error lleva un único error, de los de la regla 6, en una sola línea; todas las demás líneas están bien** (las de después arrastran el valor equivocado sin añadir otro fallo). El resultado equivocado es siempre distinto del correcto y **legible** (un natural o un decimal exacto: si la función del error devuelve `null`, el caso se descarta). **Una plantilla por error**, con su paquete; los números, dentro de la cota de su contexto (regla 9):

- Paquete 1 · `restar-de-360`: «Dos ángulos de un triángulo miden 50° y 75°. ¿Cuánto mide el tercero?» · línea mala: «`360° − 125° = 235°`» · bien: los tres suman 180°, `180° − 125° = 55°`.
- Paquete 1 · `contiguo-por-opuesto`: dos rectas que se cortan, un ángulo de 70° y se pide su opuesto por el vértice · línea mala: «`180° − 70° = 110°`» · bien: mide lo mismo, 70°.
- Paquete 1 · `diametro-por-radio` (sesión 3): «Una rueda tiene 30 cm de radio. ¿Cuánto mide su circunferencia? (`π ≈ 3,14`)» · línea mala: «`3,14 · 30 = 94,2`» (ha usado el radio como si fuera el diámetro) · bien: `2 · 3,14 · 30 = 188,4 cm`.
- Paquete 2 · `perimetro-por-area`: «Un huerto rectangular mide 12 m por 8 m. ¿Cuántos metros de valla hacen falta?» · línea mala: «`12 · 8 = 96`» · sigue: «Hacen falta 96 m» · bien: `2 · 12 + 2 · 8 = 40 m`. Y su contraria, `area-por-perimetro` (el césped).
- Paquete 2 · `olvidar-entre-dos`: el área de un triángulo de base 10 cm y altura 6 cm · línea mala: «`10 · 6 = 60`» · sigue: «El área es 60 cm²» · bien: `10 · 6 : 2 = 30 cm²`.
- Paquete 2 · `superficie-por-diez`: «Expresa 3 m² en dm²» · línea mala: «`3 · 10 = 30`» · bien: en superficie cada salto es por 100, `300 dm²`.
- Paquete 2 · `unidad-cambiada`: todas las cuentas bien y **la última línea** con la unidad mal («El área es 96 m»).
- Paquete 3 · `sumar-sin-cuadrados`: catetos de 6 cm y 8 cm · línea mala: «`6 + 8 = 14`» · bien: `6² + 8² = 100`, `√100 = 10 cm`.
- Paquete 3 · `olvidar-la-raiz`: «`6² + 8² = 36 + 64 = 100`» (bien) · línea mala: «La hipotenusa mide 100 cm» · bien: `√100 = 10 cm`.
- Paquete 3 · `restar-los-lados`: hipotenusa de 13 cm y un cateto de 5 cm · línea mala: «`13 − 5 = 8`» · bien: `13² − 5² = 144`, `√144 = 12 cm`.
- Paquete 3 · `doble-por-cuadrado`: «`6² = 12` y `8² = 16`» · bien: `6² = 36` y `8² = 64`. Solo si el resultado arrastrado es legible; si no, la resolución acaba en esa línea.
- Paquete 4 · `cuadrilatero-180` (`U8-4C-14`): tres ángulos de un cuadrilátero y se pide el cuarto · línea mala: «`180° − …`» · bien: los cuatro suman 360°. Solo con datos que den un resultado equivocado positivo; si no, `null`.
- Paquete 5 · `radio-por-diametro`: «Una circunferencia tiene 12 cm de diámetro. ¿Cuánto mide su radio?» · línea mala: «`12 · 2 = 24`» · bien: `12 : 2 = 6 cm`.

Si `ERRORES_TIPICOS` de la base trae más errores de la regla 6 que quepan en este formato, se pueden añadir como plantillas con las mismas condiciones; se dice en la ENTREGA. **Solo ternas del acta. Lo que no es un error no se caza nunca** (`NO_ES_ERROR`): la misma medida en otra unidad, otro método correcto, `2πr` por `πd`.

1. **¿Quién lo ha hecho mal?** · *Who got it wrong?* **En columnas** (el formato M24, calcado del ejercicio 1 de `errores7`): el enunciado y la figura, **una vez arriba**, sin poderse pulsar; debajo, el mismo problema resuelto por **dos, tres o cuatro alumnos, uno por columna: uno o dos bien y uno o dos con un error** (errores distintos). Las columnas buenas lo hacen **de formas distintas** (`2 · 12 + 2 · 8` y `12 + 8 + 12 + 8`; `2 · (12 + 8)`; con Pitágoras, quien escribe los cuadrados en una línea y quien en dos). El alumno toca la línea mala de **cada columna que esté mal** y pulsa «Comprobar»; **no se le dice cuántas columnas tienen error**. Si acierta, una pregunta tipo test por cada columna mala («¿Qué error hay en la columna B?»): el nombre bueno y dos que no pueden describir esa columna. Una sola llamada a `api.responder` (`espera: 'boton'`). A 375 px, cuatro columnas no caben: como mucho tres en estrecho (mira cómo lo resuelve `errores7`).
2. **¿Qué error es?** · *What went wrong?* Una resolución con error (siempre) y cuatro frases cortas con el nombre del error (`ERRORES_TIPICOS[id].nombre`): solo una verdadera. Las otras tres son errores que **no** se han cometido: o no se pueden aplicar a ese problema, o, aplicados a los números del ítem, darían **otro** resultado (se comprueba calculándolo).
3. **Corrígelo** · *Fix it*. Una resolución con error (siempre): el alumno escribe el resultado correcto en un campo con la unidad a la derecha. Se acepta cualquier escritura del mismo valor (`40`, `40 m`; `0,3 m²` por `30 dm²` si la teclea con su unidad), leída con `deTexto` y comparada por valor y dimensión. Si teclea el resultado del compañero, el feedback lo dice. En la plantilla `unidad-cambiada` la unidad se elige (dos botones), no va fija a la derecha.
4. **Para todos los ejercicios**: introducción con un ejemplo resuelto en los dos idiomas; el ítem en el idioma que le toque; «Comprobar» que se oculta al responder; **feedback con los números del ítem**: la línea mala nombrada por su ordinal («la segunda línea»), el error como frase, **la regla rota en negrita** (`REGLAS` en `textos.js`, como en `errores7`) y lo correcto; cada fallo pasado a `api.responder` con su `error` y la `respuesta` del alumno. Sin números de línea y sin «Se llama:» (fase 1 del 22-11).
5. **Botón «No lo sé»**: los tres ejercicios declaran `explicacion(item, { idioma, t, tt, esc })`, pura y exportada desde `textos.js`; el 3, además, `noLoSe: { es: 'No sé hacerlo', en: 'I don’t know how' }`. Dice dónde está el error y cómo queda la cuenta bien hecha, y acaba con la respuesta tal como la da por buena el ejercicio. **El feedback del fallo reutiliza la misma función.** Ningún `sinAyuda`.
6. **Test** `tests/practicas-errores8.test.js` (3000 ítems por ejercicio con semillas fijas) y `tests/practicas-ayuda-errores8.test.js`:
- En toda resolución con error: **exactamente una línea mala**; cada una de las demás se recalcula por un segundo camino a partir de la anterior y coincide; el resultado del compañero es distinto del correcto **por valor y dimensión**; el error es uno con nombre de `ERRORES_TIPICOS`.
- Ej. 1: de dos a cuatro columnas; una o dos buenas **distintas entre sí línea a línea** y una o dos malas con errores distintos; la figura y el enunciado, fuera de las columnas; las dos opciones falsas de cada pregunta no describen esa columna.
- Ej. 2: las cuatro frases, distintas; cada error alternativo, aplicado a los números del ítem, da otro resultado o `null`; nunca dos errores que lleven al mismo resultado.
- Ej. 3: la respuesta correcta, exacta y dentro de la cota; se aceptan sus escrituras equivalentes y no el resultado del error.
- **`paqueteHoy`**: con una fecha de cada paquete (y una anterior al 26-4, que da 1), ningún ítem lleva nada de un paquete posterior, y **con la fecha del 10-5 (paquete 3) cada ejercicio tiene ítems de sobra para la variedad**.
- Cotas (`assert` por plantilla), ternas de `TERNAS`, y el resultado equivocado, legible.
- Ningún texto de alumno con `×`, con una raíz no exacta, con `m2` sin superíndice, con un número de cinco cifras o más sin su espacio fino, ni con lo que el acta deja fuera.
- Variedad: ningún ítem en más del 10 % de los de su ejercicio, y ninguna plantilla en más de un tercio (con la fecha del 10-5 y con la del 31-5).
- Los casos de las hojas (en claro) y los de los exámenes (por `huellaCaso`, calculada fuera del repo) no salen nunca: `CASOS_HOJA`, `HUELLAS_EXAMEN` y `esReservado` existen desde el principio y **todos** los generadores los consultan, aunque estén vacíos al escribirla.
- `tests/practicas-ayuda-errores8.test.js`: 1000 ítems por ejercicio e idioma; la explicación contiene la solución que el ejercicio da por buena, calculada con `logica.js`.

## Datos de entrada

- El inventario aprobado de la unidad 8, solo lectura: `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8.tsv` (88 destrezas; las tuyas, arriba) y el acta `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/inventario-unidad8-revision.md` (27 puntos decididos, cotas y notación: **manda sobre esta ficha**).
- Carpeta de la unidad (solo lectura): `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/` — `secuenciación-unidad8.pdf` (qué se da en cada sesión), `contenidos-unidad8-resumen.tex` (errores típicos), `figuras/LISTA-DE-FIGURAS.md` (el contrato de las figuras) y, cuando existan, las hojas y los exámenes (para no repetir sus casos).
- Material de otros cursos, por si sirve (no es obligatorio): la carpeta de geometría de `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/` y la nota de inventario de ese material en `/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/hechos/notas/` (si existe): contextos y formas, **con números nuevos**; nunca sus figuras de examen con sus números (acta, punto r).
- `practicas/_comun/*` y `practicas/plantilla/*`: solo lectura.

## Cómo saber que ha terminado

- `node --test tests/practicas-comun.test.js tests/practicas-errores8.test.js tests/practicas-ayuda-errores8.test.js tests/practicas-no-lo-se.test.js` en verde y `npm test` sin fallos en tus ficheros.
- En local (`npm run servir`), http://localhost:8080/practicas/errores8/ con «Probar sin código» (nunca el código de un alumno ni AJJN), **a 375 px y en ventana ancha**, en español y en inglés; en cada ejercicio, un ítem acertado, uno fallado y una vez el botón «No lo sé», **mirando la figura** (se lee, no se pisa nada, dice lo mismo que el enunciado), el feedback y la tarjeta «Así se hace». La práctica **no sale en la portada** (`disponible: false` hasta su publicación, y la portada no enseña la U8 hasta el 26-4): se entra por la URL. Si el permiso automático deniega el navegador, dilo en «No comprobado» de la ENTREGA: lo mira la 273.
- A mano: 15 explicaciones del «No lo sé» de cada ejercicio en cada idioma, con las cuentas comprobadas una a una.

## Trampas conocidas

- (238, formato en columnas) Si te falta algo en `procedimiento.js`, **no lo parchees**: propónlo en la terminada (lo usan las siete «Caza el error»).
- Con un solo cálculo de tres líneas el error se deduce («si la última cuenta cuadra, está en la segunda»): por eso las columnas. Lo que importa es que haya **varias formas correctas** y que el alumno decida cuáles están bien.
- `sumar-buscando-cateto` (`13² + 5² = 194`) no da una raíz exacta: no es plantilla (el resultado arrastrado no sería legible); el error de «un cateto» aquí es `restar-los-lados`.
- El bloque B tiene pocos errores de cálculo (sus fallos son de clasificar: van en las prácticas 265-268, no aquí): es normal que casi todas las plantillas sean del bloque A.
- `.cuenta` no se parte (`nowrap`): solo cuentas cortas; las frases del feedback van como texto normal o se salen de 375 px. **La figura también tiene que caber**: SVG con `viewBox` y ancho al 100 % del contenedor, rótulos de 12 px o más en pantalla, y nada pegado al borde.
- `-` y `−`, `*` y `·` se parecen: en los tests busca por código; lo que teclea el alumno pasa por el lector de la base, que los normaliza. El `°` del teclado del móvil puede ser `º` (ordinal): acepta los dos.
- Puede haber varias sesiones a la vez en este árbol (las prácticas 258-270 van en paralelo): no metas en tu commit nada que no sea tuyo, y nada de `git stash`. Si el `http.server` del 8080 de otra sesión se cae, levanta el tuyo en otro puerto y mátalo al acabar.
- El test compara **por valor y por dimensión** (`mismoValor`): `12 cm` y `12 cm²` son distintas; `3 m²` y `300 dm²`, la misma.
- (U4) Las prácticas se reabrieron en bloque el 28-10 y el 30-10 por copiar casos de las hojas y de los exámenes escritos después: excluye lo que exista al escribirla y deja la huella de examen lista (`huellaCaso` de la base, **por valor y por figura**: el mismo triángulo girado o reflejado es el mismo caso) para que la publicación solo tenga que cotejar.
- El texto alternativo de la figura (`aria-label`) describe lo que se ve **sin dar la respuesta**; un test lo comprueba buscando en él la solución.
- Duración real de una práctica de 4 ejercicios en la U4 y la U7 sobre la base ya hecha: 11-60 min; las figuras alargan la prueba en el navegador, no el código.

## Prohibido (propio de esta tarea)

- Tocar otras prácticas, la base (`practicas/_comun/`), `catalogo.js`, `portada.js`, `registro.js`, `tareas.js`, `tests/practicas-no-lo-se.test.js` o los docs: lo que haga falta ahí es propuesta en la terminada. `disponible: true` lo pone la tarea de publicación de su paquete (273), no esta.
- Meter la práctica en una tarea semanal. Dibujar una figura sin `geometria.js`.
- Escribir casos de examen en claro en el repositorio (ni en tests, ni en comentarios, ni en la ENTREGA).
- Dos errores en la misma resolución; un «error» que es otro método correcto; una resolución sin figura cuando el problema la tiene; numerar las líneas; decir cuántas columnas están mal; errores de clasificar (un cuadrado girado «es un rombo») como plantilla de cálculo.

## Salida esperada

- `practicas/errores8/*`, `tests/practicas-errores8.test.js` y `tests/practicas-ayuda-errores8.test.js` comiteados, con `npm test` sin fallos en tus ficheros.
- `reparto-practicas-u2/salidas/269-errores8/ENTREGA.md` (hash, ficheros, los ejercicios y sus destrezas con id, las figuras de `geometria.js` que usa, las cotas de realismo, qué casos de hoja y de examen excluye y qué faltaba al escribirla, **qué no se pudo comprobar en el navegador**, cómo probarlo en 1 minuto) y su marcador `ENTREGA.md.ok-<sid>`.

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
registrar en `practica.js`), commitea tus rutas con el mensaje «Tarea 269, a medias», escribe
`$R/hechos/notas/<sid>-traspaso-269.md` con el estado exacto (qué está hecho, qué falta, qué
has descubierto, en qué orden seguir), `$R/hechos/fallos/269--<sid>.md` con
`parada por: sesión agotada` y la ruta de esa nota, y `ABANDONADA` en tu reclamo.

## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/269--<sid>.md` con `parada por: mal cortada`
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
3. Escribe `$R/salidas/269-errores8/ENTREGA.md` (ficheros entregados, hash, URL local, qué
   ejercicios tiene y qué destrezas cubre, cotas de realismo, cómo probarlo en 1 minuto) y su marcador vacío
   `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/269--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/269--<sid>.md` con hasta dónde llegaste, la línea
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

## Trampas conocidas (269)

Heredadas de las fichas de la U6 y la U7 de las que sale esta (las de la app, los tests y el proceso). Quien ejecute la 269 añade aquí las suyas.

- (U6, tarea 147) Cada error típico tiene que caer en un único candidato: el test lo comprueba.
- (U6, revisión de la 156, 17-11) La clave de la reserva de los casos de la hoja es **la tarea con sus datos**, no el resultado: reservar un caso de la hoja no puede quitar todos los ítems que dan ese mismo resultado. Un ítem en el que dos errores con nombre dan el mismo valor se descarta. Y si `textos.js` lee con una expresión regular el formato de una función de `logica.js`, cambiar ese formato rompe el texto sin que falle ningún test de lógica.
- (U6, 17-11) Una familia de errores se prueba con TODAS sus variantes, no solo con la «completa»; si no, un ítem tiene dos respuestas buenas.
- (U6, tarea 147) Los casos de examen no se escriben en claro ni en los tests: se prueba el mecanismo con un caso inventado cuya huella se añade al conjunto solo durante el test.
- (U6, tarea 147) Un aviso previo y una solución que empieza igual se duplican: o lo dice uno o lo dice el otro. En español, «X no es Y. Has leído…» y no «X no es Y: Has leído…».
- (U6 y U7, 215) Lanzar Chrome headless o con depuración remota desde Bash puede denegarlo el sistema en una sesión automática: no se insiste por otra vía; se dice en «No comprobado» de la ENTREGA y la prueba con clics la hace la tarea de publicación.
- (U7, 213) Un `python3` o un `sed` para retocar código se salta la regla de editar solo con Edit/Write.
- (U7, 214 y 218) En zsh, `git commit -- $VARIABLE` no separa palabras: las rutas, en la propia línea. **Un fichero nuevo (un `reserva.js`) no entra en `git commit -- rutas` si no se ha hecho antes `git add -- rutas`** (la publicación de Pages estuvo siete horas en rojo por uno).
- (U7, 214 y 218) `aTexto` escribe las unidades con espacio duro, y `\s` en JS casa con él: normaliza los blancos antes de un `includes`, y para distinguir `75 %` de `75%` mira el texto sin normalizar.
- (U7, 215) Si esta ficha da un nombre de error o de función y la base trae otro para lo mismo, **manda la base** (su ENTREGA): usa sus ids y dilo en la terminada.
- (269, 10-12) `cuadrilatero-180` no puede salir: su `fn` da `null` con ángulos convexos; no se promete en la ficha de otra práctica sin probar antes que la `fn` da un valor.
- (269, 10-12) Un error cuyo resultado tiene el **mismo número** que el bueno con otra unidad (perímetro 18 m y área 18 m²) se da por bueno al teclear solo el número: descartarlo salvo que sea justo un error de unidad y quede fuera del «Corrígelo».
- (269, 10-12) Al probar «error = fn de la base», pásale a `fn` el argumento que espera (`unidad-cambiada` recibe el **resultado**, `olvidar-la-raiz` el modo `'hipotenusa'`/`'cateto'`), o el test falla por la llamada y no por el código.
- (269, 10-12) Retoqué código con un script de Python en vez de con Edit: se salta la regla de la trampa de la 213; no repetirlo.
