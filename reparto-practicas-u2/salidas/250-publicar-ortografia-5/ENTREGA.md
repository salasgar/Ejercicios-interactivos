# ENTREGA · Tarea 250 · Revisión de «Ortografía: los verbos» (99) y «Gramática: la concordancia» (101)

## Tercera pasada (2-12-2026, s-20261201T233827-9f0ea872, Opus 5.5, esfuerzo Alto)

Esta sección manda sobre las dos de abajo. **`ortografia-verbos` (99) está publicada** en el commit **7d8bb36b**.
Con eso, los dos bloques de la tarea están publicados (la 101, en la segunda pasada) y la 250 queda **LISTA**.

| Bloque | Veredicto | Por qué |
|---|---|---|
| `ortografia-verbos` | **Publicada**, sin quitar ningún ítem | La segunda reabierta de la 246 (commit 431ed302) arregla los 13 ítems del ej. 7 y el apartado C. Releídos los 51 ítems del 7, ninguno queda dudoso |
| `gramatica-concordancia` | Ya publicada (segunda pasada) | No se ha vuelto a tocar |

- **Ej. 7, los 51 ítems, uno a uno**, con el presente, el futuro y el imperfecto puestos. Todos tienen un marcador solo de pasado
  (ayer, anoche, «el … pasado»). 42 tienen un límite de `LIMITES` que deja fuera el imperfecto («en diez minutos», «dos veces», «durante»,
  «seguidas», «en cuanto»…). Tres aceptan el imperfecto en `validas`: *traía* y *traían*, de la reabierta, y *cabían*, como antes. Los seis de `SIN_LIMITE`
  (*anduve*, *tuve*, *puso*, *cayó*, *hubo*, *yendo*) se han leído con el imperfecto y no lo admiten de forma natural. *Yendo* no choca con el
  enunciado, que pide «la forma del verbo que falta», no «el pasado».
- **Ej. 1-6**: desde la segunda pasada solo han cambiado cuatro explicaciones e introducciones («el pasado *dije, traje, conduje* y las demás formas
  de ese pasado llevan j»; «*iba, íbamos…* (de ir)»). Son correctas y ya no dejan fuera *decía*, *traía* ni *fui*. Los 315 ítems no han cambiado.
- **Sin cotejo nuevo del DPD**: no hay ningún caso nuevo. Valen los cotejos de la primera pasada.
- **Recuentos finales** (1 / 2 / 3), 366 ítems: 18/18/19 · 18/20/18 · 18/19/18 · 18/17/17 · 20/20/19 · 13/13/12 · 17/17/17.

**Clics**: Chrome sin ventana por CDP (guion de la 246 con `ThreadingHTTPServer`), 7 ejercicios × 3 niveles × 375 y 1100 px, con un acierto,
un fallo y «No lo sé» **en cada combinación**: **42 de 42**, sin problemas (etiqueta de nivel, ningún ítem de nivel superior, botones, desbordes,
feedback y errores de JavaScript). Se ha mirado una captura (ej. 7, nivel 3, 375 px, fallo: la buena en el hueco y la mala tachada). **No se ha
probado en un móvil de verdad.** Chrome cerrado. **Portada en local**: salen los ocho publicados, con `ortografia-verbos`, y no los otros dos (100 y 102).
**Tests**: el de los verbos, 27/27 antes de empezar; `npm test`, **2976/2976**.

**Propuesta de semanas**: la de la primera pasada, aprobada por Juan Luis el 1-12, sin cambios (§5 de los docs). Desde hoy se pueden usar las
de los verbos: U7 · 3 (ej. 5), U8 · 1 (ej. 1 y 2), U8 · 2 (ej. 3), U8 · 3 (ej. 4), U8 · 4 (ej. 6) y junio · 1 (ej. 7). El panel y el calendario no se han tocado.

**Hallazgos fuera de criterio**
- Como con la 101, `practicas/portada.js` no tiene descripción para la 99: en la portada sale solo el nombre. Lo tiene que dar de alta la coordinadora
  (`hechos/notas/s-20261201T170204-2ca16377-portada-99-102.md`; los textos, al final de `salidas/245-base-ortografia-gramatica/ENTREGA.md`).
- Ej. 7: «Ayer mi hermano _ dos tartas él solo en una hora» y «Ayer el sol _ el muñeco de nieve en dos horas» están en el límite del realismo,
  pero son posibles (dos bizcochos al horno a la vez; un muñeco pequeño al sol). No se tocan.
- Ej. 7: hay verbos poco naturales para un alumno de 12 años donde diría otro (*detuvo* el partido por *paró*, *obtuvo* la mejor nota por *sacó*).
  Son correctos y están en los niveles 2 y 3, que es donde tocan.

