# ENTREGA tarea 296 · Revisión y publicación de los paquetes 3 y 4 de la unidad 8 (y `errores8`)

Sesión `s-20261230T204840-10bd76d0` (30-12-2026, desde las 20:48 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Qué se publicó

**Las cinco**, con `disponible: true` en `catalogo.js` (commit **758e1273**, subido):

| id | Práctica | Ejercicios | Arreglos de esta tarea (cada uno en su commit, con tests que fallan sin el cambio) |
|---|---|---|---|
| 107 | `hipotenusa-o-cateto` | 4 | espacio duro entre número y unidad en las introducciones de los ej. 3 y 4 («50» y «cm.» en dos líneas a 375 px); reserva: los 8 casos de repaso del cateto del examen 4 y su cuestionario — ecf69666 |
| 108 | `pitagoras-figura` | 4 | el rectángulo estrecho del tipo «lado» (ej. 4) va siempre tumbado: de pie, el rótulo de la diagonal caía encima del lado largo (2 % de los ítems del ej. 4); espacio duro en las introducciones; reserva: los mismos 8 casos del examen 4 — 1bfe8e9b |
| 109 | `nombra-poligono` | 3 | nada (sin reserva: el cotejo por la forma sigue en 0) |
| 110 | `nombre-mas-preciso` | 5 | reserva: 6 formas más (2 del examen 6 y su cuestionario, posteriores a la 274, y 4 del examen 4 que se le escaparon, una también en el examen 5); espacio duro en la introducción del ej. 5 — 31cb4c5a |
| 114 | `errores8` | 1 visible (el 4) | cotejo de **todos** sus tipos con el papel (nunca se había hecho fuera de Pitágoras): 92 huellas nuevas; los triángulos sueltos de Pitágoras (su contexto «figura») no estaban apartados; comillas inglesas en el feedback en inglés (salían «»); el tercer ángulo del triángulo, 25° como mínimo (con 20° el rótulo de B se iba junto al vértice A y B se quedaba sin rótulo); el triángulo del área con la altura como lado (con la altura dentro, su rótulo pisaba un lado del triángulo en casi todos los ítems) — 56c13554 |

`docs/practicas-unidad8.md`: la línea «**Publicadas** (a 2026-12-30)» y las cinco filas de §6 (758e1273). Ninguna reabierta: todo lo
encontrado era pequeño o se podía esquivar desde la práctica. `npm test`: **3870/3870** (salida 0). La portada sigue ocultando la U8
hasta el lun 26-4-2027.

## Cómo se revisó

Copia de HEAD en `/tmp/s296/copia` (con `globalThis.__item` en su `base.js`), servida en el puerto 8296; Chrome sin ventana por CDP en el
9296, con perfil propio, Firestore bloqueado y la fecha del navegador en el 17-5-2027. Scripts fuera del repo (`/tmp/s296`).

- **Barridos de 20 000 ítems por ejercicio** (380 000; `errores8` en las seis fechas de paquete), generando como la base
  (`declaracionDe`) y con cuentas por un segundo camino con enteros: las ternas (a² + b² = c² en décimas), la hipotenusa o el cateto, el
  veredicto de «¿llega? ¿cabe?» (la ventana nunca más alta que la escalera, la escalera que no resbala, la varilla que cabe siempre más
  larga que el lado del fondo), los triángulos que no son rectángulos, la clase de cada cuadrilátero con `clasesCuadrilatero`, los
  tríos, el resultado de cada tipo de `errores8` (en centésimas) y que ningún error sea de un paquete posterior a la fecha; exactamente
  una buena y opciones distintas; el texto alternativo sin la respuesta; y **todos** los textos (enunciado, opciones, el feedback de
  **cada** fallo —en `nombre-mas-preciso` ej. 4, las 15 selecciones posibles; en `nombra-poligono` ej. 2, de 0 a 20—, «No lo sé» e
  introducciones) buscando restos, `×`, `÷`, `∠`, *trapezoid*, dobles espacios, `m2`, guion como signo, cinco cifras sin espacio fino,
  coma en inglés y punto en español, «a» delante de vocal, comillas españolas en inglés. Lo único real: las comillas de `errores8`.
  Variedad máxima: 8,6 % (`nombre-mas-preciso` ej. 2, 12 descripciones), 7,7 % (`pitagoras-figura` ej. 1); el resto por debajo del 7 %.
- **Rótulos que se pisan**: un detector propio (caja de cada rótulo contra cada trazo del SVG) sobre 3000 ítems por ejercicio, y las
  figuras dudosas dibujadas en Chrome. De ahí salen los tres arreglos de figura de arriba; después, 0 en las cinco prácticas.
- **Clics reales**: los 19 ejercicios, en español y en inglés, a 375 y a 1200 px (76 combinaciones): introducción, enunciado, un fallo,
  un acierto y el «No lo sé», con captura de cada paso. Sin errores de JavaScript, sin diálogos y nada desborda. **Capturas miradas**:
  tiras de cada ejercicio a 375 px y las de 1200 px; las de `errores8` y `pitagoras-figura`, otra vez después de los arreglos. Las
  flechas de paralelas de `nombre-mas-preciso` a 375 px (la duda de la 286): se distinguen las simples de las dobles, y para contestar
  no hace falta (los cuatro son paralelogramos; deciden las rayitas y los cuadraditos). (Una carga sin ítem, `nombra-poligono` ej. 1 en
  español a 375 px, la primera con el perfil en frío, como en la 295; en la segunda pasada, bien.)
- **Ejemplos fijos de las introducciones**: ninguno es un caso del papel (comprobado con `esReservado` y las listas nuevas).

## Cotejo con el papel (solo recuentos)

Contra **todo** el papel de la U8: las seis hojas con sus versiones breve y espaciada, sus soluciones, `figuras-semanaN.json` y el
banco; los seis exámenes (sus TSV, con todas las variantes) y los cuestionarios 1, 2, 4, 5 y 6; y los dos finales con todas sus
versiones. Criterios de las notas de cotejo (el mismo caso por valor y por figura, con la misma pregunta; en Pitágoras, la opción A:
lo que se sabe y su contexto).

| Práctica | Qué faltaba | Antes → después |
|---|---|---|
| `hipotenusa-o-cateto` ej. 2 | los 8 casos de repaso del cateto del examen 4 y su cuestionario (posteriores a la reserva del 21-12) | 1204 de 20 000 → 0 |
| `pitagoras-figura` ej. 2 / 4 | los mismos 8 | 1113 / 335 → 0 |
| `nombre-mas-preciso` ej. 1 y 4 | 6 formas semejantes a figuras de U8-4C-11/12/13 de los exámenes 4, 5 y 6 y el cuestionario 6 (las del cuestionario 5 ya estaban) | 6 de 100 medidas posibles → 0 |
| `errores8`, Pitágoras | los triángulos sueltos: en esta práctica se llaman «figura» y la 269 solo copió los «figura» de `pitagoras-figura`, que allí es el rectángulo (11 huellas, de la hoja 3, su versión breve, el examen 3, el final A y el examen 4) | 12 711 de 66 702 → 0 |
| `errores8`, circunferencia | diámetros de las hojas 1, 2 y 5, los exámenes 1, 2, 3 y 5, sus cuestionarios y el final A | 4041 de 7264 → 0 |
| `errores8`, rectángulos | lados de las hojas y los exámenes (la lista fina de la 295) | 6191 de 18 296 → 0 |
| `errores8`, área del triángulo | base y altura de la hoja 2, el banco y los finales | 317 de 7327 → 0 |
| `errores8`, superficie | cambios de unidad de la hoja 2 y los finales A | 1445 de 4956 → 0 |
| `errores8`, ángulos del triángulo | — (el papel no usa múltiplos de 5 en los dos ángulos dados) | 0 → 0 |
| `nombra-poligono`; `nombre-mas-preciso` ej. 5 | — (la 274 y la 293, hoy, ya cotejaron contra todo el papel) | 0 → 0 |

(`errores8`: 60 000 ítems del ej. 4 en tres fechas; los demás, 20 000 por ejercicio.) Con las reservas puestas, la variedad no baja del
listón (cifras de arriba). La circunferencia de `errores8` queda con menos diámetros (los del papel son los del contexto de la rueda y
la pizza), pero ninguno pasa del 3 % de los ítems.

## Propuesta de las tareas semanales 3 y 4 (para la 277, con Juan Luis)

Comprobado con `catalogo.js`: cada ejercicio existe, está publicado y no está en `ocultos`. 10 puntos por ejercicio.

### Tarea 3 · `U8 · 3 · Teorema de Pitágoras` / `Pythagoras’ theorem` · `desde: '2027-05-10'`, `hasta: '2027-05-13'` (lun 8:00 → jue 23:59; el final A es el vie 14-5)

8 ★ + 2 a elegir = 100 puntos. El plan A de la 273 con dos cambios: `['errores8', 4]` en lugar de los ocultos 2 y 3, y
`['hipotenusa-o-cateto', 4]` («¿Llega? ¿Cabe?», U8-3A-02, nuclear, sesión 9) entre los «a elegir» de Pitágoras.

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-letras', 4]` Otras letras: ll, y, rr, c, z, x… | ortografía (§5) |
| ★ | `['hipotenusa-o-cateto', 1]` Señala la hipotenusa | U8-3C-01 (8) |
| ★ | `['hipotenusa-o-cateto', 2]` ¿Se suma o se resta? | U8-3A-03 (9) |
| ★ | `['pitagoras-figura', 1]` La hipotenusa | U8-3C-02, U8-3C-03 (8) |
| ★ | `['pitagoras-figura', 2]` Un cateto | U8-3C-06 (9) |
| ★ | `['pitagoras-figura', 3]` La diagonal del rectángulo | U8-3C-07 (9) |
| ★ | `['perimetro-o-area', 2]` Elige la respuesta | U8-2A-03 (repaso del examen 3) |
| ★ | `['unidades-superficie', 2]` Cambia de unidad | U8-2C-02 (repaso del examen 3) |
| elegir | `['hipotenusa-o-cateto', 3]` Elige el planteamiento · `['hipotenusa-o-cateto', 4]` ¿Llega? ¿Cabe? · `['pitagoras-figura', 4]` Mezclados | U8-3A-03, U8-3A-02, U8-3C-02/06/07 (9) |
| elegir | `['errores8', 4]` Elige el resultado · `['angulo-que-falta', 3]` En línea recta | repaso del bloque A (con el reloj del 10-5, `errores8` saca los tipos de los paquetes 1-3); U8-1C-06 |
| elegir | `['ortografia-verbos', 4]` La letra que cambia · `['gramatica-usos', 1]` ¿Cómo se dice? · `['ortografia-ampliacion', 3]` Siglas, abreviaturas y prefijos | ortografía y gramática, «a elegir» de la U8 · 3 (§5 y la ENTREGA de la 196) |

Si Juan Luis prefiere «¿Llega? ¿Cabe?» como ★ (es nuclear), entra en el sitio de `['unidades-superficie', 2]`, que pasa a «a elegir».

### Tarea 4 · `U8 · 4 · Polígonos y cuadriláteros` / `Polygons and quadrilaterals` · `desde: '2027-05-17'`, `hasta: '2027-05-20'` (lun 8:00 → jue 23:59; la prueba 4 es el vie 21-5)

8 ★ + 2 a elegir = 100 puntos. El plan A de la 274 con su ★ `['errores8', 3]` (oculto) cambiado por `['errores8', 4]`: con el reloj del
17-5 saca todos los tipos del bloque A, también el área del triángulo (U8-2C-07) y el cateto (U8-3C-06), que son el repaso del examen 4,
así que sirve. «¿Se puede construir?» (U8-4C-09, sesión 13) entra en «a elegir». La sesión 14 (el nombre más preciso) es el jueves del
plazo: sus ejercicios van «a elegir» (decisión de la 131).

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-puntuacion', 2]` El punto y la coma | ortografía (§5) |
| ★ | `['nombra-poligono', 1]` ¿Cómo se llama? | U8-4C-01 (12) |
| ★ | `['nombra-poligono', 2]` ¿Cuántos lados tiene? | U8-4C-01 (12) |
| ★ | `['nombra-poligono', 3]` Elige el polígono | U8-4C-01 (12) |
| ★ | `['pitagoras-figura', 2]` Un cateto | U8-3C-06 (repaso del examen 4) |
| ★ | `['errores8', 4]` Elige el resultado | U8-2C-07 y el resto del bloque A (repaso del examen 4) |
| ★ | `['multiplica-divide-decimales', 5]` Problemas | U5-2A-02 (repaso del examen 4) |
| ★ | `['escalas', 1]` Del plano a la realidad | U7-4A-02 (repaso del examen 4) |
| elegir | `['nombre-mas-preciso', 1]` Por sus marcas · `['nombre-mas-preciso', 4]` ¿Qué nombres le valen? · `['nombre-mas-preciso', 5]` ¿Se puede construir? | U8-4C-12 (14, el día del plazo); U8-4C-09 (13) |
| elegir | `['nombre-mas-preciso', 2]` Por sus propiedades · `['nombre-mas-preciso', 3]` ¿Verdadero o falso? · `['angulo-que-falta', 2]` En el triángulo | U8-4C-12 (14); U8-1C-08 (repaso, enlaza con la sesión 13) |
| elegir | `['ortografia-verbos', 6]` ¿Cuál es la forma? · `['ortografia-textos', 3]` Pon las comas y los puntos | ortografía y gramática, «a elegir» de la U8 · 4 (§5; la ampliación no lleva nada esta semana) |

Sigue valiendo el aviso de la 274: el ej. 2 de `nombra-poligono` pregunta lo mismo que algunas preguntas de vocabulario del examen 4;
si Juan Luis prefiere que la app no lo pregunte esa semana, su ★ pasa a `['angulo-que-falta', 2]`.

## Propuestas (para la coordinadora)

1. **Tres fallos de dibujo en la base** (`_comun/geometria.js`), esquivados aquí desde la práctica, que conviene arreglar en una tarea
   corta de la base con su test:
   - `trianguloBaseAltura`: con la altura dentro del triángulo, su rótulo cae entre la altura y un lado y lo pisa (en casi todos los
     ítems; en un triángulo ancho también); y con `pie` igual a la base, la marca del ángulo recto se dibuja fuera, por debajo. Solo lo
     usa `errores8`, que ahora pasa `pie: 0` y refleja.
   - `trianguloAngulos`: en un triángulo muy estrecho (un ángulo de 20° arriba), el rótulo de un ángulo de abajo choca y la base lo
     empuja por la bisectriz hasta el otro vértice. En `angulo-que-falta` (publicada) pasa en un 8 % de los triángulos, pero allí el
     rótulo se queda dentro de su ángulo y se lee (miradas varias figuras); en `errores8` acababa pegado al otro ángulo.
   - `rectangulo`: con la diagonal rotulada con un número y el rectángulo de pie y estrecho, el rótulo de la diagonal cae encima del lado
     largo.
2. **Comillas españolas en el feedback en inglés de «Elige el resultado»** también en `errores4`, `errores5`, `errores6` y `errores7`
   (publicadas): la misma línea de `textos.js` que se ha arreglado aquí. Una tarea corta, de las cuatro a la vez.
3. Sigue en pie la propuesta 1 de la 295 (espacio duro entre número y unidad al pintar enunciados y feedback, desde la base): aquí se ha
   hecho solo en el texto fijo de las introducciones.
4. En el «No lo sé» de `errores8` ej. 4 sale «Así se hace: Bien hecho: …» (dos encabezados seguidos); igual en `errores4`-`errores7`.
   Menor.

## Para Juan Luis

Nada que decidir. Lo único que cambia a la vista: en «Caza el error» de la U8, el triángulo del área sale ahora rectángulo (la altura es
un lado, a la izquierda o a la derecha), porque con la altura dentro su medida quedaba encima de un lado del dibujo.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/errores8/?probar=1&ejercicio=4&idioma=en : falla uno y mira que el nombre del error
va entre “comillas inglesas”. Y http://localhost:8080/practicas/hipotenusa-o-cateto/?probar=1&ejercicio=4 en una ventana de 375 px: la
introducción ya no parte «50 cm». Las cinco aparecen en la portada desde el lun 26-4-2027 (para verlas antes, fecha de prueba en
`unidadActual`).
