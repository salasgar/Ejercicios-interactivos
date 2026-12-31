# ENTREGA tarea 297 · Revisión y publicación de los paquetes 5 y 6 de la unidad 8

Sesión `s-20261231T012812-007d9ab1` (31-12-2026, desde las 01:28 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).
Última de la cadena 295 → 293 → 296 → 297: **con ella, las trece prácticas de la U8 están publicadas**.

## Qué se publicó

**Las tres**, con `disponible: true` en `catalogo.js` (commit **b8dad825**, subido):

| id | Práctica | Ejercicios | Arreglos de esta tarea (cada uno en su commit, con tests que fallan sin el cambio) |
|---|---|---|---|
| 111 | `elementos-circunferencia` | 3 | ej. 3: ningún segmento que sale del centro tacha la letra O (pasaba en el 35 % de las figuras: la O parecía «Ø»; es el punto de la 286) ni pasa junto a la letra de un punto de dentro (los extremos de los dos segmentos-señuelo: 8 %, y alguna parecía estar sobre otra cuerda); el texto alternativo decía «varios segmentos y un arco» también sin arco (50 % de los ítems); los pasos de la explicación empezaban en minúscula («radio: un segmento…») — f4ec39ed |
| 112 | `que-movimiento` | 3 | reserva: la pareja del ejercicio B2 del banco de la U8 (giro de 180° del triángulo escaleno alrededor de un vértice, 16 claves en claro: el banco no es examen, pero se reutiliza en refuerzo y recuperación), que salía en el 0,5 % de los ítems de los ej. 1 y 3 — 21189a21 |
| 113 | `cuenta-ejes` | 3 | los dos «Para mirar» de la reabierta que he decidido arreglar (abajo): las letras con su artículo y los ejes de toda figura en la explicación del ej. 3 — c17aa1ca |

`docs/practicas-unidad8.md`: la línea «**Publicadas** (a 2026-12-31): **las trece**», las tres filas de §6 y la línea de cierre de la
cadena (commit **b8dad825**). Ninguna reabierta: todo lo encontrado era pequeño o se podía esquivar desde la práctica (lo de la letra O es
de `_comun/geometria.js`, pero se esquiva eligiendo los ángulos; ver «Propuestas»). `npm test`: **4067/4067** (salida 0; 4054/4054 antes de tocar el catálogo). La portada sigue
ocultando la U8 hasta el lun 26-4-2027.

## Los «Para mirar» de `cuenta-ejes` (la ficha me los deja a mí)

1. **Las letras sin artículo** («Has marcado Q, pero no tiene ningún eje»): **arreglado**. Ahora «Has marcado la Q», «La Q no tiene
   ningún eje; la H tiene 2 ejes», «La respuesta es: la H, la A»; en inglés, «the letter Q». Es como lo dice la introducción («la A
   tiene un eje vertical») y como ya iban las figuras desde el 21-12.
2. **Los ejes en la explicación del ej. 3**: **arreglado**. Se dibujan los de toda figura que tenga alguno, también los de las que no
   valen con «eje vertical»: así se ve lo que dice el texto («solo tiene un eje horizontal, no vertical»).
3. **«La recta de trazos»** (se dibuja de raya y punto): **se queda**. Es la única recta discontinua de la figura, no hay confusión
   posible, y «de raya y punto» es más difícil de leer para 1.º; el texto alternativo ya dice «raya y punto».
4. **La buena del ej. 1 en la segunda posición** (40,6 % en 20 000 ítems; 24,7 / 23,7 / 11,0 % las demás): **se queda**. Las opciones
   son números y van ordenadas, que es lo natural; con las vidas y la penalización, pulsar siempre la segunda no compensa. Si Juan Luis lo
   quiere más repartido, sería sacar más distractores mayores que n cuando n es 1 o 2 (tarea corta, solo `opcionesUno`).

Visto además en las capturas, sin cambio: en el ej. 2, con el cuadrado y su eje vertical (u horizontal), las rayitas de lados iguales de
los dos lados que corta el eje quedan debajo de la recta (es justo el punto medio) y el cuadrado parece marcado como rectángulo. No cambia
la respuesta (el eje lo es en los dos); si se quiere, es de `figuraEjes` de la base (las rayitas, un poco desplazadas del centro).

## Cómo se revisó

