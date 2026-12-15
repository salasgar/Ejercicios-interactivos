# ENTREGA tarea 273 · Revisión y publicación del paquete 3 de la unidad 8

Sesión `s-20261215T232705-a4e03ac0` (15-16-12-2026, desde las 23:27 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Qué se publicó

**Ninguna de las tres.** Se revisaron enteras y las tres se reabren, con lo exacto en su fichero:

| Práctica | Resultado |
|---|---|
| `hipotenusa-o-cateto` (262, id 107) | **Reabierta** (`hechos/reabiertas/262--s-20261215T232705-a4e03ac0-revision.md`): barrido y clics limpios; falla la reserva (vacía; con todo el papel apartado no genera) y una mayúscula tras los dos puntos en el ej. 3. MEDIO |
| `pitagoras-figura` (263, id 108) | **Reabierta** (`…/263--…-revision.md`): barrido y clics limpios; falla la reserva (igual), «10,000» y «6 400» en la introducción del ej. 3 y el contexto «tablero» de 20-100 cm (el acta dice 60-200). MEDIO |
| `errores8` (269, id 114) | **Reabierta** (`…/269--…-revision.md`): **el filtro por fecha no funciona en la app** (la base pasa `sesion` donde el generador espera la fecha: siempre paquete 6; visto en el navegador con el 26-4) y **la figura de Pitágoras con contexto contradice el enunciado** (el poste de 2,5 m dibujado como el lado de 6 m); y la reserva. MEDIO, ~1 h |

**La reserva de Pitágoras no tiene arreglo sin una decisión de Juan Luis**: la hoja 3, el examen 3 (todas sus variantes) y el final A
usan casi todas las 54 ternas del acta, y apartarlas deja las prácticas sin ejercicios. Recuentos, método y tres opciones (recomendada: el
caso es el triángulo **con su contexto**) en `hechos/notas/s-20261215T232705-a4e03ac0-cotejo-pitagoras-u8.md`; la pregunta está en su
lista de decisiones del lanzador (`~/.claude/lanzador/estado/correo-pendientes.md`, «Decisiones y preguntas», 16-12).

`catalogo.js` no se ha tocado. Commit **bfdd31cf**: `docs/practicas-unidad8.md` (la línea «**Publicadas** (a 2026-12-16): ninguna», lo
aprendido en §3 y las filas 107, 108 y 114 de §6). `npm test`: 3357/3357. GitHub Pages en verde antes de empezar (último run
`success`; el del cierre de la 283 estaba en curso). La portada no enseña la U8 hasta el lun 26-4-2027.

**Quién las publica**: la siguiente publicación de la cadena (274) con las suyas, en cuanto cierren las reabiertas; hay tiempo (plazo de
esta tarea semanal: jue 6-5-2027). Siguen sin publicar también las tres del paquete 1 y las dos del paquete 2 (cerradas sus reabiertas;
falta volver a revisarlas): ver «Propuestas».

## Cómo se revisó

Sobre una copia de HEAD 1c767ca5 en /tmp/s273 (servida en el puerto 8473, libre; con `globalThis.__item = actual.item` en el `base.js`
de la copia). Scripts fuera del repo.

- **Barridos de 20 000 ítems por ejercicio** con semilla fija (60 000 + 80 000 + 3 × 60 000 de `errores8` a las fechas 26-4, 10-5 y
  31-5), generando como la base (`declaracionDe`) y con comprobaciones propias en **aritmética exacta (BigInt)**: las ternas del acta y
  Pitágoras exacto; el resultado por un segundo camino; en `errores8`, **cada línea de cuenta** de cada columna con un evaluador de
  fracciones propio (las de las rutas buenas, todas; las de las malas, todas menos la falsa; la corregida); una sola buena y opciones
  distintas; en el ej. 3 de `hipotenusa-o-cateto`, cada ecuación evaluada con la x sustituida (solo la buena se cumple); cotas de cada
  contexto; triángulos que no son rectángulos a 15° o más de 90° (con enteros); la figura (rótulos, la x, la marca del ángulo recto, que
  no enseña la respuesta y que su `aria-label` tampoco); variedad; notación de enunciados, opciones, feedback de cada error, «No lo sé»
  e introducciones (`×`, `÷`, `∠`, *trapezoid*, `m2`, guion como signo, cinco cifras sin espacio, coma de millares en inglés, punto
  decimal en español, cuatro cifras con espacio, `h` como hipotenusa, restos de plantilla). Resultado: limpio salvo lo de las reabiertas.
- **Clics reales** (Chrome sin ventana por CDP; Firestore bloqueado; reloj del navegador fijado en el 10-5-2027, y en el 26-4 para
  `errores8`): cada ejercicio de las tres prácticas en español y en inglés, a 375 y a 1200 px, **un acierto, un fallo y un «No lo sé»**
  (120 respuestas, todas con la tarjeta que tocaba): sin errores de JavaScript ni diálogos, nada desborda. **Capturas de cada
  ejercicio a 375 px y en ancho, miradas** (las figuras incluidas): de ahí salen el poste mal dibujado de `errores8` y el «10,000».
  (Dos cargas sin ítem, `errores8` ej. 1 en español a 375 px y ej. 3 en inglés a 1200 px, por la carga de la página; el mismo
  ejercicio salió bien en las otras tres combinaciones.)
- **Cotejo con el papel**: el de Pitágoras, contra todo el papel de la U8 que existe hoy (hojas 1-6 con soluciones y figuras, en
  claro; exámenes semanales 1-5, todas las variantes del TSV, y los dos finales, solo fuera del repo). **No se pudo** contra el examen
  6 (no existe). Los demás tipos de `errores8` (ángulos, rectángulos, triángulos, circunferencia, superficie) **no se han cotejado**: lo
  hace quien la publique.

## Recuentos del cotejo (nunca los casos del examen)

20 000 ítems por ejercicio, semilla fija, **sin reserva** (las tres la tienen vacía), criterio conservador (detalle en la nota):

| Práctica | De la hoja | De examen (semanales y finales) |
|---|---|---|
| `hipotenusa-o-cateto` ej. 1 / 2 / 3 | 11 070 / 14 773 / 16 309 | 12 840 / 16 377 / 15 924 |
| `pitagoras-figura` ej. 1 / 2 / 3 / 4 | 16 381 / 15 979 / 17 507 / 16 728 | 16 209 / 17 315 / 17 507 / 17 381 |
| `errores8` ej. 1 / 2 / 3 (solo Pitágoras, ~4700 por ejercicio) | 3238 / 3190 / 3273 | 2836 / 2789 / 2794 |

Con todo lo del papel apartado: `hipotenusa-o-cateto` y `pitagoras-figura` no generan; `errores8` se queda en 10 casos de Pitágoras.

## Propuesta de la tarea semanal 3 (para Juan Luis; no está creada: la monta la 277 en el panel y la programa en Classroom la tarea 50 del reparto de la U8)

`U8 · 3 · Teorema de Pitágoras` / `U8 · 3 · Pythagoras’ theorem` (el nombre lo decide Juan Luis en la 277) · `unidad: 8` ·
`desde: '2027-05-10'` · `hasta: '2027-05-13'` (sale el **lun 10-5 a las 8:00**, entrega el **jue 13-5 a las 23:59**; el **final A es el
vie 14-5**: es la tarea de repaso del bloque A). Sesiones: 8 lun 10-5 (catetos e hipotenusa, la hipotenusa, decimales de una terna, ¿es
rectángulo?) y 9 mar 11-5 (el cateto, Pitágoras en figuras, problemas); la 10 (jue 13-5) es repaso, así que nada va «a elegir» por ser
del mismo día. 10 puntos por ejercicio.

**El ★ de ortografía**: `['ortografia-letras', 4]` Otras letras: ll, y, rr, c, z, x…, de la fila «U8 · 3» de
`comun/CALENDARIO-CURSO-2026-27.md` (la puso la tarea 03 de la U8); el bloque `ortografia-letras` (id 65) sigue con `disponible: true` y
6 ejercicios.

**El repaso** sale del examen 3 (sus preguntas de repaso): U8-2A-03 (perímetro o área), U8-2C-02 (unidades de superficie), U8-1C-06
(complementario y suplementario), U8-1A-01, U8-2C-11 y U8-2C-12 (sin práctica: papel), U5-2C-13 (cuadrado y cubo de un decimal) y
U1-3A-12.

### Plan A (las tres de este paquete publicadas, y los paquetes 1 y 2): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-letras', 4]` Otras letras | — (ortografía) |
| ★ | `['hipotenusa-o-cateto', 1]` Señala la hipotenusa | U8-3C-01 (8) |
| ★ | `['hipotenusa-o-cateto', 2]` ¿Se suma o se resta? | U8-3A-03 (9) |
| ★ | `['pitagoras-figura', 1]` La hipotenusa | U8-3C-02, U8-3C-03 (8) |
| ★ | `['pitagoras-figura', 2]` Un cateto | U8-3C-06 (9) |
| ★ | `['pitagoras-figura', 3]` La diagonal del rectángulo | U8-3C-07 (9) |
| ★ | `['perimetro-o-area', 2]` Elige la respuesta | U8-2A-03 (repaso del examen 3) |
| ★ | `['unidades-superficie', 2]` Cambia de unidad | U8-2C-02 (repaso del examen 3) |
| elegir | `['hipotenusa-o-cateto', 3]` Elige el planteamiento · `['pitagoras-figura', 4]` Mezclados | U8-3A-03, U8-3C-02/06/07 |
| elegir | `['errores8', 2]` ¿Qué error es? · `['errores8', 3]` Corrígelo · `['angulo-que-falta', 3]` En línea recta | repaso del bloque A; U8-1C-06 |

`['errores8', 1]` no va (dos preguntas por ítem: está en `VARIOS_PASOS` y pendiente de Juan Luis).

### Planes B (si el lun 10-5 falta alguna)

- **Sin `errores8`**: a elegir, solo `['angulo-que-falta', 3]` (o `['clasifica-angulo', 2]` si hace falta un segundo).
- **Sin `pitagoras-figura`**: sus tres ★ pasan a `['hipotenusa-o-cateto', 3]`, `['angulo-que-falta', 2]` y `['unidades-superficie', 3]`; a
  elegir, `['perimetro-o-area', 1]`. El cálculo con Pitágoras, solo en la hoja 3.
- **Sin las dos de Pitágoras**: la tarea es de repaso del bloque A (`angulo-que-falta` 1-3, `clasifica-angulo` 2, `unidades-superficie`
  3 y `perimetro-o-area` 1, con la ortografía); Pitágoras, solo en papel. Lo decide Juan Luis en la 277.
- **Sin el paquete 2** (`unidades-superficie`, `perimetro-o-area`): sus dos ★ pasan a `['angulo-que-falta', 1]` y `['clasifica-angulo', 1]`.

## Propuestas (para la coordinadora)

1. **La reserva de Pitágoras**: decisión de Juan Luis (nota del cotejo). Hasta entonces las reabiertas 262 y 263 solo pueden arreglar lo
   demás; la 269, el filtro por fecha y la figura.
2. **Siete prácticas de la U8 esperan revisión** (paquetes 1 y 2, reabiertas cerradas el 10-12 y el 14-12). Ninguna ficha de publicación
   (274-276) las nombra en «Ficheros que toca»: o se dice en la 274 que las incluye, o una tarea corta de publicación de los paquetes 1-2
   (repetir barridos y clics de lo reabierto y cotejar contra el papel que exista). Plazo del paquete 1: mié 21-4-2027.
3. **Toda práctica que filtre por fecha** (las «de toda la unidad»): un test que la genere como la base (`declaracionDe`, con un objeto
   `sesion`) con el reloj fijado. `leelo7` y `leelo8` no tienen el fallo (leen `sesion.fecha`) y `errores7` no filtra por fecha; conviene
   pedirlo en las fichas futuras.
4. El reclamo `hechos/reclamos/269--s-20261209T015622-4dfff604.md` sigue sin versionar en el árbol (caducado el 9-12, relevado por
   s-20261210T073843-711d0c85): no es de esta sesión y no se ha tocado; lo puede comitear la coordinadora.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/errores8/?probar=1&ejercicio=2 : con el reloj de hoy (antes del 26-4) deberían salir
solo ángulos y circunferencia, y salen áreas y Pitágoras. Y http://localhost:8080/practicas/pitagoras-figura/?probar=1&ejercicio=3&idioma=en
(la introducción: «6,400 + 3,600 = 10,000»).
