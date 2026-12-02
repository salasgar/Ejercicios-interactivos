# La ortografía y la gramática en la app (`practicas/`, sección «Ortografía y gramática»)

Empezado el 2026-11-03 y terminado el 2026-11-05 por la tarea 134 del reparto PU2
(`reparto-practicas-u2/`), que deja la base: el catálogo, la sección de la portada, los
niveles adaptables, las piezas comunes y los esqueletos de los cinco bloques nuevos. Los
bloques los escriben las tareas 135-139, los publican la 140, la 141 y la 142 (que rellenan
el §7) y la 143 pone niveles a la práctica de siempre. La base común, el panel y los
códigos son los de la unidad 2: están en [practicas-unidad2.md](practicas-unidad2.md).

Las decisiones de diseño, con su porqué, están en `reparto-practicas-u2/proyecto.md`,
«Tareas 134-143» (preguntas de Juan Luis del 3-11) y «Alta del 1-12: tareas 245-253» (la
segunda ampliación, con gramática). Aquí se resumen.

La **segunda ampliación** (encargo de Juan Luis del 1-12-2026) la empieza la tarea 245, que
deja cuatro bloques nuevos (esqueletos), el título nuevo de la sección y tres piezas comunes.
Los bloques los escriben las tareas 246-249, los publican la 250 y la 251, y la 253 añade un
ejercicio a `ortografia-letras`.

## 1. Qué es la sección

La ortografía española no es de Matemáticas, pero lleva un ejercicio ★ en cada tarea
semanal desde la unidad 3. Desde la tarea 134 tiene **una sección propia en la portada**,
«Ortografía y gramática» (*Spanish spelling and grammar* en inglés; hasta el 1-12-2026 se
titulaba «Ortografía»), con diez prácticas («bloques»), todas publicadas. El id de la sección sigue siendo `ortografia`, porque los navegadores
de los alumnos lo guardan para recordar si la abrieron.

| id | `slug` | Bloque | Ejercicios (de más fácil a más difícil) | Tarea |
|---|---|---|---|---|
| 45 | `ortografia` | Ortografía: lo más frecuente | los 11 de siempre (a/ha, e/he, echo/hecho, ¿está bien escrita?, porque/por qué, vocativo, comas de significado, interrogativos, diacrítica, ¿? ¡! y espacios, sujeto-verbo) | hecha; niveles en la 143 |
| 64 | `ortografia-tildes` | Ortografía: las tildes | 1 la sílaba tónica · 2 ¿lleva tilde? · 3 diptongos e hiatos · 4 las palabras de Matemáticas | 135 |
| 65 | `ortografia-letras` | Ortografía: las letras | 1 hay/ahí/ay, a ver/haber · 2 b o v · 3 g o j y la diéresis · 4 otras letras · 5 dos veces b o v (varios huecos a la vez) · 6 a, ha, ah (tres botones) | 136; 5 y 6, 253 |
| 66 | `ortografia-puntuacion` | Ortografía: puntuación y mayúsculas | 1 mayúsculas · 2 el punto y la coma · 3 dos puntos, puntos suspensivos y el saludo · 4 el correo al profesor | 137 |
| 67 | `ortografia-palabras` | Ortografía: palabras que se confunden | 1 ¿junto o separado? · 2 suenan igual, se escriben distinto · 3 números y símbolos | 138 |
| 68 | `ortografia-ampliacion` | Ortografía: ampliación (más allá de 1.º; nunca ★) | 1 porque, por qué, porqué, por que · 2 formas verbales · 3 siglas, abreviaturas y prefijos · 4 puntuación avanzada | 139 |
| 99 | `ortografia-verbos` | Ortografía: los verbos | 1 ¿-bir o -vir? · 2 -aba, iba, tuve · 3 g o j en los verbos · 4 la letra que cambia · 5 la tilde de los verbos · 6 ¿cuál es la forma? (cuatro botones) · 7 escribe el verbo (teclear) | 246 |
| 100 | `ortografia-textos` | Ortografía: corrige el texto | 1 caza la falta · 2 escríbela bien (teclear) · 3 pon las comas y los puntos · 4 el mensaje | 247 |
| 101 | `gramatica-concordancia` | Gramática: la concordancia | 1 el sujeto y el verbo · 2 el, la y los adjetivos · 3 cuando el sujeto se esconde · 4 la frase de respuesta (de un problema de Matemáticas) | 248 |
| 102 | `gramatica-usos` | Gramática: así se dice | 1 ¿cómo se dice? · 2 si tuviera… · 3 ¿que o de que? · 4 ¿con preposición o sin ella? | 249 |

**Por qué entra ahora la gramática**: el 3-11 se dejó fuera a propósito; el 1-12-2026 Juan
Luis pidió trabajar también la gramática y los signos de puntuación, con un ejercicio «para
trabajar los errores típicos de concordancia». Va en bloques propios (`gramatica-*`), en la
misma sección, y solo con errores que el Diccionario panhispánico de dudas da por incorrectos
sin matices (la lista de lo que nunca es distractor, en el §6). En los bloques `ortografia-*`
sigue sin haber gramática.

