# ENTREGA tarea 272 · Revisión y publicación del paquete 2 de la unidad 8

Sesión `s-20261214T120024-95ef1add` (14-12-2026, desde las 12:00 UTC; Opus 5.5, abierta por Juan Luis).

## Qué se publicó

**Ninguna de las dos.** Las dos se revisaron enteras y las dos se reabren, con lo exacto en su fichero:

| Práctica | Resultado |
|---|---|
| `unidades-superficie` (260, id 105) | **Reabierta** (`hechos/reabiertas/260--s-20261214T120024-95ef1add-revision.md`): saca casos del examen 2 y del final A (`HUELLAS_EXAMEN` vacío); «10,000» con coma en las introducciones en inglés; en el ej. 4, el error con nombre no corresponde al signo contrario. ~35 min, MEDIO |
| `perimetro-o-area` (261, id 106) | **Reabierta** (`…/261--…-revision.md`): `reserva.js` vacío (rectángulos de las hojas 1-2, los exámenes 1-2 y el final A en uno de cada siete ítems de los ej. 2 y 3); el ej. 3 pide perímetro y área a la vez (regla 10 del 11-12); «(m)» en el feedback con figuras en cm. ~45 min, MEDIO |

Las dos listas de reserva están **ya calculadas y probadas contra la propia práctica** (0 casos del papel con ellas; los tests de
las prácticas, en verde salvo el que exige la lista vacía, que la reabierta cambia): `hechos/notas/s-20261214T120024-95ef1add-reserva-260-261.md`.

`catalogo.js` no se ha tocado (las dos siguen con `disponible: false`). Commit **0039477e**: `docs/practicas-unidad8.md` (la línea
«**Publicadas** (a 2026-12-14): ninguna», lo aprendido en §3 y las filas 105 y 106 de §6). `npm test`: 3342/3342. La portada no
enseña la U8 hasta el lun 26-4-2027.

**Quién las publica**: la siguiente publicación de la cadena (273) junto con las suyas, en cuanto cierren las reabiertas, o una
publicación corta antes. Hay tiempo: el plazo de esta tarea semanal es el jue 29-4-2027.

**Las tres del paquete 1** (`clasifica-angulo`, `angulo-que-falta`, `leelo8`) cerraron sus reabiertas el 10-12, pero siguen **sin
publicador**: la propuesta 1 de la 271 (que esta ficha las incluyera) no llegó a la ficha, y aquí no se han vuelto a revisar. Ver
«Propuestas».

## Cómo se revisó

Sobre una copia de HEAD 0b41cac1 en el scratchpad de la sesión (servida en el puerto 8472, libre; con `globalThis.__item = item` en el
`base.js` de la copia para el script de clics). Scripts fuera del repo.

- **Barridos de 20 000 ítems por ejercicio** con semilla fija (140 000 ítems), con la declaración real de cada práctica y
  comprobaciones propias: cuentas por un segundo camino (todo a cm² con BigInt; perímetro y área con enteros), exactamente una buena
  y opciones distintas por valor y dimensión (`mismoValor`), cotas de cada contexto, variedad, y notación de todas las cadenas
  (enunciados, opciones, feedback de cada error, «No lo sé» e introducciones): `×`, `÷`, `∠`, *trapezoid*, `m2`, guion como signo,
  cinco cifras sin espacio fino, coma de millares. Lo que adelanta: nada (solo sesiones 5 y 6; sin Pitágoras ni km², dam², mm²).
- **Clics reales** (Chrome sin ventana por CDP; Firestore bloqueado; fecha del navegador el 4-5-2027): cada ejercicio de las dos
  prácticas en español y en inglés, a 375 y a 1200 px, un acierto y un fallo (28 combinaciones): sin errores de JavaScript ni
  diálogos, nada desborda. **Capturas de cada ejercicio a 375 px y en ancho, miradas**: el cuadrado partido de
  `unidades-superficie` (ítem e introducción) y los rectángulos de `perimetro-o-area`, a escala, con rótulos de 16-24 px, nada
  cortado. De ahí salen el «10,000» y el «(m)» con figuras en cm. (Dos cargas sin ítem, el ej. 1 en español a 375 px de las dos, por
  la carga de la página; el mismo ejercicio salió bien en las otras tres combinaciones.)
- **Cotejo con el papel**, por valor y por figura, contra **todo el papel de la U8 que existe hoy**: hojas 1-4 (con soluciones y
  `figuras-semanaN.json`), en claro; exámenes 1 y 2 (`casos-examen-semanaN.tsv`) y el final A (examen, ejemplo, recuperación y
  breve), solo fuera del repo. No existen todavía los exámenes 3-6 ni el final B.

## Recuentos del cotejo (nunca los casos del examen)

20 000 ítems por ejercicio, semilla fija. «Examen» = exámenes semanales y final A; en `unidades-superficie`, la misma igualdad al
revés aparte, entre paréntesis.

| Práctica | Hojas | Examen (sin reserva) | Con la reserva de la nota |
|---|---|---|---|
| `unidades-superficie` ej. 1 / 2 / 3 / 4 | 0 / 0 / 0 / 0 | 194 (54) / 216 (64) / 149 (152) / 150 (136) | 0 en todo |
| `perimetro-o-area` ej. 1 / 2 / 3 | 0 / 960 / 1322 | 0 / 1924 / 1788 | 0 en todo |

Variedad con la reserva: `unidades-superficie`, máximo 1,01 %; `perimetro-o-area`, 8,27 % en el ej. 2 (la pista de baloncesto, un solo
rectángulo: lo dice su reabierta) y 4,21 % en el ej. 3.

