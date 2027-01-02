# FICHA DEL PROYECTO — Prácticas interactivas de la Unidad 2 (PU2)

Este fichero **no se regenera nunca**. Guarda lo que el tablón no puede guardar, porque
el tablón se reescribe entero cada vez que se reclama o termina una tarea. Se escribió al
montar el reparto (2026-10-07, sesión `s-20261007T184632-fa5a1491`) y solo cambia cuando
cambia el reparto.

## Qué se construye

Treinta y una mini-aplicaciones web para que los alumnos de 1.º ESO (programa bilingüe)
practiquen los conceptos y procedimientos de la Unidad 2, Divisibilidad (dieciséis, tareas 02-17) y repasen la
unidad 1 (quince, tareas 19-33, dadas de alta el 2026-10-07 a petición suya), cada una con
una interacción propia (tocar, arrastrar, construir) y no solo tipo test. Se publican en
GitHub Pages dentro del repositorio `Ejercicios-interactivos`, bajo `practicas/`, con una
**base común** (entrada por código de alumno, menú de ejercicios, contador 20/+5, código
de resultado, guardado en el navegador y en Firestore, español/inglés) y **un único panel
del profesor**. La práctica ya existente `divisores/` («divisor, múltiplo, divisible»)
es el modelo de todo esto y se migra a la base al final.

**Desde el 2026-10-21, también la unidad 3 (Integers)**: doce prácticas más (tareas 80-91, ids 33-44
del catálogo), con su base común (79), el generador `enteros` de la aplicación principal (92) y una
revisión y publicación por semana (93-96). La unidad empieza el lunes 16-11; las de la semana 1 tienen
que estar publicadas el jueves 12-11. Sus destrezas se citan con los ids del inventario de la unidad 3
(`U3-1C-03`…): `<iCloud>/mat/1º ESO/apuntes-1eso-bilingue/3. Integers/inventario-unidad3.tsv`. El
reparto de la unidad 3 (`3. Integers/reparto-unidad3/`) no toca la app: su `proyecto.md` lo manda aquí.

Las destrezas que cubre cada aplicación se citan con los identificadores del inventario
de la unidad (`U2-1C-05`, etc.), que está en
`<iCloud>/mat/1º ESO/apuntes-1eso-bilingue/2. Divisibility/inventario-unidad2.tsv`
(solo lectura; ruta completa más abajo).

## Dónde está cada cosa

| Qué | Ruta exacta (relativa a la raíz del repositorio) | Quién llega |
|---|---|---|
| Carpeta del reparto | `reparto-practicas-u2/` | todas |
| Tablón | `reparto-practicas-u2/_ESTADO.md` | todas |
| Hechos (la fuente de verdad) | `reparto-practicas-u2/hechos/` | **todas, obligatoriamente** |
| Fichas de tarea | `reparto-practicas-u2/tareas/tarea-NN-<nombre>.md` | todas (solo la propia se edita, y solo «Trampas conocidas» y «Duración esperada») |
| Salidas (marcadores y nota de entrega) | `reparto-practicas-u2/salidas/NN-<nombre>/` | la dueña de la tarea |
| Código de las prácticas | `practicas/<slug>/` y `practicas/_comun/` | la dueña de la tarea que lo declara |
| Tests | `tests/practicas-<slug>.test.js`, `tests/practicas-comun.test.js` | la dueña |
| Papelera | `reparto-practicas-u2/_papelera/` | la vacía el usuario a mano |
| Autorizaciones | `reparto-practicas-u2/autorizaciones.md` | las firma el usuario a mano |

Raíz del repositorio en este Mac: `/Users/salasgar/Documents/git/Ejercicios-interactivos`.
Las sesiones son de Claude Code abiertas en esa carpeta, así que las rutas de arriba se
usan tal cual desde la raíz.

Carpeta de apuntes de la unidad (solo lectura, fuera del repositorio; hay que añadirla
como directorio de trabajo adicional si la sesión no la tiene ya):
`/Users/salasgar/Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue/2. Divisibility/`
Ahí están `inventario-unidad2.tsv`, `contenidos-unidad2-resumen.tex` (apartado «Errores
más frecuentes»), las hojas de ejercicios (`hojas-de-ejercicios/hoja-unidad2-semanaN.tex`)
y los apuntes. **Nada de eso se modifica desde este reparto.**

**En código, «una tarea, una carpeta de salida, un dueño» se traduce en «cada ficha
declara los ficheros que toca, y dos tareas que compartan uno no van en paralelo».** Las
30 tareas de aplicación (02-16 y 19-33) tocan carpetas disjuntas; los únicos ficheros comunes
(`practicas/_comun/*`, `practicas/index.html`, `practicas/profesor.*`,
`firestore.rules`, `src/firebase.js`, `README.md`) los toca una sola tarea cada vez: la 01
al montar la base, la 34 al añadir las filas de la unidad 1 al catálogo, la 17 al migrar
`divisores/`, la 18 al cerrar.

La carpeta `salidas/NN-<nombre>/` de cada tarea contiene solo `ENTREGA.md` (qué ficheros
de código entregó, hash del commit, cómo probarlo) y su marcador `ENTREGA.md.ok-<sid>`.
El código no lleva marcadores: su marcador es el commit cuyo hash figura en la terminada.

`hechos/` está en el disco (dentro del repositorio) porque todas las sesiones son
atendidas y corren en este Mac. **No puede haber dos.**

Renombrar ficheros aquí: **sí** (comprobado con `mv` el 2026-10-07; `rm` también
funciona, pero no se usa: lo que sobra va a `_papelera/`).

Sesiones en **un solo dispositivo**. Carpeta **sincronizada con iCloud Drive** (corregido el
2026-10-08: `~/Documents` es la carpeta de iCloud «Escritorio y Documentos»). Con un solo
dispositivo la espera del reclamo sigue siendo `sleep 30`. **Trampa real, vista la noche del
7 al 8 de octubre:** con «Optimizar almacenamiento del Mac» activado, iCloud evacuó a la nube
casi todos los ficheros de `hechos/` y parte de la base, y al caerse la red cualquier lectura
de esos ficheros se quedaba colgada minutos; las diez sesiones que trabajaban terminaron su
turno con error y hubo que retomarlas a mano con «Continúa». Remedio: en el Finder, botón
derecho sobre `Ejercicios-interactivos` → «Mantener descargado». Para saber si un fichero está
evacuado sin leerlo: `ls -lO` muestra `dataless`.

Dónde corren las operaciones largas: en el propio shell de Claude Code, que sobrevive a
la llamada. Aquí no hay nada que dure más de un minuto (`npm test` tarda un segundo).

**Candados de fichero del entorno: sí.** Un hook de Claude Code (`~/.claude/hooks/sesiones.sh`)
reserva cada fichero que una sesión edita con Edit/Write y bloquea a las demás sesiones
del mismo árbol durante 30 minutos sin actividad. Solo vigila las herramientas de edición,
no el shell. Con las fichas bien seguidas (ficheros disjuntos) no contiende nunca. Si al
regenerar el tablón te lo encuentras reservado por otra sesión, no esperes: tu reclamo ya
vale, regenera cuando puedas.

**Repositorio git: sí, todas las sesiones en el mismo árbol de trabajo, sin worktrees.**
Consecuencias:
- El índice de git es compartido: `add` nunca separado de `commit`. Siempre
  `git commit -m "…" -- ruta1 ruta2` con rutas explícitas, o `git add rutas && git commit`
  en la misma orden. Nunca `git add .`, `git add -A` ni `git commit -a`.
- Orden de cierre: `npm test` en verde → commit del código (solo los ficheros de
  «Ficheros que toca»; sale el hash) → terminada con el hash, `CERRADA`, tablón, trampas
  en la ficha → un commit con rutas explícitas (tus ficheros de `hechos/` por sid,
  `salidas/NN-…/`, `_ESTADO.md`, tu ficha) → `git push origin main`. Si el push se
  rechaza, `git pull --rebase origin main`, regenera `_ESTADO.md` otra vez desde `hechos/`
  y vuelve a comitear.
- `npm test` ejecuta **todos** los tests, incluidos los ficheros a medio escribir de
  otras sesiones del mismo árbol. Si falla un test de un fichero que no es tuyo y su
  tarea tiene reclamo vivo, no es tu fallo: anótalo en tu terminada y sigue. Lo que tiene
  que pasar entero es `node --test tests/practicas-comun.test.js tests/practicas-<tu slug>.test.js`
  y, antes del commit, `npm test` sin fallos en tus ficheros. La publicación (GitHub
  Actions) corre `npm test` sobre el commit, no sobre el árbol: un fichero ajeno a medias
  no llega al commit si solo comiteas tus rutas.
- **Nunca `git stash`, `--autostash`, `git checkout -- .` ni `git reset --hard` en este árbol**
  (incidencia `hechos/incidencias/s-20261008T175319-8ec41ac6.md`, 2026-10-08): un
  `pull --rebase --autostash` se llevó a un stash el trabajo sin comitear de seis sesiones. Si
  el push se rechaza y el árbol tiene ficheros ajenos a medias, se espera y se reintenta, o se
  empuja desde un worktree limpio (`git worktree add <tmp> origin/main`, cherry-pick del commit
  propio, push desde allí) **y después se realinea el árbol compartido** (regla siguiente).
- **Se sube desde el mismo árbol en el que se escribe** (Juan Luis, 2026-11-16, tras la incidencia
  `hechos/incidencias/s-20261116T124345-d075acd5.md`). Del 14 al 16-11 varias sesiones escribieron
  sus ficheros aquí y los comitearon y empujaron con copias desde worktrees: el `main` de este árbol
  se separó de `origin/main` (37 commits por delante y 48 por detrás, los mismos cambios con otros
  hashes) y se llenó de ficheros sin versionar idénticos a los de `origin`. Consecuencias: el
  lanzador, que lee `hechos/` y `tareas/` de **este** árbol, no vio la 205; una sesión dio por vivo un
  reclamo cerrado dos días antes; y cada `pull --rebase` traía unos 40 commits duplicados. Por eso:
  1. Lo normal es lo de arriba: escribir aquí, comitear aquí con rutas explícitas y empujar desde
     aquí. Tu reclamo y tus latidos se escriben aquí, para que las demás sesiones y el lanzador los vean.
  2. Si el push se rechaza y no puedes hacer `pull --rebase` por ficheros ajenos a medias, la salida
     del worktree sigue valiendo, pero **no acaba en el push**: en cuanto tu commit esté en `origin`,
     vuelve a este árbol, `git fetch`, comprueba con `git cherry -v origin/main` que no queda ningún
     «+» tuyo (ninguno sin subir), borra las copias sin versionar de tus ficheros que ya estén
     idénticas en `origin/main` y realinea con **`git reset --keep origin/main`**. Ese reset conserva
     los cambios sin comitear de los demás y se niega si alguno choca: si se niega, no fuerces nada;
     apúntalo en tu terminada («árbol compartido sin realinear: …») y sigue.
  3. No trabajes entera en un worktree escribiendo allí el código y aquí los rastros (o al revés):
     cada fichero se comitea desde el árbol donde se escribió.
  Quien vea el `main` de este árbol separado de `origin` (`git status -sb` con «ahead N, behind M»)
  y sin cambios ajenos en los ficheros que difieren, lo realinea igual (pasos del punto 2) y lo anota
  en su terminada o en una incidencia.
- **Un fichero común con candado no se reparte entre sesiones en paralelo** (2026-10-08): ocho
  graves terminaron su código y no pudieron poner su `disponible: true` porque el candado de
  `practicas/_comun/catalogo.js` lo tuvo una sola sesión más de una hora. La próxima vez, ese
  cambio es una tarea aparte, de una sola sesión, al final.
- **iCloud deja copias en conflicto dentro de `.git/`** (`refs/heads/main 2`): rompen `git fetch`
  con «bad object». Se apartan a `.git/conflictos-icloud/` tras comprobar que su commit es
  antepasado de `HEAD`.
- Tope de procesos: ninguno.
- Un reclamo vivo es una sesión viva aunque no aparezca en `.claude/sesiones/`.

Vigía: ninguno al montar. La sesión montadora puede dejar uno (`/loop` cada 30 min que
lista `hechos/`, compara `caduca:` con `date -u` y solo avisa); muere al cerrar esa
conversación.

Duración real observada: sin medir aún. La caducidad sale siempre de la ficha. **La
primera terminada recalibra**: quien regenere el tablón después de ella compara la
duración real con la estimada y, si difieren mucho, se lo dice al usuario.

## Bandas de modelo (copiado de la skill `reparto`, comprobado el 2026-09-20)

| Banda | Modelo · esfuerzo | Para qué, en este reparto |
|---|---|---|
| **ALTO** | Opus 5.6 · Alto | La base común (01), el árbol de factores (06), el Venn de factores primos (09), la revisión final (18), la segunda revisión (36), la tarea de la semana y los arreglos de base (37), el progreso en la nube (38) y el registro de fallos (39) |
| **MEDIO** | Sonnet 5.6 · Medio | Las demás aplicaciones (incluida la 19), y la migración de `divisores/` (17) |
| **BAJO** | Haiku 5.5 · Medio | No hay tareas de esta banda (la 34 pasó a MEDIO porque toca el test común) |

**Puesto al día el 2027-01-02** (Juan Luis dijo la gama): ALTO = Opus 5.6, MEDIO = Sonnet 5.6, BAJO = Haiku 5.5. Las
fichas y las filas del tablón que lleven un número anterior se leen con esta tabla.

En VS Code, «Default (recommended)» y «Opus (1M context)» eran entonces el mismo Opus 5. El
esfuerzo es el deslizador de debajo de la lista de modelos.

**Puesta al día del 2026-10-21** (coordinadora s-20261021T195149-596ac86a): el menú ya da **Opus 5.5**
y **Sonnet 5.5** en el sitio de Opus 5 y Sonnet 5 (la sesión que lo escribe corre en Opus 5.5, y la
del 19-10 en Sonnet 5.5). Desde ahí y hasta el 2027-01-02: ALTO = Opus 5.5, esfuerzo Alto; MEDIO = Sonnet 5.5, esfuerzo
Medio; BAJO, sin cambios. Las fichas 79-96 ya lo dicen así; las anteriores dicen «Opus 5» y
«Sonnet 5», que hoy son esos mismos huecos del menú.

## Nombres de sesión

Abreviatura del proyecto: **`PU2`**. El nombre va como prefijo de la frase de arranque y
la sesión lo repite si cambia lo que hace («renómbrame a …»).

| Sesión | Nombre | Ejemplo |
|---|---|---|
| Una tarea | `PU2 T<NN> (<BANDA>)` | `PU2 T02 (MEDIO)` |
| Una cadena | las tareas unidas con `+` | `PU2 T02+T04 (MEDIO)` |
| Quien monta, recorta o coordina | `PU2 Coordinadora <rangos> (<BANDA>)` | `PU2 Coordinadora T01-T18 (ALTO)` |

## Frase de arranque (una por sesión; se rellenan la tarea o la cadena, la banda y el nombre)

> `PU2 T<NN> (<BANDA>)` — Trabaja en el reparto `reparto-practicas-u2/` de este
> repositorio (Ejercicios-interactivos). He abierto esta sesión con un modelo de banda
> <BANDA> (<modelo>, esfuerzo <esfuerzo>) y el nombre de esta sesión es el que encabeza
> este mensaje. Lee `reparto-practicas-u2/proyecto.md` y `reparto-practicas-u2/_ESTADO.md`,
> lista `reparto-practicas-u2/hechos/`, reclama la tarea <NN> siguiendo el protocolo del
> tablón <y, al cerrarla, encadena la <MM>>, dime en tu primer mensaje qué tarea has
> reclamado —o por qué no has podido— y con qué identificador de sesión, y sigue con
> ella hasta cerrarla o soltarla sin esperar confirmación.

La banda va dentro de la frase porque una sesión no puede saber en qué modelo corre. La
traducción entre paréntesis es para el usuario: le dice qué elegir en el menú.

## Reglas de contenido comunes a todas las prácticas

Se repiten en la sección «Prohibido» de cada ficha porque lo común no se lee, pero la
fuente es esta:

1. **Terminología (desde la Unidad 2):** «divisor», no «factor», para la relación entre
   números («6 es divisor de 24»); se queda *factor* en *prime factor*, *factor tree* y el
   factor de un producto. **GCD**, no HCF (HCF y GCF se aceptan como respuestas válidas
   pero no se enseñan). *Lowest* y *least common multiple* valen las dos.
2. **Producto con punto medio** `·` (en HTML, `&middot;` o el carácter ·), nunca `×`.
   División con `:` en español y `÷` o `:` en inglés, como hace `divisores/textos.js`.
3. **Inglés sencillo** en los enunciados; la palabra no matemática que decide la
   respuesta se aclara entre paréntesis en el texto inglés cuando haga falta
   («even number (número par)»). Español e inglés siempre, con el selector ES/EN de la
   base; los textos viven en `textos.js` de cada práctica como `{ es, en }`.
4. **Regla de oro de las opciones:** en cualquier ejercicio de elegir entre opciones,
   todo distractor es inequívocamente falso. Dos formas que se pronuncian igual, dos
   nombres equivalentes (GCD/HCF, factorise/factorize, equals/is equal to), dos árboles
   distintos del mismo número o el orden de los factores **nunca** son distractores. El
   test de cada práctica lo comprueba por fuerza bruta donde se pueda; el significado se
   revisa a mano.
5. **Nada que no se haya dado:** sin letras ni ecuaciones (el hueco es `□`), sin «primos
   entre sí» como nombre (se dice «su único divisor común es 1»), sin criterios del 4 ni
   del 25 salvo donde la ficha lo pida como ampliación marcada.
6. **El 0 es múltiplo de todo número y el 1 es divisor de todo número.** Ninguna opción
   falsa puede apoyarse en excluir el 0 de los múltiplos. Nunca se pregunta «múltiplo de
   0» ni «divisible entre 0».
7. **Factorizaciones:** bases de menor a mayor; el orden de los factores no es un error;
   incluir siempre casos con factores 11 y 13 (242, 286, 338, 363) y no solo 2, 3, 5 y 7.
8. **Feedback ligado al error:** cuando el alumno falla, el mensaje dice qué ha pasado
   con los números de ese ítem («51 = 3 · 17: la suma de las cifras es 6»), no una regla
   genérica. Es lo que distingue estas prácticas de un test en papel.
9. **Repaso de realismo de los problemas de enunciado (regla de Juan Luis, 2026-10-16):**
   antes de dar por terminado un enunciado con contexto, comprobar que **la situación es
   posible** (dos cabinas de una noria nunca pasan a la vez; no se hacen pulseras con
   canicas) y que **todos los números que puede sacar el generador son creíbles en ese
   contexto**, no solo el ejemplo que se mira: periodos (una noria no da una vuelta en
   3 segundos; un metrónomo va de 20 a 240 clics por minuto; una vuelta a la pista son
   90-200 s), longitudes (una manguera no mide 12 cm), cantidades (un m.c.d. de 1 hace
   absurdo «el mayor número de pulseras»). Si el rango común no le vale a un contexto, ese
   contexto lleva su propia cota o se cambia de contexto; nunca se deja. Lo revisa la
   sesión que escribe el banco y lo comprueba el test cuando la cota es numérica.
10. **Una sola pregunta por respuesta (regla de Juan Luis, 2026-12-11):** preguntas rápidas de
   contestar. Un ítem pide **una** respuesta y se comprueba una vez; nada de «repreguntas»
   (acertar el signo de (−3)² y que entonces pida el resultado; «clasifica y ahora
   justifica»; «elige la operación y ahora haz la cuenta»). Si las dos cosas son destrezas
   del ejercicio, cada ítem pregunta una de las dos. Solo se encadenan pasos cuando la
   destreza **es** el procedimiento (jerarquía paso a paso, árbol de factores, combinadas
   línea a línea), y entonces la ficha lo dice y el ejercicio va a la lista de varios
   pasos, que la versión breve de las tareas nunca lleva (tareas 281 y 283).
   Juan Luis aprobó el 16-12 la lista de lo que **se queda** con varios pasos (REPASO.md de la 283;
   nota en `hechos/notas/`): no se le vuelve a preguntar.

