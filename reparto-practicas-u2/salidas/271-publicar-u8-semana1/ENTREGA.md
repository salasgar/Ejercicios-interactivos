# ENTREGA tarea 271 · Revisión y publicación del paquete 1 de la unidad 8

Sesión `s-20261210T080710-4c12ce03` (10-12-2026, desde las 08:07 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Qué se publicó

**Ninguna de las tres.** Las tres se revisaron enteras y las tres se reabren, con lo exacto en su fichero:

| Práctica | Resultado |
|---|---|
| `clasifica-angulo` (258, id 103) | **Reabierta** (`hechos/reabiertas/258--s-20261210T080710-4c12ce03-revision.md`): los rótulos de medida del ej. 3 no se leen (encogen con la figura hasta unos 7 px), el inglés dice «right» a secas y sin artículo («The answer is right», «It is not full turn»), y el 40° de la hoja 1 (ej. 2 b, «say its type») sale en los ej. 1 y 2. ~40 min, MEDIO |
| `angulo-que-falta` (259, id 104) | **Reabierta** (`…/259--…-revision.md`): `index.html` no enlaza su `estilos.css` (el campo descolocado, el «°» suelto debajo, sin color de bien o mal) y dos frases de feedback confusas. ~25 min, MEDIO |
| `leelo8` (270, id 115) | **Reabierta** (`…/270--…-revision.md`): «La palabra» enfrenta un término con la clase que lo contiene (*angle* / *right angle*, *line segment* / *diameter*, *ray* / *arm*, *line* / *transversal*, *edge* / *circumference*…), «Completa» saca casos de la hoja 1 y del examen 1 y su reserva no puede apartar una frase, y «the shape that fits is the right one». ~60 min, MEDIO |

`catalogo.js` no se ha tocado (las tres siguen con `disponible: false`). Commit **162e6bd7**: `docs/practicas-unidad8.md`, apartados
1-3, 5, 6 y 8 (con lo aprendido en esta revisión en §3 y la línea «**Publicadas** (a 2026-12-10): ninguna»). La portada no enseña la U8
hasta el lun 26-4-2027.

**Quién las publica**: la siguiente publicación de la cadena, la **272** (paquete 2), junto con las suyas, en cuanto cierren las reabiertas
(como la 228 con las de la 227). Hay tiempo de sobra: el plazo de la tarea del 26-4 es el mié 21-4-2027. Si cierran antes de que la 272
pueda empezar (necesita el examen 2 de la U8), basta una publicación corta de estas tres con esta misma revisión.

## Cómo se revisó

Sobre una copia de HEAD 0379adc4 en /tmp/pu2-271-4c12 (servida en el puerto 8371, libre; con `globalThis.__item = item` en el `base.js`
de la copia para el script de clics). Scripts fuera del repo (/tmp/s271).

- **Barridos de 20 000 ítems por ejercicio** con semilla fija (220 000 ítems; `leelo8` con la fecha del 26-4 y la del 31-5-2027), usando la
  declaración real de cada práctica (`declaracionDe`) y comprobaciones propias, sin las funciones de la práctica para decidir: la clase de
  cada ángulo; la respuesta del ángulo que falta por un segundo camino; exactamente una buena y cuatro opciones distintas; inclusiones
  entre términos; variedad; notación y textos (enunciado, todas las opciones y sus «por qué», feedback de acierto y de cada fallo, «No lo
  sé») buscando `×`, `÷`, `∠`, *trapezoid*, dobles espacios, `m2`, guion como signo, cinco cifras sin espacio fino y restos; lo que
  adelanta (área, `cm²`, *hypotenuse*, *rhombus*, Pitágoras, `²`, `√`) con la fecha del 26-4.
- **Clics reales** (Chrome sin ventana por CDP; Firestore bloqueado; la fecha del navegador fija en el 26-4 o el 27-4-2027): cada
  ejercicio de las tres prácticas en español y en inglés, a 375 y a 1200 px, un acierto y un fallo: 88 combinaciones, sin errores de
  JavaScript ni diálogos, nada desborda. **Capturas de cada ejercicio a 375 px y en ancho, miradas** (las figuras incluidas); de ahí salen
  los rótulos ilegibles de la 258 y el campo descolocado de la 259. (Un solo ítem sin cargar, el ej. 1 de `angulo-que-falta` en español a
  375 px, por la carga de la página; el mismo ejercicio salió bien en las otras tres combinaciones.)
- **Cotejo con el papel**, por valor y por figura: la hoja 1 (`hoja-unidad8-semana1.tex`, sus soluciones y `figuras-semana1.json`), en
  claro; el examen 1 (`casos-examen-semana1.tsv`, cerrado hoy a las 08:03Z por la tarea 16 de la U8), solo fuera del repo, por valor y por
  `huellaCaso`.

## Recuentos del cotejo (nunca los casos del examen)

| Práctica | Hoja 1 | Examen 1 |
|---|---|---|
| `clasifica-angulo` | 40°: 281 (ej. 1) y 614 (ej. 2) de 20 000 | 0 (sus medidas no son múltiplos de 5; el recto y el llano son la única medida de su clase, decisión de la 258) |
| `angulo-que-falta` (con su reserva) | 0 en 80 000 | 0 en 80 000 (12 casos cotejables; las huellas de la 259 siguen valiendo) |
| `leelo8`, el 26-4 | «Completa»: 129 (75°, 160°, 25°, 100° y 40° en `clase-angulo`) + 21 (el rectángulo de 12 por 7) | «Completa»: 609 (una definición con la misma palabra) + 19 (un rectángulo) |
| `leelo8`, el 31-5 | igual que el 26-4 | además 747 (`radio-circ`) |

Las listas de reserva van en las reabiertas (la hoja en claro; el examen, solo por huella: `'ywd8be'`, `'1auhf4m'` para la 258 y `'1rrn928'`
para la 270). `leelo8` no se ha cotejado contra las hojas 2 y 3 (existen) ni contra los exámenes 2-6 (sin `casos-examen` todavía): lo dice
su reabierta.

## Propuesta de la tarea semanal 1 (para Juan Luis; no está creada: la monta la 277 en el panel y la programa en Classroom la tarea 50 del reparto de la U8)

`U8 · 1 · Ángulos y perímetros` / `U8 · 1 · Angles and perimeters` (el nombre lo decide Juan Luis en la 277) · `unidad: 8` ·
`desde: '2027-04-26'` · `hasta: '2027-04-29'` (sale el **lun 26-4 a las 8:00**; entrega el **jue 29-4 a las 23:59**; la prueba 1 es el vie
30-4). Sesiones: 1 lun 26-4 (rectas, el ángulo, clasificar), 2 mar 27-4 (complementarios, opuestos, el triángulo, paralelas), 3 jue 29-4
(perímetro y circunferencia). Lo de la sesión 3, que se da **el mismo día** del plazo, va «a elegir» (decisión de la 131); `leelo8` saca
vocabulario de las tres sesiones del paquete, así que va entero a elegir. 10 puntos por ejercicio.

**El ★ de ortografía**: `['ortografia-letras', 2]` ¿b o v?, de la fila «U8 · 1» de `comun/CALENDARIO-CURSO-2026-27.md` (la puso la tarea 03
de la U8 el 7-12); el bloque `ortografia-letras` (id 65) sigue con `disponible: true`.

**El repaso** sale del examen 1 (sus cuatro preguntas de repaso): U7-4C-04, U7-3C-02, U6-2C-07 y la raíz cuadrada exacta de la U1.

### Plan A (las tres publicadas, reabiertas cerradas): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-letras', 2]` ¿b o v? | — (ortografía) |
| ★ | `['clasifica-angulo', 1]` Por su medida | U8-1C-04 (1) |
| ★ | `['clasifica-angulo', 2]` En la figura | U8-1C-04 (1) |
| ★ | `['clasifica-angulo', 3]` ¿Cuál es…? | U8-1C-04 (1) |
| ★ | `['angulo-que-falta', 1]` Dos rectas que se cortan | U8-1C-07 (2) |
| ★ | `['angulo-que-falta', 2]` En el triángulo | U8-1C-08 (2) |
| ★ | `['angulo-que-falta', 3]` En línea recta | U8-1C-07 (2) |
| ★ | `['angulo-que-falta', 4]` Entre paralelas | U8-1C-13 (2) |
| elegir | `['leelo8', 1]` La palabra · `['leelo8', 2]` Léelo · `['leelo8', 3]` La consigna · `['leelo8', 4]` Completa | U8-1B-01 (1-2), U8-1B-02 (3) |
| elegir | `['unidades', 1]` Longitud | U7-4C-04 (repaso de la prueba 1) |
| elegir | `['tanto-por-ciento', 1]` De cabeza | U7-3C-02 (repaso) |
| elegir | `['transposicion', 2]` Una operación | U6-2C-07 (repaso) |
| elegir | `['raiz', 2]` | U1, raíz cuadrada exacta (repaso) |

### Planes B (si el lun 26-4 falta alguna)

- **Sin `leelo8`**: el plan A sin sus cuatro «a elegir» (quedan cuatro de repaso).
- **Sin `clasifica-angulo`**: sus tres ★ pasan a `['unidades', 1]`, `['tanto-por-ciento', 1]` y `['transposicion', 2]`; a elegir, `['raiz', 2]` y `leelo8`.
- **Sin `angulo-que-falta`**: sus cuatro ★ pasan a `['unidades', 1]`, `['tanto-por-ciento', 1]`, `['transposicion', 2]` y `['raiz', 2]`; a elegir, `leelo8`
  (si también falta, la tarea se queda en 80 puntos: que lo decida Juan Luis en la 277).
- **Sin ninguna**: no hay U8 que practicar; ortografía y los cuatro de repaso (50 puntos), o mover la tarea. Lo decide Juan Luis en la 277.

## Propuestas (para la coordinadora)

1. **La ficha 272 tiene que decir que publica también las tres de esta tarea** en cuanto cierren sus reabiertas (hoy no lo dice), con
   esta revisión como base: basta repetir los barridos y los clics de lo reabierto.
2. **Las fichas de las prácticas 260-270 dejaron el navegador para la publicación** («No comprobado: el navegador»): lo que se escapó aquí
   (un `<link>` que falta, rótulos que encogen, figuras dentro de botones) es de los que solo se ven con clics. Las publicaciones 272-276
   tienen que contar con reabiertas parecidas; si da tiempo, que las reabiertas pidan además la captura a 375 px de cada ejercicio en la
   propia ENTREGA.
3. **`clasifica-angulo`, ej. 3 con valores**: si `angulo()` de `geometria.js` no deja fijar el cuerpo de letra del rótulo
   independientemente de la escala, es una propuesta a la base (lo dice la reabierta); afectará también a otras prácticas con figuras
   pequeñas dentro de opciones (`nombra-poligono`, `cuenta-ejes`).
4. **El tablón decía PENDIENTE la 264** y tiene terminada (`hechos/terminadas/264--s-20261209T010605-580a9825.md`): ya lo
   corrigió la regeneración de las 08:37Z.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/angulo-que-falta/?probar=1&ejercicio=1 (el «°» suelto bajo el campo) y
http://localhost:8080/practicas/clasifica-angulo/?probar=1&ejercicio=3&idioma=en (hasta que salga un ítem con medidas: los rótulos
pequeños y, al fallar con un recto, «The answer is right»).
