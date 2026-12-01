# ENTREGA · Tarea 252 · Diagnóstico de faltas de ortografía, gramática y puntuación

Sesión `s-20261201T170210-83298047`, 1-12-2026. No se ha tocado código, bancos ni docs. Este fichero no lleva nombres ni
códigos. Lo que se sabe de cada alumno está **fuera de git**, en la carpeta de datos del curso (clave `datos_curso` de
`~/.config/docencia/rutas.json`): `ortografia-diagnostico-2026-12-01.md`.

## Lo principal

1. **Al escribir, lo que más falla es la puntuación**: la coma del vocativo (20 de 31 alumnos) y las frases seguidas sin
   punto ni coma (16 de 31). Después van las tildes (11) y las preguntas a las que les falta algún signo (10).
2. **En la app solo hay datos de tres ejercicios** (a/ha, e/he, echo/hecho). **a/ha es el que más cuesta**: lo falló el
   67 % de quienes lo hicieron y 8 alumnos perdieron las cinco vidas, pero 5 alumnos suman la mitad de los fallos.
3. **Casi todo lo frecuente ya se trabaja, o lo hará con las tareas 246-249**, pero sobre todo reconociendo. La 247
   (encontrar y corregir) es la que más se acerca a lo que les falla al escribir.
4. No se puede saber aún si la app mejora lo que escriben. Las tres confusiones con «haber» de los correos son del 10, el
   14 y el 15-11, **antes** de que empezara el ★ de a/ha (16-11).

## La muestra

| Fuente | Qué se leyó | Qué cuenta |
|---|---|---|
| Registro de fallos (`fallos`) | 1 recuento y **1 consulta** filtrada por las seis prácticas: 234 documentos | **190 fallos de 38 alumnos**; fuera, 44 del código de prueba. Todos son de `ortografia` 1-3, dentro de las tareas 16, 17 y 18: en los otros cinco bloques no hay ninguno |
| Progreso (`progreso-*`, por `cache-lecturas.mjs`) | 1 lectura incremental: 161 documentos | Da cuántos empezaron cada ejercicio. Sus fallos coinciden con los del registro (138, 35 y 17) |
| Correos desde el 23-10 (conector de Gmail, solo lectura) | 179 hilos encontrados y **128 leídos**: 87 cuentan, 23 sin texto del alumno, 9 de autor dudoso, 6 de un adulto y 3 de Bachillerato | **110 mensajes de 31 alumnos** (de 51) |

**Límites, importantes para no sacar conclusiones de más:**

- **51 hilos sin abrir.** Se leyeron los que no llevan adjunto (salvo error de la búsqueda) y, de los que llevan, los
  que la búsqueda de Gmail encontró con palabras corrientes (hola, profe, gracias, que, ficha…), salvo tres que solo
  coincidían por el asunto y se dejaron. En los 12 con adjunto que se leyeron seguidos, sin filtrar, había texto de alumno
  en 2. Puede faltar algún mensaje.
- **De cada mensaje se leyó el asunto y el comienzo** (unos 200 caracteres, formato `MINIMAL`), salvo en dos hilos, que se
  leyeron enteros. Pueden faltar faltas del final de los largos, y **«sin punto final» es poco fiable**: no siempre se
  distingue del corte ni de la firma. Va aparte y no da pie a ninguna propuesta.
- El recuento es de **una sola lectura, sin segundo corrector**. Cuenta alumnos, no textos, y quien escribe más tiene
  más ocasiones de fallar. Es un correo escrito deprisa, a menudo desde el móvil (con corrector o dictado): no vale para
  comparar alumnos ni como nota.
- Se anotaron pocas faltas de letras (b/v, g/j, h, ll/y): el corrector del móvil las tapa. **Que no salgan aquí no
  significa que las dominen**, y no es motivo para quitar esos ejercicios.
