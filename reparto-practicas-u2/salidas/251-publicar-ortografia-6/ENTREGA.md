# ENTREGA · Tarea 251 · Revisión de «Ortografía: corrige el texto» (100) y «Gramática: así se dice» (102)

## Tercera pasada (2-12-2026, s-20261202T000007-55b6dc57, Opus 5.5, esfuerzo Alto)

Encadenada tras la 250, en la misma sesión. Esta sección manda sobre las dos de abajo. **Los dos bloques están publicados** en el commit **9a24d449**,
sin quitar ningún ítem, y la 251 queda **LISTA**. Con esto, los diez bloques de «Ortografía y gramática» están publicados.

| Bloque | Veredicto | Por qué |
|---|---|---|
| `ortografia-textos` | **Publicada**, sin quitar ítems | La segunda reabierta de la 247 (8566b9a5) cambia «Avisame» por «Dimelo». *Dimelo* sin tilde no es voseo (el imperativo de vos es *decí*: «decímelo»). Un test nuevo comprueba que ninguna falta de tilde es una forma de voseo |
| `gramatica-usos` | **Publicada**, sin quitar ítems | La segunda reabierta de la 249 (a3caf9bb) quita los 6 «como si» y pone 6 de «si» con la condición al final, en negativa o con «yo» y «nosotros». En los seis, la mala (*tendría, sería, tomaríamos, habrías, habríamos, habría*) va en la condición, donde el DPD («si», 1.1) sí la da por incorrecta |

- **Lo releído en esta pasada**: los cambios de los dos commits, con cada opción puesta. Son los 6 ítems nuevos del ej. 2 de `gramatica-usos`, la introducción
  y la ayuda sin «como si», las notas de «parece» y «resulta» (DPD «dequeísmo», 1b: la oración sujeto no lleva «de»), el mensaje de «Dimelo» y las notas de
  *estuvo* y *echar* («no lleva h al principio»). Todo está bien.
- **El ej. 3 de `ortografia-textos` (50 ítems), releído entero** porque la segunda pasada no había probado otras puntuaciones: en cada frase he buscado
  otra coma, otro punto o ninguno. No hay otra puntuación correcta. Los vocativos con verbo en segunda persona («Lucía, has dejado…», «Mamá, he
  terminado…») no se pueden leer como sujeto, y en los de punto ningún complemento puede ir con la otra frase.
- El resto de los dos bancos lo leyó entero la segunda pasada, con cada opción puesta, y no ha cambiado. **No se ha vuelto a abrir el DPD**: los ítems nuevos son la regla
  general de «si» (1.1), ya cotejada por la segunda pasada. Las palabras del DLE que quedaban sin cotejar en la 247 (*aveces, podre, bale…*) solo
  sostienen la `fuerza` de la explicación: no cambian la respuesta.
- **Recuentos finales** (1 / 2 / 3), sumados por nivel: `ortografia-textos`, 206: 21/23/19 · 19/19/19 · 15/16/19 · 12/12/12 (mensajes).
  `gramatica-usos`, 216: 20/19/17 · 18/18/20 · 18/18/19 · 17/16/16.

**Clics**: Chrome sin ventana por CDP, 4 ejercicios × 3 niveles × 375 y 1100 px en cada bloque, con un acierto, un fallo y «No lo sé» en cada combinación.
`ortografia-textos`, con el guion de la 247: **24 de 24**. Una combinación (ej. 3, nivel 3, 375 px) dio «el ítem no cambia» la primera vez, y repetida tres
veces salió bien las tres: salió el mismo ítem dos veces seguidas, cosa que la base permite, y el guion esperaba a que cambiara el texto.
`gramatica-usos`, con el guion de la 249 para los cuatro ejercicios: **24 de 24**. Sin desbordes, ni textos rotos, ni errores de JavaScript, ni ítems de un nivel superior.
Se ha mirado una captura (el mensaje del nivel 1 con un fallo, a 375 px). **No se ha probado en un móvil de verdad.** Chrome cerrado.
**Portada en local**: salen los diez bloques. **Tests**: los dos del bloque, 28/28 antes de empezar; `npm test`, **2976/2976**.

**Propuesta de semanas**: la de la primera pasada, que Juan Luis aprobó el 1-12, sin cambios (§5 de los docs). Desde hoy se pueden usar: U8 · 3 a U8 · 6 y
junio · 1 y 2. El panel y el calendario no se han tocado.