## Reglas de contenido de la unidad 3 (tareas 79-96)

Se repiten en cada ficha de la unidad 3; la fuente es esta. Salen de `3. Integers/reparto-unidad3/proyecto.md`
(«Reglas de contenido comunes») y de los «Avisos para quien escriba preguntas» de `3. Integers/PLAN-UNIDAD3.md`.
Las reglas 2-4 y 8-9 de la lista anterior (signos, inglés, regla de oro, feedback, realismo) valen igual.

1. **La suma y la resta empiezan sin paréntesis**: `5 + 3`, `5 − 3`, `−5 + 3`, `−5 − 3`. **Nunca**
   `(+5) + (+3) = +8`, ni `+8` como resultado. El paréntesis de un número (`5 − (−3)`, `5 · (−2)`)
   aparece en la sesión 6, como algo que se quita; `(+6)` y compañía, solo en el ejercicio que
   enseña a quitarlos (U3-2C-08). Un negativo que no va el primero en un producto o un cociente va
   entre paréntesis: `5 · (−2)`, `12 : (−3)`. El opuesto del opuesto, `−(−4)`, es de la sesión 1.
2. **Nada que no se haya dado**: cada ejercicio respeta la columna `sesion` de sus destrezas en el
   inventario. Ningún producto o cociente de enteros antes de la sesión 6, ningún paréntesis que
   envuelva una operación antes de la 11 (salvo `30 : (−5 · 2)` en la 9), ninguna potencia de base
   negativa antes de la 10, corchetes solo en la 13. Ni letras ni ecuaciones (el número que falta es
   un hueco `□`), ni decimales, fracciones ni porcentajes.
3. **Escritura**: el menos que se ve en pantalla es U+2212 `−` (`fmt` de `practicas/_comun/enteros.js`,
   de la tarea 79); el alumno puede teclear `-`, `−` o `–` (`leerEntero`). Producto con `·`, nunca
   `×`; división con `:` (en inglés, `÷` o `:`, como el resto de la app). Exponentes con `<sup>`.
4. **Regla de oro**: todo distractor, inequívocamente falso, y cada distractor sale de un **error
   típico** de la columna `nota` del inventario, calculado con los números del ítem y comprobado en el
   test (nunca un número al azar): `−2 − 3 = +5`, `5 · (−2) = 10`, `(−2)⁴ = −16`, `(−2)³ = +8`,
   `(−5)² = −10`, `−(−3)² = 9`, `5 − (2 − 4) = 5 − 2 − 4`, `2 − 4 + 3 = 2 − 7`, `4 − 5 · 2 = 4 − (−10)`,
   `3 − (−2) = 3 − 2`, `|−4| = −4`, `−(−9) = −9`. Los generadores de estos valores están en
   `_comun/enteros.js` (tarea 79): úsalos.
5. **Parejas válidas, que nunca se enfrentan** (U3-4C-09): *negative three* / *minus three*;
   *subtract* / *take away*; *times* / *multiplied by*; *exponent* / *index*; *brackets* /
   *parentheses*; `÷` / `:`; `+5` / `5`; agrupar positivos y negativos / ir de izquierda a derecha;
   operar dentro del paréntesis / quitarlo. **Riesgos de dos respuestas correctas** (las destrezas
   con `cuidado` en la columna `tipo_test`): `√49` con 7 y ±7 a la vez entre las opciones; colocar
   paréntesis (varias colocaciones pueden dar lo mismo: vale cualquiera que dé el resultado); años
   a. C. (no hubo año 0); la escritura de dos signos seguidos (solo como «¿cuál está bien escrita?»).
6. **Inglés sencillo**; la palabra no matemática que decide la respuesta se aclara entre paréntesis
   (*to owe (deber)*, *rose (subió)*), salvo que sea justo lo que se evalúa. *Even* y *odd* se aclaran
   siempre salvo en su pregunta.
7. **Realismo** (regla de Juan Luis del 16-10): la situación tiene que ser posible y **todos** los
   números que pueda sacar el generador, creíbles en su contexto, con una cota por contexto que el
   test comprueba. Orientativas (la sesión fija las suyas y las escribe en su ENTREGA): temperatura de
   una ciudad, de −30 a 45 °C, y su cambio en un día, de 1 a 20 grados; plantas de un edificio, de −5
   a 20; buceo, de 0 a −40 m; saldo de un alumno, de −50 a 300 €; altitudes, de −400 m (mar Muerto) a
   8849 m; años, de 3000 a. C. a 2026, sin año 0.
8. **Feedback ligado al error**, con los números del ítem («−2 − 3: vas hacia abajo dos veces; 2 + 3 =
   5, así que el resultado es −5»), no una regla genérica. Frase sencilla antes que caso límite: «el
   valor absoluto es siempre positivo» se queda aunque |0| = 0 (decisión de Juan Luis del 17-10; no
   vale para los distractores).
9. **Casos fijos** (frases, contextos, cálculos con error) que no copien los de las hojas, los
   exámenes semanales ni el examen final de la unidad 3 (en la carpeta de la unidad: `hojas-de-ejercicios/`,
   `exámenes-semanales/`, `examen-final/`): los alumnos los verán en papel.

## Decisiones de reparto

- **Una base común y un panel único** en vez de dieciséis copias de `divisores/`: el
  profesor tiene una lista de alumnos y unos códigos; dieciséis listas y dieciséis paneles
  serían inmanejables. Los códigos de alumno de 4 caracteres se conservan (misma sal y
  misma permutación que `divisores/logica.js`), así que los alumnos entran en todas las
  prácticas con el código que ya tienen.
- **El catálogo de prácticas está fijado en la ficha de la tarea 01** (ids numéricos,
  slugs, número de ejercicios) para que las tareas 02-16 no tengan que escribir en ningún
  fichero común. Si una práctica necesita otro número de ejercicios que el del catálogo,
  es una decisión que no es de la sesión: se entrega como propuesta en la terminada y la
  resuelve la coordinadora.
- **`divisores/` se migra al final (tarea 17)**, cuando la sesión que lo estaba editando
  el 2026-10-07 haya terminado. Mientras tanto se lee como modelo y no se toca.
- **Sin worktrees.** Ficheros disjuntos por tarea; el hook de sesiones no contiende.
- **Las tareas 02-16 y 19 dependen de la 01; las 20-33, de la 34 (que depende de la 01).** La 01 define el contrato
  (`practicas/_comun/base.js`) y las utilidades aritméticas comunes; hasta que esté
  LISTA solo puede trabajar una sesión en este reparto.

- **Tarea 19 (2026-10-07, 19:30 UTC):** «Coloca los paréntesis», repaso de la unidad 1 sobre la
  misma base, id 16 del catálogo. Al darla de alta se añadió al contrato de la base el campo
  opcional `pistas` de `responder` (ficha 01, §3), porque en esa práctica el ítem se termina
  siempre y lo que se mide son las ayudas. La 01 tenía reclamo vivo desde las 19:26 UTC
  (sid s-20261007T192646-341f1b98): se le avisó del cambio por mensaje entre sesiones y la
  terminada de la 01 debe confirmar que la fila 16 y el campo `pistas` están en la base.

- **Tareas 20-34 (2026-10-07, 20:00 UTC):** quince prácticas de repaso de la unidad 1 (fichas
  20-33) y la tarea 34, que añade sus filas al catálogo para que no dependan de otro aviso a
  la sesión de la 01. Banda ALTO solo la 24 (del enunciado a la expresión). La 34 es MEDIO: además del catálogo
  toca tres líneas de `tests/practicas-comun.test.js` en el mismo commit (nota de la 01,
  `hechos/notas/s-20261007T192646-341f1b98-para-la-34.md`).
- **El catálogo queda lleno con las filas 17-30** (ids 0-31; el código de resultado reserva 5
  bits para la práctica). Una práctica más exige cambiar el formato del código de resultado
  (una tarea nueva de banda ALTO que toque `_comun/codigos.js`, el panel y sus tests).

## Orden de prioridad (Juan Luis, 2026-10-07: «este lunes empiezo la unidad 2; primero lo de la semana 1»)

Cuando haya varias tareas libres de la misma banda, se cogen por este orden, y las frases
de arranque que dé cada sesión al cerrar nombran primero las de arriba:

0. **Antes que nada, la 35** (base: 10 aciertos e idioma alterno): es corta y lo que las
   prácticas ya hechas heredan al instante. `divisores/` publicado tendrá 10 aciertos cuando la 17 (ya en curso) y la 35 hayan
   cerrado las dos.
1. **Semana 1 de la unidad 2:** 02 semaforo, 04 recta, 03 rectangulos (cadena sugerida
   02+04), y después 11 clasificador (sus enunciados limpios son la destreza 1A-01), 12
   reloj (coincidencias con listas, 1A-02), 10 imposibles (nombrar la respuesta, 1A-04), 15
   leelo (vocabulario 1B). `divisores/` ya está publicada y cubre 1B-01 y 1C-02.
2. **Semanas 2 y 3 de la unidad 2:** 05, 06, 07, 08, 16, 09.
3. **Semana 4 de la unidad 2:** 13, 14.
4. **Repaso de la unidad 1:** 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33.
5. **Cierre:** 17, 18.

- **Tarea 35 (2026-10-07, 20:50 UTC), decisión de Juan Luis tras probar `divisores/` en el móvil:**
  10 aciertos por ejercicio (no 20), +2 por fallo, tope 20; y el idioma de cada ítem al azar,
  equilibrado, sin selector para el alumno, con traducción del enunciado solo después de
  responder y un modo fijo por URL (`?idioma=es|en`) para alumnos concretos. Se hace en la
  base y lo heredan todas las prácticas. La 34 cerró antes de que existiera la 35 y la 17 ya estaba en curso cuando se dio de
  alta, así que ninguna depende de ella: la 17 hereda el cambio al no declarar parámetros.

- **Tarea 36 (2026-10-08, 19:35 UTC), pedida por Juan Luis:** segunda revisión, limitada a lo
  que cambiaron las 28 reaperturas de la tarde del 8 de octubre. Verifica y reabre; no corrige.
  Es de un solo uso: va después de las reaperturas y antes de mandar las prácticas como tarea
  semanal. Si reabre algo, esas reaperturas son MEDIO y se dan en cadena, como las anteriores.
- **Publicación de las graves (2026-10-08):** por orden de Juan Luis la coordinadora puso
  `disponible: true` a 07, 14, 20, 21, 27, 30 y 33 (commit 2128eb6). La 32 (errores1) queda
  sin publicar hasta que él decida sobre las cuatro plantillas `saltoPaso`.

- **Decisiones de Juan Luis del 2026-10-09** sobre lo que la 18 dejó pendiente: ocho reaperturas
  `hechos/reabiertas/NN--s-20261008T174225-f75f5cdb-decisiones.md` (13, 14, 15, 24, 26, 30, 31,
  32), todas de banda MEDIO. `mental` pierde su ejercicio 3 (queda con dos) y `errores1` gana
  un cuarto, «¿Paso a paso?», donde todas las igualdades son verdaderas y solo se pregunta si
  se ha saltado un paso (criterio de las destrezas 4A-12 y 4A-13 de la unidad 1); en los demás
  ejercicios saltarse un paso deja de ser un error. La 30 y la 32 van en la misma sesión, en
  serie: las dos tocan `catalogo.js` y `tests/practicas-comun.test.js`. Estas reaperturas se
  lanzan DESPUÉS de que cierre la 36, para corregir de una vez lo suyo y lo que ella reabra.
- **Tarea 37 (2026-10-09):** página «tarea de la semana» (ejercicios ★ obligatorios más N a
  elegir, marcador, un único código de resultado por tarea, vista en el panel) y los cuatro
  arreglos de base del apartado 2 de los hallazgos de la 18. La semana 1 se manda sin ella,
  con la portada. Qué ejercicios lleva cada semana: `hechos/notas/s-20261008T174225-f75f5cdb-temporizacion.md`
  (borrador de la coordinadora; lo decide Juan Luis). Va después de la 36 y de las
  reaperturas de la 30 y la 32.
- **Tareas 38 y 39 (2026-10-15, 20:40 UTC), pedidas por Juan Luis** al preparar la primera tarea semanal
  con la app (correo a cada alumno con su código, lunes 19-10 a las 8:00; semana 1 de la app del 19 al
  22-10, que cuenta para nota). La **38** hace que el alumno lea su propio documento de `practicas/` en
  Firestore (`allow get`, nunca `list`) y fusione al entrar, para seguir desde cualquier aparato y que un
  aparato no machaque lo de otro en la nube; añade al panel los puntos de la tarea y «qué falla más». Tiene
  **plazo: antes del lunes 19-10 a las 8:00**, porque cambia una frase del correo. La **39** registra cada
  fallo (ítem, respuesta, feedback, tipo de error opcional en `api.responder`) en una colección nueva que
  elige Juan Luis, con su vista en el panel. Las dos son ALTO, atendidas (él publica las reglas) y en serie:
  tocan `base.js`, el panel y `firestore.rules`.

- **Tareas 79-96, prácticas de la unidad 3 (2026-10-21, coordinadora s-20261021T195149-596ac86a)**, pedidas por
  Juan Luis el 19-10 («dar de alta tareas en el reparto para hacer las prácticas de la unidad 3») y
  confirmadas el 21-10. Parten del diseño del traspaso `hechos/notas/s-20261019T210346-894df6be-traspaso-alta-u3.md`,
  con estos cambios: (1) **la 79 deja un esqueleto en cada `practicas/<slug>/`**, porque `npm test` carga el
  `practica.js` de cada fila del catálogo y sin él no podría añadir las doce filas de una vez; desde que la
  79 está LISTA, cada carpeta es de su práctica (traspaso de titularidad, como en la skill); (2) la 79
  escribe también `DESTREZAS` de la U3 en `registro.js` y el §7 de un `docs/practicas-unidad3.md` nuevo,
  porque un test exige que las dos tablas coincidan; (3) la 79 es **ALTO**, no MEDIO: fija el evaluador
  y los errores típicos que usan las doce; (4) la «propuesta de tareas» (93) y la «revisión final» (94)
  del traspaso pasan a ser **cuatro tareas de revisión y publicación, una por semana (93-96)**, porque
  una sola revisión al final no llegaba al plazo de la semana 1; cada una propone a Juan Luis la tarea
  de su semana, que él monta en el panel (editor de la 67); (5) **número de ejercicios fijado** por
  práctica (51 en total) y destrezas de vocabulario (1B-01, 1B-03, 2B-01, 2B-03) y U3-1C-02, que el
  diseño dejaba sin práctica, asignadas a la 91 y a la 80. Sin práctica, a propósito: U3-2A-04, 2C-09 y
  2C-17 como explicación. **Años a. C./d. C. (U3-4C-05)**: la 90 no cruza el año 0 hasta que Juan Luis
  decida qué cuenta vale.

## Orden de prioridad de la unidad 3 (por los plazos de publicación)

1. **79** (base; ALTO) y, a la vez, **92** (generador `enteros`; MEDIO).
2. **Semana 1**: 83 `saltos` (la central), 80 `termometro`, 81 `opuestos`, 82 `situaciones`, 91 `leelo3` →
   **93** publica el jueves 12-11.
3. **Semana 2**: 84, 85 → **94** (jueves 19-11).
4. **Semana 3**: 86, 87, 88 → **95** (jueves 26-11).
5. **Semana 4**: 89, 90 → **96** (jueves 3-12).
Las prácticas no dependen unas de otras: con la 79 LISTA pueden ir todas a la vez.

## Tareas 98-114: la unidad 4 (Fractions) y las fichas del parchís (2026-10-26, s-20261025T214721-c42a0135)

Dadas de alta la noche del 25 al 26-10 por la misma sesión que montó el reparto de la unidad 4
(`apuntes-1eso-bilingue/4. Fractions/reparto-unidad4/`), siguiendo el traspaso de Juan Luis del 25-10 («dar de alta las
piezas de la app en el reparto del repositorio»). La unidad 4 se da del **lun 14-12 al vie 15-1**, partida por la Navidad;
sus destrezas se citan con los ids de `4. Fractions/inventario-unidad4.tsv`, **aprobado el 26-10 al mediodía en la tarea 02 de
aquel reparto** (73 destrezas, 36 nucleares; acta `4. Fractions/inventario-unidad4-revision.md`; F0 es la firma formal,
pendiente al escribir esto). Las fichas 99-108 citan las destrezas por descripción y la 98 pone los ids definitivos en
`DESTREZAS` y en el §7 de `docs/practicas-unidad4.md`. **Lo que el acta cambió para la app (26-10)**: el producto y las
potencias de base positiva pasan a la sesión 7 (jue 7-1, semana 2; el cociente sigue en la 9); las fracciones negativas entran
desde la semana 1 (escritura y signo, simplificar, comparar, recta), en la 2 (sumar y restar, también con resultado negativo)
y en la 3 (producto, cociente, combinadas); ni decimales ni números mixtos; cotas de realismo nuevas (clase 12-36 alumnos,
pizza 3-15 trozos, ahorros hasta 2000 €, instituto 200-3000, depósito de coche 20-90 L, botella hasta 3 L, garrafa hasta
50 L, 1000 km en coche); 6/6 es impropia; dividir por los dos métodos. Las fichas 98-112 se corrigieron ese día (sesión
`s-20261026T114336-7477f785`, la coordinadora de la U4).

- **98** base de la unidad 4 (ALTO): `_comun/fracciones.js` (modelo de fracción inmutable, comparar, operar, `htmlFraccion`,
  `leerFraccion`, `enPalabras`, `ERRORES_TIPICOS`), `_comun/dibujo-fracciones.js` (barras, pizzas, cuadrículas, recta),
  catálogo (ids **47-56**, `disponible: false`; `UNIDADES` con la U4 desde el 14-12), portada, `DESTREZAS`, esqueletos, tests.
- **99-108** las diez prácticas (MEDIO; carpetas disjuntas; todas en paralelo con la 98 LISTA): 99 `que-fraccion`, 100
  `equivalentes`, 101 `simplifica`, 102 `compara` (semana 1); 103 `fraccion-de`, 104 `suma-resta` (semana 2); 105
  `multiplica-divide`, 106 `combinadas-fracciones`, 107 `errores4` (semana 3); 108 `leelo4` (toda la unidad).
- **109-111** revisión y publicación por semana (ALTO), con la propuesta de la tarea de la semana para el panel y el ★ de
  ortografía (ejercicios 5, 6 y 7): antes del **jue 10-12**, del **jue 17-12** y del **mar 22-12** (límite jue 7-1).
- **112** generadores `fracciones_equivalentes`, `suma_fracciones` y `producto_division_fracciones` de la app principal al día
  con el inventario (MEDIO; con F0), como la 92 con `enteros`.
- **113** guía para los compañeros del departamento, que entran el **14-12**, y prueba del circuito de un profesor nuevo con
  las cuentas A y B (ALTO; con la 71 LISTA y Juan Luis delante).
- **114** «Las fichas de Pablo» pasa a llamarse **«Las fichas del parchís» / «Ludo counters»** (el slug `fichas-de-pablo` no
  cambia) y su ejercicio 6 se rehace con la tabla de divisores del boceto de Juan Luis del 25-10 (MEDIO; no en paralelo con
  la 98: comparten `catalogo.js`).

**Reglas de contenido de la unidad 4**: en cada ficha 98-112 (sección propia) y en `4. Fractions/reparto-unidad4/proyecto.md`.
La trampa propia de la unidad: **dos fracciones equivalentes son la misma respuesta** (ninguna opción puede equivaler a otra;
se comprueba por valor, nunca con decimales); y, por el acta del 26-10, **ni decimales ni números mixtos; fracciones negativas
desde la semana 1 y potencias de base positiva en la sesión 7** (la base negativa, solo reto en las hojas: no en la app).

## Orden de prioridad de la unidad 4 (por los plazos de publicación)

0. **114** (fichas del parchís) puede ir ya: no depende de nada, pero no a la vez que la 98.
1. **98** (base; ALTO) con el inventario aprobado el 26-10 (ids definitivos; F0 es la firma formal), y, a la
   vez, **112** (MEDIO; con F0) y **113** (ALTO; con la 71 LISTA).