En el catálogo (`practicas/_comun/catalogo.js`) las diez llevan `unidad: 3`,
`transversal: true` y `seccion: 'ortografia'`:

- `seccion` saca la práctica de la sección de su unidad y la pone en la suya
  (`SECCIONES` en el catálogo; `seccionesPropias` en `practicas/vista-tareas.js`). La
  sección sale **debajo de la unidad actual y encima de las anteriores**, plegada (el
  alumno llega a los ejercicios por la tarea semanal; la sección es para practicar por su
  cuenta) y recuerda si el alumno la abrió, como las unidades anteriores. No depende del
  día: sale en cuanto tiene algo publicado.
- `transversal` hace que en la tarea semanal de otra unidad no salga como «repaso U3».
- `unidad: 3` ya no decide nada en la portada; se queda porque el editor de tareas y las
  tareas guardadas cuentan con él.

**Por qué bloques y no una práctica de 30 ejercicios**: el progreso se guarda por posición
y las tareas semanales citan `['ortografia', n]`, así que en una práctica un ejercicio nuevo
solo podría ir al final. Con bloques, cada bloque se ordena por dificultad, un ejercicio
futuro entra en el bloque que le toca, los menús son cortos y las tareas de contenido
tocan carpetas disjuntas. La 45 no cambia de slug, id, orden ni número de ejercicios:
solo de nombre.

Todas van **solo en español** (`idioma: 'es'` en `arrancar`); el `nombre` y el `detalle`
de cada ejercicio van en `{ es, en }`, con el inglés empezando por «Spanish spelling: …»
(«Spanish grammar: …» en los bloques `gramatica-*`), porque los usan la portada y la tarea
semanal.

## 2. Los niveles

Cada ejercicio de un bloque tiene **tres niveles**, y elige sus ítems según cómo vaya el
alumno en ese ejercicio (`practicas/_comun/nivel.js`):

| Nivel | Qué es |
|---|---|
| 1 | Lo que todo alumno de 1.º ESO tiene que dominar, y lo que más falla en sus textos |
| 2 | El resto de lo que marca 1.º ESO |
| 3 | Más allá de 1.º ESO (lo de 2.º-3.º: excepciones, cultismos, reglas finas), siempre con una sola respuesta defendible |

**Cómo se decide** (`nivelDe(sesion)`), sin estado nuevo: el contador ya mide cómo va el
alumno, y la base pasa a cada generador `sesion = { puntos, vidas, … }`.

- Por puntos, con el objetivo de siempre (10): **0-2 → nivel 1, 3-6 → nivel 2, 7-10 →
  nivel 3** (menos del 30 % del objetivo, menos del 70 %, el resto).
- Tope por vidas, con las 5 de siempre: **5 o 4 vidas, sin tope; 3, como mucho el
  nivel 2; 2 o menos, el nivel 1**. En el código se cuentan las vidas *perdidas* (0-1, 2,
  3 o más), para que un ejercicio que declare otras `vidas` no empiece ya con tope.

Así quien falla no sube (no se desespera) y quien va bien ve los últimos ítems en el
nivel 3 (no se aburre): el nivel 3 lo alcanza quien llega a 7 puntos habiendo fallado una
vez como mucho. Quien pierde las cinco vidas vuelve a empezar el ejercicio, en el nivel 1,
como hasta ahora. Los umbrales son constantes de `nivel.js`, con su porqué al lado; no se
cambian sin dejarlo escrito allí.

**Cómo se elige el ítem** (`elegirDeNivel`): un 70 % de las veces, del nivel del alumno;
un 30 %, de los niveles de debajo (si los hay); **nunca de uno de arriba**. Si el nivel del
alumno no tiene ítems en ese banco, baja al más alto que los tenga.

**`?nivel=1`, `?nivel=2`, `?nivel=3`** en la dirección fija el nivel, **solo practicando sin
código** («Probar sin código»): sirve para revisar los ítems de un nivel (tareas 140-142) y
para enseñarlo en clase. Con código (en la dirección, `?c=`, o recordado en el navegador)
no hace nada: la base no le dice al generador si hay código y no se toca, así que
`nivelForzado` mira lo mismo que mira la base al arrancar (`hayCodigoEnLaPagina`). Un valor
que no sea 1, 2 o 3 se ignora.

En la esquina del ítem, `etiquetaNivel(nivel)` pinta «Nivel 2 · ●●○».

## 3. El contrato para escribir un ejercicio de ortografía

Es el de cualquier práctica (`practicas/plantilla/practica.js`), con tres añadidos: el
banco lleva niveles, el generador usa `elegirDeNivel` y el `montar` usa las piezas de
`practicas/_comun/ortografia.js`.

**El banco** (en `logica.js`, puro, sin DOM): una lista de ítems, cada uno con
`nivel: 1 | 2 | 3`, los datos de la pregunta, la explicación ligada a ese ítem y el `idError`
de cada respuesta mala.

**El generador**:

