# Tarea 254 · Ejercicio 5 de «La fracción de una cantidad» (`fraccion-de`, id 51): «del resto», hacia delante y hacia atrás (U4-3A-03 y 3A-04)

Actualizado: 2026-12-07 (alta de la coordinadora s-20261207T005127-1d55621f, por la decisión de Juan Luis del 7-12: «Hagamos todo lo que me has recomendado»; propuestas de la mejora de fin de semana en el repositorio de los apuntes: `comun/IDEAS-DE-LA-WEB.md`, «Notas de entrada para la app», y `comun/AUDITORIA-WEB.md`, propuesta 3)
Precondición: ninguna · **no en paralelo con nada que toque `practicas/fraccion-de/` ni `catalogo.js`** (mira los reclamos vivos) · Disparo: automático · **Plazo: antes del lun 11-1-2027** (semana 3 de la U4, sesión 10)
Duración esperada: 50 min (tiempo de sesión, no de persona) · Banda de modelo: ALTO (distractores y realismo; la mitad de las lecturas erróneas dejan 0 € o menos) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/254-fraccion-del-resto/` (solo `ENTREGA.md` y su marcador; el código va en los ficheros de abajo)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/fraccion-de/logica.js`, `practica.js`, `textos.js` (solo añadir el ejercicio 5, **al final**), `tests/practicas-fraccion-de.test.js` y `tests/practicas-ayuda-fraccion-de.test.js` (solo añadir), `practicas/_comun/catalogo.js` (solo `nEjercicios: 5` en la fila 51), `docs/practicas-unidad4.md` (la fila del ejercicio)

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
   printf 'sesión: %s\ntarea: 254\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/254--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/254--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 254 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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
7. Idempotencia: comprueba si los ficheros de «Ficheros que toca» ya existen o ya tienen
   parte del trabajo (de una sesión caída) antes de empezar. Si es así, léelos y continúa desde ahí.

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/254--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.


## Objetivo

Las destrezas nucleares U4-3A-03 («del resto») y 3A-04 (el camino de vuelta) no tienen práctica en la app (cotejado el
6-12 por la mejora de fin de semana). El ejercicio 4 de esta práctica ya trae el problema de cuatro respuestas de 2A-02 y
2A-03; el 5, nuevo, es «del resto». Enunciado: gasta a/b de su dinero en una cosa y c/d **de lo que le queda** en otra.
**Hacia delante**: tenía T €, ¿cuánto le queda? **Hacia atrás**: le quedan N €, ¿cuánto tenía? Mitad de cada, al azar.

## Siguiente paso

1. Lee `practicas/fraccion-de/` entero (los cuatro ejercicios, `ERRORES_PROPIOS`, los contextos con `min`–`max`, los
   `RESERVADOS_ANTERIORES`), su test y el de ayuda, y `docs/practicas-unidad4.md`.
2. `node --test tests/practicas-fraccion-de.test.js tests/practicas-ayuda-fraccion-de.test.js` en verde antes de tocar nada.

## Qué hay que hacer

1. **`logica.js`**: `generarDelResto` con las cotas probadas el 6-12 por la mejora (script en `comun/IDEAS-DE-LA-WEB.md`,
   D4.1): denominadores 2, 3, 4, 5, 6, 8 y 10, fracciones irreducibles; T de 20 a 200 € en múltiplos de 10 (dinero del
   cumpleaños, la paga ahorrada; contextos con su cota, como los demás de la práctica); **cada gasto y lo que queda,
   enteros y de 5 € como mínimo**. Salen 1428 casos con 317 pares de fracciones y 19 totales: compruébalo en el test.
   Respuesta escrita (un número de euros), como el ejercicio 4 si escribe, o cuatro opciones si el 4 las usa; sigue al 4.
2. **Errores con nombre** (en `ERRORES_PROPIOS`, `{ es, en }`): leer «del resto» como «del total» (en 647 de los 1428 casos
   esa lectura deja 0 € o menos, y el feedback lo dice: «si fuera del total, no le quedaría nada»); hacia atrás, aplicar
   la fracción a lo que queda (c/d de N); quedarse en la fracción (le queda 2/5, sin pasar a euros).
3. **Feedback ligado al ítem** con la barra de `dibujo-fracciones.js` partida dos veces: la segunda partición, solo en el
   trozo que queda. Y la ayuda del «No lo sé» (`explicacion`), como los otros cuatro.
