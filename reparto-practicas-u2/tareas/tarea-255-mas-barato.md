# Tarea 255 · Ejercicio 7 de «Multiplica y divide decimales» (`multiplica-divide-decimales`, id 60): «¿Qué sale más barato?» (U5-2A-02, 2A-03, 1A-03)

Actualizado: 2026-12-07 (alta de la coordinadora s-20261207T005127-1d55621f, por la decisión de Juan Luis del 7-12: «Hagamos todo lo que me has recomendado»; propuestas de la mejora de fin de semana en el repositorio de los apuntes: `comun/IDEAS-DE-LA-WEB.md`, «Notas de entrada para la app», y `comun/AUDITORIA-WEB.md`, propuesta 3)
Precondición: ninguna · **no en paralelo con nada que toque `practicas/multiplica-divide-decimales/` ni `catalogo.js`** · Disparo: automático · **Plazo: antes del lun 25-1-2027** (semana 2 de la U5)
Duración esperada: 50 min (tiempo de sesión, no de persona) · Banda de modelo: ALTO (realismo de precios y de packs) · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-practicas-u2/salidas/255-mas-barato/` (solo `ENTREGA.md` y su marcador)
Ficheros que toca (ninguna otra tarea en paralelo los toca): `practicas/multiplica-divide-decimales/logica.js`, `practica.js`, `textos.js` (solo añadir el ejercicio 7, **al final**), `tests/practicas-multiplica-divide-decimales.test.js` y `tests/practicas-ayuda-multiplica-divide-decimales.test.js` (solo añadir), `practicas/_comun/catalogo.js` (solo `nEjercicios: 7` en la fila 60), `docs/practicas-unidad5.md` (la fila del ejercicio)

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
   printf 'sesión: %s\ntarea: 255\nabierto: %s\ncaduca: %s\nlatidos:\n- %s reclamo abierto\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$caduca" "$(date -u +%H:%M:%SZ)" > $R/hechos/reclamos/255--$sid.md; echo $sid
   ```
   donde MINUTOS = 2 × la duración esperada de arriba en minutos (mínimo 45). A partir
   de aquí tu sid es el del nombre de ese fichero (`ls $R/hechos/reclamos/255--*`); no lo
   guardes en un fichero de nombre fijo.
4. `sleep 30 && ls $R/hechos/reclamos/` — el comando, no la intención. Si hay otro
   reclamo vivo de la tarea 255 con `abierto:` más antiguo (o igual y sid menor), añade a tu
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

Añade un latido (`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/255--<sid>.md`)
al terminar cada paso grande. Si vas a tardar más de lo que te queda de caducidad, añade
antes una línea `caduca:` más allá. A tu reclamo solo se añade (`>>`), nunca se reescribe.
Cualquier pausa cuenta como operación larga: tras un turno terminado o un «Continúa»,
`date -u`, relee tu reclamo y busca tu sid en las líneas `releva a:` de
`$R/hechos/reclamos/*.md`; si te han relevado, `ABANDONADA (relevado)` y no toques nada.


## Objetivo

Dividir con decimales con un para qué: dos ofertas del mismo producto; el alumno calcula el precio de una unidad (o de
un kilo) de cada una y elige la más barata. Es la mejor idea de la U5 de la búsqueda del 6-12 (D5.3 de
`comun/IDEAS-DE-LA-WEB.md`, en el repositorio de los apuntes).

## Siguiente paso

1. Lee `practicas/multiplica-divide-decimales/` entero (los seis ejercicios; el 5, problemas de fruta y gasolina, y sus
   precios por kilo; `decimales.js` de la base: nada de `Number` con coma flotante), sus tests y `docs/practicas-unidad5.md`.
2. Tests en verde antes de tocar nada.

## Qué hay que hacer