```js
import { elegirDeNivel, nivelForzado } from '../_comun/nivel.js';
import { barajarOpciones } from '../_comun/ortografia.js';

generar: (rng, sesion) => {
  const { item, actual } = elegirDeNivel(rng, BANCO, sesion, { forzado: nivelForzado() });
  return { i: BANCO.indexOf(item), nivel: actual, opciones: barajarOpciones(rng, item.opciones) };
}
```

Devuelve `{ item, nivel, actual }`: `nivel` es el del ítem y `actual` el del alumno (el que
se enseña en la etiqueta). El ítem que devuelve `generar` tiene que ser pequeño y
serializable (la base lo compara con el anterior para no repetir).

**El `montar`**, con las piezas comunes. Todas reciben el `api` de la base, pintan la
corrección (la buena en verde, lo elegido mal en rojo) y llaman **una vez** a
`api.responder` con `error` y `respuesta` al fallar. `explicacion` e `idError` pueden ser un
texto o una función de lo que contestó el alumno; `etiqueta` (opcional) es el HTML de
`etiquetaNivel`, arriba del todo.

| Pieza | Para qué | Lo esencial |
|---|---|---|
| `montarHueco(contenedor, api, { antes, despues, opciones, buena, explicacion, idError })` | La frase con un hueco | Botones `si-no` si son dos, `elecciones` si son más; la buena se escribe en verde en el hueco |
| `montarElegir(contenedor, api, { instruccion, contexto, pregunta, opciones, buena, explicacion, idError })` | «¿Cuál está bien escrita?», «¿Qué frase dice esto?» | `opciones`: `[{ k, texto }]` ya barajadas (`barajarOpciones`), o `[{ k, html }]`; `buena` es una `k` |
| `montarTocar(contenedor, api, { piezas, buenas, multiple, ninguna, unidas, explicacion, idError })` | Tocar sílabas, palabras o letras | `buenas`: índices (`[]` si es «Ninguna»); `multiple: true` añade «Comprobar» y acierta solo si coincide el conjunto; `unidas: true`, como una palabra partida (la-piz) |
| `montarDosPasos(contenedor, api, { paso1, paso2, etiqueta })` | Primero tocar y, si se acierta, elegir | Si el primero falla, el ítem termina con su explicación; lo usa «La sílaba tónica» |
| `montarEscribir(contenedor, api, { antes, mala, despues, pista, buena, validas, explicacion, idError })` | Teclear la palabra | Con `mala`, sale subrayada en rojo y se escribe bien; sin ella, la frase lleva un hueco y `pista` (el infinitivo) sale entre paréntesis. Acierta si lo escrito es exactamente `buena` o una de `validas` (cuentan tildes y mayúsculas; los espacios de sobra, no). Intro comprueba; vacío no se comprueba |
| `montarPuntuar(contenedor, api, { palabras, signos, tipo, explicacion, idError })` | Tocar dónde van las comas o los puntos | `palabras`: el texto partido, sin los signos que hay que poner y con los demás pegados (también el punto final); `signos`: `{ índice: ',' }` o `{ índice: '.' }`, detrás de qué palabra. Un solo tipo por ítem; si no falta ninguno, `signos: {}` y `tipo`. Con puntos, la palabra siguiente se pone en mayúscula sola |
| `montarHuecos(contenedor, api, { partes, huecos, explicacion, idError })` | Varios huecos a la vez, cada uno con sus botones debajo | `partes`: los trozos entre huecos (uno más que huecos); `huecos`: `[{ opciones, buena }]`. «Comprobar» se activa con todos rellenos. Una palabra no se parte entre dos renglones |

**El `error` de las tres últimas** (tarea 245):

| Pieza | Automático | Qué hace tu `idError` |
|---|---|---|
| `montarEscribir` | `sin-cambiar` (dejó la mala), `solo-falta-tilde`, `tilde-de-mas` (también si está en otra letra), `solo-mayuscula` | Si es un texto, se usa para las demás faltas. Si es una función de lo escrito, manda ella; cuando no devuelve nada, queda el automático. Sin nada, `otra` |
| `montarPuntuar` | `falta-coma`, `sobra-coma`, `falta-y-sobra-coma` (y lo mismo con `-punto`) | Texto o función de los índices marcados: manda; si no devuelve nada, el automático |
| `montarHuecos` | `hueco-1`, `hueco-2`… si falla uno solo; `varios-huecos` si fallan más | Texto o función de lo puesto en cada hueco: manda; si no devuelve nada, el automático |

La corrección es pura y se exporta para los tests de cada bloque: `compararEscrito(escrito,
{ buena, validas, mala })` y `compararHuecos(puestas, huecos)` devuelven `{ acierto, …,
error }`, y `compararSignos(marcados, signos, tipo)`, además, `faltan` y `sobran`.
`validarSignos({ palabras, signos, tipo })` lanza un error si un ítem de puntuar no se podría
acertar (dos tipos de signo, un índice sin hueco, sin signos ni `tipo`): pásale **todo** el
banco en el test. A la `explicacion` de `montarEscribir`, que es HTML, lo escrito le llega ya
escapado.