4. **`practica.js` y `textos.js`**: el ejercicio 5 registrado detrás del 4, con `nombre` y `detalle` en `{ es, en }`
   («Fracción del resto» / «A fraction of what is left»).
5. **Test**: forma; cotas de cada contexto; enteros y ≥ 5 €; las dos direcciones; ningún caso de `RESERVADOS_ANTERIORES`
   ni de los exámenes de la U4; regla de oro de las opciones si las hay; cada error con su `id` estable.
6. **`catalogo.js`**: `nEjercicios: 5` en la fila 51. **Docs**: la fila del ejercicio en `docs/practicas-unidad4.md`.

## Reglas de contenido (copia de `proyecto.md`, «Reglas de contenido comunes a todas las prácticas»; lo común no se lee, por eso va aquí)

Valen todas; las que más pesan aquí: **producto con `·`** y división con `:` (regla 2); **inglés sencillo**, `{ es, en }` en
`textos.js` (regla 3); **regla de oro** (4): todo distractor inequívocamente falso, comprobado por fuerza bruta en el test;
**nada que no se haya dado** (5): sin letras ni ecuaciones, solo lo de la unidad hasta la semana del ejercicio; **feedback
ligado al error con los números del ítem** (8); y el **repaso de realismo** (9): la situación es posible y **todos** los
números que puede sacar el generador son creíbles en su contexto, con la cota de cada contexto comprobada en el test.

## Datos de entrada

`practicas/fraccion-de/*`, `practicas/_comun/fracciones.js`, `dibujo-fracciones.js`; en el repositorio de los apuntes
(solo lectura): `4. Fractions/inventario-unidad4.tsv` (filas 3A-03 y 3A-04), `unidad4.tex` §8 y `comun/IDEAS-DE-LA-WEB.md` (D4.1).

## Cómo saber que ha terminado

Tests en verde; el ejercicio 5 funciona hacia delante y hacia atrás, acertando y con cada error con nombre; los
ejercicios 1-4 siguen igual.

## Trampas conocidas

- **La práctica está publicada**: el progreso va por posición; el ejercicio nuevo solo **al final**. No registres nada en
  `practica.js` ni cambies el catálogo hasta tener el banco entero y el test en verde.
- Meterlo como ★ en la tarea semanal de la U4 semana 3 lo decide Juan Luis: propónselo en la ENTREGA.
- (s-20261207T073308-fbca26be, 7-12) `tests/practicas-comun.test.js` no está en «Ficheros que toca», pero fija
  `nEjercicios` de cada práctica y la suma de la U4: con `nEjercicios: 5` hay que cambiar ahí `[51, 'fraccion-de', 5]`
  y el total (39 → 40) o `npm test` falla.
- (ídem) Un distractor tiene que salir de un camino que un alumno de la U4 pueda recorrer: «c/d de lo que queda»
  con N no divisible entre d da 2,5 € por medio (decimales, U5). Pasos enteros o no se ofrece.
- (ídem) Sin cota en la segunda compra, los libros del cumpleaños llegaban a 162 €: cada compra con su cota creíble.
- (ídem) El paso 3 de «Al terminar» dice `254-letras-dos-b-v` (errata de la plantilla); la carpeta es la de la cabecera,
  `salidas/254-fraccion-del-resto/`. En zsh, `P="a b"; git add $P` no parte las rutas: usa un array.

## Prohibido (propio de esta tarea)

- Tocar los ejercicios 1-4, sus contextos o sus tests. Meter el ejercicio como ★ de ninguna tarea semanal.


## Si la sesión se alarga

Señales: releer un fichero que ya leíste porque no recuerdas lo que decía, respuestas
claramente más lentas, aviso de límite de sesión. Con una señal, termina esta tarea y no
encadenes otra (ámbar). Con varias, a mitad de esta tarea (rojo): no apures, deja el
código en un estado coherente (los tests que tengas, en verde; un ejercicio a medias se
queda como esqueleto «En construcción», nunca registrado a medias), commitea tus rutas con
el mensaje «Tarea 254, a medias», escribe `$R/hechos/notas/<sid>-traspaso-254.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/254--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo.


## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/254--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.


## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-fraccion-de.test.js tests/practicas-ayuda-fraccion-de.test.js` en verde y `npm test` sin fallos en tus ficheros. `npm run servir` y
   http://localhost:8080/practicas/fraccion-de/ con «Probar sin código» (nunca el código de un alumno ni AJJN), a 375 px y en
   ancha. Si no hay navegador (sesión del lanzador), los clics quedan pendientes y se dicen en la terminada.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Fracción de una cantidad: ejercicio 5, del resto (U4-3A-03, 3A-04)" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/254-letras-dos-b-v/ENTREGA.md` y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/254--<sid>.md`: hash del commit, ficheros (lo que dice
   `git show --stat`, no lo que crees), número de tests propios en verde, hora y
   **duración real** (de `abierto:` a ahora), y propuestas pendientes si las hay.