Copia de HEAD en `/tmp/s297/copia` (con `globalThis.__item` en su `base.js`), servida en el puerto 8297; Chrome sin ventana por CDP en el
9297, con perfil propio, Firestore bloqueado y la fecha del navegador en el 1-6-2027. Scripts fuera del repo (`/tmp/s297`). Primero sobre
HEAD 24bea27f y, después de los arreglos, otra vez sobre la copia de HEAD c17aa1ca.

- **Barridos de 20 000 ítems por ejercicio** (180 000), con cuentas por un segundo camino: en `que-movimiento`, la imagen calculada con
  enteros a mano (traslación, giro de 90° en los dos sentidos o de 180°, simetría por el eje) igual a la del ítem, todo en los cruces y
  dentro de la cuadrícula, el centro de cada giro un vértice de F, en el ej. 2 cuatro candidatas de formas distintas, la de traslación
  con la orientación de F, la de giro un giro de verdad, la de simetría un espejo y la «otra» no congruente con ninguna de las ocho
  orientaciones, y cada error del ej. 3 clasificado con su nombre; en `cuenta-ejes`, el número de ejes y que la recta del ej. 2 sea eje o
  no reflejando los vértices; en `elementos-circunferencia`, opciones distintas, «cuerda» nunca con un diámetro, un solo elemento que
  cumple en el ej. 3, ninguna etiqueta con el nombre de lo que se pregunta y el texto alternativo sin nombres. **Todos** los textos
  (enunciado, «No lo sé», el feedback de **cada** fallo, introducciones, opciones) buscando restos, `×`, `÷`, `∠`, *trapezoid*, dobles
  espacios, `m2`, guion como signo, cinco cifras sin espacio fino, mayúscula tras dos puntos, «a» delante de vocal, español en el
  inglés. Hallazgos reales: solo el texto alternativo del arco (arreglado). Variedad máxima por clave: 7,1 % (`cuenta-ejes` ej. 1), 3,0 %
  (`elementos-circunferencia` ej. 2); el resto, por debajo del 3 %.
- **Rótulos que se pisan**: un detector propio (caja de cada letra contra cada trazo del SVG) sobre 3000 ítems por ejercicio, y las
  figuras marcadas dibujadas en Chrome: de ahí salen la O y las letras de dentro de `elementos-circunferencia`; después, 0. (En
  `que-movimiento` el detector cuenta las líneas de la cuadrícula; allí manda la captura: F, F′, A, A′ y O se leen.)
- **Clics reales**: los 9 ejercicios, en español y en inglés, a 375 y a 1200 px (36 combinaciones): introducción, enunciado, un fallo, un
  acierto y el «No lo sé», con captura de cada paso; en el 3a de `que-movimiento`, escribiendo en los dos campos y pulsando los sentidos;
  en el 3 de `cuenta-ejes`, marcando tarjetas y «Comprobar». Sin errores de JavaScript, sin diálogos y nada desborda (las primeras cargas en frío
  se quedaron en «Cargando…», como en la 295 y la 296; repetidas con una carga de calentamiento, bien). **Capturas miradas**: tiras de cada ejercicio a 375 px en los dos
  idiomas y las de 1200 px.

## Cotejo con el papel (solo recuentos)

Contra **todo** el papel de la U8 (las seis hojas con sus versiones, soluciones, `figuras-semanaN` y el banco; los seis exámenes con sus
TSV, versiones de dislexia, resueltos y cuestionarios; los dos finales con todas sus versiones: 175 ficheros). Desde los cotejos de la 275
(21-12, 08:45) y de la 276 (23-12) solo ha cambiado del papel **el examen 6 y su cuestionario** (21-12, 11:18 y 13:30), que la 275 no pudo
ver: trae 8 preguntas «Which transformation takes shape P to shape Q?» y 4 «Describe the translation», que son los ej. 1 y 3 de
`que-movimiento`.