**Qué sigue**: nada de esta tarea. La 251 sigue esperando a la 247.

## Segunda pasada (2-12-2026, s-20261201T225608-c9188a09, Opus 5.5, esfuerzo Alto)

Esta sección manda sobre la primera pasada, que está debajo. **`gramatica-concordancia` (101) está publicada** en el commit **aad20ea9**.
**`ortografia-verbos` (99) se reabre otra vez**, solo por el ejercicio 7, y la tarea sigue `PARCIAL`.

| Bloque | Veredicto | Por qué |
|---|---|---|
| `gramatica-concordancia` | **Publicada**, con un ítem menos | Los cambios de la reabierta de la 248 están bien y el resto se ha releído. Solo había un ítem dudoso |
| `ortografia-verbos` | **No se publica** | En el ej. 7 cabe el imperfecto en 5 frases claras y 8 dudosas, y el corrector lo da por fallo. Cada nivel tiene 17 ítems y el mínimo es 16: no se pueden quitar. Lista y arreglo en `hechos/reabiertas/246--s-20261201T225608-c9188a09.md` |

- **Ítem quitado** (101, ej. 3, N2): «¿A qué hora _ los partidos del domingo?» (empiezan / empieza). *Empezar* también puede llevar complemento directo: «¿a qué
  hora los empieza él?». La cabecera de `logica.js` excluye ese tipo de frases. No tiene fuente en el DPD: es una decisión de lectura.
- **Se han mirado por lo mismo y se quedan**: «Se nos _ las galletas…» y «Se me _ los cordones…». Para dar por buena la mala harían falta a la vez un sujeto
  omitido que nadie ha nombrado y un «me» o un «nos» sin función propia («el niño se nos acabó las galletas»). Nadie leería así la frase suelta.
- **Recuentos finales de la 101** (1 / 2 / 3), 206 ítems: 19/21/18 · 18/19/18 · 17/16/21 · 13/13/13. Los de los verbos no cambian (366).
- **Por qué han vuelto a fallar los verbos**: «y» con otro verbo en pretérito no impide el imperfecto («Un perro me *distraía* y fallé el penalti»), y
  tampoco «por primera vez» ni «por fin». Sí lo impiden «en diez minutos», «dos veces», «durante una hora» o «de repente». La reabierta
  propone aceptar el imperfecto en esas 13 frases y añadir un test que compruebe el límite de cada frase.

**Cómo se ha revisado**: lectura de los dos bancos enteros (366 + 207; la primera pasada decía 220, que no cuadra con sus recuentos por nivel) con cada opción puesta; en el ej. 7, los 51 ítems con el imperfecto, y los 13 de la lista,
comprobados con `compararEscrito`. **No se ha vuelto a abrir el DPD**: los cambios de la 248 no traen ningún caso nuevo, y valen los cotejos de la primera pasada.
**Clics de la 101**: Chrome sin ventana, 4 ejercicios × 3 niveles × 375 y 1100 px, con un acierto, dos fallos y «No lo sé» en cada combinación:
**24 de 24 combinaciones, 936 de 936 comprobaciones** (resultado esperado, nivel, tamaño de los botones, desborde, textos rotos y errores de JavaScript). Se ha mirado una captura.
**No se ha probado en un móvil de verdad**, y no se han repetido los clics de los verbos. **Portada en local**: salen los siete publicados y ninguno de los otros tres.
**Tests**: `npm test`, 2972/2972 (con los cambios a medias de la 224 en el árbol).

**Propuesta de semanas**: la de la primera pasada, que Juan Luis aprobó el 1-12. No cambia. La de la concordancia ya se puede usar (U7 · 1, 2, 4 y 5);
la de los verbos, cuando se publiquen. El panel y el calendario no se han tocado.

**Hallazgos fuera de criterio**
- `practicas/portada.js` no tiene descripción para la 101, así que en la portada sale solo el nombre. La tarea no puede tocar ese fichero. El texto, en los dos
  idiomas, está al final de `salidas/245-base-ortografia-gramatica/ENTREGA.md`. Lo tiene que dar de alta la coordinadora
  (`hechos/notas/s-20261201T170204-2ca16377-portada-99-102.md`).
- 101, ej. 1, N3: «La lista de los alumnos aprobados _ en el tablón.» Hoy los aprobados no se ponen en un tablón. Mejor, «la lista de los libros de lectura».
- Verbos, ej. 7: «Ayer mi madre contradijo a mi padre delante de todos y luego le pidió perdón». Está en la reabierta, para cambiar la situación.
- Fuera de «Ficheros que toca»: en el §1 de los docs se ha corregido cuántos bloques hay publicados y se ha quitado «(en construcción)» de la 101. Si no, quedaba desactualizado.