2. **Semana 1**: 99, 100, 101, 102, 108 → **109** publica el jueves 10-12.
3. **Semana 2**: 103, 104 → **110** (jueves 17-12).
4. **Semana 3**: 105, 106, 107 → **111** (martes 22-12; límite jueves 7-1).
Las tareas de Classroom de cada semana las programa la tarea 29 del reparto de la U4 cuando Juan Luis haya montado la tarea en el panel.

## Tarea 115: publicar las dos reabiertas de la unidad 3 (2026-10-26, s-20261026T114336-7477f785)

Las cuatro tareas de publicación de la U3 (93-96) cerraron dejando dos prácticas reabiertas y **sin publicador**: la 84
`dos-signos` (semana 2, publicada antes del **jue 19-11**) y la 90 `variacion` (semana 4, antes del **jue 3-12**). Juan Luis
decidió el 26-10 «arreglar y luego publicar»: primero una sesión MEDIO cierra las dos reabiertas (`PU2 T84+T90 (MEDIO)`,
como reabiertas, sin tocar `catalogo.js`) y después la **115** (ALTO) las verifica a mano con clics en el navegador, las
publica y confirma o corrige las propuestas de tarea de las semanas 2 y 4 (`salidas/94-…` y `salidas/96-…`). La 115 toca
`catalogo.js`: no a la vez que la 98 ni que las 109-111.


## Tareas 116-118: las tareas de la U3 en el panel y las siete prácticas de la U4 sin publicador (2026-10-30, s-20261030T074933-c1fcc2b1)

Dadas de alta el 30-10 por encargo de Juan Luis («vamos con las cuatro tareas de la U3 … dame las frases de arranque»).

- **116** (ALTO, MANUAL, con Juan Luis delante): montar en el panel, con Claude en Chrome y su sesión de Google iniciada, las cuatro
  tareas semanales de la U3 que proponen las ENTREGA de 93-96 (confirmadas por la 115). Las tareas viven en la nube
  (`practicas-tareas` de su espacio); no hay script que las cree y no se tocan ni `tareas.js` ni el código. Desbloquea la tarea 30 del
  reparto de la U3 (Classroom; plazo sáb 14-11). Si el editor de la 67 falla, reabierta de la 67 y plan B (él teclea, la sesión dicta).
- **117 → 118** (ALTO, en cadena): las publicaciones 109-111 cerraron con siete prácticas reabiertas y sin publicador; las reabiertas
  están cerradas desde el 29-10. La 117 revisa a mano y publica `equivalentes` y `compara` (semana 1, antes del jue 10-12) y
  `fraccion-de` y `suma-resta` (semana 2, antes del jue 17-12); la 118, `multiplica-divide`, `combinadas-fracciones` y `errores4`
  (semana 3, antes del mar 22-12). En serie porque comparten `catalogo.js` y `docs/practicas-unidad4.md`. Cada una deja al día la
  propuesta de la tarea de la app de su semana, que Juan Luis monta en el panel (como la 116 con la U3). Publicar antes del 14-12 no
  enseña nada a los alumnos: la portada oculta la U4 hasta esa fecha (`UNIDADES`).


## Tareas 119-121: segunda publicación de la U4 y sus tareas en el panel (2026-10-30, s-20261030T074933-c1fcc2b1)

La 117 y la 118 (30-10) revisaron las siete prácticas de la U4 y **no publicaron ninguna**: todas sacaban casos de las hojas o de los
exámenes de la U4 (regla 6), escritos después de la revisión de la 109. Dejaron siete reabiertas (MEDIO, carpetas disjuntas: caben a la
vez) con una regla nueva: **los casos de examen no se escriben en claro en el repositorio** (público); se excluyen por huella FNV-1a
calculada fuera del repo. Detrás de ellas:

- **119 → 120** (ALTO, en cadena por `catalogo.js`): la segunda publicación, semanas 1-2 y semana 3, con la comprobación de la exclusión
  (recuentos en la ENTREGA, nunca los casos) y las propuestas de tarea al día (plan A o B).
- **121** (ALTO, MANUAL, con Juan Luis delante): montar las tres tareas de la U4 en el panel, calcada de la 116, cuando la 119 y la 120
  digan qué prácticas quedan publicadas. Desbloquea la 29 del reparto de la U4 (F10 firmada). La 116 dejó dicho que los códigos de prueba
  60 y 61 no existen en el sistema nuevo: hace falta uno en el espacio de Juan Luis para probar sus tareas como alumno.


## Tareas 122-133: la unidad 5 (Decimals) en la app (2026-11-02, s-20261102T100120-6a6afb84)

Dadas de alta el 2-11 por la misma sesión que montó el reparto de la unidad 5
(`apuntes-1eso-bilingue/5. Decimals/reparto-unidad5/`), por decisión de Juan Luis («las piezas de la app se dan de alta como fichas
en `reparto-practicas-u2/`, no aquí»). La unidad 5 se da del **lun 18-1 al jue 28-1** (7 clases, dos semanas; prueba tipo test vie
22-1; examen final **jueves 28-1**, el 29 es festivo). Sus destrezas se citan con los ids de `5. Decimals/inventario-unidad5.tsv`,
**que aún no existe**: lo propone la tarea 01 de aquel reparto y lo aprueba la 02 con Juan Luis (firma F0; acta
`5. Decimals/inventario-unidad5-revision.md`). Las fichas 123-129 citan las destrezas por descripción y la 122 pone los ids
definitivos en `DESTREZAS` y en el §7 de `docs/practicas-unidad5.md`. **Hasta el acta no entran** los decimales periódicos, los
negativos, los cambios de unidad, las potencias ni las raíces de decimales (son puntos a decidir de la 02); si entran, se añaden
como ejercicio a la práctica que toque (propuesta en la ENTREGA), no como práctica nueva.

- **122** base de la unidad 5 (ALTO): `_comun/decimales.js` (decimal como **entero escalado**, inmutable; `deTexto` con coma o punto en
  los dos idiomas, `aTexto` por idioma, `enPalabras` y `lecturasValidas`, `comparar`, operar, `redondear`, `porPotenciaDe10`,
  `aFraccion`/`deFraccion` sobre `fracciones.js`, `ERRORES_TIPICOS`), `_comun/recta-decimales.js` (recta con décimas y centésimas),
  catálogo (ids **57-63**, `disponible: false`; `UNIDADES` con la U5 desde el 18-1), portada, `DESTREZAS`, esqueletos, tests (también
  `practicas-editor` y `practicas-espacio`, que cuentan unidades: lección de la 98).
- **123-129** las siete prácticas (MEDIO; carpetas disjuntas; todas en paralelo con la 122 LISTA): 123 `lee-decimales`, 124
  `compara-decimales`, 125 `suma-resta-decimales` (semana 1); 126 `multiplica-divide-decimales`, 127 `fraccion-decimal`, 128
  `errores5` (semana 2); 129 `leelo5` (toda la unidad). **Mejor con la hoja y el examen de su semana ya cerrados** en el reparto de
  la U5 (lección de la U4: las siete prácticas se reabrieron dos veces por copiar casos del papel escrito después): si existen,
  excluyen sus casos desde el principio (hoja en claro; examen por huella FNV-1a, nunca en claro).
- **130 → 131** revisión con clics y publicación por semana (ALTO, en cadena por `catalogo.js`), con el cotejo contra la hoja y los
  exámenes de la U5 y la propuesta de la tarea semanal (★ de ortografía: ejercicios 8 y 9; la de la semana 2 con entrega el **mié 27-1**):
  antes del **jue 14-1** y del **jue 21-1** (ideal, antes de Navidad; la portada no enseña la U5 hasta el 18-1).
- **132** las dos tareas de la U5 en el panel, con Juan Luis delante (ALTO, MANUAL), calcada de la 116 y la 121: desbloquea la tarea 24
  del reparto de la U5 (Classroom, firma F7).
- **133** el generador `src/ejercicios/decimales.js` de la app principal al día con el inventario (MEDIO; con F0), como la 112 con
  `fracciones_*`.

**Reglas de contenido de la unidad 5**: en cada ficha 122-133 (sección propia) y en `5. Decimals/reparto-unidad5/proyecto.md`. La
trampa propia de la unidad, heredera de la de las fracciones equivalentes: **un mismo número tiene muchas escrituras y todas son la
misma respuesta** (0,5 = 0,50 = 1/2; ninguna opción puede equivaler a otra por valor; aritmética en enteros escalados, nunca en
coma flotante); la coma en español y el punto en inglés (`three point seven five`); ni porcentajes ni proporcionalidad.

## Orden de prioridad de la unidad 5 (por los plazos de publicación)

1. **122** (base; ALTO) con la propuesta de inventario de la 01 de la U5 (con F0 firmada, mejor: ids definitivos), y a la vez **133**
   (MEDIO; con F0).
2. **Semana 1**: 123, 124, 125, 129 → **130** publica antes del jue 14-1.
3. **Semana 2**: 126, 127, 128 → **131** (jue 21-1).
4. **132** con Juan Luis, cuando la 130 y la 131 digan qué queda publicado.
Las tareas de Classroom de cada semana las programa la tarea 24 del reparto de la U5 cuando la 132 las haya montado.

## Tareas 134-143: la ortografía en bloques, con niveles adaptables (2026-11-03, s-20261103T110729-ca61fe3e)

Dadas de alta el 3-11 por encargo de Juan Luis: «Da de alta las tareas que sean necesarias para ampliar la sección de
ejercicios de ortografía. Que cubran todos los aspectos de la ortografía que deban dominar los alumnos de 1.º de ESO», con
cuatro preguntas de diseño hechas sobre la marcha y respondidas así (la coordinadora decide lo técnico y lo explica; lo de
aula es de él y puede cambiarlo):

1. **¿Dificultad creciente?** Sí, en dos planos. Dentro de cada bloque, los ejercicios van de más fácil a más difícil. Y
   dentro de cada ejercicio, **tres niveles** elegidos según cómo vaya el alumno (punto 3). En la secuencia de ★ semanales
   manda la urgencia (lo que más falla primero) y después la dificultad.
2. **¿Más allá de 1.º ESO para los avanzados?** Sí: el **nivel 3 de cada ejercicio** es «más allá de 1.º» (excepciones,
   cultismos, reglas finas) y solo llega a él quien va bien; y hay un **bloque de ampliación** entero (las cuatro formas de
   porque, formas verbales, siglas y prefijos, puntuación avanzada) que nunca es ★ y se ofrece aparte (la 142 propone cómo).
3. **¿Nivel adaptable?** Sí, y sale casi gratis: la base ya pasa a cada generador `sesion = { puntos, vidas, … }`. Con 0-2
   puntos, nivel 1; con 3-6, nivel 2; con 7 o más, nivel 3; y un tope por vidas (con 3 vidas, como mucho nivel 2; con 2 o
   menos, nivel 1). Quien falla no sube y no se desespera; quien acierta ve los tres últimos ítems del nivel 3 y no se aburre.
   Sin estado nuevo, sin tocar la base: `practicas/_comun/nivel.js` (tarea 134). Un alumno que falla cinco veces vuelve a
   empezar el ejercicio en el nivel 1, como hasta ahora.
4. **¿Subsecciones?** Sí, como **prácticas separadas** («bloques») bajo una sección «Ortografía» de la portada, y no como
   grupos del menú de una sola práctica: el progreso se guarda por posición y las tareas citan `['ortografia', n]`, así que en
   una práctica un ejercicio nuevo solo puede ir al final; con bloques, cada bloque se ordena por dificultad, un ejercicio
   futuro entra en el bloque que le toca, los menús son cortos y las tareas de contenido tocan carpetas disjuntas (caben a la
   vez). La práctica actual `ortografia` (45) no se toca: pasa a llamarse «Ortografía: lo más frecuente» y es el primer bloque.

### Los bloques

| id | slug | Bloque | Ejercicios (en orden de dificultad) | Tarea |
|---|---|---|---|---|
| 45 | `ortografia` | Ortografía: lo más frecuente | los 11 de siempre (a/ha, e/he, echo/hecho, ¿está bien escrita?, porque/por qué, vocativo, comas de significado, interrogativos, diacrítica, ¿? ¡! y espacios, sujeto-verbo) | hecha; niveles en la 143 |
| 64 | `ortografia-tildes` | Ortografía: las tildes | 1 la sílaba tónica (aguda, llana, esdrújula) · 2 ¿lleva tilde? (reglas generales) · 3 diptongos e hiatos · 4 las palabras de Matemáticas | 135 |
| 65 | `ortografia-letras` | Ortografía: las letras | 1 hay/ahí/ay, a ver/haber (y repaso de la h) · 2 b o v · 3 g o j y la diéresis · 4 otras letras (ll/y, mp/mb, r/rr, c/z/qu, -d/-z, cc, x/s) | 136 |
| 66 | `ortografia-puntuacion` | Ortografía: puntuación y mayúsculas | 1 mayúsculas · 2 el punto y la coma · 3 dos puntos, puntos suspensivos y el saludo · 4 el correo al profesor (y asunto/cuerpo) | 137 |
| 67 | `ortografia-palabras` | Ortografía: palabras que se confunden | 1 ¿junto o separado? · 2 suenan igual, se escriben distinto · 3 números y símbolos | 138 |
| 68 | `ortografia-ampliacion` | Ortografía: ampliación (más allá de 1.º; nunca ★) | 1 porque, por qué, porqué, por que · 2 formas verbales mal escritas · 3 siglas, abreviaturas y prefijos · 4 puntuación avanzada | 139 |

Los ids 57-63 son de la unidad 5 (tarea 122). Todos los bloques: `unidad: 3, transversal: true, seccion: 'ortografia'`,
`idioma: 'es'`, nombre y detalle en los dos idiomas.

### Qué aspecto de la ortografía de 1.º ESO se trabaja dónde

Inventario hecho con los saberes básicos de Lengua Castellana del Real Decreto 217/2022 (corrección ortográfica en la
producción escrita; reflexión sobre la lengua) y del Decreto 235/2022 de la Región de Murcia, tal como los despliegan los
libros de texto de 1.º ESO, más los errores que Juan Luis ha ido apuntando en los textos de sus alumnos (memoria «Ejercicio
de ortografía», 23 y 25-10). El texto literal de los decretos no se consultó: la búsqueda del 3-11 no dio el párrafo exacto.

| Aspecto | Dónde | Nivel 3 (más allá de 1.º) |
|---|---|---|
| Sílaba tónica; agudas, llanas y esdrújulas | tildes 1 | sobresdrújulas, compuestos, cuatro sílabas con diptongo |
| Reglas generales de acentuación | tildes 2 | monosílabos sin tilde (fue, dio, ti), -y y -s tras consonante, adverbios en -mente, mayúsculas con tilde |
| Diptongos, triptongos e hiatos | tildes 3 | hiatos con h, triptongos, ui/iu, aún/aun en frase |
| Tilde diacrítica | ortografia 9 (hecho) | — |
| Interrogativos y exclamativos | ortografia 8 (hecho) | — |
| Vocabulario de Matemáticas y numerales con tilde | tildes 4 | raíz, isósceles, algoritmo, decimotercero… |
| La h: hay/ahí/ay, a ver/haber; a/ha, e/he, echo/hecho | letras 1; ortografia 1-4 (hecho) | habría/abría, repaso con frases difíciles |
| b/v | letras 2 | excepciones (árabe, hervir, movilidad) y homófonos |
| g/j, gue/gui, güe/güi | letras 3 | diéresis, excepciones (tejer, crujir), palabras «de memoria» |
| ll/y, m ante p y b, r/rr, c/z/qu, -d/-z final, cc, x/s | letras 4 | -d/-z final, cc/c, x/s |
| Mayúsculas | puntuación 1 | cargos, genéricos geográficos, instituciones, títulos de obras, tras los dos puntos del saludo |
| Punto, coma en enumeraciones, coma con pero/aunque y conectores | puntuación 2 (vocativo: ortografia 6; significado: 7; sujeto-verbo: 11) | etc., conectores en medio, punto fuera del paréntesis |
| Dos puntos, puntos suspensivos, saludo de carta y correo | puntuación 3 | punto y coma, raya de diálogo, signos fuera de las comillas |
| ¿? ¡! y espacios | ortografia 10 (hecho) | — |
| Escritura digital: del chat al correo; asunto y cuerpo | puntuación 4 | registro, despedida, asunto/cuerpo |
| porque / por qué | ortografia 5 (hecho) | porqué y por que: ampliación 1 |
| Palabras juntas y separadas | palabras 1 | conque/con que/con qué, por que, a sí mismo, sinfín |
| Homófonos | palabras 2 | bienes/vienes, sabia/savia, grabar/gravar… |
| Numerales en letras, apócopes, ordinales, símbolos de unidades | palabras 3 | símbolos (kg, km, h, min, s), €, compuestos con tilde |
| Formas verbales que se escriben mal | ampliación 2 | impersonales de haber |
| Siglas, abreviaturas, prefijos | ampliación 3 | guion ante mayúscula o cifra, currículums |
| Punto y coma, raya, comillas, paréntesis | ampliación 4 | inciso del narrador, dos puntos frente a punto y coma |

**Fuera**: la gramática (leísmo, dequeísmo, concordancia, «si tendría»), salvo las impersonales de haber en la ampliación;
la separación silábica a final de línea; los extranjerismos y los latinismos. Si Juan Luis quiere alguno, es un ejercicio más
en el bloque que toque (al final del bloque), no un bloque nuevo.

### Plan de ★ semanales (propuesta; la fecha la fija la tarea del panel de cada unidad con la ENTREGA de la publicación)

Sigue al calendario del 25-10 (`apuntes-1eso-bilingue/comun/CALENDARIO-CURSO-2026-27.md`), que llega hasta `ortografia` 11
en la U6 · 2. Orden: primero lo que más falla y lo más fácil; la ampliación nunca.

| Semana | ★ | Lo publica |
|---|---|---|
| U6 · 3 (lun 15-2) | `['ortografia-puntuacion', 1]` Mayúsculas | 140 (jue 11-2) |
| U6 · 4 (lun 22-2) | `['ortografia-letras', 1]` hay, ahí, ay; a ver, haber | 140 |
| U7 · 1 (lun 1-3) | `['ortografia-tildes', 1]` La sílaba tónica | 141 (jue 25-2) |
| U7 · 2 (lun 8-3) | `['ortografia-tildes', 2]` ¿Lleva tilde? | 141 |
| U7 · 3 (15-3 o tras Semana Santa) | `['ortografia-tildes', 3]` Diptongos e hiatos | 141 |
| U7 · 4 (lun 12-4) | `['ortografia-tildes', 4]` Las palabras de Matemáticas | 141 |
| U7 · 5 (lun 19-4) | `['ortografia-palabras', 1]` ¿Junto o separado? | 142 (jue 15-4) |
| U8 · 1 (lun 26-4) | `['ortografia-letras', 2]` b o v | 140 |
| U8 · 2 (mar 4-5) | `['ortografia-letras', 3]` g o j | 140 |
| U8 · 3 (lun 10-5) | `['ortografia-letras', 4]` Otras letras | 140 |
| U8 · 4 (lun 17-5) | `['ortografia-puntuacion', 2]` El punto y la coma | 140 |
| U8 · 5 (lun 24-5) | `['ortografia-puntuacion', 3]` Dos puntos, puntos suspensivos y el saludo | 140 |
| U8 · 6 (lun 31-5) | `['ortografia-palabras', 2]` Suenan igual, se escriben distinto | 142 |
| Junio · 1 (lun 14-6) | `['ortografia-palabras', 3]` Números y símbolos | 142 |
| Junio · 2 (lun 21-6) | `['ortografia-puntuacion', 4]` El correo al profesor | 140 |

La tabla del calendario en los apuntes **no se edita desde este reparto** (condición de `autorizaciones.md`): la actualiza
Juan Luis o una sesión de los apuntes con las ENTREGA de 140-142.

### Las tareas

- **134** base (ALTO, 2 h; no en paralelo con 122, 130, 131): catálogo (64-68, `seccion`, nombre de la 45), sección
  «Ortografía» de la portada, `_comun/nivel.js` (umbrales, tope por vidas, `?nivel=` en «Probar sin código», `elegirDeNivel`,
  `etiquetaNivel`), `_comun/ortografia.js` (hueco, elegir, tocar, dos pasos), esqueletos, `docs/practicas-ortografia.md`, tests.