| Práctica · ejercicio | Método | Resultado (20 000 ítems) |
|---|---|---|
| `que-movimiento` 1 y 3 | todas las parejas de figuras congruentes de cada dibujo en cuadrícula del papel (146 dibujos, 252 parejas), normalizadas por traslación y por los ocho giros y simetrías de la cuadrícula, contra la pareja F → F′ de cada ítem | exámenes y hojas: **0** y **0**; el banco: 101 y 126 → **0** con la reserva nueva. Validación: con la reserva vacía, el método vuelve a encontrar el friso del final B (13 y 20) |
| `que-movimiento` 2 | F sola y cuatro candidatas en cuadrículas aparte (criterio de la 275) | — |
| `elementos-circunferencia` 1, 2 y 3 | el examen 6 y su cuestionario no traen figuras de elementos de la circunferencia (sus círculos son de mosaicos) ni ninguna frase del banco del ej. 2 | **0**, **0** y **0** (los casos del examen 5 siguen apartados por las 18 huellas de la 275) |
| `cuenta-ejes` 1, 2 y 3 | el papel no ha cambiado desde el cotejo de la 276; la reserva (3 casos de la hoja y 25 huellas) está puesta | **0** reservados en los 60 000 ítems |

Ejemplos fijos de las introducciones: el rectángulo 7 × 3 de `cuenta-ejes` (de la reabierta del 26-12) no está en ninguna pregunta de
simetría del papel; la L de `que-movimiento` no sale en el examen 6 (ninguna figura del examen 6 es del banco de formas de la práctica);
la circunferencia con los cinco elementos, tampoco.

## Propuesta de las tareas semanales 5 y 6 (para la 277, con Juan Luis)

Comprobado con `catalogo.js` (HEAD **b8dad825**): cada ejercicio existe, está publicado y no está en `ocultos` (de `errores8` solo se ve el
4). 10 puntos por ejercicio; lo de la sesión del mismo día del plazo, «a elegir».

### Tarea 5 · `U8 · 5 · Circunferencia y movimientos` / `Circles and transformations` · `desde: '2027-05-24'`, `hasta: '2027-05-27'` (lun 8:00 → jue 23:59; la prueba 5 es el vie 28-5)

8 ★ + 2 a elegir = 100 puntos. El plan A de la 275, ya sin condiciones (todo publicado). De `que-movimiento`, solo el ej. 3: los ej. 1 y 2
tienen simetrías, que la hoja 5 deja para la sesión 20, y la sesión 18 (traslación y giro) es el jueves del plazo.

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-puntuacion', 3]` Dos puntos, puntos suspensivos y el saludo | ortografía (§5) |
| ★ | `['elementos-circunferencia', 1]` ¿Qué es lo resaltado? | U8-5C-01 (16) |
| ★ | `['elementos-circunferencia', 2]` ¿Circunferencia o círculo? | U8-5C-01 (16) |
| ★ | `['elementos-circunferencia', 3]` Elige en la figura | U8-5C-01 (16) |
| ★ | `['leelo8', 1]` La palabra | U8-5B-01 (con el reloj del 24-5 da las palabras del paquete 5) |
| ★ | `['errores8', 4]` Elige el resultado | U8-5C-02 y el área del círculo, U8-2C-11 (repaso del examen 5) |
| ★ | `['nombre-mas-preciso', 1]` Por sus marcas | U8-4C-12 (repaso del examen 5) |
| ★ | `['angulo-que-falta', 3]` En línea recta | U8-1C-07, lo más cercano a U8-1C-06 (repaso del examen 5) |
| elegir | `['que-movimiento', 3]` Descríbelo · `['leelo8', 3]` La consigna | U8-5C-12 (18, el día del plazo); U8-5B-01 |
| elegir | `['clasifica-angulo', 1]` Por su medida · `['perimetro-o-area', 2]` Elige la respuesta | base de U8-4C-07 (repaso); bloque A |
| elegir | `['gramatica-usos', 2]` Si tuviera… · `['ortografia-ampliacion', 4]` Puntuación avanzada | ortografía y gramática, «a elegir» de la U8 · 5 (§5 y la ENTREGA de la 196) |

### Tarea 6 · `U8 · 6 · Simetría` / `Symmetry` · `desde: '2027-05-31'`, `hasta: '2027-06-03'` (lun 8:00 → jue 23:59; el final B es el vie 4-6)