- **Menos de 5 alumnos = orientativo (o).** No se contaron las erratas de tecleo claras ni lo que la norma admite
  (*futbol*, *lie* sin tilde).

## 1. Qué falla en la app

| Ejercicio (★) | Empezado / terminado | Con algún fallo | Fallos | Reinicios (cinco vidas perdidas) | Reparto |
|---|---|---|---|---|---|
| `ortografia` 1, a / ha (tarea 16) | 45 / 45 | 30 (67 %) | 138 | 20, de 8 alumnos | mediana 1; 5 alumnos suman la mitad |
| `ortografia` 2, e / he (tarea 17) | 41 / 41 | 17 (41 %) | 35 | 2, de 2 alumnos | mediana 0; 5 alumnos suman la mitad |
| `ortografia` 3, echo / hecho (tarea 18) **(o)** | 7 / 7 | 6 | 17 | 0 | acaba de empezar: aún no se concluye nada |

| `error` | Fallos | Alumnos |
|---|---|---|
| `a-por-ha` (*mi hermano a llegado*) | 78 | 27 |
| `ha-por-a` (*voy ha casa*) | 60 | 18 |
| `he-por-e` (*padres he hijos*) | 20 | 15 |
| `e-por-he` (*yo e terminado*) | 15 | 8 |
| `hecho-por-echo` | 10 | 6 |
| `echo-por-hecho` | 7 | 5 |

- **Por nivel** (ej. 1 / 2 / 3 de la práctica): nivel 1, 90 / 14 / 8 fallos; nivel 2, 36 / 10 / 6; nivel 3, 12 / 11 / 3.
  En a/ha, dos de cada tres fallos son del nivel 1. No prueba que ese nivel sea difícil: quien falla se queda en él o
  vuelve a él, y ahí se juntan sus fallos.
- **Por frase**: ninguna de a/ha destaca como defectuosa. La que más tiene son 11 fallos de 8 alumnos (*ya ha llegado*),
  y los demás se reparten. Aquí no hay motivo para reabrir nada.

## 2. El cruce

Los alumnos que la cometen **al escribir** son sobre 31; los que la fallan **en la app**, sobre los que hicieron el
ejercicio. «Sin datos» = nadie tiene fallos registrados en ese ejercicio. Las filas que agrupan varias etiquetas cuentan
una sola vez a cada alumno. Los ejemplos son solo la palabra o la construcción. Las etiquetas con * son nuevas.

