# ENTREGA tarea 275 · Revisión y publicación del paquete 5 de la unidad 8

Sesión `s-20261221T075248-a86a86ed` (21-12-2026, desde las 07:52 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Qué se publicó

**Ninguna de las dos.** Se revisaron enteras y las dos se reabren, con lo exacto en su fichero:

| Práctica | Resultado |
|---|---|
| `elementos-circunferencia` (266, id 111) | **Reabierta** (`hechos/reabiertas/266--s-20261221T075248-a86a86ed-revision.md`): en el ej. 3, «¿cuál es un arco?» se contesta leyendo los botones («arco DE» entre segmentos con letras; 25 % de los ítems); el ej. 1 saca casos del examen 5 y de su cuestionario (reserva calculada y probada); el radio y el diámetro, la misma figura girada, son el 28 % de los ítems cada uno; «circunferencia» y «circumference» se parten a 375 px; «round square» en inglés; minúscula tras punto en el feedback. MEDIO, ~1 h |
| `que-movimiento` (267, id 112) | **Reabierta** (`…/267--…-revision.md`): el 35 % de los giros no son alrededor de un vértice de F (el acta lo exige) y entonces la explicación del 3b no sirve y los rótulos se pisan; la explicación del ej. 2 da medidas falsas de F («5 de ancho · 5 de alto» para una de 3 por 2) y usa «·» de separador; «le falta o le sobra un cuadro» es falso en el 65 %; casos del friso del final B (reserva calculada); los campos del 3a sin rótulo visible. MEDIO, ~1 h |

`catalogo.js` no se ha tocado. Commit **385f5404**: `docs/practicas-unidad8.md` (la línea «**Publicadas** (a 2026-12-21): ninguna» con
el paquete 5, lo aprendido en §3 y las filas 111 y 112 de §6). `npm test`: 3394/3394. GitHub Pages en verde antes de empezar (los dos
últimos runs `success`). La portada no enseña la U8 hasta el lun 26-4-2027.

**Quién las publica**: la publicación siguiente (276) o, mejor, la tarea corta de publicación de lo re-cerrado (ver «Propuestas»).
Hay tiempo: la tarea semanal 5 sale el lun 24-5-2027.

## Cómo se revisó

Sobre una copia de HEAD 2b7c7515 en /tmp/s275 (servida en el puerto 8275, libre; con `globalThis.__item = item` en el `base.js` de la
copia y las dos listas de reserva puestas). Scripts fuera del repo.

- **Barridos de 20 000 ítems por ejercicio** (6 ejercicios, 120 000 ítems) con semilla fija. En `elementos-circunferencia`: opciones
  distintas con la buena dentro, sin «cuerda» con un diámetro, un solo elemento que cumple en el ej. 3, texto alternativo sin nombres de
  elementos. En `que-movimiento`: `tipoDeMovimiento` igual al tipo del ítem, imagen dentro de la cuadrícula y en los cruces, los cuatro
  papeles del ej. 2 con `relacion` (tres congruentes, una no), cada error del 3a bien clasificado, el centro de cada giro y el área de
  la «otra». Notación de enunciados, explicaciones, el feedback de **cada** opción falsa e introducciones, en los dos idiomas: ×, ÷, ∠,
  *trapezoid*, `m2`, guion como signo, cinco cifras sin espacio, dobles espacios, «·», minúscula tras punto, «a» ante vocal, español en
  el inglés, NaN y undefined; SVG sin NaN y con `aria-label`. Variedad por clave: máximo 9,3 % (con la reserva) en el ej. 1 de la
  circunferencia, 3,0 % y 0,3 % en los otros dos, 0,1 % en `que-movimiento`.
- **Clics reales** (Chrome sin ventana por CDP; Firestore bloqueado; reloj del navegador en el jue 27-5-2027): cada ejercicio de las
  dos prácticas en español y en inglés, a 375 y a 1200 px, **un acierto, un fallo y un «No lo sé»** (72 respuestas, también los campos
  y los botones de dirección del 3a): sin errores de JavaScript ni diálogos, nada desborda. **Capturas de cada ejercicio a 375 px y en
  ancho, miradas** (figuras, rótulos, botones): de ahí salen las palabras partidas del ej. 2 de la circunferencia, las medidas falsas
  del ej. 2 de los movimientos, los rótulos que se pisan con el centro dentro de F y los campos sin rótulo del 3a.
- **Cotejo con el papel**: todo lo de la U8 que existe el 21-12 (las seis hojas, los exámenes semanales que existen con sus
  cuestionarios, las versiones de dislexia y los resueltos, y los dos finales con todas sus versiones; 133 ficheros), por la forma
  (circunferencia) y por la pareja F → F′ (movimientos). Criterio, recuentos, método y las dos listas de reserva:
  `hechos/notas/s-20261221T075248-a86a86ed-cotejo-u8-paquete5.md`. El examen 6 no existe: no se pudo cotejar contra él.

## Recuentos del cotejo (nunca los casos del examen)

20 000 ítems por ejercicio, semilla fija, **sin reserva** (las dos la tienen vacía) y, entre paréntesis, con la lista de la nota:

| Práctica · ejercicio | De la hoja | De examen (semanal 5, cuestionario y finales) |
|---|---|---|
| `elementos-circunferencia` 1 / 2 / 3 | 0 / 0 / 0 | 2879 (0) / 0 / 0 |
| `que-movimiento` 1 / 3 | 0 / 0 | 5 (0) / 30 (0) |
| `que-movimiento` 2 (F sola y cuatro candidatas: no hay pareja ni pregunta igual en el papel) | — | — |

El radio, el diámetro y el centro no se apartan: no tienen ningún dato libre (todos son la misma figura girada); es el criterio de la
274 («lo que no tiene ningún dato libre es el contenido»). Las parejas del examen 5 usan una forma del banco de la base, pero con
movimientos que la práctica no puede generar (recorridas todas sus claves, no solo una muestra).

## Propuesta de la tarea semanal 5 (para Juan Luis; no está creada: la monta la 277 en el panel y la programa en Classroom la tarea 50 del reparto de la U8)

`U8 · 5 · Círculo y movimientos` / `U8 · 5 · Circles and transformations` (el nombre lo decide Juan Luis en la 277) · `unidad: 8` ·
`desde: '2027-05-24'` · `hasta: '2027-05-27'` (sale el **lun 24-5 a las 8:00**, entrega el **jue 27-5 a las 23:59**; la **prueba 5 es el
vie 28-5**). Sesiones: 16 lun 24-5 (circunferencia y círculo), 17 mar 25-5 (congruentes y semejantes, planos; sin práctica en la app) y
18 jue 27-5 (traslación y giro). **La 18 se da el mismo día del plazo**: lo de `que-movimiento` va «a elegir» (decisión de la 131). 10
puntos por ejercicio, 8 ★ + 2 a elegir = 100.

**El ★ de ortografía**: `['ortografia-puntuacion', 3]` Dos puntos, puntos suspensivos y el saludo, de la fila «U8 · 5» de
`comun/CALENDARIO-CURSO-2026-27.md` (la puso la tarea 03 de la U8); el bloque `ortografia-puntuacion` (id 66) sigue con `disponible: true`.

**El repaso** sale del examen 5 (sus cuatro preguntas de repaso): U8-1C-06 (complementario y suplementario), U8-2C-11 (área del
círculo), U8-4C-07 (triángulos por sus ángulos) y U8-4C-12 (el nombre más preciso). U8-1C-06, U8-2C-11 y U8-4C-07 no tienen práctica
propia: van con lo más cercano.

### Plan A (las dos de este paquete publicadas, y los paquetes 1-4): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-puntuacion', 3]` Dos puntos, puntos suspensivos y el saludo | — (ortografía) |
| ★ | `['elementos-circunferencia', 1]` ¿Qué es lo resaltado? | U8-5C-01 (16) |
| ★ | `['elementos-circunferencia', 2]` ¿Circunferencia o círculo? | U8-5C-01 (16) |
| ★ | `['elementos-circunferencia', 3]` Elige en la figura | U8-5C-01 (16) |
| ★ | `['leelo8', 1]` La palabra | U8-5B-01 (con el reloj del 24-5 da las palabras del paquete 5) |
| ★ | `['errores8', 4]` Elige el resultado | U8-5C-02 y el área del círculo, U8-2C-11 (repaso del examen 5) |
| ★ | `['nombre-mas-preciso', 1]` Por sus marcas | U8-4C-12 (repaso del examen 5) |
| ★ | `['angulo-que-falta', 3]` En línea recta | U8-1C-07, lo más cercano a U8-1C-06 (repaso del examen 5) |
| elegir | `['que-movimiento', 3]` Descríbelo · `['leelo8', 3]` La consigna | U8-5C-12 (18, el día del plazo); U8-5B-01 |
| elegir | `['clasifica-angulo', 1]` Por su medida · `['perimetro-o-area', 2]` Elige la respuesta | base de U8-4C-07 (repaso); bloque A |

**Solo el ej. 3 de `que-movimiento`**: los ej. 1 y 2 tienen simetrías, y la hoja 5 dice que la simetría es de la sesión 20 (el examen 5
no la pregunta; el inventario sí pone `U8-5C-11` en la 18). Los ej. 1 y 2 van mejor en la tarea 6 (lun 31-5). Lo decide Juan Luis.

### Planes B (si el lun 24-5 falta alguna)

- **Sin `que-movimiento`**: su «a elegir» pasa a `['leelo8', 3]` · `['leelo8', 2]`. Los movimientos, solo en la hoja 5.
- **Sin `elementos-circunferencia`**: sus tres ★ pasan a `['leelo8', 2]` Léelo, `['perimetro-o-area', 1]` ¿Qué te piden? y
  `['unidades-superficie', 2]`; los elementos de la circunferencia, solo en la hoja 5.
- **Sin `leelo8`, `errores8` o `nombre-mas-preciso`** (siguen sin volver a revisar; ver «Propuestas»): su ★ pasa a
  `['angulo-que-falta', 2]` En el triángulo, `['clasifica-angulo', 1]` o `['perimetro-o-area', 2]`; y si tampoco están, a repaso de la U7
  (`['escalas', 1]`, que enlaza con los planos de la sesión 17).
- **Sin nada de la U8** (hoy, 21-12, ninguna de las 13 está publicada): la tarea es de repaso de unidades anteriores con la ortografía
  y la geometría, solo en papel. Lo decide Juan Luis en la 277.

## Propuestas (para la coordinadora)

1. **Diez prácticas de la U8 esperan revisión y publicación**, ya cerradas otra vez: las del paquete 1 (258, 259, 270; 10-12), las del 2
   (260, 261; 14-12), las del 3 (262, 263, 269; 16 y 21-12) y las del 4 (264, 265; 16-12). Ninguna ficha de publicación (276) las nombra en
   «Ficheros que toca», y la 275 no puede: su ficha solo toca `disponible` de las suyas, y revisar diez prácticas no cabe en ella. Es la
   misma propuesta de la 273 y la 274: **una tarea corta de publicación de lo re-cerrado** (repetir barridos y clics solo de lo reabierto,
   cotejar contra el papel de ese día y poner `disponible: true`), repetible según vayan cerrando; ahora, con estas dos, serían doce. Plazo
   del paquete 1: mié 21-4-2027.
2. **La simetría en la semana 5**: el inventario (`U8-5C-11`, sesión 18) y la hoja 5 («la simetría es de la sesión 20») no dicen lo
   mismo. La práctica sigue al inventario; si manda la hoja, los ej. 1 y 2 de `que-movimiento` tendrían que filtrar por fecha (como
   `leelo8`). Para Juan Luis, sin prisa.
3. El reclamo `hechos/reclamos/269--s-20261209T015622-4dfff604.md` sigue sin versionar en el árbol (caducado el 9-12, relevado): no es
   de esta sesión y no se ha tocado (ya lo dijeron la 273 y la 274).

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/elementos-circunferencia/?probar=1&ejercicio=3 : repite hasta «¿Cuál es un arco?» y
el botón con la palabra «arco» es la respuesta. Y http://localhost:8080/practicas/que-movimiento/?probar=1&ejercicio=2 : falla uno y
mira «F ocupa … de ancho · … de alto»: no son las medidas de F. En una ventana de 375 px, el ej. 2 de la circunferencia:
«circunferenci / a».