- **135-139** los cinco bloques (carpetas disjuntas; todas en paralelo con la 134 LISTA): 135 tildes (MEDIO), 136 letras
  (MEDIO), 137 puntuación (MEDIO), 138 palabras (**ALTO**: es donde más dobles formas válidas hay), 139 ampliación (**ALTO**,
  última en prioridad). Bancos con `nivel` en cada ítem, ≥ 16 por nivel, equilibrados, nunca por encima del nivel; cada
  ficha trae el reparto de ítems por nivel y sus trampas de la RAE.
- **140 → 141 → 142** revisión con clics, **lectura de todos los ítems** y publicación (ALTO, en cadena por `catalogo.js`),
  con la propuesta de ★ de su tramo y, en la 142, cómo ofrecer la ampliación.
- **143** niveles en los 11 ejercicios de la 45 (MEDIO, sin plazo, última): solo `nivel` en los ítems aprobados y frases
  nuevas donde un nivel quede corto; nada aprobado se toca.

### Reglas de contenido de la ortografía

Valen las comunes 4, 8 y 9. Y además (copiadas en cada ficha 135-143):

1. **Solo español**: `idioma: 'es'`; nombre y detalle en `{ es, en }` («Spanish spelling: …»).
2. **Regla de oro, versión ortografía**: ninguna opción puede ser también correcta; nunca como hueco ni como distractor dos
   formas que la RAE admita (lista de abajo); si la forma depende del sentido, la frase fuerza una sola lectura o se
   descarta (o va como «¿qué frase dice esto?»).
3. **Tres niveles por ejercicio** (1: lo que todo alumno de 1.º debe dominar y lo que más falla; 2: el resto de 1.º; 3: más
   allá), ≥ 16 ítems por nivel (≥ 12 si es de tocar o de tres opciones), equilibrados (≤ 60 % por botón), y el generador
   nunca da un ítem por encima del nivel de `nivelDe(sesion)`; el test lo comprueba por fuerza bruta.
4. **Frases cortas de la vida del instituto y de casa**, nombres inventados, nada ofensivo; realismo.
5. **Feedback ligado al ítem**: la regla aplicada a esa palabra o frase, con la buena en `<b>` y a la vista tras el fallo.
6. **`error` estable por confusión** (`v-por-b`, `sin-tilde-llana`), `^[a-z0-9-]{1,40}$`; `respuesta`, lo que puso el alumno.
7. **Palabras de uso en 1.º ESO**; las de Matemáticas, del vocabulario del curso.
8. **Dudas en `dle.rae.es`, `rae.es/dpd/` y `fundeu.es`** (solo lectura): lo que la RAE admita de dos maneras, fuera; lo dudoso,
   fuera; lo que un libro viejo diga distinto de la Ortografía de 2010, fuera.
9. **Nada de gramática** salvo lo que la ficha de la ampliación nombre; nada de división silábica a final de línea.

### Lo que nunca es distractor (dos formas válidas, o recomendación y no regla)

solo / sólo · este, ese, aquel con y sin tilde · aún / aun fuera de contexto · guion, truhan, hui, fie, rio, frio, Sion, Ruan
(monosílabos sin tilde desde 2010) · período / periodo, vídeo / video, cardíaco / cardiaco, olimpíada / olimpiada, alvéolo /
alveolo, policíaco / policiaco, fútbol / futbol, chófer / chofer, icono / ícono, élite / elite · kilómetro / quilómetro,
octógono / octágono, cinc / zinc, biznieto / bisnieto · enseguida / en seguida, deprisa / de prisa, aprisa / a prisa, enfrente /
en frente, asimismo / así mismo (como «también»), adonde / a donde, entretanto / entre tanto, bocabajo / boca abajo, sobremanera
/ sobre manera, alrededor / al rededor, en medio / enmedio (estas dos, desde el 6-11: propuesta de la 138, DPD 2.ª ed.) · treintaiuno / treinta y uno (y todos los 31-99) · undécimo / decimoprimero, duodécimo / decimosegundo,
decimotercero / décimo tercero (13.º-29.º), onceavo y doceavo como ordinales (el DLE los recoge) · imprimido / impreso, freído /
frito, proveído / provisto, iros / idos, los imperativos con -ros · posguerra / postguerra, clubs / clubes, OVNI / ovni, los
extranjerismos (wasap / WhatsApp, güisqui / whisky) · l / L (litro), 5 % / 5%, 5 € / 5€, 1.º / 1º, n.º / nº, 12 000 / 12.000
(la RAE pide espacio; los materiales del curso llevan punto) · veintiún alumnas / veintiuna alumnas, la primer vez · comillas
inglesas / latinas · coma / punto y coma en frases cortas · casa / caza, cocer / coser y todo par que solo sea homófono con
seseo (en Murcia se distinguen) · «Mar Menor» (el genérico es parte del nombre) · Sol / sol, Luna / luna, Tierra / tierra,
Internet / internet, Ayuntamiento / ayuntamiento, Estado / estado, Iglesia / iglesia (dependen del sentido) · «examen de
Matemáticas» / «las matemáticas» (asignatura frente a ciencia: solo contextos inequívocos de asignatura).

**Voseo, criterio estricto** (decisión de Juan Luis del 9-11, a propuesta de la 142): un ítem de tildes se quita solo si en
voseo es **la misma palabra con otra tónica** (*cuídate* / cuidate, *cómetelo* / comételo, *explícaselo* / explicáselo). Las
palabras que en voseo dan **otra** palabra, una forma verbal, se quedan: *casa* (casá), *cocina* (cociná), *causa* (causá),
*idea* (ideá). Vale para todos los ítems de tildes de la ortografía y para la 2.ª reabierta de la 135.

## Orden de prioridad de la ortografía (por los plazos de publicación)

1. **134** (base; ALTO; LIBRE desde el 3-11; plazo mar 1-12). Mientras, nada más puede empezar.
2. Con la 134 LISTA, **a la vez**: 136 y 137 (MEDIO; plazo mar 26-1), 135 (MEDIO; mar 9-2), 138 y 139 (ALTO; mar 23-3) y 143
   (MEDIO; sin plazo). Caben seis sesiones sin estorbarse (carpetas disjuntas); por plazos, primero 137 y 136.
3. **140** (jue 11-2) → **141** (jue 25-2) → **142** (jue 15-4), en cadena por `catalogo.js`.
4. La tarea del panel de cada unidad (U6, U7, U8: las dan de alta sus montadoras en este reparto) monta los ★ con las ENTREGA
   de 140-142; la tabla del calendario de los apuntes la actualiza Juan Luis o una sesión de los apuntes.

## Tareas 144-161: la unidad 6 (Algebra) en la app (2026-11-03, s-20261103T140356-12629e13)

Dadas de alta el 3-11 por la misma sesión que montó el reparto de la unidad 6
(`apuntes-1eso-bilingue/6. Algebra/reparto-unidad6/`), por la regla de Juan Luis del 2-11 («las piezas de la app se dan de alta
como fichas en `reparto-practicas-u2/`, no en el reparto de la unidad»). La unidad 6 se da del **lun 1-2 al vie 26-2** (16 clases,
cuatro semanas; pruebas tipo test los viernes 5-2, 12-2 y 19-2; tipo test 4 sin día; examen final el **viernes 26-2**). Es la
primera unidad con letras. Sus destrezas se citan con los ids de `6. Algebra/inventario-unidad6.tsv`, **que aún no existe**: lo
propone la tarea 01 de aquel reparto y lo aprueba la 02 con Juan Luis (firma F0; acta `6. Algebra/inventario-unidad6-revision.md`).
Las fichas 145-155 citan las destrezas por descripción y la 144 pone los ids definitivos en `DESTREZAS` y en el §7 de
`docs/practicas-unidad6.md`. **Hasta el acta no entran** `x²`, las sucesiones, los casos `ax = b` sin solución o con infinitas, `x`
en el denominador ni los denominadores con paréntesis (son puntos a decidir de la 02); si entran, se añaden como ejercicio a la
práctica que toque (propuesta en la ENTREGA), no como práctica nueva. Los números 134-143 y los ids 64-68 son de la ampliación de
la ortografía (otra coordinadora, el mismo día; acordado por mensaje): su tarea 140 publica los ★ de ortografía de las semanas 3 y
4 de la U6.

| id | slug | nombre (es / en) | nEjercicios | semana (bloque de la portada) | destrezas (descripción; ids tras F0) |
|---|---|---|---|---|---|
| 69 | `traduce` | Del enunciado al álgebra / From words to algebra | 4 | 1 | traducir una frase a una expresión (el doble, la mitad, tres más que, tres menos que, el siguiente, consecutivos) y una expresión a una frase; situaciones (un plan de 5 € al mes más 2 € por giga: `5 + 2g`); si el acta las admite, sucesiones (`2n + 1`) |
| 70 | `valor-numerico` | Valor numérico / Evaluate | 3 | 1 | sustituir un valor (natural, entero, fracción sencilla según el acta) en `ax + b`, `a(x ± b)` y, si el acta lo admite, `x² ± c`; completar una tabla de valores; «¿para qué valor vale…?» (tanteo, preludio de la ecuación, solo si el acta lo admite) |
| 71 | `terminos-semejantes` | Términos semejantes / Like terms | 4 | 1 | ¿son semejantes?; reducir (`5x + 2x − 3x`, `7x + 2y − 3x + y`); coeficiente y parte literal; cazar el error (`3x + 2 = 5x`, `x · x = 2x`) |
| 72 | `es-solucion` | ¿Es solución? / Is it a solution? | 4 | 2 | comprobar sustituyendo; ¿qué ecuación tiene solución 5? (opciones con soluciones distintas); identidad o ecuación (si el acta); escribe una ecuación con solución dada (campo libre: cualquier ecuación válida) |
| 73 | `transposicion` | Pasa al otro lado / Move it across | 5 | 2 | los cuatro niveles del guión con números (`3 + 2 = 5 → 3 = 5 − □`; `3 · 2 = 6 → 3 = 6 : □`; bidireccional; con jerarquía); ecuaciones de una operación; de dos operaciones paso a paso; `3x = 12` frente a `12x = 3` (fracción irreducible) |
| 74 | `resuelve` | Resuelve / Solve it | 4 | 3 | `x` en los dos miembros sin paréntesis ni denominadores: elegir el paso siguiente correcto; escribir la solución (negativa o fracción); ¿cuál es el primer paso?; comprobar |
| 75 | `parentesis-algebra` | Paréntesis / Brackets | 4 | 3 | quitar paréntesis (`3(x − 2)`, `−(x − 2)`, `−2(3 − x)` con enteros); elegir el desarrollo correcto; resolver con paréntesis; cazar el error (`3(x − 2) = 3x − 2`) |
| 76 | `denominadores` | Quita denominadores / Clear the fractions | 4 | 3 | el m.c.m. por el que hay que multiplicar; elegir la ecuación equivalente sin denominadores; resolver `x/2 + x/3 = 5`; `x/7 = 24/7` |
| 77 | `problemas-ecuaciones` | Problemas con ecuaciones / Word problems | 5 | 4 | qué es `x`; qué ecuación plantea el problema (opciones no equivalentes); resolver y contestar (campo); interpretar (¿qué pide: la edad de la hermana, no `x`?); ¿tiene sentido la solución? (7,5 personas) |
| 78 | `errores6` | Caza el error / Spot the mistake | 3 | 4 (toda la unidad) | los errores típicos de la unidad como resoluciones con un paso mal (el signo al transponer, el factor que pasa restando, la distributiva, el m.c.m., los términos no semejantes) |
| 79 | `leelo6` | Léelo en inglés / Say it in English | 4 | toda la unidad | vocabulario: unknown, like terms, coefficient, solve for x, both sides, twice, three more than, consecutive, equation, solution, check, brackets, expand; leer `2x + 3` (*two x plus three*) y `x/2` (*x over two*); las consignas de examen |

- **144** base de la unidad 6 (ALTO): `_comun/algebra.js` (expresión lineal `a·x + b` y ecuación con **fracciones exactas** de
  `fracciones.js`; `deTexto` sin `eval` para lo que teclea el alumno; `aTexto`/`aHtml` con la notación del acta; `enPalabras` y
  `lecturasValidas` en los dos idiomas; `expandir`, `reducir`, `resolver`, `esSolucion`, `pasos`, `sinDenominadores`;
  `ERRORES_TIPICOS`; `FRASES` del hilo de traducción), catálogo (ids **69-79**, `disponible: false`; `UNIDADES` con la U6 desde el
  1-2), portada (cinco bloques), `DESTREZAS`, esqueletos, tests (también `practicas-editor` y `practicas-espacio`, que cuentan
  unidades: lección de la 98).
- **145-155** las once prácticas (MEDIO; carpetas disjuntas; todas en paralelo con la 144 LISTA): 145 `traduce`, 146
  `valor-numerico`, 147 `terminos-semejantes` (semana 1); 148 `es-solucion`, 149 `transposicion` (semana 2); 150 `resuelve`, 151
  `parentesis-algebra`, 152 `denominadores` (semana 3); 153 `problemas-ecuaciones` (semana 4); 154 `errores6`, 155 `leelo6` (toda la
  unidad). **Mejor con la hoja y el examen de su semana ya cerrados** en el reparto de la U6 (lección de la U4): si existen, excluyen
  sus casos desde el principio (hoja en claro; examen por huella FNV-1a de la forma canónica, nunca en claro).
- **156 → 157 → 158 → 159** revisión con clics y publicación por semana (ALTO, en cadena por `catalogo.js`), con el cotejo contra la
  hoja y los exámenes de la U6 y la propuesta de la tarea semanal (★ de ortografía: `['ortografia', 10]` y `['ortografia', 11]` en
  las semanas 1 y 2; `['ortografia-puntuacion', 1]` y `['ortografia-letras', 1]` en las 3 y 4, de la ENTREGA de la 140): antes del
  **mié 27-1**, **jue 4-2**, **jue 11-2** y **jue 18-2** (la portada no enseña la U6 hasta el 1-2).
- **160** las cuatro tareas de la U6 en el panel, con Juan Luis delante (ALTO, MANUAL), calcada de la 116, la 121 y la 132; se puede
  montar por semanas; desbloquea la tarea 34 del reparto de la U6 (Classroom, firma F11).
- **161** los generadores `src/ejercicios/expresiones_algebraicas.js` y `ecuaciones_primer_grado.js` de la app principal al día con
  el inventario (MEDIO; con F0), como la 112 con `fracciones_*` y la 133 con `decimales.js`: `items`, distractores de errores típicos,
  nunca opciones equivalentes, fracciones exactas en vez de `redondear`.

**Reglas de contenido de la unidad 6**: en cada ficha 144-161 (sección propia) y en `6. Algebra/reparto-unidad6/proyecto.md`. La
trampa propia de la unidad, heredera de la de las fracciones equivalentes y las escrituras de un decimal: **dos expresiones
equivalentes son la misma respuesta, y dos ecuaciones con la misma solución también** (`2x + 3` y `3 + 2x`; `x/2` y `½x`; forma
canónica con fracciones exactas, nunca coma flotante ni `eval`); la notación del acta (`3x`, `x/2` como fracción, `·` solo entre
números); ni porcentajes, ni segundo grado, ni sistemas, ni dos incógnitas.

## Orden de prioridad de la unidad 6 (por los plazos de publicación)

1. **144** (base; ALTO) con la propuesta de inventario de la 01 de la U6 (con F0 firmada, mejor: ids definitivos), y a la vez **161**
   (MEDIO; con F0).
2. **Semana 1**: 145, 146, 147, 155 → **156** publica antes del mié 27-1.
3. **Semana 2**: 148, 149 → **157** (jue 4-2). **Semana 3**: 150, 151, 152 → **158** (jue 11-2). **Semana 4**: 153, 154 → **159** (jue 18-2).
4. **160** con Juan Luis, por semanas, cuando cada publicación diga qué queda publicado (la semana 1 antes del mié 27-1).
Las tareas de Classroom de cada semana las programa la tarea 34 del reparto de la U6 cuando la 160 las haya montado.

## Tareas 162-163: tercera publicación de la U4, las cinco prácticas sin publicador (2026-11-05, s-20261105T221931-c3838727)

Dadas de alta el 5-11 por encargo de Juan Luis («PU2: tarea de publicación. Dala de alta.»). La 119 y la 120 (2-11) publicaron
`equivalentes` y `compara` y reabrieron otra vez las cinco prácticas de las semanas 2 y 3 de la U4; las cinco reabiertas se cerraron ese
mismo día (LISTAS, sin publicar) y ninguna tarea las publicaba. Sin publicarlas no avanzan la 121 (semanas 2 y 3 en el panel) ni la tarea
29 del reparto de la U4 (Classroom).

- **162 → 163** (ALTO, en cadena por `catalogo.js` y `docs/practicas-unidad4.md`, como 119 → 120): la 162 publica `fraccion-de` y
  `suma-resta` (semana 2; antes del jue 17-12) y la 163 `multiplica-divide`, `combinadas-fracciones` y `errores4` (semana 3; antes del mar
  22-12, límite jue 7-1), mejor las dos antes del mar 8-12 (plazo de la 121). Cada una deja al día la propuesta de la tarea de su semana,
  que la 121 monta con Juan Luis. **No van a la vez que la 122** (base de la U5, EN CURSO desde el 5-11 a las 22:20Z), que también toca
  `catalogo.js`: la 162 se coge cuando la 122 esté LISTA (la 134, que tenía `catalogo.js` sin commitear, cerró el 5-11, 43a2c00).

## Tareas 164-168: lo que Juan Luis decidió el 6-11 sobre las propuestas pendientes (2026-11-06, s-20261106T125246-dae3dde3)

Dadas de alta el 6-11 por la coordinadora s-20261106T125246-dae3dde3, con Juan Luis respondiendo a la lista de decisiones pendientes de todos
los repartos («Hazlo tú», «Resuélvelo», «Decide tú»). Detalle y porqués en `hechos/notas/s-20261106T125246-dae3dde3-altas-164-168.md`.

- **164** (MEDIO, 45 min) enlace «probar» por ejercicio en el editor de tareas, y **165** (MEDIO, 25 min)
  `docs/practicas-como-empezar.md` en una línea: las propuestas 1 y 2 de la 113, aprobadas el 6-11; antes del lun 14-12.
  Encadenables (ficheros disjuntos); la 165 no va a la vez que la 140 o la 141 (`README.md`).
- **166** (MEDIO, 1 h) **toda tarea puntúa sobre 100** (decisión de Juan Luis: «Las tareas deben puntuarse sobre 100»): cada
  ejercicio que cuenta pesa 100 / (★ + `nElegir`); las de 6 ★ + 4 no cambian de nota.
- **167** (MEDIO, 45 min, con Juan Luis para la ejecución) el banco REST (`herramientas/probar-reglas.mjs`) guarda y restaura lo
  que encuentra en la cuenta de prueba A, en vez de borrarlo (propuesta 10 de la 113).
- **168** (ALTO, 50 min) revisar los ~45 ítems nuevos de la 143 (Juan Luis: «resuélvelo tú de manera autónoma») y poner
  alrededor / en medio en el §6 de `docs/practicas-ortografia.md`. La 140 la espera por ese fichero.

Decisiones del 6-11 que cambian fichas existentes (sin tarea nueva):
- **126**: ejercicio 6 «Combinadas» (opción (b) de la ENTREGA de la 122, punto 1; Juan Luis), `nEjercicios` 5 → 6 en
  `catalogo.js` y el total de la U5 en `tests/practicas-comun.test.js` lo cambia la propia 126, que por eso **no va a la vez
  que la 162 ni la 163** (ni ninguna otra con `catalogo.js`).
- **125 y 126, contextos** (Juan Luis lo dejó a la coordinadora): la cena y las botellas, solo en el papel; **la vuelta entra en la
  app solo dentro de la fruta al peso y la gasolina**, porque U5-1A-01 es nuclear y sin ella la app no la practicaría, y así los
  contextos del papel (tienda de varios artículos, cena, botellas) siguen sin verse antes del examen.


## Tareas 169-170: cuarta publicación de la U4, las cinco prácticas otra vez sin publicador (2026-11-11, s-20261111T215225-39c1f4f5)