5. Añade `CERRADA` a tu reclamo (línea propia que empieza por esa palabra).
6. Choques encontrados → `$R/hechos/incidencias/<sid>.md`.
7. `git fetch origin`, relista `$R/hechos/` **ahora** y regenera `$R/_ESTADO.md` entero
   (o retoque de tus filas y del registro si hay otras sesiones en el árbol): todas las filas,
   el registro con una línea por fichero de `terminadas/`, banda y «encadenable» recopiadas
   de las fichas, leyenda de bandas de `proyecto.md`. Anota qué tareas pasan de BLOQUEADA a
   PENDIENTE. Si tu duración real difiere mucho de la estimada, díselo al usuario.
8. Vuelca abajo, en «Trampas conocidas» de esta ficha, lo que hayas aprendido por las
   malas (es lo único de la ficha que editas, además de la duración).
9. Un solo commit con rutas explícitas de tus ficheros de `$R/hechos/` (por sid), tu
   carpeta de `$R/salidas/`, `$R/_ESTADO.md` y esta ficha, y `git push origin main`. Si el
   push se rechaza: `git pull --rebase origin main`, regenera el tablón otra vez desde
   `hechos/` (no lo fusiones a mano) y vuelve a comitear y empujar.
10. Dile al usuario la **foto del momento** en tres líneas («EN CURSO: … · LIBRES ahora: … ·
    BLOQUEADAS: …»), sacada de la lectura de `hechos/` del paso 7, y después, **solo para las
    LIBRES**, las frases de arranque de `proyecto.md` literales, en bloques de cita, una por
    sesión que quepa a la vez, con la tarea o la cadena, la banda traducida y el nombre de
    sesión delante.
11. Decide si encadenas (solo en verde: misma banda, tarea corta, sin esperas; si tu frase
    de arranque nombra la cadena, encadenas por defecto) o paras. Si encadenas, «Antes de
    empezar» entero otra vez, con reclamo nuevo, y di el nombre nuevo que te toca.

Si paras sin terminar: `$R/hechos/fallos/254--<sid>.md` con hasta dónde llegaste, la línea
`parada por: sesión agotada | avería | mal cortada`, y `ABANDONADA` en tu reclamo.


## Prohibido (común a todo el reparto)

- Editar ficheros que no estén en «Ficheros que toca»: ni `divisores/`, ni
  `practicas/_comun/` (salvo las tareas de base —01, 79, 98, 122 y, en la ortografía, la 134— y
  las de publicación —93-96, 109-111, 115, 117-120, 130-131 y, en la ortografía, 140-142, 196 y 250-251—, y la base del 1-12 (245), cada
  una en lo que declara), ni `css/estilos.css`, ni `README.md` (salvo las de base y publicación),
  ni `firestore.rules` ni `src/firebase.js` (salvo 01), ni fichas ajenas, ni nada de la carpeta
  de apuntes de iCloud. Si la base te falta algo, se propone en la terminada; no se parchea.
- `git add .`, `git add -A`, `git commit -a`, o un `add` separado del `commit`. El índice
  es compartido con otras sesiones del mismo árbol.
- Editar el código con `sed -i` o heredocs desde el shell: el candado de sesiones solo
  ve Edit/Write, y así otra sesión no sabe que el fichero está en uso. El código se edita
  con las herramientas de edición; `hechos/` sí se escribe desde el shell (un escritor).
- Reescribir un fichero de `hechos/` (solo `>>`), editar un reclamo ajeno, o regenerar el
  tablón de memoria sin relistar `hechos/`.
- Dependencias nuevas (npm, CDN): la app no tiene build y solo carga KaTeX y Firebase por
  CDN; las prácticas no usan ni siquiera KaTeX.
- Las reglas de contenido de la ortografía (sección propia de esta ficha y «Reglas de contenido
  de la ortografía» en `proyecto.md`): dos formas que la RAE admita, nunca como hueco ni como
  distractor; una sola respuesta defendible por ítem; frases con nombres inventados.