| Confusión (`idError` de la sección) | Al escribir | En la app | Dónde se trabaja |
|---|---|---|---|
| Vocativo sin coma: *Hola profe*, *Profe he…* (`vocativo-sin-coma`, `sin-coma-vocativo-saludo`) | **20** | sin datos | `ortografia` 6; `ortografia-puntuacion` 4 |
| Frases seguidas sin punto ni coma (`falta-punto`) | **16** | sin datos | `ortografia-puntuacion` 2; 247, ej. 3 |
| *(Sin punto final: 16; poco fiable, ver los límites)* | (16) | sin datos | `ortografia-puntuacion` 2 (solo entre frases) |
| Falta la tilde: aguda 8 (*envie, aqui, factorizacion*) (`aguda-sin`), hiato 3 **(o)** (*dia, tenia*), esdrújula con pronombre 2 **(o)** (*mandartelo*) | **11** | sin datos | `ortografia-tildes` 2 y 3; 246, ej. 5 (formas verbales). **Infinitivo + pronombres, sin confirmar** |
| Signos de pregunta o exclamación: **ninguno en la pregunta** 7 (`pregunta-sin-signos`*), falta el de apertura 4 **(o)** (`falta-signo-de-apertura`) | **10** | sin datos | `ortografia` 10 (apertura). **Reconocer una pregunta sin ningún signo no se trabaja** |
| Espacios: de más antes del signo 6 (`espacio-mal-puesto`), falta después 4 **(o)** (`falta-espacio-tras-signo`) | **7** | sin datos | `ortografia` 10 |
| Mayúsculas: al empezar 3 **(o)**, en el nombre (*luis*) 3 **(o)** (`sin-mayuscula-inicial`, `minuscula-en-nombre-propio`) | **6** | sin datos | `ortografia-puntuacion` 1 y 4 |
| Falta la coma ante *pero* (`sin-coma-pero`) | **5** | sin datos | `ortografia-puntuacion` 2 |
| Tilde de más: *Juán, Luís, garcías* 3 **(o)**; *está* por *esta* 1 **(o)**; *tengo qué* 1 **(o)** | **5** | sin datos | `ortografia-tildes` 2 (monosílabos); `ortografia` 8 (*qué*). **Esta / está no se trabaja como pareja** |
| Diacrítica: *si, se, mas, tu* por *sí, sé, más, tú* | 4 **(o)** | sin datos | `ortografia` 9 |
| *aun* por *aún* (`aun-por-aun-con-tilde`) | 1 **(o)** | sin datos | `ortografia-tildes` 3 |
| Concordancia: artículo, cantidad o pronombre (*las deberes*; *el código… me la*; *la 1.4 y la 2.4 no la*) (`concordancia`*) | 4 **(o)** | no existe aún | 248 (artículos y adjetivos). **El pronombre (*lo, la, los, las*) con su nombre no está en la ficha** |
| Junto o separado: *alomejor* 2, *sino* por *si no* 1, dos palabras pegadas 2 | 3 **(o)** | sin datos | `ortografia-palabras` 1; las pegadas pueden ser erratas |
| Haber: *a pasado*, *a salido* (`a-por-ha`) | 2 **(o)** | **27 de 45** | `ortografia` 1 y 4 |
| Haber: *me hecho quedado* por *me he quedado* (`hecho-por-he`*) | 1 **(o)** | no es una opción | **No se trabaja** (`ortografia` 2 y 3 no enfrentan *he* y *hecho*) |
| *por qué* o *por que* en lugar de *porque* | 2 **(o)** | sin datos | `ortografia` 5; ampliación 1 |
| Interrogativo sin tilde (*Que fichas*, *decir cuantas*) | 2 **(o)** | sin datos | `ortografia` 8 |
| Pronombre repetido: *No te puedo mandarte* (`pronombre-repetido`*) | 2 **(o)** | no existe aún | **No se trabaja** (la ficha 249 ve el orden, *me se*, no la repetición) |
| *mandastes* (`s-de-mas-en-preterito`) | 1 **(o)** | sin datos | ampliación 2; 246, ej. 6; 249, ej. 1 |
| Conector sin coma, *de el* por *del**, *puede* por *pude**, *q*, *??*: 1 cada uno | 1 **(o)** | sin datos | conector: `ortografia-puntuacion` 2; *q*: `ortografia-puntuacion` 4; lo demás, no encontrado |

De las confusiones de la app que faltan arriba: `ha-por-a` (18 de 45), `he-por-e` (15 de 41), `e-por-he` (8 de 41),
`hecho-por-echo` (6 de 7 **(o)**) y `echo-por-hecho` (5 de 7 **(o)**) no salieron en los correos leídos. La cobertura
sale de los `idError`, los textos y las fichas 246-249; no se releyeron ítem a ítem los bancos, y la coordinadora tiene
que confirmar cada «no se trabaja» antes de dar de alta nada.

## 3. Propuestas para la coordinadora (no se ha ejecutado ninguna)

**Con datos suficientes (5 alumnos o más):**

1. **En la 247, dar peso a vocativo y frases seguidas.** En los ejercicios 1, 2 y 4, revisar que entren las dos
   confusiones (según la mecánica de cada uno). En el 3, mensajes cortos de dos o tres ideas que haya que separar con
   puntos y comas, además de enumeraciones.