Dadas de alta el 11-11 por encargo de Juan Luis («Da de alta las tareas que las publiquen, con la propuesta de la tarea semanal al día y la
121 como siguiente paso. Usa como modelo las fichas de la 162 y la 163. El plazo es antes del martes 8-12»). La 162 y la 163 (6-11) **no
publicaron nada**: reabrieron por tercera vez `fraccion-de`, `suma-resta`, `multiplica-divide`, `combinadas-fracciones` y `errores4`, y las
cinco reabiertas cerraron ese mismo día (LISTAS, sin publicar, sin publicador). Sin publicarlas, la 121 no puede montar las semanas 2 y 3 en
el panel ni la tarea 29 del reparto de la U4 programarlas en Classroom.

- **169 → 170** (ALTO, 1 h cada una, en cadena por `catalogo.js` y `docs/practicas-unidad4.md`, como 162 → 163): la 169 publica
  `fraccion-de` y `suma-resta` (semana 2) y la 170 `multiplica-divide`, `combinadas-fracciones` y `errores4` (semana 3), las dos **antes del
  mar 8-12** (plazo de la 121). Cada una deja al día la propuesta de la tarea de su semana, que la 121 monta con Juan Luis.
- **Criterio de reapertura** (decisión de la coordinadora del 11-11, que Juan Luis puede cambiar): es la quinta revisión y cada una ha
  encontrado algo que la anterior no miraba. Se reabre solo por un caso del papel que la práctica **pregunta** con los mismos datos (en
  cualquier orden y con el signo en cualquier operando), por la regla de oro, el realismo o un fallo en pantalla. **No** por lo que las
  publicaciones anteriores dejaron «fuera de criterio» y nadie decidió desde el 30-10 (inversos, opciones que están bien de un U4-3C-11,
  pasos compartidos que el ítem no pregunta, líneas de una sola operación, variantes sin signo, potencias de las hojas): ver los mismos
  números en otra tarea no enseña la respuesta del examen. Las dos fichas lo copian.
- **Si reabren una, no se queda sin publicador**: la terminada empieza por `PARCIAL:` (como la de la 121) y la misma tarea se vuelve a
  reclamar cuando cierre la reabierta, para revisar solo lo reabierto.
- El 9-11 se renombraron los `.tex` de los exámenes semanales de la U4 (`examen-u4-semanaN*.tex`; commit eeed01f de la carpeta de apuntes):
  solo cambió una línea de cabecera; un barrido con los nombres viejos no lee ningún examen. Está en las trampas de las dos fichas.
- Siguen **sin publicador**, fuera de este encargo: `lee-decimales`, `compara-decimales`, `suma-resta-decimales` y
  `multiplica-divide-decimales` (U5; la 132 espera), y `ortografia-tildes`, `ortografia-palabras` y `ortografia-ampliacion` (propuesta 1 de la
  142). Los dos lo dicen en el tablón; los da de alta la coordinadora cuando Juan Luis lo pida.
- **El tablón, más corto**: el 11-11 la coordinadora lo regeneró entero (pesaba unos 110 000 tokens y ninguna sesión podía leerlo   «entero») y movió el historial de líneas «Actualizado» a `hechos/notas/s-20261111T215225-39c1f4f5-historial-tablon.md`. El guion que
  lo regenera desde `hechos/` está en `hechos/notas/s-20261111T215225-39c1f4f5-regenerar-tablon.py`
  (`python3 -I <guion> reparto-practicas-u2 > /tmp/x && mv`, ver su cabecera): úsalo en vez de rehacer las filas a mano.

## Tareas 171-194: el botón «No lo sé» en todas las prácticas (2026-11-12, s-20261112T221031-a65e0c81)

Juan Luis propuso el 12-11 un botón «No lo sé» / «I don't know» en los ejercicios: al pulsarlo, el alumno ve cómo se hace ese ítem y cuál
es la solución; cada 3 pulsaciones pierde 1 punto. Aprobó las reglas (no es fallo, no quita vida, corta la racha, las ayudas se cuentan
aparte en `ayudas`, el ítem siguiente es otro, «No sé hacerlo» en los ejercicios de procedimiento) y, tras probar la muestra, pidió:
«Publícalo y hazlo extensivo a todos los ejercicios interactivos desde la unidad 1. Si es necesario, usa la skill reparto».

- **Hecho por la coordinadora antes del alta** (commits 1b74b06, 5d1dda1 y los dos siguientes de `main`): la base común
  (`contador.js`, `nube.js`, `base.js`, `textos.js`, `estilos.css`), el contrato en `plantilla/`, `fraccion-de` y
  `multiplica-divide` como modelos, `docs/no-lo-se.md` (la especificación que leen todas las fichas) y
  `tests/practicas-no-lo-se.test.js`, que carga **cada** práctica del catálogo sin navegador y prueba sus explicaciones. Ese test y
  `practicas/_comun/` no los toca ninguna tarea (salvo la última revisión, una línea).
- **171-189 (MEDIO, 1 h 30 min, todas independientes entre sí)**: escribir la `explicacion` (o `sinAyuda`) de cada ejercicio, por
  grupos de 3-5 prácticas de la misma unidad. Cada una toca solo las carpetas de sus prácticas y un test nuevo por práctica
  (`tests/practicas-ayuda-<slug>.test.js`), así que no comparten ningún fichero. U4: 171, 172 · U5: 173, 174 · U6: 175-177 ·
  U3: 178-180 y la ortografía 181, 182 · U2: 183-186 · U1: 187-189.
- **190-193 (ALTO, 1 h 30 min)**: revisión con criterio de profesor (leer 20 explicaciones por ejercicio e idioma, clics, corregir).
  190 = U4 y U5 (tras 171-174; incluye las dos prácticas modelo) · 191 = U6 (tras 175-177) · 192 = U3 (tras 178-182) · 193 = U1 y U2
  (tras 183-189). La última en cerrar quita del test genérico la línea que salta las prácticas sin empezar.
- **194 (MEDIO, 1 h, independiente)**: enseñar `ayudas` en el panel del profesor (`resultados.js`, `profesor.js`,
  `profesor-hoy.js`), sin tocar el CSV.
- **Orden de prioridad**: primero la unidad en curso y las que vienen (171, 172, luego 173-177), después el repaso (178-189). La 194,
  cuando haya una sesión MEDIO libre.
- **Lo empujado se ve**: las prácticas publicadas enseñan el botón en cuanto su commit llega a `main`. Por eso cada tarea lee a mano
  sus explicaciones antes de empujar, y no se espera a la revisión para publicar (decisión de la coordinadora: una explicación con la
  solución comprobada por test y leída por quien la escribe vale más que ningún botón durante semanas; Juan Luis puede cambiarla).
- **`sinAyuda`**: solo «es un juego» o «va por pasos» (`sesion.aciertos` como número de paso). Cualquier otro caso no lo decide una
  tarea MEDIO: `sinAyuda: 'Pendiente de decisión: …'` y hallazgo; lo resuelve la revisión o Juan Luis.
- **Fuera de este encargo**: la app principal (`src/ejercicios/`, `index.html`), que tiene otro motor y otro contador; la serpiente
  y los demás juegos sueltos. Si Juan Luis lo quiere también ahí, es un alta nueva.
- **Cuántas sesiones a la vez**: las 19 de escritura y la 194 no comparten ficheros; el límite es la máquina (`npm test` tarda ~20 s y
  cada sesión abre su servidor en un puerto propio, 81NN). Recomendado: hasta 4 a la vez.
- Otra sesión, ajena al reparto, hacía el 12-11 arreglos sueltos en `division` y `factorizaciones` sin comitear: las fichas mandan
  mirar `git status --short` de cada carpeta antes de tocarla.

## Decisiones del 13-11: tareas 195-196 y cuatro reabiertas (coordinadora s-20261111T215225-39c1f4f5)

Juan Luis contestó a la lista de decisiones pendientes:

- **195 (ALTO, 1 h 15 min)**: publica `lee-decimales`, `compara-decimales`, `suma-resta-decimales` y `multiplica-divide-decimales`
  (U5), que la 130 y la 131 reabrieron el 8-11 y dejaron sin publicador; pone al día las dos propuestas de tarea semanal de la U5. Espera
  a la **190** (revisión del «No lo sé» de la U4 y la U5, RELEVABLE el 13-11). La **132** espera ahora a la 195.
- **196 (ALTO, 1 h 15 min)**: publica `ortografia-tildes`, `ortografia-palabras` y `ortografia-ampliacion`, que la 141 y la 142
  reabrieron el 9-11; pone al día la tabla de ★ de la U7, la U8 y junio. Espera a la **192** (revisión del «No lo sé» de la U3 con la
  ortografía, RELEVABLE el 13-11). La 195 y la 196 comparten `catalogo.js`: en cadena, en cualquier orden.
- **Ampliación de ortografía: (b), entre los «a elegir» de las tareas de la U8**, nunca ★ (sustituye al «(c) por defecto» de la 142).
  La 196 propone qué ejercicio va en qué paquete.
- **Reabiertas** (MEDIO, cortas, carpetas disjuntas: caben a la vez):
  - 149 `transposicion`: el feedback de `signo-cambiado` llama positivo a un negativo en la forma «producto» (hallazgo 1 de la 191).
  - 151 `parentesis-algebra`: el feedback escribe una igualdad falsa cuando hay algo delante del paréntesis (hallazgo 2 de la 191).
  - 153 `problemas-ecuaciones`: el dinero del ej. 5, con decimales y no con fracciones; las edades (y todo pedido que no es la x) del ej. 4,
    con la cuenta (hallazgos 4 y 5 de la 191).
  - 104 `suma-resta` (publicada; sigue publicada): el ej. 5 reparte mal las sumas (1/2 + 1/6, el 18 % de los ítems). Espera a la 190,
    que hereda su carpeta. Plazo: lun 21-12.
- **Criterio nuevo de reapertura: variedad.** Por el caso de `suma-resta`, la coordinadora lo extiende a las publicaciones 195 y 196: un
  ítem que sale en más del 10 % de los de un ejercicio se reabre. Juan Luis puede cambiar el umbral.
- **Fracciones con raya o con barra** en la U6 (hallazgo 3 de la 191): **sin decidir**. Si Juan Luis elige la raya, se añade a las
  reabiertas de la 149, la 151 y la 153 antes de que nadie las coja, y hay que reabrir también `resuelve` (150) y `leelo6` (155).
- **Cambios sin commitear en `division`, `semaforo`, `factorizaciones`, `fichas-del-parchis` y `divisiones`** (12-11 y 13-11): son de
  Juan Luis, hechos en sesiones sueltas fuera del reparto que esperaban su «publícalo». Mientras sigan ahí, la 183, la 186 y la 187 no se
  pueden coger (sus fichas lo mandan mirar).

## Decisiones del 14-11: hallazgos de la 193 (coordinadora s-20261114T205046-d42ceb19)

La revisión 193 (el «No lo sé» de la U1 y la U2) dejó veinte hallazgos fuera de criterio en `salidas/193-revision-no-lo-se/ENTREGA.md`.
Los números son los de esa lista.

**Decididos por Juan Luis (14-11)**

- **1. «·» y no «×» en la U1 de la app.** Las prácticas ya lo escriben; solo estaba mal `docs/no-lo-se.md`, corregido por la
  coordinadora. El papel de la U1 de este curso sigue con «×». El test genérico aún deja pasar «×» en la U1: lo cierra la 197.
- **5. El rosal regado cada N días de `clasificador` se queda**: donde llueve a menudo es creíble.
- **6. Las atracciones de la feria de `reloj`, en minutos y no en días** (reabierta de la 12, con cota propia de 3 a 20 minutos y test).
- **2, 3 y 4**: los dejó a la coordinadora («que lo decida Fable»); están abajo. No queda nada pendiente de Juan Luis.

**Decididos por la coordinadora** (Juan Luis puede cambiarlos)

- **2. Los decimales salen del ej. 3 de `constructor`** (reabierta 26): fuera la rama `decimal` de `generarComa` (el 45 % de los
  ítems de «coma»). Los decimales son de la U5 y la ficha 26 ya los prohibía salvo como pista; se queda el señuelo 12,5 de los ítems de
  miles, que es la destreza 1B-05 y solo se lee. La rama se guarda como función aparte; llevarla a `lee-decimales` (U5) es una propuesta
  para Juan Luis, no un alta, porque cambia el número de ejercicios de una práctica publicada.
- **3. La glosa inglesa del feedback español de `division` se queda**, en cursiva como en la introducción. Juan Luis lo dejó a la
  coordinadora («son alumnos de bilingüe: tampoco es grave»): es corta, es la frase clave de la práctica y ya se enseña así en la
  introducción. No se repone en la tarjeta ni se añaden glosas a más textos. Un grep por las 33 prácticas no encuentra otras.
- **4 ★ `imposibles`, ej. 1: con contexto, solo parejas con m.c.d. ≥ 2; sin contexto, el m.c.d. 1 sigue saliendo** (reabierta 10, la
  misma del punto 8). Juan Luis lo dejó a la coordinadora. «El mayor número de grupos iguales» con respuesta 1 es el caso de las pulseras
  de la regla de realismo: matemáticamente es cierto, pero el alumno no ve ahí un reparto; con números a secas, en cambio, saber que el m.c.d. puede ser 1 es justo lo que se practica.
- **7 ★ `expresion`: se arregla** (reabierta 24). «Sin «todo» no hay paréntesis» es falso en el ej. 2 de la misma práctica; la regla pasa a ser la jerarquía.
- **8 ★ `imposibles`: se arregla** (reabierta 10, con el 4). «Con tres números ya no coincide» es falso (3, 4, 5): la comprobación «no vale»; y `generarTres`, con tres números distintos y sin tope de intentos.
- **9 ★ `clasificador`: se arregla** (reabierta 11). Comillas “ ” en inglés y mayúscula inicial, y se leen las 24 razones del banco por si alguna dice la receta falsa que la 193 quitó de la tarjeta.
- **10 `exponente`: se arregla** (reabierta 21). «Multiplicado por sí mismo e veces» no es exacto; el feedback dirá lo de los apuntes y la tarjeta, «un producto de e factores iguales».
- **11 `fichas-del-parchis`: se arregla** (reabierta 114). «5 = 5» y «quedan 1 amarilla» son erratas que ve el alumno en una práctica que se hace en clase.
- **12 `errores`: se arregla** (reabierta 14). Sin «único», la corrección de «m.c.d. = 0» no explica por qué es 1.
- **13 `errores1`: se arregla** (reabierta 32). Mayúscula tras dos puntos, y «7² y 7² no dependen una de otra» no tiene sentido: los dos números, distintos.
- **14 `criba`, `rectangulos`, `imposibles`: se arregla.** El feedback de `criba` ej. 3 dirá lo que la tarjeta (reabierta 05); el «<» sin escapar es HTML mal formado (05, 10 y, para `rectangulos`, la 198).
- **15 `semaforo` y `divisores`: se arregla** (reabiertas 02 y 17). El feedback da el método antes que la cifra, y la pareja del fallo no contradice el consejo de la práctica.
- **16 «·» entre grupos de cifras: se arregla** (reabiertas 26, 28 y 29). Tras la decisión 1, «·» es el producto en toda la app: los grupos van con su nombre y «;».
- **17 concordancias y puntuación: se arreglan todas.** Son baratas y un alumno las ve. Van en la reabierta de su práctica (23, 28, 29) o en la 198 (`distributiva`, `raiz`, `leelo`, `arbol`).
- **18 menores: se arreglan, salvo uno.** «A calculation», los espacios de miles, «12 dm de lado» y «4 and 8 are a divisor pair» (lo de `leelo` era inexacto) van en la 21 y la 198. **Se deja** el feedback común de `_comun/relaciones.js` (`explicacionCompleta`): es correcto, lo usan dos prácticas con sus tests y acortarlo es gusto, no error.
- **19 signos sueltos a 375 px: tarea propia de la base, la 197 (ALTO).** Una sola solución en `_comun` (propuesta: un ayudante de la base que meta el signo dentro del bloque de la cuenta, sin `nowrap`), medida a 375 px antes y después; ninguna práctica se parchea.
- **20 `constructor`: se arregla** (reabierta 26). El feedback dirá el método que ya da la tarjeta, no «la mejor es el 8».
- **`noLoSe` en los ejercicios mixtos: se queda el criterio de la 193**, sin cambios. «No sé hacerlo» donde predomina calcular y «No lo sé» donde predomina elegir es la regla que Juan Luis aprobó el 12-11; la etiqueta no cambia ni la tarjeta ni la puntuación, y la 193 los miró uno a uno.
- **La introducción del ej. 4 de `division`** lleva la misma glosa inglesa en cursiva: se queda, por lo mismo que la 3.

**Lo dado de alta**

- **Quince reabiertas** (`hechos/reabiertas/NN--s-20261114T205046-d42ceb19-*.md`), una por tarea dueña, todas MEDIO y de 30 min a 1 h
  aunque la ficha diga otra cosa (la banda y la duración de la tabla son las de la ficha original): 02 `semaforo`, 05 `criba`,
  10 `imposibles` ★, 11 `clasificador` ★, 12 `reloj`, 14 `errores`, 17 `divisores`, 21 `exponente`, 23 `division`, 24 `expresion` ★,
  26 `constructor`, 28 `potencias10`, 29 `dictado`, 32 `errores1` y 114 `fichas-del-parchis`.
- **197 (ALTO, 1 h 30 min)**: la base, los signos pegados a la cuenta, y el «×» de la U1 en el test genérico.
- **198 (MEDIO, 1 h)**: los retoques de una línea de ocho prácticas sin reabierta (`rectangulos`, `arbol`, `divisiones`, `baldosas`,
  `leelo`, `jerarquia`, `raiz`, `distributiva`). Una tarea y no ocho reabiertas: cada una es un cambio de diez minutos.
- **Todas pueden ir a la vez**: cada reabierta toca solo la carpeta de su práctica y sus tests; la 198, otras ocho carpetas; la 197,
  solo `_comun` y los tests comunes. Ninguna toca `catalogo.js` (todas están publicadas y siguen publicadas). Recomendado: hasta 4 a la vez.
- **Orden de prioridad**: primero las tres ★ (24, 10, 11), que enseñan algo falso; después 26 (los decimales), 12 y 21; luego el resto, la 198 y la 197.
- **Regla para todas**: la tarjeta del «No lo sé» ya dice bien lo que se corrige; el feedback reutiliza su función y no inventa una
  tercera versión. Los generadores no cambian salvo en la 10, la 12, la 26 y la 32, que lo dicen (y la frase de un ítem de `leelo` en la 198).

## Decisiones del 14-11: colocar paréntesis en la U3, la U4 y la U5 (coordinadora s-20261114T212714-761c8123)

Encargo de Juan Luis (14-11): «Los ejercicios de colocar paréntesis me gustan mucho. Espero que hagas otros similares en la U3, en la U4
y en la U5». Se refiere a `parentesis` (U1, id 16), sobre todo al ej. 1: todos los resultados posibles, apagados, que se encienden al
conseguirlos. Nadie contestaba preguntas: lo ha decidido la coordinadora y Juan Luis puede cambiar cualquier punto.

**Lo que había**: U3 `parentesis-enteros` ej. 5 (una diana de un solo par de paréntesis, U3-4A-04); U4 `combinadas-fracciones` (cuál
primero, paso a paso, caza el error); U5 `multiplica-divide-decimales` ej. 6 (combinadas). Ninguna tiene el «encuentra todos».

**Decisiones**

- **Tres prácticas nuevas, no ejercicios al final de las que hay**: `coloca-enteros` (80, U3), `coloca-fracciones` (81, U4) y
  `coloca-decimales` (82, U5), «Coloca los paréntesis. Con enteros / fracciones / decimales». Porque un ejercicio añadido a una práctica
  publicada se ve en cuanto se empuja (no hay `disponible` por ejercicio) y saltaría la revisión con clics; porque cambiar `nEjercicios`
  obliga a tocar `catalogo.js` y los totales de `tests/practicas-comun.test.js` en cada tarea y las pondría en serie; y porque las tres
  prácticas que habría que ampliar tienen ya cinco o seis ejercicios de otro tipo y una historia de reaperturas. Añadir al final no
  rompería el progreso ni las tareas (se guardan por posición y citan `[slug, n]`), pero no compensa. Nacen con `disponible: false`.