8 ★ + 2 a elegir = 100 puntos. El plan A de la 276, ya sin condiciones. La sesión 22 (jue 3-6) es de repaso: no hay nada del mismo día del
plazo que mandar a elegir.

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-palabras', 2]` Suenan igual, se escriben distinto | ortografía (§5) |
| ★ | `['cuenta-ejes', 1]` ¿Cuántos ejes tiene? | U8-6C-03 (20) |
| ★ | `['cuenta-ejes', 2]` ¿Es un eje de simetría? | U8-6C-03 (20) |
| ★ | `['cuenta-ejes', 3]` ¿Cuáles tienen eje? | U8-6C-03 (20); letras, como U8-6A-01 |
| ★ | `['que-movimiento', 1]` ¿Qué movimiento es? | U8-6C-02 y U8-5C-11 (traslación, giro o simetría) |
| ★ | `['leelo8', 1]` La palabra | U8-6B-01 (con el reloj del 31-5 da las palabras del paquete 6) |
| ★ | `['nombre-mas-preciso', 1]` Por sus marcas | U8-4C-11 (repaso del examen 6 y del final B) |
| ★ | `['errores8', 4]` Elige el resultado | bloque B (el único ejercicio visible de `errores8`) |
| elegir | `['que-movimiento', 3]` Descríbelo · `['que-movimiento', 2]` Elige la imagen | U8-5C-12 (repaso del examen 6); U8-6C-02 |
| elegir | `['nombra-poligono', 1]` ¿Cómo se llama? · `['angulo-que-falta', 1]` Dos rectas que se cortan | U8-4C-03 (repaso); U8-1C-07 (repaso) |
| elegir | `['ortografia-textos', 2]` Escríbela bien · `['gramatica-usos', 3]` ¿Que o de que? · `['ortografia-ampliacion', 1]` porque, por qué, porqué, por que | ortografía y gramática, «a elegir» de la U8 · 6 (§5 y la ENTREGA de la 196) |

### Las seis juntas (lo que lee la 277)

Las tareas 1 y 2, de la ENTREGA de la 295; la 3 y la 4, de la de la 296 (con sus dos avisos: «¿Llega? ¿Cabe?» como ★ en la 3 si Juan Luis
lo prefiere, y el ej. 2 de `nombra-poligono` en la 4); la 5 y la 6, de aquí. Los nombres son propuesta: los decide Juan Luis en la 277.

| Tarea | Nombre (propuesta) | Desde → hasta | ★ (8) | A elegir (2 de la lista) |
|---|---|---|---|---|
| 1 | U8 · 1 · Ángulos y perímetros | lun 26-4 → jue 29-4 | `['ortografia-letras', 2]`, `['clasifica-angulo', 1]`, `['clasifica-angulo', 2]`, `['clasifica-angulo', 3]`, `['angulo-que-falta', 1]`, `['angulo-que-falta', 2]`, `['angulo-que-falta', 3]`, `['angulo-que-falta', 4]` | `['leelo8', 1]`, `['leelo8', 2]`, `['leelo8', 3]`, `['leelo8', 4]`, `['unidades', 1]`, `['tanto-por-ciento', 1]`, `['transposicion', 2]`, `['raiz', 2]`, `['ortografia-verbos', 1]`, `['ortografia-verbos', 2]`, `['ortografia-letras', 5]` |
| 2 | U8 · 2 · Áreas y unidades de superficie | **mar 4-5** → jue 6-5 | `['ortografia-letras', 3]`, `['unidades-superficie', 1]`, `['unidades-superficie', 2]`, `['unidades-superficie', 3]`, `['unidades-superficie', 4]`, `['angulo-que-falta', 2]`, `['multiplica-divide-decimales', 1]`, `['unidades', 1]` | `['perimetro-o-area', 1]`, `['perimetro-o-area', 2]`, `['perimetro-o-area', 3]`, `['clasifica-angulo', 1]`, `['angulo-que-falta', 1]`, `['ortografia-verbos', 3]`, `['ortografia-ampliacion', 2]` |
| 3 | U8 · 3 · Teorema de Pitágoras | lun 10-5 → jue 13-5 | `['ortografia-letras', 4]`, `['hipotenusa-o-cateto', 1]`, `['hipotenusa-o-cateto', 2]`, `['pitagoras-figura', 1]`, `['pitagoras-figura', 2]`, `['pitagoras-figura', 3]`, `['perimetro-o-area', 2]`, `['unidades-superficie', 2]` | `['hipotenusa-o-cateto', 3]`, `['hipotenusa-o-cateto', 4]`, `['pitagoras-figura', 4]`, `['errores8', 4]`, `['angulo-que-falta', 3]`, `['ortografia-verbos', 4]`, `['gramatica-usos', 1]`, `['ortografia-ampliacion', 3]` |
| 4 | U8 · 4 · Polígonos y cuadriláteros | lun 17-5 → jue 20-5 | `['ortografia-puntuacion', 2]`, `['nombra-poligono', 1]`, `['nombra-poligono', 2]`, `['nombra-poligono', 3]`, `['pitagoras-figura', 2]`, `['errores8', 4]`, `['multiplica-divide-decimales', 5]`, `['escalas', 1]` | `['nombre-mas-preciso', 1]`, `['nombre-mas-preciso', 4]`, `['nombre-mas-preciso', 5]`, `['nombre-mas-preciso', 2]`, `['nombre-mas-preciso', 3]`, `['angulo-que-falta', 2]`, `['ortografia-verbos', 6]`, `['ortografia-textos', 3]` |
| 5 | U8 · 5 · Circunferencia y movimientos | lun 24-5 → jue 27-5 | `['ortografia-puntuacion', 3]`, `['elementos-circunferencia', 1]`, `['elementos-circunferencia', 2]`, `['elementos-circunferencia', 3]`, `['leelo8', 1]`, `['errores8', 4]`, `['nombre-mas-preciso', 1]`, `['angulo-que-falta', 3]` | `['que-movimiento', 3]`, `['leelo8', 3]`, `['clasifica-angulo', 1]`, `['perimetro-o-area', 2]`, `['gramatica-usos', 2]`, `['ortografia-ampliacion', 4]` |
| 6 | U8 · 6 · Simetría | lun 31-5 → jue 3-6 | `['ortografia-palabras', 2]`, `['cuenta-ejes', 1]`, `['cuenta-ejes', 2]`, `['cuenta-ejes', 3]`, `['que-movimiento', 1]`, `['leelo8', 1]`, `['nombre-mas-preciso', 1]`, `['errores8', 4]` | `['que-movimiento', 3]`, `['que-movimiento', 2]`, `['nombra-poligono', 1]`, `['angulo-que-falta', 1]`, `['ortografia-textos', 2]`, `['gramatica-usos', 3]`, `['ortografia-ampliacion', 1]` |

