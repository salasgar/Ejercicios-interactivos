# ENTREGA tarea 276 · Revisión y publicación del paquete 6 de la unidad 8

Sesión `s-20261223T220326-e3cb1407` (23-12-2026, desde las 22:03 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante). La tarea estaba BLOQUEADA en el
tablón por el examen 6 (U8:31), que cerró el 21-12: la precondición ya se cumplía (268 LISTA; hoja 6, examen 6 y finales B 39-42 LISTOS).

## Qué se publicó

**Nada.** `cuenta-ejes` se revisó entera y se reabre, con lo exacto en su fichero:

| Práctica | Resultado |
|---|---|
| `cuenta-ejes` (268, id 113) | **Reabierta** (`hechos/reabiertas/268--s-20261223T220326-e3cb1407-revision.md`): el ej. 1 saca casos de la hoja 6 (381 de cada 20 000) y del examen 6, su cuestionario y el final B (1006); el ej. 2, del examen 6 y su cuestionario (815). La lista de reserva ya está calculada y probada (0 y 0). El ejemplo 2 de la introducción (rectángulo 2:1 con su eje vertical) es un caso del examen 6 con su respuesta. Lo demás está bien (ejes calculados, regla de oro, textos y figuras). MEDIO, ~30-45 min |

**Lo re-cerrado de los paquetes 1-5 tampoco se publica** (la ficha lo pide: «publica también lo que haya quedado reabierto»). Son doce
prácticas cerradas otra vez entre el 10 y el 21-12 (258, 259, 270; 260, 261; 262, 263, 269; 264, 265; 266, 267), y hoy, 23-12, la tarea 286
(revisión de la app de la U8, línea F) tenía reclamo vivo cuando abrí el mío, con cambios sin comitear en el árbol en tres de ellas:
revisó once (todas menos `leelo8`), cambió ocho en once commits y cerró a las 22:06 (su ENTREGA, `salidas/286-revision-app-u8/`). Las
ocho cambiadas hay que volver a revisarlas enteras, y revisar trece prácticas con barridos, clics, capturas y cotejo no cabe en esta ficha
(1 h 15 min para una práctica). `leelo8` necesita además el cotejo final de sus frases contra todo el papel de la unidad, por significado:
no lo hago deprisa, y no corre prisa (la U8 empieza el lun 26-4-2027). Ver «Propuestas», 1.

`catalogo.js` no se ha tocado. Commits **63591d33** y **7b2f68ef** (una línea): `docs/practicas-unidad8.md` (la línea «**Publicadas** (a 2026-12-23): ninguna» con el
paquete 6, lo aprendido en §3 y el estado de las trece en §6, que seguía con el del 16-12). `npm test`: 3465/3465. GitHub Pages en verde
antes de empezar (último run `success`).

## Cómo se revisó

Sobre una copia de HEAD b1cd5725 en /tmp/s276 (servida en el puerto 8276, libre; con `globalThis.__item = actual.item` en el `base.js` de la
copia) y otra con la lista de reserva puesta. Scripts fuera del repo.

- **Barridos de 20 000 ítems por ejercicio** (60 000) con semilla fija: el número de ejes de cada ítem es el de `ejesDeSimetria`; cuatro
  opciones distintas y una sola buena en el ej. 1; la recta del ej. 2 es o no es eje según el cálculo exacto; el ej. 3 con 1 a 3 buenas
  (un tercio de cada) y sin dos figuras del mismo nombre. Notación de enunciados, explicaciones, el feedback de **cada** opción falsa y
  las tarjetas del «No lo sé», en los dos idiomas: ×, ÷, ∠, *trapezoid*, `m2`, guion como signo, cinco cifras, dobles espacios, «·»,
  minúscula tras punto, «a» ante vocal, español en el inglés, NaN y undefined: **nada**. Todas las figuras con `aria-label`, ninguno
  habla de ejes ni de diagonales. Variedad: máximo 6,6 % por clave en el ej. 1 (el equilátero; también agrupando por forma), 2,6 % en el
  ej. 2, 0,0 % en el ej. 3. La buena del ej. 1 cae en la segunda posición el 43 % de las veces (opciones ordenadas; en la reabierta,
  «para mirar»).