Las piezas ponen sus estilos en la página la primera vez (`ESTILOS`): el `estilos.css` de
cada bloque es solo para lo propio. `TXO` tiene los textos comunes («¿Qué palabra va en el
hueco?», «¿Cuál está bien escrita?», «Comprobar», «Ninguna»…) y `slug(texto)` hace un
`idError` de un texto, igual que el de la 45.

**`idError`**: estable **por confusión**, no por frase (`v-por-b`, `sin-tilde-llana`,
`mayuscula-en-mes`), con el patrón `^[a-z0-9-]{1,40}$`. Es lo que el panel agrupa en «Qué
falla más». `respuesta`, lo que puso el alumno (las piezas lo ponen solas).

**Los tests mínimos de un bloque** (`tests/practicas-ortografia-<bloque>.test.js`):

1. Forma: cada ítem del banco con `nivel` 1-3, sus campos y una sola respuesta buena.
2. Niveles: **≥ 16 ítems por nivel** (≥ 12 si el ejercicio es de tocar piezas o tiene tres o
   más opciones).
3. Equilibrio: ningún botón acierta más del 60 % de las veces dentro de su nivel.
4. **Nunca por encima del nivel**: ≥ 3000 ítems por ejercicio con una `sesion` simulada en
   cada nivel, y ninguno de nivel mayor que `nivelDe(sesion)`.
5. Lista negra: ninguna opción ni hueco con una pareja de «Lo que nunca es distractor» (§6).
6. Los `idError`, con el patrón; la explicación, con la forma buena en `<b>`.

Los `montar` se prueban con clics en el navegador: `npm run servir` y
`http://localhost:8080/practicas/ortografia-<bloque>/?nivel=N`, con «Probar sin código».

**Los esqueletos**: hasta que su tarea los escriba, cada bloque declara sus N ejercicios
como `enConstruccion(tarea)` (de `_comun/ortografia.js`), que pintan «Este ejercicio todavía
no está». Quien escriba el bloque sustituye cada uno por el suyo, en su sitio y sin cambiar
el número (lo fija el catálogo).

## 4. Qué aspecto de la ortografía de 1.º ESO se trabaja dónde

Inventario hecho con los saberes básicos de Lengua Castellana del Real Decreto 217/2022 y
del Decreto 235/2022 de la Región de Murcia, tal como los despliegan los libros de texto de
1.º ESO, más los errores que Juan Luis ha ido apuntando en los textos de sus alumnos. El
texto literal de los decretos no se consultó.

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
| Palabras con dos b/v (vivir, beber, verbo, bravo) | letras 5 | cultismos (subvención, benévolo, vislumbrar, bivalvo) |
| a / ha / ah | letras 6 (a / ha, también ortografia 1) | «ha de» + infinitivo, ha y a en la misma frase, «a» entre exclamaciones, «ah» en medio de la frase |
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
| Letras y tildes que dependen de conjugar | verbos 1-5 | verbos menos frecuentes y derivados |
| La forma verbal, entre cuatro o tecleada | verbos 6 y 7 | irregulares difíciles |
| Encontrar la falta y escribirla bien; corregir un mensaje entero | textos 1, 2 y 4 | faltas finas, palabras cultas y del vocabulario de Matemáticas |
| Poner las comas y los puntos de un texto | textos 3 | textos de dos o tres frases sin puntos, comas de varios tipos |
| Concordancia: sujeto y verbo; artículo, nombre y adjetivo; sujeto detrás del verbo; la frase de respuesta de un problema | concordancia 1-4 | sujetos largos, impersonales de haber y hacer, respuestas de dos apartados |
| Usos: «me se», «más mejor», «fuistes»; «si tendría»; dequeísmo y queísmo | usos 1-3 | casi todo el bloque es de 2.º-3.º |

**Fuera**: el leísmo fino; la separación silábica a final de línea; los extranjerismos y los
latinismos. La concordancia, «si tendría» y el dequeísmo, que estaban fuera, entran desde el
1-12-2026, pero solo en los bloques `gramatica-*` (§1). Lo que se quiera añadir a un bloque
que ya existe es un ejercicio más al final.

## 5. Plan de ★ semanales (propuesta)

**Es una propuesta**: la fecha la fija la tarea del panel de cada unidad con la ENTREGA de
la publicación (140-142), y la tabla del calendario de los apuntes
(`apuntes-1eso-bilingue/comun/CALENDARIO-CURSO-2026-27.md`) la actualiza Juan Luis. Sigue a
ese calendario, que llega hasta `ortografia` 11 en la U6 · 2. Orden: primero lo que más
falla y lo más fácil; la ampliación, nunca.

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