- **Un motor común**, `practicas/_comun/parentesis-motor.js`, con la aritmética inyectada (naturales, enteros, fracciones exactas,
  decimales en enteros escalados), y una pantalla común, `parentesis-pantalla.js`, en vez de tres copias de las ~800 líneas de la U1:
  lo difícil (agrupaciones con el exponente, paréntesis mínimos, la pista, qué se puede alcanzar con el editor) se escribe y se prueba
  una vez. Ficheros **nuevos** en `_comun`: no pisan a la 197 (`base.js`, `piezas.js`, `estilos.css`); los estilos del editor van en el
  `estilos.css` de cada práctica.
- **La U1 no se toca.** Está publicada y gusta como está. El motor se prueba contra ella (mismos árboles, resultados, colocaciones y
  pistas en 3000 ítems por ejercicio); pasarla al motor es una propuesta para después.
- **Una base ALTO primero (199)** que deja motor, pantalla, las tres filas del catálogo, sus esqueletos, la portada, `DESTREZAS` y el §7
  de los docs: así las tres prácticas (200-202, MEDIO) van **a la vez**, cada una solo en su carpeta, sin tocar ningún fichero común.
  La 199 espera a la 197 (comparten `tests/practicas-comun.test.js`).
- **U3, tres «encuentra todos», sin diana** (la diana ya es `parentesis-enteros` ej. 5): tres números (+ − ·; el primero puede ser
  negativo; exactamente 2 resultados), con una potencia (3-5 resultados; al menos el 40 % de los ítems con una base negativa al agrupar,
  U3-3C-10) y con división (cuatro números, 3-6 resultados y alguna agrupación que **no se puede** porque el cociente no es entero o es
  entre 0, como el ej. 3 de la U1). Todo valor entre −200 y 200. Con enteros la resta siempre se puede: es lo que se ve de nuevo.
- **U4, dos «encuentra todos» y una diana**: tres números (+ − ·; 2 resultados), con división (cuatro números; 3-5) y una diana de cuatro
  números (la diana obliga a calcular y tiene fallo y feedback; es U4-3A-02 al revés). Fracciones de denominador 2-6 (a veces 8, 10, 12)
  y naturales de 2 a 5; solo el primero negativo (30 %); todo valor irreducible con denominador ≤ 36 y numerador entre −60 y 60. **Sin
  agrupaciones imposibles**: con fracciones todo se puede salvo dividir entre 0, y el generador descarta esas expresiones (decir «no se
  puede» de algo que se puede sería falso). **Sin potencias**: en la U4 son de base positiva y sueltas (U4-2C-12), no de las combinadas,
  y `combinadas-fracciones` tampoco las mezcla. Raya siempre; un entero, como entero.
- **U5, dos «encuentra todos» y una diana**: tres números (una operación de + − y otra de · :; 2 resultados), con un cuadrado (³ en un 15 %;
  3-5; U5-2C-13, que el acta pone «dentro de las combinadas») y una diana de cuatro números. Decimales de una o dos cifras y naturales de
  2 a 10; **todo valor no negativo, con tres cifras decimales como mucho, divisiones exactas, hasta 500**; sin imposibles a la vista
  (un periódico se reconoce en la sesión 6, no se opera; los negativos de la U5 nunca son nucleares). Coma en español y punto en inglés.
- **Pruebas que deja cada práctica**: 2000 ítems por ejercicio en el test con las cotas; **todas las colocaciones del editor** en 200
  ítems dan exactamente los chips (ni sobra ni falta ninguno); un chip por valor (3/4 = 6/8; 0,5 = 0,50); no repite el anterior; la
  reserva de `buscar` en menos del 1 %; variedad (ningún ítem en más del 10 % de 20 000); casos del papel fuera (la misma cuenta sin
  paréntesis; los de examen, por huella FNV-1a, nunca en claro); «No lo sé» con la solución del ítem en su test de ayuda; ES/EN;
  navegador a 375 y 1200 px.
- **Plazos** (calendario del curso y sesiones de cada inventario): la U3 coloca paréntesis en la sesión 13 (mié 9-12, semana 4) →
  200 antes del vie 27-11 y 203 publica antes del jue 3-12; la U4, combinadas en la sesión 10 (semana 3, desde el lun 11-1) y la U5 en la
  sesión 6 (mar 26-1) → 201 y 202 antes del vie 18-12 y 204 publica antes del mar 22-12 (límites jue 7-1 y jue 21-1).
- **Tareas semanales**: las publicaciones **proponen** en qué tarea entra cada una (lo razonable, como «a elegir» de la semana 4 de la U3,
  la 3 de la U4 y la 2 de la U5, que ya están montadas o propuestas); **Juan Luis las cambia en el panel**.
- **Nombres en el bloque de la portada**: `coloca-enteros`, en el de la semana 3 de la U3 («Potencias, jerarquía y paréntesis»), detrás
  de `parentesis-enteros`, que también es de las semanas 3-4; las otras dos, en el bloque de la semana de sus combinadas.

**Lo dado de alta**

| # | Tarea | Banda | Duración | Precondición | Plazo |
|---|---|---|---|---|---|
| 199 | Motor y pantalla comunes, filas 80-82 (sin publicar), esqueletos, portada, `DESTREZAS`, §7 | ALTO | 2 h 30 min | 197 LISTA; nadie con `catalogo.js` | mié 18-11 |
| 200 | `coloca-enteros` (U3) | MEDIO | 1 h 15 min | 199 LISTA | vie 27-11 |
| 201 | `coloca-fracciones` (U4) | MEDIO | 1 h 30 min | 199 LISTA | vie 18-12 |
| 202 | `coloca-decimales` (U5) | MEDIO | 1 h 15 min | 199 LISTA | vie 18-12 |
| 203 | Revisión con clics y publicación de `coloca-enteros` | ALTO | 1 h | 200 LISTA | jue 3-12 |
| 204 | Revisión con clics y publicación de `coloca-fracciones` y `coloca-decimales` | ALTO | 1 h 15 min | 201 y 202 LISTAS | mar 22-12 |

- **Qué va a la vez**: 200, 201 y 202, las tres juntas (carpetas y tests disjuntos). 203 puede ir con 201 y 202. **203 y 204, nunca a la
  vez** (las dos tocan `catalogo.js`, docs y `README.md`): en cadena, en cualquier orden. Ninguna toca una carpeta de las quince reabiertas
  del 14-11 ni de la 198.
- **Orden de prioridad**: 199 en cuanto cierre la 197; después 200 (la U3 es la que corre) y 203; luego 201, 202 y 204.

## Decisiones del 16-11: el reto «Tabla de propiedades» y los puntos extra (coordinadora s-20261116T124745-d0ed648f)

Idea de Juan Luis (15-11), con una hoja de cálculo suya: etiquetas con propiedades («Primo», «Par», «Cuadrado perfecto», «> 50»…) y
números que el alumno arrastra para formar una tabla de doble entrada: cada número en una casilla cuyas dos propiedades cumple. Lo que
dijo él, y lo que ha decidido la coordinadora (él puede cambiar cualquier punto de lo segundo):

**De Juan Luis (15/16-11)**
- **Muchas soluciones, a propósito**: el alumno decide dónde van las etiquetas (filas o columnas, en qué orden) y los números. Se
  corrige por propiedades, nunca contra una clave. Las etiquetas cambian de una tabla a otra (múltiplo de 7, divisor de 60, tiene 4
  divisores…) y los números se eligen según las etiquetas.
- **Reto opcional y por niveles**, de menos a más números (6, 8 o 9, 12): «puede que sea un ejercicio difícil». Etiquetas ya colocadas
  en los primeros niveles y propiedades fáciles antes que las difíciles (aprobado).
- **Práctica de la U2** (aunque la U2 ya ha terminado). Este curso, **como repaso en una tarea de una unidad que queda**; el que viene,
  como ejercicio opcional en una tarea de la U2.
- **Puntos**: al completar cada tabla, **1 punto por cada número y cada etiqueta colocados**; «si resuelve todos los retos, obtendrá
  bastante más de 10 puntos. Es un premio». **Suman a la nota de la tarea aunque pase de 100.**
- **Comprobar sin penalizar**: la tabla se comprueba las veces que haga falta; al quedar entera bien, todos los puntos. Tras cada
  intento fallido, feedback que explica qué números no encajan y por qué.
- **«Triangular»** (no se ha dado): solo en los niveles altos; antes del primer puzle que la lleve, una infografía y «¿Sabes ya lo que
  es un número triangular?»: «Sí» → al puzle; «No» → explicación más detallada.
- Arrastrar los rectángulos (etiquetas y números) para formar la tabla.

**De la coordinadora**
- **Dos piezas separadas**: el mecanismo general de retos con puntos extra (205, ALTO: toca el modelo de tareas, la base y las notas, y
  cualquier práctica podrá ser reto) y la práctica (206, MEDIO). La 207 (ALTO) revisa con clics, publica y propone la tarea.
- **Campo `reto` en la tarea** (`[slug, n]`, tope 3), fuera de la base de 100. **Extra = puntos del reto con el peso de un punto normal
  de esa tarea**: `round(100 · puntosReto / (10 · n))`, n = ★ + `nElegir`. **Suma siempre**, aunque la base no esté completa. El reto no
  viaja en el código de resultado de 20 caracteres (es de respaldo). Lo de fuera del repo que lea la nota (lanzador, `atender-correo`,
  gestión) se lista, no se edita.
- **Un solo ejercicio con cuatro niveles dentro** (`nEjercicios: 1`, `objetivo: 54`; el nivel sale de los puntos): 2 × 3 con las
  etiquetas puestas (6 puntos), 2 × 4 (14), 3 × 3 (15) y 4 × 3 (19). Banco del 1 al 100 en tres grados; «tiene 2 divisores» no (es
  «primo»). Sin «No lo sé» (`sinAyuda`): comprobar no cuesta nada y el feedback ya explica. Arrastrar con el dedo y con el ratón, y
  también tocar-tocar.
- **Este curso, en la tarea de la semana 3 de la U3** (desde el lun 30-11) como `reto`. Juan Luis la pone en el panel.
- **Versión en papel** (etiquetas y números recortables): no es de este reparto; va con los apuntes cuando él la pida.

**Lo dado de alta**

| # | Tarea | Banda | Duración | Precondición | Plazo |
|---|---|---|---|---|---|
| 205 | Retos con puntos extra: `reto` en la tarea, `api.sumar` y `sinVidas` en la base, semana y panel con notas > 100 | ALTO | 2 h 30 min | nadie con `tareas.js`, `base.js`, `contador.js`, `semana.js`, `profesor*.js` | vie 20-11 |
| 206 | `tabla-propiedades` (id 83, U2), cuatro niveles, infografía de «triangular» | MEDIO | 2 h 30 min | 205 LISTA; ni la 203 ni la 204 en curso | mié 25-11 |
| 207 | Revisión con clics, publicación y propuesta de la tarea de la U3 | ALTO | 1 h 30 min | 205 y 206 LISTAS; ni la 203 ni la 204 en curso | vie 27-11 |

- **Qué va a la vez**: la 205 puede ir en paralelo con la 203 y la 204 (ficheros distintos). La 206 y la 207, **nunca a la vez que la 203
  o la 204** (todas tocan `catalogo.js` y docs): en cadena.
- **Orden de prioridad**: 205 ya; después 206 y 207, antes que la 204 (la U3 corre; la 203 tiene su plazo el jue 3-12).

## Alta del 16-11: tarea 208 (coordinadora)

Por encargo de Juan Luis (16-11). Una alumna escribió tres veces el 14-11 que en «Árbol de factores», ej. 2 «¿Está terminada?» (el
«ej. 4» de la tarea semanal de la U2), tras pulsar «No» la página «lo pone bien» pero no pasa al siguiente, y que tenía que pulsar
«No lo sé». **No es un fallo**: falta tocar el factor que no es primo, y Juan Luis se lo explicó. Pero el «No» se pinta de verde y el
aviso del paso dos es una línea discreta: la 208 (MEDIO, 45 min, sin precondición, toca solo `practicas/arbol/` y su test) lo hace
visible sin cambiar qué se puntúa. Puede ir en paralelo con la 205 (ficheros distintos).

## Alta del 17-11: tarea 209 (coordinadora s-20261116T124745-d0ed648f)

Por encargo de Juan Luis (17-11), del punto 3 de «Fuera del repositorio» de la ENTREGA de la 205: el informe de actividad (rutina
de las 21:30 y pestaña «Hoy» del panel) no lee los ejercicios de reto, así que quien solo hace el reto sale como que no ha entrado.
La 209 (MEDIO, 1 h, plazo vie 27-11, toca `herramientas/informe-actividad.mjs`, su test y, si hace falta, `practicas/profesor-hoy.js`)
los incluye marcados, cuenta su actividad sin meterlos en los puntos ni en «completa», no lanza alertas de dificultad por un reto y
añade la nota de la app (base + extra) a cada alumno. Los puntos 1 y 2 de esa lista (lanzador y `atender-correo`) los hizo la
coordinadora el 17-11, fuera del repositorio. Sigue sin hacer el párrafo del reto en `docs/practicas-guia-profesor.md`.

## Alta del 18-11: tarea 210 (coordinadora s-20261118T222927-cc5dc2ff)

Por encargo de Juan Luis (18-11), tras agotarse la cuota diaria de lecturas de Firestore (plan Spark, ~50 000/día, renovación a las 9:00 de
Madrid) hacia las 23:07 con 35 ejecuciones en 90 s de `herramientas/informe-actividad.mjs` y `~/.claude/lanzador/notas_tarea_app.mjs` en
bucles de un subagente: cada una baja enteras `progreso-libre` y `progreso-tareas` (~1 300 lecturas y creciendo). La 210 (ALTO, 2 h 30 min,
sin plazo pero urgente, precondición 209 LISTA) pone varias tareas por lectura, caché local incremental fuera del repo (como el panel:
`runQuery` con `where actualizado > …` y margen de 2 días), parada clara ante 429/5xx, y decide —con la razón escrita— si `subirFusionado`
(`nube.js`) debe no escribir cuando la lectura falló por cuota o servidor. Toca además `~/.claude/lanzador/notas_tarea_app.mjs`, fuera
del repo. El plan de pago queda descartado por Juan Luis. Banda ALTO porque toca el código de la app de los alumnos.

## Tareas 211-233: la unidad 7 (Proportionality and percentages) en la app (2026-11-18, s-20261118T221619-b66ec280)

Dadas de alta el 18-11 por la misma sesión que montó el reparto de la unidad 7
(`apuntes-1eso-bilingue/7. Proportionality/reparto-unidad7/`), por la regla de Juan Luis del 2-11 («las piezas de la app se dan de
alta como fichas en `reparto-practicas-u2/`, no en el reparto de la unidad») y con los ids de catálogo que él dio (desde el 84). **Las tareas empiezan en la 211 y no en la
210 que él dijo**: la 210 la dio de alta otra coordinadora esa misma noche, a las 23:30 (lecturas de Firestore), mientras
se montaba esto, y aquí no se renumera nunca. La unidad 7 se da del **lun 1-3 al vie 23-4-2027** (23 clases; vacaciones del 19-3 al 2-4; **cinco
paquetes**: pruebas tipo test los viernes 5-3, 12-3, 9-4 y 16-4; tipo test 5 sin día; examen final el **viernes 23-4**). **El
paquete 3 es doble** (porcentajes: sesiones 9-11, del 15 al 18 de marzo, y 12-14, del 5 al 8 de abril; un solo examen, el vie
9-4), y por eso **la app lleva seis tareas semanales, una por lunes lectivo** (1-3, 8-3, 15-3, 5-4, 12-4 y 19-4), aunque los
paquetes sean cinco. Sus destrezas se citan con los ids de `7. Proportionality/inventario-unidad7.tsv`, **que aún no existe**: lo
propone la tarea 01 de aquel reparto y lo aprueba la 02 con Juan Luis (firma F0; acta
`7. Proportionality/inventario-unidad7-revision.md`). Las fichas 212-226 citan las destrezas por descripción y la 211 pone los
ids definitivos en `DESTREZAS` y en el §7 de `docs/practicas-unidad7.md`. **Todo el contenido de estas fichas es la propuesta de
partida de la montadora hasta el acta**; son puntos a decidir de la 02 de la U7, y hasta entonces no entran en ninguna práctica:
la proporcionalidad inversa más allá de reconocerla, las tablas y los problemas de un paso; los repartos inversos; los
porcentajes encadenados y «el precio antes de la rebaja»; el interés; **si las unidades de medida van en la U7 o en la U8**
(de eso depende que exista la práctica `unidades`); las unidades de volumen y de tiempo; la velocidad y el cambio de moneda; la
calculadora. Si el acta quita un contenido, su práctica (o su ejercicio) no se escribe: la coordinadora marca la tarea como
SUSTITUIDA o recorta la ficha, sin renumerar; si añade uno, entra como ejercicio de la práctica que toque (propuesta en la
ENTREGA), no como práctica nueva.

| id | slug | nombre (es / en) | nEjercicios | paquete (bloque de la portada) | destrezas (descripción; ids tras F0) |
|---|---|---|---|---|---|
| 84 | `razones` | Razones y proporciones / Ratios and proportions | 4 | 1 | escribir la razón de una situación (parte-parte y parte-todo: 2 chicos por cada 3 chicas → 2/5 de la clase son chicos); razones equivalentes y la más sencilla; ¿forman proporción? (productos cruzados); el término que falta (`3/4 = x/20`) |
| 85 | `tabla-proporcional` | Tablas de proporcionalidad / Proportion tables | 4 | 1 | ¿es una tabla de proporcionalidad directa? (cociente constante; cazar la que suma en vez de multiplicar); completar la tabla; la constante (el precio por unidad); situaciones que son o no son directamente proporcionales (kilos y precio, sí; edad y altura, no) |
| 86 | `regla-de-tres` | Problemas de proporcionalidad directa / Direct proportion problems | 4 | 1 | reducción a la unidad (¿cuánto cuesta 1?); elegir el planteamiento correcto de la regla de tres; resolver y contestar con la unidad (campo); ¿tiene sentido la respuesta? |
| 87 | `inversa` | Proporcionalidad inversa / Inverse proportion | 4 | 2 | ¿es una tabla de proporcionalidad inversa? (producto constante); completar la tabla; problemas de un paso (obreros y días, grifos y horas, velocidad y tiempo: todos al mismo ritmo, dicho en el enunciado); cazar el error de tratarla como directa |
| 88 | `directa-o-inversa` | ¿Directa, inversa o ninguna? / Direct, inverse or neither? | 3 | 2 | clasificar situaciones (tres casillas); clasificar tablas; elegir el planteamiento que corresponde a un problema |
| 89 | `repartos` | Repartos proporcionales / Sharing in a ratio | 4 | 2 | cuántas partes hay en total; cuánto vale una parte; repartir una cantidad en la razón 2 : 3 (dos campos); comprobar que las partes suman el total; cazar el error de repartir a partes iguales |
| 90 | `tres-escrituras` | Porcentaje, fracción y decimal / Percentage, fraction, decimal | 4 | 3 (tarea del 15-3) | pasar de porcentaje a fracción irreducible y a decimal y al revés; emparejar las tres escrituras; ordenar; los porcentajes fáciles (50, 25, 10, 20, 75 y 1 %) como fracción |
| 91 | `tanto-por-ciento` | El tanto por ciento de una cantidad / Percentage of an amount | 4 | 3 (tarea del 15-3) | cálculo mental (10 %, 50 %, 25 %, 1 % y sus múltiplos); con el decimal (`0,15 · 80`); elegir la operación que lo calcula; problemas de un paso |
| 92 | `que-porcentaje` | ¿Qué porcentaje? ¿De cuánto? / What percentage? Of how much? | 4 | 3 (tarea del 15-3) | qué porcentaje es una cantidad de otra; hallar el total cuando se conoce el porcentaje; ¿cuál de los tres problemas es? (la parte, el porcentaje o el total); problemas de un paso |
| 93 | `descuentos` | Descuentos y aumentos / Discounts and increases | 5 | 3 (tarea del 5-4) | el descuento y el precio final en dos pasos; el precio final en un paso (multiplicar por 0,80 o por 1,21); el IVA (4, 10 y 21 %); ¿piden el descuento o el precio final?; cazar el error («sube un 20 % y baja un 20 %: se queda igual») |
| 94 | `escalas` | Escalas / Scales | 4 | 4 | del plano a la realidad (con el cambio de unidad); de la realidad al plano; hallar la escala; elegir la escala sensata para un plano, un mapa o una maqueta |
| 95 | `unidades` | Cambia de unidad / Converting units | 5 | 4 | longitud; masa y capacidad (con dam, hm, dag, hg, daL, hL); superficie (cada salto, por 100); de complejo a incomplejo y al revés; elegir la unidad sensata. **Solo si el acta deja las unidades de medida en la U7** |
| 96 | `problemas-proporcion` | Problemas de toda la unidad / Mixed problems | 5 | 5 | ¿qué tipo de problema es? (directa, inversa, porcentaje, reparto, escala); velocidad, tiempo y distancia; cambio de moneda; el precio por unidad (la mejor oferta); interpretar la respuesta (la unidad, el redondeo, si tiene sentido) |
| 97 | `errores7` | Caza el error / Spot the mistake | 3 | 5 (toda la unidad) | los errores típicos de la unidad como resoluciones con un paso mal (sumar en vez de multiplicar, la inversa tratada como directa, `20 % = 0,02`, dar el descuento por el precio final, la escala sin cambio de unidad, el salto de superficie por 10) |
| 98 | `leelo7` | Léelo en inglés / Say it in English | 4 | toda la unidad (se publica con el paquete 1; sus ítems se filtran por fecha, cada paquete desde su lunes) | vocabulario: ratio, proportion, directly / inversely proportional, unit rate, per, for every, out of, percentage, discount, increase, decrease, sale price, VAT, scale, share in the ratio; leer `3/4` como razón (*three to four*), `20%` (*twenty per cent*) y `1 : 50 000` (*one to fifty thousand*); las consignas de examen |