**Qué sigue**: la reabierta de la **246** (ALTO, ~20 min). Después, otra pasada de la **250** (~15 min) para revisar el ej. 7, repetir los clics de los verbos y publicar la 99.

---

## Primera pasada (1-12-2026)

Sesión `s-20261201T184434-7b7e1cad` (Opus 5.5, esfuerzo Alto), 1-12-2026. Relevo de `s-20261201T183123-f0f63390`, parada por límite de uso, con
autorización de Juan Luis en el chat. De aquella sesión no se hereda nada: no dejó código ni notas; los dos bancos se han vuelto a leer enteros, y el
«cotejo del DPD en Chrome» de su último latido no llegó a hacerse.

**No se publica ninguno de los dos.** Los dos se reabren y esta tarea queda `PARCIAL`. Commit: **2e13b1d** (solo `docs/practicas-ortografia.md`,
§5 y §7). El catálogo, `PUBLICADOS`, el README y los `logica.js` no se han tocado: no se ha quitado ningún ítem.

## Veredicto por bloque

| Bloque | Veredicto | Por qué no vale un recorte (≤ 5 ítems) | Detalle |
|---|---|---|---|
| `ortografia-verbos` | **No se publica** | Ej. 7: 6 ítems rechazan respuestas correctas, y hay más dudosos; además, explicaciones falsas en los ej. 1, 2 y 6 | `hechos/reabiertas/246--s-20261201T184434-7b7e1cad.md` |
| `gramatica-concordancia` | **No se publica** | 5 ítems con «cada uno de los…» y 1 dudoso; quitar los dos del ej. 4 deja el N2 en 11 (mínimo 12) | `hechos/reabiertas/248--s-20261201T184434-7b7e1cad.md` |

- **Verbos, ej. 7.** «El domingo yo _ andando desde el pueblo en una hora.» admite *vendré* y *vengo*; «El domingo mi abuela _ tres capítulos…»,
  *leerá*; «El sábado mis tíos _ veinte kilómetros…», *andarán*; «Ayer yo _ la calle sin mirar y mi madre me regañó.», *cruzaba*; «El verano
  pasado yo _ un coche de choque…», *conducía*; «El sábado pasado yo _ al cine…», *iba*. Con `compararEscrito`, todas dan fallo: el
  alumno perdería una vida con una respuesta correcta.
- **Verbos, explicaciones.** «La b se queda en todas sus formas» es falso en haber (*he, ha*), saber (*sé, supe*), caber (*quepo, cupe*) y escribir
  (*escrito*); «resolver» con v «en todas sus formas», en *resuelto*; «detrás de j, -eron», en *tejieron* y *crujieron*.
- **Concordancia.** DPD, «cada»: con «cada uno de los…», el verbo va «preferentemente en singular»; el plural es «menos recomendable», sin ⊗.
  La lista negra deja fuera lo que el DPD solo desaconseja. El dudoso es «son iguales / igual» (*igual* también es adverbio).

## Ítems quitados

Ninguno. Los recuentos no cambian (niveles 1 / 2 / 3):

- `ortografia-verbos` (366): 18/18/19 · 18/20/18 · 18/19/18 · 18/17/17 · 20/20/19 · 13/13/12 · 17/17/17.
- `gramatica-concordancia` (220): 19/21/18 · 18/19/18 · 17/17/21 · 13/13/13.

## Cómo se ha revisado

1. **Lectura de los 366 + 220 ítems** con cada opción puesta, y de sus explicaciones e introducciones. En el ej. 7 se han buscado otras formas
   (presente, futuro, imperfecto), pero la lista de dudosos de la reabierta no se da por completa: quien la coja tiene que releer los 51.
2. **DPD, 2.ª ed., con Claude in Chrome** (1-12-2026): cada, agua, hambre, el, todo, haber, hacer, falta, faltar, olvidar, hora, igual, concordancia (§ 4.7),
   andar y voseo. Se han leído los fragmentos que afectan a los ítems, no las entradas completas. Lo que se confirma está al final de la reabierta
   de la 248. **Sin cotejar**: *encoger* en el DLE (verbos, ej. 3) y la entrada «uno» del DPD.