**La ampliación (68), entre los «a elegir» de la U8** (decisión de Juan Luis del 13-11-2026:
la opción (b) de la 142). Nunca es ★: sus cuatro ejercicios van entre los ejercicios «a
elegir» de las tareas semanales de la U8, como alternativa para quien ya tenga hecho el ★ de
ortografía de esa semana, y cuentan en los puntos como cualquier «a elegir» si el alumno los
elige. Además salen en la portada, con el aviso «Ampliación» en cada introducción. Qué
ejercicio va en qué paquete: la ENTREGA de la tarea 196
(`reparto-practicas-u2/salidas/196-publicar-ortografia-4/ENTREGA.md`).

**Los verbos (99) y la concordancia (101), entre los «a elegir» (propuesta de la 250, aprobada por
Juan Luis el 1-12-2026)**. Ese día decidió que entren como «a elegir», y no como ★ este curso, y
dio el visto bueno a estas semanas. Solo vale para un bloque cuando esté publicado (§7). El porqué de cada una
está en la ENTREGA de la 250 (`reparto-practicas-u2/salidas/250-publicar-ortografia-5/ENTREGA.md`).

| Semana | A elegir |
|---|---|
| U7 · 1 | `['gramatica-concordancia', 1]` El sujeto y el verbo |
| U7 · 2 | `['gramatica-concordancia', 2]` El, la y los adjetivos |
| U7 · 3 | `['ortografia-verbos', 5]` La tilde de los verbos |
| U7 · 4 | `['gramatica-concordancia', 3]` Cuando el sujeto se esconde |
| U7 · 5 | `['gramatica-concordancia', 4]` La frase de respuesta (vale en cualquier semana con problemas) |
| U8 · 1 | `['ortografia-verbos', 1]` ¿-bir o -vir? y `['ortografia-verbos', 2]` -aba, iba, tuve |
| U8 · 2 | `['ortografia-verbos', 3]` g o j en los verbos |
| U8 · 3 | `['ortografia-verbos', 4]` La letra que cambia |
| U8 · 4 | `['ortografia-verbos', 6]` ¿Cuál es la forma? |
| Junio · 1 | `['ortografia-verbos', 7]` Escribe el verbo |

**«Corrige el texto» (100) y «Así se dice» (102), entre los «a elegir» (propuesta de la 251,
aprobada por Juan Luis el 1-12-2026)**, con las mismas condiciones: nunca ★ este curso, y cada bloque solo cuando esté
publicado. «Así se dice» se ofrece como la ampliación: casi todo es de 2.º-3.º. El porqué, en
`reparto-practicas-u2/salidas/251-publicar-ortografia-6/ENTREGA.md`.

| Semana | A elegir |
|---|---|
| U8 · 3 | `['gramatica-usos', 1]` ¿Cómo se dice? |
| U8 · 4 | `['ortografia-textos', 3]` Pon las comas y los puntos |
| U8 · 5 | `['gramatica-usos', 2]` Si tuviera… |
| U8 · 6 | `['ortografia-textos', 2]` Escríbela bien y `['gramatica-usos', 3]` ¿Que o de que? |
| Junio · 1 | `['ortografia-textos', 1]` Caza la falta |
| Junio · 2 | `['ortografia-textos', 4]` El mensaje y `['gramatica-usos', 4]` ¿Con preposición o sin ella? |

**Los ejercicios 5 y 6 de «Las letras» (65), entre los «a elegir» (propuesta de la 253, aprobada
por Juan Luis el 1-12-2026)**: ya están publicados y tampoco son ★. El porqué, en
`reparto-practicas-u2/salidas/253-letras-dos-b-v/ENTREGA.md`.

| Semana | A elegir |
|---|---|
| U6 · 4 | `['ortografia-letras', 6]` a, ha, ah |
| U8 · 1 | `['ortografia-letras', 5]` Dos veces b o v |

## 6. Lo que nunca es distractor

Dos formas que la RAE admite las dos, o una recomendación y no una regla. **Nunca** van como
hueco ni como distractor; cada bloque copia la lista a su test como lista negra. Si la forma
correcta depende del sentido, el contexto de la frase tiene que forzar una sola lectura; si
no se consigue, la frase se descarta o va como «¿qué frase dice esto?».

- solo / sólo · este, ese, aquel con y sin tilde · aún / aun fuera de contexto
- guion, truhan, hui, fie, rio, frio, Sion, Ruan (monosílabos sin tilde desde 2010)
- período / periodo, vídeo / video, cardíaco / cardiaco, olimpíada / olimpiada, alvéolo /
  alveolo, policíaco / policiaco, fútbol / futbol, chófer / chofer, icono / ícono, élite / elite
- kilómetro / quilómetro, octógono / octágono, cinc / zinc, biznieto / bisnieto
- enseguida / en seguida, deprisa / de prisa, aprisa / a prisa, enfrente / en frente,
  asimismo / así mismo (como «también»), adonde / a donde, entretanto / entre tanto,
  bocabajo / boca abajo, sobremanera / sobre manera, alrededor / al rededor, en medio / enmedio
  (estas dos, desde el 6-11: propuesta de la 138, DPD 2.ª ed.)
- treintaiuno / treinta y uno (y todos los 31-99)
- undécimo / decimoprimero, duodécimo / decimosegundo, decimotercero / décimo tercero
  (13.º-29.º), onceavo y doceavo como ordinales (el DLE los recoge)