## Propuesta de la tarea semanal 2 (para Juan Luis; no está creada: la monta la 277 en el panel y la programa en Classroom la tarea 50 del reparto de la U8)

`U8 · 2 · Áreas y unidades de superficie` / `U8 · 2 · Areas and units of area` (el nombre lo decide Juan Luis en la 277) · `unidad: 8` ·
`desde: '2027-05-04'` · `hasta: '2027-05-06'` (sale el **mar 4-5 a las 8:00**, el lun 3-5 es festivo; entrega el **jue 6-5 a las 23:59**;
la prueba 2 es el vie 7-5). Sesiones: 5 mar 4-5 (unidades de superficie, la hectárea, áreas de rectángulo, paralelogramo y triángulo) y
6 jue 6-5 (rombo, trapecio, círculo, compuestas, perímetro o área, problemas). `perimetro-o-area` (U8-2A-03) es de la sesión 6, que se
da **el mismo día** del plazo: va «a elegir» (decisión de la 131). 10 puntos por ejercicio.

**El ★ de ortografía**: `['ortografia-letras', 3]` ¿g o j? Y la diéresis, de la fila «U8 · 2» de `comun/CALENDARIO-CURSO-2026-27.md`
(la puso la tarea 03 de la U8; coincide con la tabla de `salidas/196-publicar-ortografia-4/ENTREGA.md`); el bloque `ortografia-letras`
(id 65) sigue con `disponible: true`.

**El repaso** sale del examen 2 (sus cuatro preguntas de repaso): U8-1C-08 (el ángulo que falta en un triángulo), U8-1C-11 (la longitud
de la circunferencia: solo la trabaja `errores8`, que se publica con el paquete 3), U5-2C-01 (decimal por natural) y U7-4C-09 (sumar y
restar medidas en unidades distintas: ninguna práctica; lo más cercano, `['unidades', 1]`).

### Plan A (las dos publicadas y el paquete 1 publicado): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-letras', 3]` ¿g o j? | — (ortografía) |
| ★ | `['unidades-superficie', 1]` ¿Por cuánto se multiplica? | U8-2C-02 (5) |
| ★ | `['unidades-superficie', 2]` Cambia de unidad | U8-2C-02 (5) |
| ★ | `['unidades-superficie', 3]` La hectárea | U8-2C-03 (5) |
| ★ | `['unidades-superficie', 4]` ¿Cuál es mayor? | U8-2C-02, U8-2C-03 (5) |
| ★ | `['angulo-que-falta', 2]` En el triángulo | U8-1C-08 (repaso de la prueba 2) |
| ★ | `['multiplica-divide-decimales', 1]` Coloca la coma | U5-2C-01 (repaso) |
| ★ | `['unidades', 1]` Longitud | U7-4C-04, cerca de U7-4C-09 (repaso) |
| elegir | `['perimetro-o-area', 1]` ¿Qué te piden? · `['perimetro-o-area', 2]` Elige la respuesta · `['perimetro-o-area', 3]` (tras la reabierta, «Calcula lo que piden») | U8-2A-03 (6) |
| elegir | `['clasifica-angulo', 1]` · `['angulo-que-falta', 1]` | U8-1C-04, U8-1C-07 (repaso del paquete 1) |

### Planes B (si el mar 4-5 falta alguna)

- **Sin `perimetro-o-area`**: a elegir, solo los dos del paquete 1 (o `['angulo-que-falta', 3]`, si hace falta un tercero).
- **Sin `unidades-superficie`**: sus cuatro ★ pasan a `['angulo-que-falta', 1]`, `['angulo-que-falta', 3]`, `['clasifica-angulo', 1]` y
  `['perimetro-o-area', 2]` (este, de la sesión 6, solo si Juan Luis acepta un ★ del mismo día; si no, la tarea se queda en 90 puntos).
- **Sin el paquete 1** (`angulo-que-falta`, `clasifica-angulo`): el ★ de `['angulo-que-falta', 2]` pasa a `['unidades', 2]` Masa y capacidad
  (repaso de la U7), y a elegir queda solo `perimetro-o-area`.
- **Sin ninguna de la U8**: ortografía y los dos de repaso de otras unidades (30 puntos), o mover la tarea. Lo decide Juan Luis en la 277.

## Propuestas (para la coordinadora)

1. **Las tres del paquete 1 no tienen publicador** (cerraron sus reabiertas el 10-12): o una tarea corta de publicación (repetir los
   barridos y los clics de lo reabierto y cotejar `leelo8` contra las hojas 2-4, el examen 2 y el final A, que ya existen), o que la
   ficha 273 las incluya, junto con las dos de esta tarea en cuanto cierren sus reabiertas. Hoy el tablón dice «sin publicador».
2. **Las fichas 273-276 deberían decir que la reserva de sus prácticas probablemente está vacía** (se escribieron antes que su hoja y su
   examen) y que la publicación la calcula y la deja en `hechos/notas/`, como aquí. La 273 tiene además el «10,000» con coma en la
   introducción en inglés de `pitagoras-figura` (`textos.js`, l. 70): que lo mire.
3. **`multiplica-divide-decimales`, ej. 1**: el `detalle` dice «Producto y ×/: 0,1; 0,01; 0,001», con `×`, que la notación del curso
   no usa. Es de la U5 (publicada): una línea para quien toque esa práctica.
4. **La 282 está RELEVABLE desde el 11-12 17:52Z** (sin terminada ni cierre en su reclamo).

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/unidades-superficie/?probar=1&ejercicio=3&idioma=en (la introducción: «10,000») y
http://localhost:8080/practicas/perimetro-o-area/?probar=1&ejercicio=2 (hasta que salga una mesa o una baldosa; elegir el número bueno
con la unidad cambiada: «… un perímetro es una longitud (m)»).