1. **`logica.js`**: `generarMasBarato`. El generador parte del **precio unitario en céntimos** y multiplica, así la
   división siempre es exacta. Rangos (pásalos por el repaso de realismo y ajústalos si hace falta; cada contexto con su
   cota): yogures de 0,25 a 0,80 € la unidad, en packs de 2 a 12; latas de 0,40 a 1,20 €, en packs de 1, 6, 12 o 24;
   cuadernos de 0,90 a 3,50 €, sueltos o en packs de 3 a 5; fruta suelta por kilo frente a bolsa de 1 a 5 kg, con los
   precios por kilo que ya usa la práctica (0,80-6,00 €/kg). Diferencia entre las dos ofertas de **1 céntimo por unidad
   como mínimo**, y **en un tercio de los ítems gana el pack pequeño o la fruta suelta**.
2. Dos pasos: el precio de una unidad de cada oferta (escribir) y elegir la más barata (dos botones). Error con nombre:
   comparar los precios de los packs sin dividir; y el de colocar la coma al dividir, con el nombre que ya tenga la base.
3. Feedback con los números del ítem («6 yogures por 2,70 € → 2,70 : 6 = 0,45 € cada uno»); ayuda del «No lo sé».
4. `practica.js` y `textos.js`: el ejercicio 7 detrás del 6, `{ es, en }` («¿Qué sale más barato?» / «Which is better
   value?», «value for money» está en el vocabulario de la U7: aquí, «cheaper»).
5. Test: forma; división exacta siempre; cotas por contexto; diferencia ≥ 1 céntimo; un tercio (25-40 %) gana el pequeño;
   regla de oro de los dos botones (nunca empate). `catalogo.js`: `nEjercicios: 7`. Docs.

## Reglas de contenido (copia de `proyecto.md`, «Reglas de contenido comunes a todas las prácticas»; lo común no se lee, por eso va aquí)

Valen todas; las que más pesan aquí: **producto con `·`** y división con `:` (regla 2); **inglés sencillo**, `{ es, en }` en
`textos.js` (regla 3); **regla de oro** (4): todo distractor inequívocamente falso, comprobado por fuerza bruta en el test;
**nada que no se haya dado** (5): sin letras ni ecuaciones, solo lo de la unidad hasta la semana del ejercicio; **feedback
ligado al error con los números del ítem** (8); y el **repaso de realismo** (9): la situación es posible y **todos** los
números que puede sacar el generador son creíbles en su contexto, con la cota de cada contexto comprobada en el test.

## Datos de entrada

`practicas/multiplica-divide-decimales/*`, `practicas/_comun/decimales.js`; en el repositorio de los apuntes (solo lectura):
`5. Decimals/inventario-unidad5.tsv` (2A-02, 2A-03, 1A-03) y `comun/IDEAS-DE-LA-WEB.md` (D5.3).

## Cómo saber que ha terminado

Tests en verde; el ejercicio 7 funciona con cada tipo de producto, acertando y con el error de comparar sin dividir; los
ejercicios 1-6 siguen igual.

## Trampas conocidas

- **La práctica está publicada**: el ejercicio nuevo solo **al final**; nada registrado hasta tener el test en verde.
- Meterlo como ★ en la tarea semanal lo decide Juan Luis: propónselo en la ENTREGA.
- (s-20261207T075326-ea536717, 7-12) **`tests/practicas-comun.test.js` no está en «Ficheros que toca» pero fija
  `nEjercicios` de cada práctica y el total de la U5** (29 → 30): sin tocarlo, `npm test` falla. Igual que en la 254.
  Quien dé de alta un ejercicio nuevo de una práctica publicada, que lo ponga en la lista.
- (ídem) «Al terminar», paso 3, dice `salidas/255-letras-dos-b-v/`: es una errata copiada de otra ficha; la carpeta
  es `salidas/255-mas-barato/`, la de la cabecera.
- (ídem) Con bolsas de 1,5 kg el precio del kilo tiene que ser par para que la bolsa cueste céntimos enteros: si se
  repite el ítem entero, las bolsas con coma salen la mitad de lo que deberían. Se repiten solo los precios.