- imprimido / impreso, freído / frito, proveído / provisto, iros / idos, los imperativos con -ros
- posguerra / postguerra, clubs / clubes, OVNI / ovni, los extranjerismos (wasap / WhatsApp,
  güisqui / whisky)
- l / L (litro), 5 % / 5%, 5 € / 5€, 1.º / 1º, n.º / nº, 12 000 / 12.000 (la RAE pide
  espacio; los materiales del curso llevan punto)
- veintiún alumnas / veintiuna alumnas, la primer vez
- comillas inglesas / latinas · coma / punto y coma en frases cortas
- casa / caza, cocer / coser y todo par que solo sea homófono con seseo (en Murcia se
  distinguen)
- «Mar Menor» (el genérico es parte del nombre)
- Sol / sol, Luna / luna, Tierra / tierra, Internet / internet, Ayuntamiento / ayuntamiento,
  Estado / estado, Iglesia / iglesia (dependen del sentido)
- «examen de Matemáticas» / «las matemáticas» (asignatura frente a ciencia: solo contextos
  inequívocos de asignatura)

Las dudas se resuelven en `dle.rae.es`, el Diccionario panhispánico de dudas
(`rae.es/dpd/`) y `fundeu.es`: lo que la RAE admita de dos maneras, fuera; lo dudoso, fuera;
lo que un libro de texto viejo diga distinto que la Ortografía de 2010, fuera.

### Gramática: lo que nunca es distractor

Para los bloques `gramatica-*`: dos construcciones que la norma admite, variantes regionales,
o recomendación y no regla. La lista con todos los ejemplos está en las fichas 248 y 249 del
reparto, y cada bloque la copia a su test como lista negra. En resumen:

- colectivos y cuantificadores con «de» + plural (la mayoría de, un grupo de, el 20 % de, la
  mitad de)
- sujetos coordinados con «o», «ni… ni», «junto con», y «tú y Ana vais / van»
- verbo copulativo entre singular y plural (el perímetro es / son 12 cm)
- género vacilante (el / la mar, azúcar, sartén) y «un aula / una aula»
- colores en aposición (camisetas naranja / naranjas)
- decimales y cero con unidad (1,5 litros / litro)
- pasiva refleja (se vende / se venden pisos)
- «le» por «les», salvo condena clara del DPD
- leísmo de persona masculino singular (a Luis le vi)
- -ra / -se (tuviera / tuviese)
- «que» / «de que» con doble régimen (advertir, avisar, informar, dudar, antes de que / antes
  que, después de que / después que, con tal de que / con tal que)
- por tanto / por lo tanto, distinto de / distinto a, «a por», y «más mayor» cuando quiere
  decir «de más edad»
- todo lo que el DPD «recomiende» o «desaconseje» sin darlo por incorrecto

## 7. Qué hay publicado

Este apartado lo rellenan las tareas de publicación (140, 141, 142 y 196) al publicar.