Todos los ejercicios de la tabla están publicados hoy (comprobado contra `catalogo.js` y `ocultos`). `elegir` admite hasta 15.

## Propuestas (para la coordinadora)

1. **La letra O del centro en `circulo` de la base** (`_comun/geometria.js`): va siempre abajo a la izquierda, y cualquier segmento que
   salga del centro hacia allí la tacha. Aquí se esquiva desde la práctica (ningún segmento a menos de 35° de esa dirección, y ninguno a
   menos de media unidad de una letra de dentro), pero lo natural es que la base ponga la O en el hueco más grande entre los segmentos. Tarea
   corta de la base con su test; solo la usan `elementos-circunferencia` y (sin letras) `cuenta-ejes`.
2. **Las rayitas de lados iguales bajo un eje** (`figuraEjes`): en el cuadrado con su eje vertical u horizontal, las del lado que corta el
   eje quedan debajo de la recta. Menor.
3. Sigue sin versionar en el árbol el reclamo `hechos/reclamos/269--s-20261209T015622-4dfff604.md` (caducado el 9-12): no es de esta sesión
   y no se ha tocado (ya lo dijeron la 273-276).

## Para Juan Luis

Nada que decidir para publicar. Lo que cambia a la vista: en «Elementos de la circunferencia», los segmentos del ej. 3 ya no pasan por la
letra O ni por las letras de los puntos de dentro; en «Cuenta los ejes», las letras llevan artículo («la Q») y la explicación del ej. 3
dibuja los ejes de todas las figuras que los tienen. Lo único opcional: el ej. 1 de «Cuenta los ejes» tiene la respuesta en el segundo botón
cuatro veces de cada diez (opciones ordenadas); si quieres que se reparta más, es una tarea corta.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/elementos-circunferencia/?probar=1&ejercicio=3 : pasa varios ítems y mira que la O del
centro nunca está tachada. Y http://localhost:8080/practicas/cuenta-ejes/?probar=1&ejercicio=3 : falla uno de letras y lee «Has marcado la
Q, pero…». Las tres aparecen en la portada desde el lun 26-4-2027 (para verlas antes, fecha de prueba en `unidadActual`).