- **211** base de la unidad 7 (ALTO): `_comun/proporcion.js` (cantidades con unidad y razones con **fracciones exactas** de
  `fracciones.js`; `deTexto` sin `eval` para lo que teclea el alumno, que acepta `20 %`, `20%`, `0,2`, `1/5`, `12 €` y `12,00 €`;
  `aTexto`/`aHtml` con la notación de la unidad en los dos idiomas (`20 %` / `20%`, coma o punto decimal, espacio fino en los
  miles); `mismoValor` (la comparación por valor que evita dos opciones equivalentes); `proporcionDirecta`, `proporcionInversa`,
  `porcentajeDe`, `aplicarPorcentaje`, `repartir`, `escala`, `cambiarUnidad` con sus pasos; `redondear` al más cercano, mitad hacia
  arriba; `ERRORES_TIPICOS`; `CONTEXTOS` con la cota de cada uno, como `src/ejercicios/contextos_mcd_mcm.js`), catálogo (ids
  **84-98**, `disponible: false`; `UNIDADES` con la U7 desde el 1-3), portada (seis bloques: los cinco paquetes y «toda la
  unidad»), `DESTREZAS`, esqueletos, tests (también `practicas-editor` y `practicas-espacio`, que cuentan unidades: lección de la
  98).
- **212-226** las quince prácticas (MEDIO; carpetas disjuntas; todas en paralelo con la 211 LISTA): 212 `razones`, 213
  `tabla-proporcional`, 214 `regla-de-tres` (paquete 1); 215 `inversa`, 216 `directa-o-inversa`, 217 `repartos` (paquete 2); 218
  `tres-escrituras`, 219 `tanto-por-ciento`, 220 `que-porcentaje`, 221 `descuentos` (paquete 3); 222 `escalas`, 223 `unidades`
  (paquete 4); 224 `problemas-proporcion` (paquete 5); 225 `errores7`, 226 `leelo7` (toda la unidad). **Mejor con la hoja y el
  examen de su paquete ya cerrados** en el reparto de la U7 (lección de la U4): si existen, excluyen sus casos desde el
  principio (hoja en claro; examen por huella FNV-1a del caso normalizado por valor, nunca en claro). Todas llevan el botón «No
  lo sé» (M22) desde el principio.
- **227 → 228 → 229 → 230 → 231** revisión con clics y publicación por paquete (ALTO, en cadena por `catalogo.js`), con el cotejo
  contra las hojas y los exámenes de la U7 y la propuesta de las tareas semanales (con su ★ de ortografía, el que toque según
  `comun/CALENDARIO-CURSO-2026-27.md` de los apuntes, que la tarea 03 de la U7 pone al día): 227 publica el paquete 1 y `leelo7`
  antes del **mié 24-2** (tarea del lun 1-3); 228, el paquete 2 antes del **jue 4-3** (lun 8-3); 229, **las cuatro del paquete 3
  antes del jue 11-3** (propone dos tareas: la del lun 15-3 con `tres-escrituras`, `tanto-por-ciento` y `que-porcentaje`, y la
  del lun 5-4 con `descuentos` y repaso de las otras tres); 230, el paquete 4 antes del **jue 8-4** (lun 12-4; mejor antes de las
  vacaciones, jue 18-3); 231, el paquete 5 y `errores7` antes del **jue 15-4** (lun 19-4). La portada no enseña la U7 hasta el 1-3.
- **232** las seis tareas de la U7 en el panel, con Juan Luis delante (ALTO, MANUAL), calcada de la 116, la 121, la 132 y la 160;
  se puede montar por paquetes; **cómo se llaman las seis lo decide él allí** (propuesta: «U7 · 1», «U7 · 2», «U7 · 3a», «U7 · 3b»,
  «U7 · 4» y «U7 · 5», para que cuadren con los paquetes del papel); desbloquea la tarea 40 del reparto de la U7 (Classroom,
  firma F13).
- **233** los generadores `src/ejercicios/proporcionalidad.js` y `porcentajes.js` de la app principal (ya existen, de antes de las
  decisiones del curso) al día con el inventario (MEDIO; con F0), como la 112 con `fracciones_*`, la 133 con `decimales.js` y la
  161 con los de álgebra: `items`, distractores de errores típicos, nunca opciones equivalentes por valor, fracciones exactas en
  vez de `redondear`, y cada contexto con su cota.

**Reglas de contenido de la unidad 7**: en cada ficha 211-233 (sección propia) y en `7. Proportionality/reparto-unidad7/proyecto.md`.
La trampa propia de la unidad, heredera de la de las fracciones equivalentes, las escrituras de un decimal y las expresiones
equivalentes: **una razón, una fracción, un decimal y un porcentaje que valen lo mismo son la misma respuesta** (`3/4`, `0,75`,
`75 %`; `2,5 km` y `2500 m`; comparación por valor con fracciones exactas, nunca coma flotante ni `eval`), y dos métodos
correctos nunca se enfrentan; la notación de la unidad (`20 %` con espacio en español y `20%` en inglés; `1 : 50 000` solo en
escalas y repartos); y el realismo, que aquí pesa más que en ninguna otra unidad: cada contexto con su cota y **el resultado
exacto** (personas enteras, dinero al céntimo, porcentajes que salen exactos).

## Orden de prioridad de la unidad 7 (por los plazos de publicación)

1. **211** (base; ALTO) con la propuesta de inventario de la 01 de la U7 (con F0 firmada, mejor: ids definitivos), y a la vez
   **233** (MEDIO; con F0).
2. **Paquete 1**: 212, 213, 214, 226 → **227** publica antes del mié 24-2.
3. **Paquete 2**: 215, 216, 217 → **228** (jue 4-3). **Paquete 3**: 218, 219, 220, 221 → **229** (jue 11-3).
4. **Paquete 4**: 222, 223 → **230** (jue 8-4). **Paquete 5**: 224, 225 → **231** (jue 15-4).
5. **232** con Juan Luis, por paquetes, cuando cada publicación diga qué queda publicado (la primera tarea antes del mié 24-2).
Las tareas de Classroom de cada semana las programa la tarea 40 del reparto de la U7 cuando la 232 las haya montado.

## Alta del 22-11: tareas 234-239, «Caza el error» en columnas (coordinadora s-20261122T120314-344f1477)

Juan Luis probó el 22-11 los ejercicios de señalar la línea del error y pidió: sin números de línea (se confundían con
los de la cuenta), el enunciado sin poderse pulsar, el feedback sin «Se llama:» y con la regla rota en negrita, y, donde
el error se deducía porque solo podía estar en la segunda línea, **el mismo cálculo resuelto por varios alumnos en
columnas** (2-4 columnas, 1-2 bien y 1-2 mal; no se dice cuántas están mal; una pregunta tipo test por cada columna mala).
La fase 1 (todo lo anterior en las siete prácticas, y las columnas en errores3) está en `main` (commits 82bb0c4 a
c36041d; pieza común `practicas/_comun/procedimiento.js`). La fase 2 son estas tareas, todas sin precondición y con
ficheros disjuntos, así que pueden ir las seis a la vez:

| Tarea | Práctica | Qué | Banda |
|---|---|---|---|
| 234 | errores (U2) | ej. 2 en columnas (líneas en frases) | ALTO |
| 235 | errores1 (U1) | ej. 2 en columnas | MEDIO |
| 236 | errores4 (U4) | ej. 2 en columnas | MEDIO |
| 237 | errores5 (U5) | ej. 1 en columnas (sin «Todo está bien») | MEDIO |
| 238 | errores7 (U7) | ej. 1 en columnas (problemas: repaso de realismo) | ALTO |
| 239 | errores6 (U6) | sin columnas: el error también en líneas intermedias | MEDIO |

Orden de prioridad (por lo que se da antes): 236 (la U4 es la siguiente unidad), 237, 239, 238; después 235 y 234 (unidades
ya dadas, que salen en el repaso). Ninguna toca `practicas/_comun/`: si a una le falta algo de `procedimiento.js`, lo
propone en su terminada.

## Alta del 23-11: tareas 240-244, el fallo de cuenta en las columnas (coordinadora s-20261123T105616-5abfb78b)

Juan Luis (23-11): en las columnas de «Caza el error» puede salir una columna con un error sin nombre, un **fallo de
cuenta**; se marca como las demás pero no lleva la pregunta tipo test ni regla en negrita. Modelo en errores3 (commit
8ef414a). Tareas, sin precondición y con ficheros disjuntos (pueden ir a la vez): 240 errores (ALTO), 241 errores1
(MEDIO), 242 errores4 (MEDIO), 243 errores5 (MEDIO; la que más lo necesita), 244 errores7 (ALTO). Prioridad: 242, 243,
244, 241, 240.

## Alta del 1-12: tareas 245-253, la segunda ampliación de la ortografía, con gramática (coordinadora s-20261201T144803-356b7c13)

Encargo de Juan Luis del 1-12-2026: «Debes diseñar un plan para mejorar la ortografía, gramática y uso de los signos de
puntuación de mis alumnos. La sección de ortografía de los ejercicios interactivos debe seguir creciendo», con dos ejemplos
(«un ejercicio tipo test para la ortografía de los verbos terminados en "vir" y en "bir"» y «otro de gramática para trabajar
los errores típicos de concordancia») y, durante el alta, cuatro ideas más de mecánica: «ser_ir» con los botones b / v; las
palabras con dos b/v; y la conjugación con un hueco de letra, con cuatro botones (cogiste, cogistes, cojiste, cojistes) y
escribiendo la forma (anduve).

### Qué había y qué faltaba

Había seis bloques y 30 ejercicios (tabla de «Tareas 134-143»), todos de **reconocer**: el alumno ve dónde está la duda y
elige. Faltaba: (1) la ortografía que depende de **conjugar** (solo ocho o diez verbos en `ortografia-letras` y una tabla en
la ampliación); (2) **encontrar y escribir**: nadie le señala la falta cuando redacta; (3) la **gramática**, que el 3-11 se
dejó fuera a propósito y que Juan Luis pide ahora; (4) **datos**: la sección se montó con el currículo y una muestra de 40
correos, y desde la U3 la app guarda qué falla cada alumno.

### Decisiones (lo técnico lo decide la coordinadora y lo explica; lo de aula es de Juan Luis)

1. **La gramática entra**, en bloques propios (`gramatica-*`) dentro de la misma sección, que pasa a titularse «Ortografía y
   gramática» (el id de la sección, `ortografia`, no cambia). Condición: solo errores que el DPD dé por incorrectos sin
   matices; su lista negra está abajo y en las fichas 248 y 249. Queda derogado el «Fuera: la gramática» del 3-11 y la regla 9
   de «Reglas de contenido de la ortografía» en lo que toca a esos bloques.
2. **Bloques nuevos y no ejercicios al final de los viejos**, por lo mismo que el 3-11 (progreso por posición, carpetas
   disjuntas, menús cortos). Única excepción: «Dos veces b o v» y «a, ha, ah» van al final de `ortografia-letras` (tarea 253): el primero es
   de b/v con palabras sueltas y no de verbos, y el segundo (idea de Juan Luis del 1-12, añadida ese mismo día) es de la
   familia de «hay, ahí, ay», el ejercicio 1 de ese bloque; «a / ha» con dos botones ya existía y no se toca.
3. **Tres piezas comunes nuevas** en `_comun/ortografia.js` (tarea 245): `montarEscribir` (teclear, con o sin palabra mala),
   `montarPuntuar` (tocar dónde van las comas y los puntos) y `montarHuecos` (varios huecos a la vez).
4. **Dos b/v: los dos huecos a la vista, cada uno con sus botones b / v**, y no cuatro botones «b y b», «b y v»… (pregunta de
   Juan Luis del 1-12). Porque los cuatro botones obligan a traducir la palabra a una etiqueta, que es una dificultad ajena a
   la ortografía, no dejan ver la palabra escrita antes de contestar y no dicen cuál de las dos letras falló. Los cuatro
   botones sí van donde las opciones son **palabras enteras** (ejercicio 6 de los verbos: cogiste, cogistes, cojiste, cojistes).
5. **Todas las tareas de contenido en banda ALTO** (la 253 también, desde que lleva «a, ha, ah», que es de frases): en la primera ampliación, cuatro de cinco bloques se
   reabrieron (las tildes, en MEDIO, cuatro veces) por malas que resultaron válidas; sale más barato hacerlo bien una vez.
6. **Revisión independiente antes de publicar** (250 y 251), con lectura de todos los ítems, como la 140, la 141 y la 196.

### Los bloques y sus ejercicios

| id | slug | Bloque | Ejercicios | Tarea |
|---|---|---|---|---|
| 99 | `ortografia-verbos` | Ortografía: los verbos | 1 ¿-bir o -vir? · 2 -aba, iba, tuve · 3 g o j en los verbos · 4 la letra que cambia · 5 la tilde de los verbos · 6 ¿cuál es la forma? (cuatro botones) · 7 escribe el verbo (teclear) | 246 |
| 100 | `ortografia-textos` | Ortografía: corrige el texto | 1 caza la falta · 2 escríbela bien (teclear) · 3 pon las comas y los puntos · 4 el mensaje | 247 |
| 101 | `gramatica-concordancia` | Gramática: la concordancia | 1 el sujeto y el verbo · 2 el, la y los adjetivos · 3 cuando el sujeto se esconde · 4 la frase de respuesta (de un problema de Matemáticas) | 248 |
| 102 | `gramatica-usos` | Gramática: así se dice | 1 ¿cómo se dice? (me se, más mejor, vinistes, la dije) · 2 si tuviera… · 3 ¿que o de que? · **4 ¿con preposición o sin ella?** (debes / debes de, al y del, acordarse de, mayor que; añadido el 1-12 con la 245 ya LISTA: la 249 sube el catálogo de 3 a 4) | 249 |
| 65 | `ortografia-letras` (ya publicada) | Ortografía: las letras | **5 dos veces b o v** y **6 a, ha, ah** (nuevos, al final) | 253 |

Con esto la sección pasa de 30 a 51 ejercicios. Todos con tres niveles y con «No lo sé».

### Las tareas

- **245** base (ALTO, 1 h; no en paralelo con nada que toque `catalogo.js`): catálogo, título de la sección, tres piezas,
  esqueletos, docs y test común. Mientras no esté LISTA no empieza ninguna otra, salvo la 252.
- **246, 247, 248, 249** los cuatro bloques (ALTO; carpetas disjuntas: las cuatro a la vez con la 245 LISTA). Prioridad:
  246 (lo que Juan Luis pidió por su nombre), 248 (la concordancia), 247, 249.
- **253** «Dos veces b o v» y «a, ha, ah» (ALTO, 1 h 10 min; toca `catalogo.js` y la práctica publicada `ortografia-letras`: no en paralelo
  con 245, 250 ni 251).
- **250** revisa y publica verbos y concordancia; **251**, corrige el texto y así se dice (ALTO, en cadena por
  `catalogo.js`). Cada una entrega la propuesta de en qué tareas semanales entra cada ejercicio.
- **252** diagnóstico con datos (ALTO, independiente, puede empezar ya): qué fallan en la app y qué faltas cometen en sus
  correos, sin nombres en el repositorio. Con su ENTREGA la coordinadora da de alta la tanda siguiente.

### Las tareas semanales: decidido por Juan Luis el 1-12

El plan de ★ (tabla de «Tareas 134-143») está completo hasta el 21-6 y **no se desplaza**. **Juan Luis aceptó el 1-12 la
propuesta de la coordinadora** («Me parece bien que entren como «a elegir»»): ninguno de los ejercicios nuevos es ★ este
curso. Los ejercicios nuevos entran como **«a elegir»** de la tarea semanal cuyo ★ trata lo mismo (los de b/v, con «b o v» en la
U8 · 1; los de g/j, con «g o j» en la U8 · 2; la concordancia, repartida; «La frase de respuesta», en cualquier semana con
problemas de enunciado; «Corrige el texto», en junio como repaso) y pasan a ★ el curso que viene, con el orden que diga el
diagnóstico de la 252. «Así se dice» es casi todo de 2.º-3.º: se ofrece como la ampliación. Las 250 y 251 afinan la
propuesta con los ejercicios ya escritos; las tareas del panel las edita Juan Luis.

### Gramática: lo que nunca es distractor

Dos construcciones que la norma admite, variantes regionales, o recomendación y no regla. La lista completa, con ejemplos,
está copiada en las fichas 248 y 249 y la 245 la pasa a `docs/practicas-ortografia.md` §6. En resumen: colectivos y
cuantificadores con «de» + plural (la mayoría de, un grupo de, el 20 % de, la mitad de) · sujetos coordinados con «o», «ni…
ni», «junto con» y «tú y Ana vais / van» · verbo copulativo entre singular y plural (el perímetro es / son 12 cm) · género
vacilante (el / la mar, azúcar, sartén) y «un aula / una aula» · colores en aposición · decimales y cero con unidad ·
pasiva refleja (se vende / se venden pisos) · «le» por «les» salvo condena clara del DPD · leísmo de persona masculino
singular · -ra / -se · «que» / «de que» con doble régimen (advertir, avisar, informar, dudar, antes que, después que, con tal
que) · por tanto / por lo tanto, distinto de / a, a por, «más mayor» = de más edad · todo lo que el DPD «recomiende» o
«desaconseje» sin darlo por incorrecto.

### Ideas apuntadas para la tanda siguiente (sin ficha; se dan de alta con la ENTREGA de la 252)

- «El mismo error, otra vez»: un ejercicio por alumno con los `error` que más ha fallado él en la sección (la app ya los guarda).
- Ortografía de los enunciados: cazar la falta en un enunciado de problema o en una respuesta de examen de Matemáticas.
- Vocabulario bilingüe: la palabra de Matemáticas bien escrita en español y en inglés (parallelogram / paralelogramo).
- Orden de las palabras y frases sin terminar; conectores (porque, pero, por eso, es decir) en una explicación de un problema.
- División silábica y partición a final de línea; mayúsculas en títulos y nombres de asignaturas con frases del instituto.

## Orden de prioridad de la ortografía y la gramática (alta del 1-12)

1. **245** (base) y, a la vez si se quiere, **252** (diagnóstico: no toca código).
2. Con la 245 LISTA, a la vez: **246**, **248**, **247**, **249** (por ese orden si no caben las cuatro). La **253**, cuando
   no haya otra tocando `catalogo.js`.