- **Clics reales** (Chrome sin ventana por CDP; Firestore bloqueado; reloj del navegador en el mar 1-6-2027): los tres ejercicios en
  español y en inglés, a 375 y a 1200 px, **un acierto, un fallo y un «No lo sé»** (36 respuestas, también marcar tarjetas y
  «Comprobar» en el ej. 3, que la 268 no había probado): sin errores de JavaScript ni diálogos, nada desborda. **Capturas de cada
  ejercicio a 375 px y en ancho, miradas** (48): figuras con sus marcas, letras de palo, la recta de raya y punto, las cuatro tarjetas en
  dos columnas a 375 px. De ahí salen los tres «para mirar» de la reabierta (letras sin artículo, ejes horizontales sin dibujar en la
  explicación del ej. 3, «recta de trazos» para una de raya y punto).
- **Nada que no se haya dado**: el paquete 6 es la sesión 20; el círculo con infinitos ejes está en la secuenciación; los nombres de las
  figuras son de las sesiones 12-16.
- **Cotejo con el papel**: todo lo de la U8 que existe el 23-12 (137 ficheros: las seis hojas, los seis exámenes semanales con sus
  cuestionarios, versiones de dislexia y resueltos, y los dos finales con todas sus versiones), por la forma (semejanza, giro y simetría) y
  con la misma pregunta. Criterio, recuentos, método y la lista de reserva: `hechos/notas/s-20261223T220326-e3cb1407-cotejo-u8-paquete6.md`. Esta vez **no
  falta ningún papel**: es el primer cotejo de la U8 con los seis exámenes.

## Recuentos del cotejo (nunca los casos del examen)

20 000 ítems por ejercicio, semilla fija, **sin reserva** (la lista está vacía) y, entre paréntesis, con la lista de la nota:

| Ejercicio | De la hoja 6 | De examen (semanal 6, cuestionario y finales B) |
|---|---|---|
| 1 ¿Cuántos ejes tiene? | 381 (0) | 1006 (0) |
| 2 ¿Es un eje de simetría? | 0 (0) | 815 (0) |
| 3 ¿Cuáles tienen eje? | 0 | 0 (no hay pregunta igual en el papel) |

El cuadrado, el equilátero, los regulares, el círculo y las letras de palo no se apartan: no tienen ningún dato libre (criterio de la 274
y la 275). Las introducciones: el rectángulo 2:1 de los ejemplos 1 y 2 sí es un caso del examen 6 (punto 2 de la reabierta); la letra A
del ejemplo 3, no (contenido).

## Propuesta de la tarea semanal 6 (para Juan Luis; no está creada: la monta la 277 en el panel y la programa en Classroom la tarea 50 del reparto de la U8)

`U8 · 6 · Simetría` / `U8 · 6 · Symmetry` (el nombre lo decide Juan Luis en la 277) · `unidad: 8` · `desde: '2027-05-31'` ·
`hasta: '2027-06-03'` (sale el **lun 31-5 a las 8:00**, entrega el **jue 3-6 a las 23:59**; **el final B es el vie 4-6**). Sesiones: 20 lun
31-5 (simetría axial y ejes), 21 mar 1-6 (frisos y mosaicos; sin práctica en la app) y 22 jue 3-6 (repaso del final B, nada nuevo: no hay
nada «del mismo día del plazo» que mandar a elegir). 10 puntos por ejercicio, 8 ★ + 2 a elegir = 100.

**El ★ de ortografía**: `['ortografia-palabras', 2]` Suenan igual, se escriben distinto, de la fila «U8 · 6» de
`comun/CALENDARIO-CURSO-2026-27.md` (la puso la tarea 03 de la U8); el bloque `ortografia-palabras` (id 67) sigue con `disponible: true`.

**El repaso** sale del examen 6 (sus ocho preguntas de repaso): U8-4C-03 (cóncavos y regulares), U8-4C-11 (cuadriláteros por sus
paralelos), U8-5C-12 (describir una traslación o un giro), U8-5C-06 (semejantes), U8-1C-07 (opuestos por el vértice y el llano), U8-2C-08
(área del rombo), U7-4A-01 (escalas) y U6-2C-09 (ecuaciones de dos operaciones). Es la semana del final B: el repaso tira del bloque B.