| Bloque | Publicado | Ejercicios | Ítems por nivel (1 / 2 / 3) |
|---|---|---|---|
| `ortografia` (45), lo más frecuente | antes de la sección | los 11 de siempre | niveles de la 143 |
| `ortografia-letras` (65), las letras | 9-11-2026 (tarea 140); los ejercicios 5 y 6, 1-12-2026 (tarea 253) | 1 hay, ahí, ay; a ver, haber · 2 b o v · 3 g o j y la diéresis · 4 otras letras · 5 dos veces b o v · 6 a, ha, ah | 1: 18 / 19 / 23 · 2: 25 / 46 / 29 · 3: 20 / 37 / 35 · 4: 43 / 22 / 38 · 5: 18 / 18 / 18 · 6: 18 / 18 / 18 (6 de cada respuesta) |
| `ortografia-puntuacion` (66), puntuación y mayúsculas | 9-11-2026 (tarea 141, tras la reabierta de la 137) | 1 mayúsculas · 2 el punto y la coma · 3 dos puntos, puntos suspensivos y el saludo · 4 el correo al profesor | 1: 15 / 16 / 18 · 2: 16 / 16 / 17 · 3: 16 / 17 / 17 · 4: 16 / 16 / 32 (16 correos y 16 asunto o cuerpo) |
| `ortografia-tildes` (64), las tildes | 14-11-2026 (tarea 196, tercera pasada, tras la cuarta reabierta de la 135) | 1 la sílaba tónica · 2 ¿lleva tilde? · 3 diptongos e hiatos · 4 las palabras de Matemáticas | 1: 16 / 16 / 16 · 2: 16 / 16 / 16 · 3: 16 / 16 / 18 (14 palabras y 4 frases de aún / aun) · 4: 16 / 16 / 16 |
| `ortografia-palabras` (67), palabras que se confunden | 14-11-2026 (tarea 196, tras la reabierta de la 138) | 1 ¿junto o separado? · 2 suenan igual, se escriben distinto · 3 números y símbolos | 1: 38 / 37 / 23 · 2: 24 / 29 / 30 · 3: 27 / 23 / 30 |
| `ortografia-ampliacion` (68), ampliación (nunca ★; «a elegir» de la U8, §5) | 14-11-2026 (tarea 196, tras la reabierta de la 139) | 1 porque, por qué, porqué, por que · 2 formas verbales mal escritas · 3 siglas, abreviaturas y prefijos · 4 puntuación avanzada | 1: 16 / 16 / 16 · 2: 19 / 18 / 17 · 3: 17 / 17 / 16 · 4: 16 / 16 / 17 |
| `gramatica-concordancia` (101), la concordancia («a elegir» de la U7, §5) | 2-12-2026 (tarea 250, segunda pasada, tras la reabierta de la 248) | 1 el sujeto y el verbo · 2 el, la y los adjetivos · 3 cuando el sujeto se esconde · 4 la frase de respuesta | 1: 19 / 21 / 18 · 2: 18 / 19 / 18 · 3: 17 / 16 / 21 · 4: 13 / 13 / 13 |
| `ortografia-verbos` (99), los verbos («a elegir» de la U7, la U8 y junio, §5) | 2-12-2026 (tarea 250, tercera pasada, tras la segunda reabierta de la 246) | 1 ¿-bir o -vir? · 2 -aba, iba, tuve · 3 g o j en los verbos · 4 la letra que cambia · 5 la tilde de los verbos · 6 ¿cuál es la forma? · 7 escribe el verbo | 1: 18 / 18 / 19 · 2: 18 / 20 / 18 · 3: 18 / 19 / 18 · 4: 18 / 17 / 17 · 5: 20 / 20 / 19 · 6: 13 / 13 / 12 · 7: 17 / 17 / 17 |
| `ortografia-textos` (100), corrige el texto («a elegir» de la U8 y junio, §5) | 2-12-2026 (tarea 251, tercera pasada, tras la segunda reabierta de la 247) | 1 caza la falta · 2 escríbela bien · 3 pon las comas y los puntos · 4 el mensaje | 1: 21 / 23 / 19 · 2: 19 / 19 / 19 · 3: 15 / 16 / 19 · 4: 12 / 12 / 12 (mensajes) |
| `gramatica-usos` (102), así se dice (la ampliación de gramática; «a elegir» de la U8 y junio, §5) | 2-12-2026 (tarea 251, tercera pasada, tras la segunda reabierta de la 249) | 1 ¿cómo se dice? · 2 si tuviera… · 3 ¿que o de que? · 4 ¿con preposición o sin ella? | 1: 20 / 19 / 17 · 2: 18 / 18 / 20 · 3: 18 / 18 / 19 · 4: 17 / 16 / 16 |

La 140 quitó cinco ítems de `ortografia-letras` antes de publicarla (lista y motivos en
`reparto-practicas-u2/salidas/140-publicar-ortografia-1/ENTREGA.md`). `ortografia-puntuacion`
no se publica: tiene más de cinco ítems dudosos (cargos sin nombre, saludo con dos puntos en
la misma línea, punto tras comillas que cierran con ? o !, puntos suspensivos con minúscula,
despedidas del correo…), y la reabierta de la 137 dice cuáles.

La reabierta de la 137 (9-11) quitó esos 29 ítems y escribió otros; la 141 la revisó y publicó
`ortografia-puntuacion` quitando uno más («Subimos a la Sierra de Espuña.»: en Murcia el nombre
es «Sierra Espuña» y el genérico funciona como parte del nombre, como en «Mar Menor»).
`ortografia-tildes` no se publica: enseña la palabra sin tildes y sin frase, y varias de esas
formas son otra palabra (*medico*, *canto*, *cantara*, *ordenes*, *peiné*, *descuidó*…); además,
«El 7 de 0,7 es una décima», la variante *paralelógramo* y «TÉ-le-fo-no» en el menú. Lista en
`reparto-practicas-u2/hechos/reabiertas/135--s-20261109T101428-e1825b21.md`.

La 142 (9-11) no publicó nada: reabrió `ortografia-palabras` (frases que caducan con el año,
«conque» y «malentendido» que también valían, reglas de cien/ciento y de la apócope),
`ortografia-ampliacion` (el cuadrado «caracterizado» por sus lados, dos «por que» que
admitían «porque», punto y coma frente a dos puntos, «Avda.», motivos de los prefijos) y otra
vez `ortografia-tildes`. Las tres reabiertas se cerraron el 9-11. La 196 (14-11) leyó los
tres bancos enteros, cotejó en el DLE y el DPD lo dudoso y los probó con clics en los tres
niveles: publicó `ortografia-palabras` y `ortografia-ampliacion` sin quitar ningún ítem, y
reabrió `ortografia-tildes` por tercera vez (*jamás*, que sin tilde es *jamas*, de *jamar*;
*pie* y *Luis*, del tipo de *fie* y *hui*; y la frase de la proporcionalidad). Lista en
`reparto-practicas-u2/hechos/reabiertas/135--s-20261114T113316-d58f9cb4.md`.