3. **250** (con 246 y 248 LISTAS) → **251** (con 247 y 249 LISTAS).

## Alta del 7-12: tareas 254-256 (coordinadora s-20261207T005127-1d55621f)

Juan Luis aprobó el 7-12 («Hagamos todo lo que me has recomendado») las propuestas de la mejora de fin de semana del
repositorio de los apuntes que tocan la app: de `comun/IDEAS-DE-LA-WEB.md` («Notas de entrada para la app»), los ejercicios
**D4.1 «del resto»** (U4-3A-03 y 3A-04, nucleares sin práctica) y **D5.3 «¿qué sale más barato?»** (U5-2A-02, 2A-03); y de
`comun/AUDITORIA-WEB.md` (propuesta 3), el **filtro de unidad por la dirección en los acertijos** (`#unidad=N`), para que las
páginas de unidad de la web enlacen sus acertijos.

| Tarea | Qué | Plazo | Banda |
|---|---|---|---|
| 254 | `fraccion-de`, ejercicio 5: «del resto» hacia delante y hacia atrás | lun 11-1 (U4, semana 3) | ALTO |
| 255 | `multiplica-divide-decimales`, ejercicio 7: «¿qué sale más barato?» | lun 25-1 (U5, semana 2) | ALTO |
| 256 | `acertijos/#unidad=N` | antes de la sesión de web | MEDIO |

Las tres van en paralelo (ficheros distintos). Que los ejercicios nuevos sean ★ de una tarea semanal lo decide Juan Luis
al verlos: cada ENTREGA se lo propone.

## Tareas 257-278: la unidad 8 (Geometry) en la app (2026-12-07, coordinadora del reparto de la U8 s-20261207T110100-8460df8b)

Dadas de alta el 7-12, **el mismo día de la firma F0** del reparto de la unidad 8
(`apuntes-1eso-bilingue/8. Geometry/reparto-unidad8/`), por la regla de Juan Luis del 2-11 («las piezas de la app se dan de alta
como fichas en `reparto-practicas-u2/`, no en el reparto de la unidad») y como manda el acta de la 02 de aquella unidad
(`8. Geometry/inventario-unidad8-revision.md`, apartado «Prácticas de la app por paquete»). **Al contrario que en la U7, aquí el
alta se hizo con el acta y el inventario aprobado delante** (88 destrezas, 41 nucleares; ids definitivos): las fichas citan las
destrezas por su id y nada de su contenido es «propuesta hasta el acta». Lo único que Juan Luis no decidió, y que las fichas
marcan como propuesta de la coordinadora: los slugs, los ids de catálogo (103-115) y el número de ejercicios; en qué práctica
entran las paralelas (`U8-1C-13`: ejercicio 4 de la 259) y la descripción de los movimientos (`U8-5C-12`: ejercicio 3 de la 267);
con qué paquete se publica «Caza el error» (con el 3, antes del final A); los nombres de las seis tareas del panel (277: «U8 · 1»
a «U8 · 6»); y los generadores de la app principal (278).

La unidad 8 se da del **lun 26-4 al vie 4-6-2027** (23 clases; el lun 3-5 es festivo) en **seis paquetes** y dos bloques que solo
existen por dentro: **A · La medida** (paquetes 1-3; pruebas tipo test los viernes 30-4 y 7-5; **final A el vie 14-5**) y **B ·
Figuras planas y movimientos** (paquetes 4-6; pruebas los viernes 21-5 y 28-5; **final B el vie 4-6**). La app lleva **seis tareas
semanales, una por paquete**, de lunes a las 8:00 a jueves a las 23:59: 26-4 → 29-4, **mar 4-5** → 6-5, 10-5 → 13-5, 17-5 → 20-5,
24-5 → 27-5 y 31-5 → 3-6.

**Lo nuevo de esta unidad es la figura.** Casi todos los ítems llevan un dibujo, y toda figura de la app es un **SVG generado
desde los números del ítem** por `practicas/_comun/geometria.js` (tarea 257), con las mismas figuras y parámetros que
`figuras_u8.py` en el papel (`8. Geometry/figuras/LISTA-DE-FIGURAS.md`, de la tarea 04 del reparto de la U8, es el contrato).
Ninguna práctica dibuja por su cuenta. Por el punto (r) del acta, la app lleva las figuras simples y repetibles y los contextos de
una sola figura; las figuras compuestas, Pitágoras de varios pasos y el dibujo en cuadrícula grande son del papel.

| id | slug | nombre (es / en) | nEj. | paquete | destrezas | tarea |
|---|---|---|---|---|---|---|
| 103 | `clasifica-angulo` | Clasifica el ángulo / Classify the angle | 3 | 1 | `U8-1C-04` | 258 |
| 104 | `angulo-que-falta` | El ángulo que falta / The missing angle | 4 | 1 | `U8-1C-07`, `U8-1C-08` (y `U8-1C-13`, propuesta) | 259 |
| 105 | `unidades-superficie` | Unidades de superficie / Units of area | 4 | 2 | `U8-2C-02`, `U8-2C-03` | 260 |
| 106 | `perimetro-o-area` | ¿Perímetro o área? / Perimeter or area? | 3 | 2 | `U8-2A-03` | 261 |
| 107 | `hipotenusa-o-cateto` | ¿Hipotenusa o cateto? / Hypotenuse or leg? | 3 | 3 | `U8-3C-01`, `U8-3A-03` | 262 |
| 108 | `pitagoras-figura` | Pitágoras en la figura / Pythagoras in the shape | 4 | 3 | `U8-3C-02`, `U8-3C-06`, `U8-3C-07` | 263 |
| 109 | `nombra-poligono` | Nombra el polígono / Name the polygon | 3 | 4 | `U8-4C-01` | 264 |
| 110 | `nombre-mas-preciso` | El nombre más preciso / The most precise name | 4 | 4 | `U8-4C-12` | 265 |
| 111 | `elementos-circunferencia` | Elementos de la circunferencia / Parts of a circle | 3 | 5 | `U8-5C-01` | 266 |
| 112 | `que-movimiento` | ¿Qué movimiento es? / Which transformation? | 3 | 5 | `U8-5C-11` (y `U8-5C-12`, propuesta) | 267 |
| 113 | `cuenta-ejes` | Cuenta los ejes / Count the lines of symmetry | 3 | 6 | `U8-6C-03` | 268 |
| 114 | `errores8` | Caza el error / Spot the mistake | 3 | toda la unidad (con el paquete 3) | errores típicos de la columna `nota` | 269 |
| 115 | `leelo8` | Léelo en inglés / Say it in English | 4 | toda la unidad (con el paquete 1) | vocabulario y lectura | 270 |

Son 44 ejercicios. Las once primeras las eligió Juan Luis por su nombre (acta, punto r).

- **257** base de la unidad (ALTO, 2 h): `_comun/geometria.js` (figuras en SVG desde los datos, con validación y texto
  alternativo; comprobaciones exactas; `TERNAS` con el criterio del acta; clasificación inclusiva de los cuadriláteros;
  movimientos en cuadrícula con enteros; `ejesDeSimetria` calculado; `ERRORES_TIPICOS`; `huellaCaso` por valor y por figura;
  `CONTEXTOS` con las cotas aprobadas), catálogo (ids 103-115, `disponible: false`), `UNIDADES` (la 8 desde el `2027-04-26`),
  siete bloques de portada, `DESTREZAS`, trece esqueletos con `sinAyuda`, `docs/practicas-unidad8.md` y los tests que cuentan
  unidades. **Espera a la tarea 04 del reparto de la U8** (la lista de figuras). Plazo: vie 29-1 (ideal); límite vie 5-3.
- **258-270** las trece prácticas (MEDIO; en paralelo, con la 257 LISTA): cada una es dueña de su carpeta `practicas/<slug>/` y
  de sus dos tests. Mejor con la hoja y el examen de su paquete ya cerrados en el reparto de la U8 (hojas: tareas 08-13;
  exámenes: 16, 19, 22, 25, 28 y 31): si existen, excluyen sus casos desde el principio (hoja en claro; examen por huella, nunca
  en claro). `errores8` (269) lleva el ejercicio 1 en columnas (formato M24) y, como `leelo8` (270), **filtra por fecha**
  (`PAQUETES_DESDE`, `paqueteHoy`). Plazo: vie 19-3 (ideal); límite por paquete: vie 9-4, 16-4, 23-4, 30-4, 7-5 y 14-5.
- **271 → 272 → 273 → 274 → 275 → 276** revisión con clics y publicación por paquete (ALTO; nunca dos a la vez, por
  `catalogo.js`), **mirando cada figura a 375 px y en ancho**, con el cotejo contra las hojas y los exámenes de la U8 (por valor y
  por figura) y la propuesta de la tarea semanal con su ★ de ortografía: 271 publica el paquete 1 y `leelo8` antes del **mié
  21-4** (tarea del lun 26-4); 272, el paquete 2 antes del **jue 29-4** (mar 4-5); 273, el paquete 3 y `errores8` antes del **jue
  6-5** (lun 10-5); 274, el paquete 4 antes del **jue 13-5** (lun 17-5); 275, el paquete 5 antes del **jue 20-5** (lun 24-5); 276,
  el paquete 6 antes del **jue 27-5** (lun 31-5), con el cotejo final contra todo el papel. La portada no enseña la U8 hasta el
  26-4.
- **277** las seis tareas de la U8 en el panel, con Juan Luis delante (ALTO, MANUAL), calcada de la 232; se puede montar por
  paquetes; **cómo se llaman las seis lo decide él allí**; desbloquea la tarea 50 del reparto de la U8 (Classroom, firma F16).
- **278** los generadores `src/ejercicios/angulos.js`, `perimetros_areas.js`, `poligonos_triangulos.js` y `teorema_pitagoras.js`
  de la app principal (ya existen, de antes de las decisiones del curso) al día con el inventario (MEDIO; **libre desde hoy**: F0
  está firmada), como la 233 con los de la U7: `items`, distractores de errores típicos, ninguna opción con el mismo valor ni
  verdadera por inclusión, aritmética exacta, solo ternas del acta y cada contexto con su cota. Sin figuras (la app principal no
  las tiene): lo que necesite dibujo no entra. Plazo: vie 9-4.

**Reglas de contenido de la unidad 8**: en cada ficha 257-278 (sección propia, copiada de las reglas ya corregidas con el acta)
y en `8. Geometry/reparto-unidad8/proyecto.md`. Las trampas propias de la unidad: **la figura y los datos tienen que decir lo
mismo, y la figura tiene que existir** (se comprueba con enteros o fracciones; la coma flotante, solo para dibujar; lo que se
pide no se saca midiendo ni del texto alternativo); **las clases de figuras se contienen unas a otras** (cuadriláteros con la
definición inclusiva y «el nombre más preciso»; ninguna opción enfrenta una figura con la clase que la contiene: ni «rectángulo»
con un cuadrado, ni «cuerda» con un diámetro); **una medida tiene muchas escrituras** (`2 m²` y `20 000 cm²` son la misma
respuesta, pero `40 m` y `40 m²` son dos: se compara por valor y por dimensión); sin calculadora (**solo las ternas del acta**);
inglés británico (*trapezium*, nunca *trapezoid*); el ángulo con gorro en los dos idiomas; y el realismo, con las cotas
aprobadas en el acta.

## Orden de prioridad de la unidad 8 (por los plazos de publicación)

1. **278** (MEDIO; libre ya) y, en cuanto cierre la tarea 04 del reparto de la U8, **257** (base; ALTO).
2. **Paquete 1**: 258, 259, 270 → **271** publica antes del mié 21-4.
3. **Paquete 2**: 260, 261 → **272** (jue 29-4). **Paquete 3**: 262, 263, 269 → **273** (jue 6-5).
4. **Paquete 4**: 264, 265 → **274** (jue 13-5). **Paquete 5**: 266, 267 → **275** (jue 20-5). **Paquete 6**: 268 → **276**
   (jue 27-5).
5. **277** con Juan Luis, por paquetes, cuando cada publicación diga qué queda publicado (la primera tarea antes del mié 21-4).

**Desde el 30-12 el orden es otro**: 295 → 293 → 296 → 297 → 277 (ver «Alta del 30-12», al final).

Las tareas de Classroom de cada semana las programa la tarea 50 del reparto de la U8 cuando la 277 las haya montado. Las
precondiciones que no están en `hechos/` de aquí (la tarea 04, las hojas y los exámenes de la U8, «Juan Luis delante») están en
el diccionario `EXTERNO` de `hechos/notas/s-20261207T110100-8460df8b-regenerar-tablon.py`: quien vea que una ha cambiado, copia
ese fichero con su sid y la pone al día.

## Alta del 8-12: tarea 279, el tiempo por ejercicio (por encargo de Juan Luis)

Juan Luis preguntó el 8-12 si se puede medir cuánto tardan los alumnos en los ejercicios de la app y cuáles llevan mucho más o mucho
menos tiempo que el resto (una familia le había dicho que hay muchas tareas). Hoy no se puede: el progreso guarda aciertos y fallos,
pero ninguna hora por respuesta. Contestó «sí» a añadirlo. La 279 (ALTO, 2 h 30 min, sin plazo, toca `base.js`, `contador.js`,
`nube.js`, `informe-actividad.mjs` y sus tests) añade a cada ejercicio `seg`, los segundos de trabajo activo hasta terminarlo (tope por
respuesta, sin contar la página oculta ni las repeticiones), guardado con las escrituras que ya hay, y una opción `--tiempos` en el
informe que da la mediana por ejercicio y por tarea y señala los ejercicios y los alumnos fuera de rango. Solo mide desde que se
publique. Puede ir en paralelo con las 259-270 (ficheros distintos).

## Alta del 9-12: tarea 280, las destrezas de los ejercicios nuevos de la 254 y la 255 (por encargo de Juan Luis)

La 254 (`fraccion-de`, ejercicio 5 «del resto») y la 255 (`multiplica-divide-decimales`, ejercicio 7 «¿qué sale más barato?»)
dejaron como propuesta lo que no podían tocar: añadir sus destrezas a `DESTREZAS` de `practicas/_comun/registro.js` y a la tabla
del §7 de `docs/practicas-unidad4.md` y `docs/practicas-unidad5.md` (U4-3A-03 y 3A-04 a `fraccion-de`; U5-1A-03 a
`multiplica-divide-decimales`). Como propuesta no la recogía ninguna sesión. Juan Luis pidió el 9-12 que se diera de alta como
tarea. La 280 (MEDIO, 30 min, plazo lun 11-1, cuando el ejercicio 5 de `fraccion-de` entra como ★ en la tarea 22 del panel) no va
en paralelo con una de las 259-270 EN CURSO, que también tocan `registro.js`.

## Alta del 10-12: tarea 281, la versión breve de las tareas para los alumnos marcados (por encargo de Juan Luis)

Juan Luis habló el 10-12 con la orientadora: el plan de un alumno pide no sobrecargarlo de tareas. Decidió que los dos alumnos de la
versión breve del examen final tengan material distinto en todas las tareas (hojas más cortas, un Forms con la mitad de preguntas) y,
en la app, que «si entran con su código, les aparezcan solamente los imprescindibles y les puntúe como si los hicieran todos».
Preguntó si había que cambiar los puntos de cada ejercicio. No hace falta: la tarea ya vale 100 con los ejercicios que tenga, así
que basta con que a un alumno marcado le salgan menos (con 5, cada uno pesa 20). La 281 (ALTO, 3 h, **plazo lun 14-12**) añade la
marca `breve` al documento de asignaciones del alumno (la pone el profesor en el panel; reglas de Firestore con una clave más, que
publica Juan Luis), el campo opcional `breve` de la tarea (por defecto, la primera mitad de los ★) y una función única por la que
pasa todo lo que calcula la nota (página, portada, panel, informe y el paso a Classroom de `comun/gestion/` de los apuntes). Ningún
nombre en el repositorio. Toca `tareas.js`, `semana.js`, `vista-tareas.js`, `resultados.js` y `profesor*.js`: no va en paralelo con
otra tarea que los toque (las 259-270 de la U8 trabajan en sus carpetas).

## Alta del 11-12: tarea 282, los tiempos en el panel y en el correo diario (por encargo de Juan Luis)

La 279 dejó la medida del tiempo por ejercicio (`seg`, desde el 9-12) y `--tiempos` en el informe, y propuso sin hacer que se viera en
el panel y en el correo de cada noche. Juan Luis lo pidió el 11-12. La 282 (MEDIO, 45 min, sin plazo) lo añade a la pestaña «Hoy» del
panel (`profesor-hoy.js`, con las cuentas de `tiemposDeTarea`, sin lecturas nuevas) y al prompt de la rutina de la nube (`--tiempos`).
La rutina está desactivada desde el 19-11: la tarea no la enciende; eso lo decide él. No va en paralelo con la 281, que también toca
`profesor-hoy.js`.

## Alta del 11-12: tarea 283, una sola pregunta por respuesta (por encargo de Juan Luis)

Juan Luis se reunió el 11-12 con la familia del alumno de la versión breve y con la orientadora. Decidieron bajarle la carga y
cambiarle el formato de las tareas, **también las pasadas que no ha entregado**. Para la app pidió, además de menos ejercicios (281),
que no haya «repreguntas»: si el ejercicio pregunta el signo de (−3)² y el alumno acierta, no se le pide después el resultado; «no le
hagas dos preguntas en el mismo ejercicio». Y para los demás: «salvo que tú lo veas realmente necesario, también prefiero que sean
preguntas más rápidas de contestar». Queda como **regla 10** de «Reglas de contenido comunes a todas las prácticas» (vale desde hoy
para toda práctica nueva o reabierta, también las de la U8 que están en marcha). La 283 (ALTO, 3 h, plazo jue 17-12 para la U4, espera
a la 281) repasa todas las prácticas, quita las repreguntas de la U3 y la U4, deja una lista de los ejercicios que conservan varios
pasos por necesidad, hace que la versión breve los evite y propone una ficha por cada una de las demás unidades. La 281 se amplía con
una nota del 11-12 (un solo alumno desde la tarde del 10-12; la versión breve vale también para las tareas ya vencidas).

## Alta del 30-12: tareas 295-297, publicar por fin la unidad 8 (coordinadora s-20261230T091356-1df0b22e, con el sí de Juan Luis)

El 29-12 Juan Luis abrió la 277 y no se pudo montar nada: la 271-276 estaban LISTAS, pero cada una reabrió sus prácticas, las reabiertas se cerraron después y ninguna
ficha tenía el encargo de publicarlas. Las trece seguían con `disponible: false`, y el editor del panel solo enseña las publicadas. Orden nuevo, una detrás de otra porque
comparten `catalogo.js`:

| Tarea | Qué hace | Espera | Plazo |
|---|---|---|---|
| **295** (ALTO, 2 h, media) | revisa y publica los paquetes 1-2 y `leelo8`; propuesta de las tareas semanales 1 y 2 | 287, 290 | mié 7-4 |
| **293** (ALTO, 2 h, baja; ya existía) | los dos ejercicios nuevos, antes de publicar sus prácticas | 287, 295 | sáb 10-4 (era el 20-4) |
| **296** (ALTO, 2 h, media) | revisa y publica los paquetes 3-4 y `errores8`; tareas 3 y 4 | 293, 295 | mié 14-4 |
| **297** (ALTO, 1 h 30 min, media) | revisa y publica los paquetes 5-6 y lo que quede; tareas 5 y 6 y la tabla de las seis | 296 | lun 19-4 |
| **277** (con Juan Luis) | monta las seis en el panel | 295, 296, 297 | mié 21-4 |

Dos reglas nuevas en estas tres fichas, decididas por la coordinadora para que no se repita: **quien publica arregla lo pequeño** en vez de reabrirlo (por eso sus fichas declaran las
carpetas de las prácticas), y **no hay terminada mientras quede una práctica sin publicar** (el lanzador da por hecha cualquier tarea con terminada, aunque diga «PARCIAL»). Además, las propuestas
de las tareas semanales 3 y 4 hay que rehacerlas: usaban ejercicios de `errores8` que Juan Luis quitó el 16-12 (hoy ocultos).