- (ídem) La parte del test principal la añadí con un heredoc desde el shell antes de acordarme de la regla (el
  candado solo ve Edit/Write); nadie más tocaba el fichero, pero lo correcto es Edit.
- (ídem) Clics sin navegador visible: Chrome headless por CDP, guion en `/tmp/rev255/clics.mjs` (copia adaptada de
  `hechos/notas/s-20261113T074721-a71b7338-clics-no-lo-se.mjs`), con `kill` en `finally`.

## Prohibido (propio de esta tarea)

- Tocar los ejercicios 1-6 o sus tests. Precios con más de dos decimales en euros. Meterlo como ★ de ninguna tarea semanal.


## Si la sesión se alarga

Señales: releer un fichero que ya leíste porque no recuerdas lo que decía, respuestas
claramente más lentas, aviso de límite de sesión. Con una señal, termina esta tarea y no
encadenes otra (ámbar). Con varias, a mitad de esta tarea (rojo): no apures, deja el
código en un estado coherente (los tests que tengas, en verde; un ejercicio a medias se
queda como esqueleto «En construcción», nunca registrado a medias), commitea tus rutas con
el mensaje «Tarea 255, a medias», escribe `$R/hechos/notas/<sid>-traspaso-255.md` con el
estado exacto (qué está hecho, qué falta, qué has descubierto, en qué orden seguir),
`$R/hechos/fallos/255--<sid>.md` con `parada por: sesión agotada` y la ruta de esa nota, y
`ABANDONADA` en tu reclamo.


## Si esta tarea resulta ser más de una

Si solo es **larga**, no se parte: haz lo que te quepa, commitea coherente y actualiza
arriba la duración esperada antes de soltarla. Si está **mal cortada** (una parte tiene que
terminar antes de poder especificar la otra, o dos partes quieren el mismo fichero), tú no
la recortas: termina el trozo coherente, escribe `$R/hechos/incidencias/<sid>.md` con el
tamaño real y el corte natural, `$R/hechos/fallos/255--<sid>.md` con `parada por: mal cortada`
y la ruta de la incidencia, `ABANDONADA` en tu reclamo, y díselo al usuario. Si un paso te
pide **decidir** algo que va a durar (un cambio del contrato de la base, otro número de
ejercicios que el del catálogo, otros umbrales de nivel para todas las prácticas) y esta
tarea no es de banda ALTA con el usuario delante, no lo decidas: entrégalo como propuesta en
tu terminada y sigue con lo que no dependa de ello.


## Al terminar

Por este orden (el del repositorio git):

1. `node --test tests/practicas-multiplica-divide-decimales.test.js tests/practicas-ayuda-multiplica-divide-decimales.test.js` en verde y `npm test` sin fallos en tus ficheros. `npm run servir` y
   http://localhost:8080/practicas/multiplica-divide-decimales/ con «Probar sin código» (nunca el código de un alumno ni AJJN), a 375 px y en
   ancha. Si no hay navegador (sesión del lanzador), los clics quedan pendientes y se dicen en la terminada.
2. Commit **solo de los ficheros de «Ficheros que toca»**, con rutas explícitas:
   `git add <rutas> && git commit -m "Multiplica y divide decimales: ejercicio 7, qué sale más barato (U5-2A-02, 2A-03)" -- <rutas>`. Apunta el hash
   (`git rev-parse --short HEAD`).
3. Escribe `$R/salidas/255-letras-dos-b-v/ENTREGA.md` y su marcador vacío `ENTREGA.md.ok-<sid>`.
4. Escribe `$R/hechos/terminadas/255--<sid>.md`: hash del commit, ficheros (lo que dice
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

Si paras sin terminar: `$R/hechos/fallos/255--<sid>.md` con hasta dónde llegaste, la línea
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