**Hallazgos fuera de criterio**
- `practicas/portada.js` no tiene descripción para la 100 ni para la 102, igual que para la 99 y la 101. En la portada salen solo con el nombre. Las cuatro
  descripciones las tiene que dar de alta la coordinadora (`hechos/notas/s-20261201T170204-2ca16377-portada-99-102.md`).
- Fuera de «Ficheros que toca», en los docs: §1 («todas publicadas») y §4, donde he quitado los seis «(en construcción)». Si no, quedaban mal.
- La base no evita que salga el mismo ítem dos veces seguidas. No es un fallo de esta tarea, pero a un alumno le puede parecer que la práctica se ha atascado.
  Si Juan Luis quiere, sería una tarea de base.

**Qué sigue**: nada de esta tarea.

## Segunda pasada (2-12-2026, s-20261201T231539-84bb9285, Opus 5.5, esfuerzo Alto)

Esta sección manda sobre la primera pasada, que está debajo. **No se publica ninguno de los dos**, aunque a los dos les falta poco. Los dos se reabren y la tarea sigue
`PARCIAL`. Commit: **6c44618a** (un ítem menos en `gramatica-usos` y los docs, § 7). El catálogo, `PUBLICADOS` y el README no cambian.

| Bloque | Veredicto | Por qué no vale un recorte | Detalle |
|---|---|---|---|
| `ortografia-textos` | **No se publica**, por 1 ítem | Ej. 4, N3: «Avisame» es una forma de voseo (criterio estricto de Juan Luis del 9-11). El nivel tiene 12 mensajes, el mínimo | `hechos/reabiertas/247--s-20261201T231539-84bb9285.md` (~10 min) |
| `gramatica-usos` | **No se publica**, por 6 ítems | Ej. 2, N3: en lo leído del DPD no hay un ⊗ para «como si» + condicional, que es la condición del bloque. Además, su explicación dice que detrás de «si» va el subjuntivo, y es falso. Sin los 6, el nivel baja a 14 (mínimo 16) | `hechos/reabiertas/249--s-20261201T231539-84bb9285.md` (~15 min) |

- **Lo pedido en las dos primeras reabiertas está hecho.** No se ha visto ningún otro ítem con dos respuestas.
- **Ítem quitado** (`gramatica-usos`, ej. 1, N1): «A Lucía _ ve muy contenta con su perro nuevo.» (se le / le se). DPD «leísmo», § 4f: con complemento
  femenino, «lo normal es usar la(s)».
- **Recuentos** (1 / 2 / 3): `ortografia-textos`, 206 ítems, sin cambios: 21/23/19 · 19/19/19 · 15/16/19 · 12/12/12. `gramatica-usos`, 216: 20/19/17 · 18/18/20 ·
  18/18/19 · 17/16/16. La primera pasada decía 197 ítems en `ortografia-textos`, pero sus recuentos por nivel suman 206.
- **«Como si»**: «como», § 2.4, y «si», § 1.6, dan ejemplos en subjuntivo, sin más. Chrome bloqueó una vez un trozo de «si» («Cookie/query string data»), y después
  se leyeron otros más cortos: el entorno de tres de sus cuatro ⊗ y las dos veces que sale «como si» en la búsqueda. **No se ha leído la entrada entera.** Una búsqueda en la web no encontró
  ninguna fuente que admita «como si sería», ni tampoco una condena citable. Primero lo di por bueno y preparé la publicación en local. La deshice antes de comitear.

**Cómo se ha revisado**: lectura de los 206 + 217 ítems con cada opción puesta. En «Pon las comas y los puntos» se han leído otras puntuaciones, sin pasarlas por
`compararSignos`. **DPD, 2.ª ed., con Claude in Chrome** (2-12-2026, fragmentos): confiar, queísmo, dequeísmo, leísmo, enterar, quejarse, sorprender, preocupar, mejor,
peor, más, pronombres personales átonos, como, si, al, del y traer. Lo confirmado y lo que no tiene un ⊗ propio están en la reabierta de la 249. No se han cotejado en el DLE las
palabras que pedía la 247. **Clics de `gramatica-usos`**: 4 ejercicios × 3 niveles × 375 y 1100 px, con un acierto, dos fallos y «No lo sé» en cada combinación: **24 de 24 combinaciones y 936 de
936 comprobaciones**, ya sin el ítem quitado. Se ha mirado una captura con botones largos («quedamos en que») a 375 px y se ve bien. No se ha probado en un móvil de verdad. **No
se han repetido los clics de `ortografia-textos`.** Variedad de `gramatica-usos` (3000 por ejercicio y nivel): máximo 6,8 %. **Tests**: los dos del bloque, 26/26 antes de
empezar; `npm test`, **2974/2974** al final (con los cambios a medias de la 246 en el árbol).