### Plan A (`cuenta-ejes` y las doce re-cerradas, publicadas): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-palabras', 2]` Suenan igual, se escriben distinto | — (ortografía) |
| ★ | `['cuenta-ejes', 1]` ¿Cuántos ejes tiene? | U8-6C-03 (20) |
| ★ | `['cuenta-ejes', 2]` ¿Es un eje de simetría? | U8-6C-03 (20) |
| ★ | `['cuenta-ejes', 3]` ¿Cuáles tienen eje? | U8-6C-03 (20); letras, como U8-6A-01 |
| ★ | `['que-movimiento', 1]` ¿Qué movimiento es? | U8-6C-02 y U8-5C-11 (traslación, giro **o simetría**; la 275 proponía sus ej. 1 y 2 para esta semana) |
| ★ | `['leelo8', 1]` La palabra | U8-6B-01 (con el reloj del 31-5 da las palabras del paquete 6) |
| ★ | `['nombre-mas-preciso', 1]` Por sus marcas | U8-4C-11 (repaso del examen 6 y del final B) |
| ★ | `['errores8', 4]` Elige el resultado | bloque B (el único ejercicio visible de `errores8`) |
| elegir | `['que-movimiento', 3]` Descríbelo · `['que-movimiento', 2]` Elige la imagen | U8-5C-12 (repaso del examen 6); U8-6C-02 |
| elegir | `['nombra-poligono', 1]` ¿Cómo se llama? · `['angulo-que-falta', 1]` Dos rectas que se cortan | U8-4C-03 (repaso); U8-1C-07 (repaso) |

### Planes B (si el lun 31-5 falta alguna)

- **Sin `cuenta-ejes`**: sus tres ★ pasan a `['que-movimiento', 2]` Elige la imagen, `['leelo8', 2]` Léelo y `['nombre-mas-preciso', 2]`;
  los ejes, solo en la hoja 6 (su ej. 3). El «a elegir» de `que-movimiento` se queda con el ej. 3 y `['leelo8', 3]`.
- **Sin `que-movimiento`**: su ★ pasa a `['leelo8', 3]` La consigna; su «a elegir», a `['nombre-mas-preciso', 2]` · `['clasifica-angulo', 1]`.
- **Sin `leelo8`, `errores8`, `nombre-mas-preciso` o `nombra-poligono`** (hoy ninguna está publicada): su ★ pasa a `['angulo-que-falta', 2]`
  En el triángulo o `['perimetro-o-area', 2]`; y si tampoco están, a repaso de unidades anteriores del examen 6: `['escalas', 1]` (U7-4A-01)
  y `['transposicion', 3]` Dos operaciones, paso a paso (U6-2C-09), las dos publicadas.
- **Sin nada de la U8** (hoy, 23-12, ninguna de las 13 está publicada): la tarea es de repaso de unidades anteriores con la ortografía,
  `['escalas', 1]` y `['transposicion', 3]`; la simetría, solo en papel. Lo decide Juan Luis en la 277.

## Propuestas (para la coordinadora)

1. **Una tarea de publicación de lo re-cerrado de la U8, ya con fecha**: trece prácticas esperan revisión y publicación (las doce
   re-cerradas y `cuenta-ejes` cuando cierre su reabierta); ninguna ficha las nombra en «Ficheros que toca». Es la propuesta de la 273,
   la 274 y la 275. Se puede dar de alta ya (la 286 cerró el 23-12 a las 22:06; `cuenta-ejes`, cuando cierre la reabierta de la 268),
   banda ALTO, repetir barridos, clics y capturas de cada una y cotejar contra todo el papel (ya existe entero), con el cotejo final de
   `leelo8` y `errores8`. A ojo, 3-4 h: mejor partida por paquetes (1-2, 3-4, 5-6 con `leelo8` y `errores8`). Plazo del paquete 1:
   **mié 21-4-2027**. Con esto, la 276 deja de ser la última de la cadena.
2. El reclamo `hechos/reclamos/269--s-20261209T015622-4dfff604.md` sigue sin versionar en el árbol (caducado el 9-12, relevado): no es
   de esta sesión y no se ha tocado (ya lo dijeron la 273, la 274 y la 275).

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/cuenta-ejes/?probar=1&ejercicio=2 : la introducción enseña el rectángulo 2:1 con su
eje vertical (el examen 6 pregunta eso con un rectángulo 2:1). Y http://localhost:8080/practicas/cuenta-ejes/?probar=1&ejercicio=3 :
falla uno de letras y mira «Has marcado Q, pero…» (sin artículo).