2. **Preguntas sin ningún signo.** Ítems de «¿es una pregunta?» en `ortografia` 10 o en el mensaje de la 247, con
   peticiones formuladas como pregunta («¿Me puedes decir el código?»). La frase tiene que obligar a leerla como
   pregunta: «Me puedes llamar mañana» también es una afirmación válida.
3. **Para «a elegir», que se pueda repetir el vocativo** (`ortografia` 6) y el punto (`ortografia-puntuacion` 2) después
   de su semana de ★. Son lo más frecuente. El plan de ★ no se mueve (decisión de Juan Luis del 1-12).
4. **a / ha: explicarlo en clase**, con el truco de «había» que ya da la app. **No se propone** un nivel 1 más fácil: la
   mediana es de 1 fallo y los 45 lo terminaron. Para los 8 que reiniciaron, mejor un apoyo aparte.

**Orientativas (menos de 5 alumnos): mejor esperar a la segunda medición, salvo que sumarlas a una tarea abierta no cueste nada:**

5. *He / hecho* («me _ quedado») en `ortografia-textos` (247): es una confusión distinta de las que ya hay.
6. *Esta / está* en `ortografia-tildes` o `ortografia-textos` (247), con frases que fuercen una sola lectura.
7. En la 248, el pronombre que concuerda con su nombre («los deberes **los** he hecho»). En la 249, el pronombre
   repetido («no te puedo mandar» / «no te puedo mandarte»), tras comprobarlo en el DPD.
8. Tilde en infinitivo + dos pronombres (*mandártelo*). **No choca con el voseo** de la ficha 246, que solo excluye los
   imperativos; hay que comprobar cada palabra igualmente.

**Candidatos a dejar de ser ★: ninguno.** Solo hay datos de tres ejercicios, y en los tres hay fallos. e/he es el más
llevadero de los dos que ha hecho casi todo el grupo (41 % con algún fallo), pero no es uno que «casi nadie falla».
**Que otros ejercicios no tengan fallos no es un acierto: todavía no se han puesto de ★.**

**Idea de «El mismo error, otra vez»** (en `proyecto.md`): los datos la apoyan. En a/ha y en e/he, 5 alumnos suman la
mitad de los fallos, así que repasar lo propio ayudaría más que repetir el ejercicio a toda la clase.

**Segunda medición:** hacia febrero, con más ★ hechos, y con la misma consulta filtrada. Para ver si mejoran, hay que
comparar mensajes de **los mismos alumnos** antes y después de cada ★, o una frase dictada en clase, sin corrector. Esto
último lo decide Juan Luis.

## 4. Cómo se hizo (para repetirlo)

- **Fallos**: con la cuenta lectora, una `runAggregationQuery` (recuento) y una sola `runQuery` sobre `fallos` con
  `practica IN [las seis]` y un tope de 8000 documentos. El resultado se guardó fuera del repositorio. El filtro evita
  leer los fallos de todas las demás prácticas.
- **Correos**: `search_threads` por fechas (un resultado de 50 hilos puede estar cortado sin dar página siguiente: hay
  que partir las fechas) y `get_thread` en `MINIMAL`. En tandas de 10 como mucho: con 20 a la vez, una petición falló por
  exceso de peticiones simultáneas y se repitió una vez. No se escribió nada en Gmail ni se marcó nada como leído.
- **Fuera**: mensajes firmados por un padre o una madre, cuentas que comparten (solo cuentan los mensajes en los que habla
  claramente el alumno; los dudosos, no) y Bachillerato.
- **Señales por alumno** (solo en el fichero privado): en la app, algún reinicio u 8 fallos o más (10 alumnos); al
  escribir, 5 tipos de falta o más, sin contar el punto final ni los espacios (8 alumnos); 2 están en los dos grupos. Son
  umbrales de esta sesión, para orientar; no se han validado.

## Comprobación

`npm test` con esta ENTREGA escrita y añadida al índice, para que la lea `tests/sin-nombres-de-alumnos.test.js`: el
resultado, en la terminada.