**Propuesta de semanas**: la de la primera pasada, que Juan Luis aprobó el 1-12. No cambia.

**Hallazgos fuera de criterio**: están en el apartado B de cada reabierta: el truco de «eso» queda raro con «resulta» y «parece»; la nota de «los pretéritos de… estar»
no vale para *estaba*; y «echar no lleva h», aunque tiene una en la «ch». Para la coordinadora: cuando se publiquen, los dos bloques también saldrán en la portada
sin descripción, como la 101 (`practicas/portada.js`; los textos están en la ENTREGA de la 245).

**Qué sigue**: las reabiertas de la **247** y la **249**, en una sola sesión ALTO (~25 min). Después, otra pasada de la **251** (~15 min) para revisar solo lo
cambiado, hacer los clics y publicar las dos.

---

## Primera pasada (1-12-2026)

Sesión `s-20261201T190112-c727461b` (Opus 5.5, esfuerzo Alto), 1-12-2026, encadenada tras la 250.

**No se publica ninguno de los dos.** Los dos se reabren y esta tarea queda `PARCIAL`. Commit: **b7d7754** (solo `docs/practicas-ortografia.md`,
§5 y §7). El catálogo, `PUBLICADOS`, el README y los `logica.js` no se han tocado.

## Veredicto por bloque

| Bloque | Veredicto | Por qué no vale un recorte (≤ 5 ítems) | Detalle |
|---|---|---|---|
| `ortografia-textos` | **No se publica** | Ej. 3: 4 ítems con otra puntuación correcta y 5 dudosos; ej. 4: 1 dudoso en un nivel con los 12 mensajes mínimos | `hechos/reabiertas/247--s-20261201T190112-c727461b.md` |
| `gramatica-usos` | **No se publica** | 24 ítems dan por falta algo que el DPD admite, y hay 10 dudosos; sin los de «deber» y «recordar», el ej. 4 se queda en 9/9/11 (mínimo 16) | `hechos/reabiertas/249--s-20261201T190112-c727461b.md` |

- **Corrige el texto, ej. 3.** La pantalla admite «no falta ninguna», y «Lucía cierra la ventana.» y «Carlos trae los platos…» están bien sin la coma del
  vocativo. También se puede puntuar «…cuida una parte este mes. Plantamos lechugas.» y «Ayer llovió. Toda la tarde mi hermano y yo…». `compararSignos` da las
  cuatro por falladas. Dudosos: dos vocativos más y tres comas tras «sin embargo» y «no obstante». En el ej. 4, «navidad».
- **Así se dice, ej. 4.** DPD «deber», § 2b: «deber de» «también se usa en la lengua culta para expresar obligación» (15 ítems, y la explicación dice «nunca para
  obligar»). DPD «recordar»: «recordarse de» es la variante de algunas zonas (8 ítems). **Ej. 3**: DPD «dar(se)», § 5, «me da miedo que / de que», las dos (1 ítem).
- **Así se dice, ej. 2.** Los ítems valen, pero la regla de 44 explicaciones no: «detrás de «si» nunca va el futuro» choca con «No sé si vendrá».

## Ítems quitados

Ninguno. Los recuentos no cambian (niveles 1 / 2 / 3):

- `ortografia-textos` (197): 21/23/19 · 19/19/19 · 15/16/19 · 12/12/12.
- `gramatica-usos` (220): 21/19/17 · 18/18/20 · 18/18/19 · 18/18/16.

## Cómo se ha revisado

1. **Lectura de los 197 + 220 ítems** con cada opción puesta (en los textos, buscando otra corrección u otra puntuación), y de sus explicaciones e
   introducciones. La lista de dudosos del ej. 3 de los textos no se da por completa: quien la coja tiene que releer los 50.
2. **DPD, 2.ª ed., con Claude in Chrome** (1-12-2026): se han leído fragmentos de deber, recordar, dar(se), consistir, grosso modo, más, menos, si, como, ojalá, contra, ir,
   haber, laísmo, encantar, miedo, quedar, insistir, fijar, acuerdo, acordar, queísmo, dequeísmo, sin embargo, obstante, coma, Navidad y prever. No se han
   leído las entradas completas, y el filtro de Chrome bloqueó un trozo de «más». **Sin cotejar**: la lista está en cada reabierta, e incluye las
   palabras del DLE que pedía la 247.