Ese mismo día, la segunda pasada de la 196 reabrió `ortografia-tildes` una cuarta vez por dos
sustitutos (*triunfo*, que con la tilde en la o es *triunfó*, y «son directamente proporcional»,
sin concordancia), y la tercera pasada lo publicó tras comprobar los suyos: *nieve* (ninguna de
*níeve*, *niéve* o *nievé* existe) y «…, las dos son directamente proporcionales».

La 250 (1-12) no publicó nada. Leyó `ortografia-verbos` y `gramatica-concordancia` enteros,
cotejó en el DPD y los probó con clics en los tres niveles, y los reabrió:

- `ortografia-verbos`: el ejercicio 7 (teclear) da por falladas respuestas correctas («El
  domingo yo _ andando…» admite *vendré*; «Ayer yo _ la calle sin mirar y mi madre me regañó»,
  *cruzaba*), y hay explicaciones falsas («la b se queda en todas sus formas», con *he*, *sé*,
  *quepo* o *escrito*).
- `gramatica-concordancia`: con «cada uno de los…», el DPD («cada») prefiere el verbo en
  singular, pero no da el plural por incorrecto, y cinco ítems lo daban por falta.

Listas en `reparto-practicas-u2/hechos/reabiertas/246--s-20261201T184434-7b7e1cad.md` y
`reparto-practicas-u2/hechos/reabiertas/248--s-20261201T184434-7b7e1cad.md`.

Con las dos reabiertas cerradas, la segunda pasada de la 250 (2-12) volvió a leer los dos bancos
enteros:

- `gramatica-concordancia`: publicada. Quitó un ítem del ejercicio 3, «¿A qué hora _ los
  partidos del domingo?»: con «empieza» se puede leer como «¿a qué hora los empieza él?».
- `ortografia-verbos`: reabierta otra vez por el ejercicio 7. En varias frases cabe el
  imperfecto y el corrector lo da por fallo («Ayer un perro me *distraía* en mitad del partido y
  fallé el penalti»). Añadir «… y» con otro verbo en pasado no impide el imperfecto. Lista en
  `reparto-practicas-u2/hechos/reabiertas/246--s-20261201T225608-c9188a09.md`.

La 251 (1-12) tampoco publicó nada. Hizo la misma revisión con `ortografia-textos` y
`gramatica-usos`, y los reabrió:

- `ortografia-textos`: en el ejercicio 3 hay frases con otra puntuación correcta («Lucía cierra
  la ventana.», sin coma; «…cuida una parte este mes. Plantamos lechugas.») y comas que el DPD
  solo recomienda («sin embargo»).
- `gramatica-usos`: el DPD admite «deber de» con sentido de obligación («deber», § 2b), recoge
  «recordarse de» como variante de algunas zonas y admite «me da miedo de que» («dar(se)», § 5).
  Son 24 ítems que lo daban por falta, y el ejercicio 4 se queda sin el mínimo.

Listas en `reparto-practicas-u2/hechos/reabiertas/247--s-20261201T190112-c727461b.md` y
`reparto-practicas-u2/hechos/reabiertas/249--s-20261201T190112-c727461b.md`.

La segunda pasada de la 251 (2-12) tampoco publicó ninguno de los dos, aunque queda poco:

- `ortografia-textos`: un mensaje del nivel 3 da por falta «Avisame», que es una forma de voseo.
  No se puede quitar porque ese nivel tiene el mínimo de mensajes (12).
- `gramatica-usos`: se quitó «A Lucía _ ve muy contenta» (con un complemento femenino, «lo normal
  es usar la(s)»: DPD «leísmo», § 4f). Los 6 ítems de «como si» se quedan sin la condición
  del bloque (en lo leído del DPD no hay ningún ⊗ para el condicional), y su explicación dice
  que detrás de «si» va el subjuntivo, que es falso («Si tienes hambre…»). Sin ellos, el nivel 3
  baja del mínimo.

Listas en `reparto-practicas-u2/hechos/reabiertas/247--s-20261201T231539-84bb9285.md` y
`reparto-practicas-u2/hechos/reabiertas/249--s-20261201T231539-84bb9285.md`.

La tercera pasada de la 250 (2-12) publicó `ortografia-verbos` sin quitar ningún ítem. La
segunda reabierta de la 246 había cerrado cada frase del ejercicio 7 con un límite («en diez
minutos», «dos veces», «durante»…) o había dado el imperfecto por bueno (*traía*, *traían*),
y en los 51 ítems ya no cabe otra forma correcta.

La tercera pasada de la 251 (2-12) publicó `ortografia-textos` y `gramatica-usos` sin quitar
ningún ítem. Las segundas reabiertas de la 247 y la 249 cambiaron «Avisame» por «Dimelo» (sin
tilde no es una forma de voseo, porque el imperativo de vos es *decí*) y los seis ítems de «como
si» por seis de «si» en los que el condicional sí es incorrecto («Iría a tu fiesta si no
_ que estudiar»: *tuviera*, no *tendría*). Con eso, los diez bloques de la sección están publicados.