3. **Variedad**: 3000 ítems por ejercicio y nivel. Máximo, 8,3 % en los verbos y 9,2 % en la concordancia (el umbral es el 10 %).
4. **Clics**: Chrome sin ventana por CDP, con `?probar=1` y `?nivel=N`: los 11 ejercicios × 3 niveles × 375 y 1100 px, con un acierto, un fallo y
   «No lo sé» en cada combinación. **66 de 66**: etiqueta de nivel correcta, sin excepciones de JavaScript, desbordes ni textos rotos.
   **No se ha probado en un móvil de verdad**, solo con 375 px simulados. Se han mirado dos capturas.
5. **Tests**: los dos del bloque, 28/28 antes de empezar; `npm test`, **2944/2944** al terminar. No se ha abierto la portada en local: el catálogo no
   cambia, así que los dos bloques siguen sin publicar.

## Propuesta para Juan Luis: en qué semana entra cada ejercicio

**Aprobada por Juan Luis el 1-12-2026**, después de cerrar la tarea: quien la retome no tiene que volver a preguntarle las semanas.

Que entren como «a elegir», y no como ★ este curso, lo decidió él el 1-12. **Las semanas son una propuesta**, y solo valen cuando el
bloque esté publicado. También están en `docs/practicas-ortografia.md`, §5. No se ha tocado ni el panel ni el calendario.

| Semana (★ de ortografía) | A elegir | Por qué ahí |
|---|---|---|
| U7 · 1 (sílaba tónica) | `['gramatica-concordancia', 1]` | el más fácil del bloque; la semana no tiene «a elegir» de Lengua |
| U7 · 2 (¿lleva tilde?) | `['gramatica-concordancia', 2]` | sigue el orden del bloque |
| U7 · 3 (diptongos e hiatos) | `['ortografia-verbos', 5]` La tilde de los verbos | necesita las reglas generales (U7 · 2) y los hiatos (esta semana); las tildes las fallan 11 de 31 alumnos al escribir (252) |
| U7 · 4 (palabras de Matemáticas) | `['gramatica-concordancia', 3]` | sigue el orden del bloque |
| U7 · 5 (¿junto o separado?) | `['gramatica-concordancia', 4]` La frase de respuesta | cierra el bloque; vale en cualquier semana con problemas de enunciado |
| U8 · 1 (b o v) | `['ortografia-verbos', 1]` y `['ortografia-verbos', 2]` | lo mismo que el ★; esa semana no hay ampliación |
| U8 · 2 (g o j) | `['ortografia-verbos', 3]` | lo mismo que el ★; convive con la ampliación 2 (formas verbales) |
| U8 · 3 (otras letras) | `['ortografia-verbos', 4]` | lo mismo que el ★ |
| U8 · 4 (el punto y la coma) | `['ortografia-verbos', 6]` | reúne las letras de las tres semanas anteriores; no hay ampliación |
| Junio · 1 | `['ortografia-verbos', 7]` | teclear es lo más difícil; va como repaso |

Si las tildes cambian de semana, la tilde de los verbos va con «Diptongos e hiatos».

**Demasiado difíciles para ser ★ en 1.º**: `ortografia-verbos` 7, porque hay que conjugar, teclear y poner las tildes sin opciones. Con dudas,
`gramatica-concordancia` 3: su nivel 3 (haber, hacer y las perífrasis) va más allá de 1.º, aunque los niveles 1 y 2 sí son de 1.º.

## Hallazgos fuera de criterio

- **Para la coordinadora**: añadir «cada uno de + plural» a «Gramática: lo que nunca es distractor» (`docs/practicas-ortografia.md`, §6, y la ficha 249).
  Una búsqueda de «cada uno / una de» en los `logica.js` de `gramatica-usos` y `ortografia-textos` (los de la 251) no encuentra nada.
- Los detalles menores de texto están en el apartado C de cada reabierta. El más visible: «Si en el sujeto **estás tú**, el verbo va con
  «nosotros»» se lee como el pronombre *tú*.
- Para 1.º, el ej. 7 empieza fuerte: en el nivel 1 ya hay *hice, puse, vine, pude*. No es motivo para reabrirlo; puede servir para ver cuánto se falla cuando esté publicado.
- El tecleo sin opciones necesita una revisión propia: buscar **otras formas correctas**, y no solo comprobar que las malas lo son. La 251 tiene
  «Escríbela bien» (`ortografia-textos` 2), con la misma pieza.

## Qué sigue

1. Reabiertas de la **246** (~45 min) y la **248** (~20 min), las dos ALTO, con carpetas disjuntas: pueden ir a la vez.
2. Cuando se cierre alguna, se vuelve a reclamar la **250** para revisar lo reabierto y publicar. Mejor con las dos cerradas, para hacerlo en una sola pasada.