3. **Variedad**: 3000 ítems por ejercicio y nivel. Máximo, 9,2 % en los textos y 7,1 % en los usos (el umbral es el 10 %).
4. **Clics**: Chrome sin ventana por CDP, con `?probar=1` y `?nivel=N`: los 8 ejercicios × 3 niveles × 375 y 1100 px, con un acierto, un fallo y «No lo
   sé» en cada combinación. **48 de 48**, sin excepciones de JavaScript, desbordes ni textos rotos. Son los primeros clics de `gramatica-usos`. Se han mirado
   dos capturas; **no se ha mirado una con botones largos** («insistió en que»), aunque la prueba no detecta desbordes. **No se ha probado en un móvil de verdad.**
5. **Tests**: los dos del bloque, 25/25 antes de empezar; `npm test`, **2950/2950** al terminar, con los cambios a medias de la reabierta de la 246 en
   el árbol. No se ha abierto la portada en local: el catálogo no cambia.

## Propuesta para Juan Luis: en qué semana entra cada ejercicio

**Aprobada por Juan Luis el 1-12-2026**, después de cerrar la tarea: quien la retome no tiene que volver a preguntarle las semanas.

Siempre como «a elegir», nunca ★ este curso (lo decidió él el 1-12). **Las semanas son una propuesta**, y solo valen cuando el bloque esté
publicado. También están en `docs/practicas-ortografia.md`, §5. No se ha tocado ni el panel ni el calendario.

| Semana | A elegir | Por qué ahí |
|---|---|---|
| U8 · 3 | `['gramatica-usos', 1]` ¿Cómo se dice? | el más sencillo de ese bloque |
| U8 · 4 | `['ortografia-textos', 3]` Pon las comas y los puntos | mismo tema que el ★; el vocativo y las frases seguidas sin punto son lo que más falla al escribir (252: 20 y 16 de 31 alumnos) |
| U8 · 5 | `['gramatica-usos', 2]` Si tuviera… | sigue el orden del bloque |
| U8 · 6 | `['ortografia-textos', 2]` Escríbela bien y `['gramatica-usos', 3]` ¿Que o de que? | después de los ★ de letras y tildes |
| Junio · 1 | `['ortografia-textos', 1]` Caza la falta | repaso |
| Junio · 2 | `['ortografia-textos', 4]` El mensaje y `['gramatica-usos', 4]` ¿Con preposición o sin ella? | repaso de todo, con el ★ del correo al profesor |

**«Así se dice», como la ampliación**: el bloque entero, voluntario. Los niveles 1 de los ejercicios 1 y 2 sí valen para 1.º, pero el nivel sube con los
puntos: no se puede ofrecer solo el 1. **Demasiado difíciles para ser ★ en 1.º**: los cuatro de «Así se dice» (los niveles 2 y 3 son de 2.º-3.º) y, con
dudas, `ortografia-textos` 3, que no da pistas de cuántos signos faltan.

## Hallazgos fuera de criterio

- **Para la coordinadora**:
  - La ficha 249 dice que el DPD da por incorrecto «deber de» de obligación, y la 2.ª edición lo admite. Hay que corregirla y añadir a
    `docs/practicas-ortografia.md`, §6: deber / deber de, recordarse de, dar miedo (vergüenza, pena…) (de) que y, si se confirma, la coma tras «sin embargo».
  - **`ortografia-puntuacion` ya está publicada** y da por mala «Sin embargo no pude ir.» (ej. 2, N2). El DPD no es uniforme («se recomienda» en «sin embargo»;
    «se aísla con coma» en «coma2», § 2.2.4). El criterio tiene que ser el mismo en los dos bloques.
  - Si el ej. 4 de «así se dice» no llega a 16 ítems por nivel sin forzar, hay que decidir si el bloque se queda en tres ejercicios.
- En el ej. 4 de los textos, la corrección de un mensaje del nivel 3 ocupa más de una pantalla a 375 px: son cinco explicaciones seguidas. No es un fallo, pero
  un alumno de doce años puede saltárselas.
- `NOTAS.sabía` (textos) dice que saber lleva b «en todas sus formas: sabía, sabemos, supe». Está en el apartado C de la reabierta.

## Qué sigue

1. Reabiertas de la **247** (~40 min) y la **249** (~1 h), las dos ALTO, con carpetas disjuntas: pueden ir a la vez.
2. Cuando se cierre alguna, se vuelve a reclamar la **251** para revisar lo reabierto y publicar, mejor con las dos cerradas. No puede ir a la vez que la 250 ni la 253
   (`catalogo.js`).
