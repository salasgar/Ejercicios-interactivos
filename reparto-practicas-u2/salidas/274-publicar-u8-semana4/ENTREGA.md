# ENTREGA tarea 274 · Revisión y publicación del paquete 4 de la unidad 8

Sesión `s-20261215T235652-92b712f4` (16-12-2026, desde las 23:56 UTC del 15; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Qué se publicó

**Ninguna de las dos.** Se revisaron enteras y las dos se reabren, con lo exacto en su fichero:

| Práctica | Resultado |
|---|---|
| `nombra-poligono` (264, id 109) | **Reabierta** (`hechos/reabiertas/264--s-20261215T235652-92b712f4-revision.md`): barrido, clics y cotejo limpios; falla el inglés del feedback («a octagon», «You picked octagon: A octagon…») y un feedback del ej. 1 sin artículo en español. No necesita reserva. MEDIO, ~30 min |
| `nombre-mas-preciso` (265, id 110) | **Reabierta** (`…/265--…-revision.md`): un feedback falso del romboide («no tiene lados iguales»), formas del papel en los ej. 1 y 4 (reserva calculada y probada en la nota del cotejo), el ejemplo de la introducción es el rombo de la hoja 4, «Paralelogramo» se parte a 375 px y «Le falta cuatro…». MEDIO, ~45 min |

`catalogo.js` no se ha tocado. Commit **7df99da9**: `docs/practicas-unidad8.md` (la línea «**Publicadas** (a 2026-12-16): ninguna» con
el paquete 4, lo aprendido en §3 y las filas 109 y 110 de §6). `npm test`: 3357/3357. GitHub Pages en verde antes de empezar (los dos
últimos runs `success`; el del reclamo de esta tarea, en curso). La portada no enseña la U8 hasta el lun 26-4-2027.

**Quién las publica**: la publicación siguiente de la cadena (275) con las suyas, en cuanto cierren las reabiertas; hay tiempo (la tarea
semanal sale el lun 17-5-2027). Ver «Propuestas»: ya son diez las prácticas de la U8 reabiertas y sin volver a revisar.

## Cómo se revisó

Sobre una copia de HEAD 66ba6051 en /tmp/s274 (servida en el puerto 8474, libre; con `globalThis.__item = actual.item` en el `base.js`
de la copia). Scripts fuera del repo.

- **Barridos de 20 000 ítems por ejercicio** (7 ejercicios, 140 000 ítems) con semilla fija, generando como la base (`declaracionDe`):
  en `nombra-poligono`, cuatro nombres distintos y una buena, la figura con n lados y cóncava cuando toca, el texto alternativo sin
  nombre ni número, una sola figura con n lados en el ej. 3; en `nombre-mas-preciso`, la clase de `clasesCuadrilatero` sobre los
  vértices exactos igual a la del ítem, el texto alternativo sin ninguna clase y la figura sin medidas; variedad (máximos: 6,4 %,
  4,4 %, 0,0 %; 4,4 %, 8,6 %, 3,3 %, 4,4 %). Notación de enunciados, explicaciones, el feedback de **cada** opción falsa (y de 0 a 20
  escrito en el ej. 2 de `nombra-poligono`; de siete selecciones en el ej. 4 de `nombre-mas-preciso`), las 36 frases del ej. 3 con las
  dos respuestas y las introducciones: ×, ÷, ∠, *trapezoid*, `m2`, guion como signo, cinco cifras sin espacio, dobles espacios,
  restos de plantilla, «a» delante de vocal, mayúscula tras los dos puntos. Lo que salió está en las reabiertas.
- **Clics reales** (Chrome sin ventana por CDP; Firestore bloqueado; reloj del navegador en el 17-5-2027): cada ejercicio de las dos
  prácticas en español y en inglés, a 375 y a 1200 px, **un acierto, un fallo y un «No lo sé»** (84 respuestas, todas con la tarjeta
  que tocaba): sin errores de JavaScript ni diálogos, nada desborda. **Capturas de cada ejercicio a 375 px y en ancho, miradas**
  (figuras, marcas, lados numerados, botones): de ahí sale «Paralelogram / o». (Una carga sin ítem, `nombre-mas-preciso` ej. 1 en
  español a 375 px, por la carga de la página; repetida, bien.)
- **Cotejo con el papel**: la hoja 4 (con soluciones y figuras, en claro), el examen 4 (las cuatro variantes), su cuestionario, el
  repaso del nombre más preciso del examen 5 y las cuatro versiones del final B, estos solo fuera del repo. Las hojas 1-3 y 6 tienen
  rombos, rectángulos y polígonos, pero para otra pregunta (área, Pitágoras, ejes): no son el mismo caso. Criterio, recuentos, método y la lista de reserva de `nombre-mas-preciso`:
  `hechos/notas/s-20261215T235652-92b712f4-cotejo-u8-paquete4.md`. No se pudo contra el examen 6 (no existe). **El examen 5 no está cerrado** (tarea 28 del reparto de la U8, con
  reclamo del 15-12 y sin terminada): si su repaso del nombre más preciso cambia al cerrarla, la reabierta 265 o la 275 rehacen esa
  parte de la lista (método en la nota).

## El criterio del cotejo (decidido aquí; no hace falta que Juan Luis haga nada)

En estas dos prácticas la respuesta es el nombre de una forma y las figuras no llevan medidas: **el caso es la forma dibujada**, y dos
figuras semejantes (giradas o reflejadas) son la misma. **Lo que no tiene ningún dato libre no es un caso, es el contenido**: el
polígono regular de n lados, el cuadrado, «¿cuántos lados tiene un heptágono?» y las definiciones; apartarlos dejaría las prácticas sin
la destreza, y el propio papel los repite entre la hoja y el examen. No decide nada de Pitágoras (la pregunta abierta de la 273: allí los
números se ven).

## Recuentos del cotejo (nunca los casos del examen)

20 000 ítems por ejercicio, semilla fija, **sin reserva** (las dos la tienen vacía):

| Práctica · ejercicio | Por la forma: de la hoja | Por la forma: de examen (exámenes 4 y 5, cuestionario y final B) |
|---|---|---|
| `nombra-poligono` 1 / 3 (con figura) | 0 / 0 | 0 / 0 |
| `nombre-mas-preciso` 1 / 4 (con figura) | 1217 / 1188 | 2313 / 2259 |
| los ejercicios sin figura (`nombra-poligono` 2; `nombre-mas-preciso` 2 y 3) | contenido: no se apartan | contenido: no se apartan |

Con la lista de la nota puesta, `nombre-mas-preciso` 1 y 4: 0 y 0, con 90 figuras y la más frecuente en el 4,6 %.

**Para que Juan Luis lo sepa** (no bloquea nada): el ej. 2 de `nombra-poligono` («¿Cuántos lados tiene un …?») pregunta exactamente lo
mismo que algunas preguntas del examen 4 y del cuestionario. Por el criterio de arriba es vocabulario y se queda. Si él prefiere que la
app no lo pregunte la semana de la prueba, basta con no ponerlo en la tarea: en el plan A, su ★ pasa a `['angulo-que-falta', 2]`.

## Propuesta de la tarea semanal 4 (para Juan Luis; no está creada: la monta la 277 en el panel y la programa en Classroom la tarea 50 del reparto de la U8)

`U8 · 4 · Polígonos y cuadriláteros` / `U8 · 4 · Polygons and quadrilaterals` (el nombre lo decide Juan Luis en la 277) · `unidad: 8` ·
`desde: '2027-05-17'` · `hasta: '2027-05-20'` (sale el **lun 17-5 a las 8:00**, entrega el **jue 20-5 a las 23:59**; la **prueba 4 es el
vie 21-5**). Sesiones: 12 lun 17-5 (polígonos: nombres, diagonales, cóncavos y convexos, regulares), 13 mar 18-5 (triángulos) y 14 jue
20-5 (cuadriláteros, el nombre más preciso). **La 14 se da el mismo día del plazo**: lo de `nombre-mas-preciso` va «a elegir» (decisión de
la 131). 10 puntos por ejercicio, 8 ★ + 2 a elegir = 100.

**El ★ de ortografía**: `['ortografia-puntuacion', 2]` El punto y la coma, de la fila «U8 · 4» de `comun/CALENDARIO-CURSO-2026-27.md` (la
puso la tarea 03 de la U8); el bloque `ortografia-puntuacion` (id 66) sigue con `disponible: true`.

**El repaso** sale del examen 4 (sus preguntas de repaso): U8-3C-06 (el cateto), U8-2C-07 (área del triángulo), U5-2A-02 (problema de
dividir con decimales) y U7-4A-02 (problemas de escala).

### Plan A (las dos de este paquete publicadas, y los paquetes 1-3): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-puntuacion', 2]` El punto y la coma | — (ortografía) |
| ★ | `['nombra-poligono', 1]` ¿Cómo se llama? | U8-4C-01 (12) |
| ★ | `['nombra-poligono', 2]` ¿Cuántos lados tiene? | U8-4C-01 (12) |
| ★ | `['nombra-poligono', 3]` Elige el polígono | U8-4C-01 (12) |
| ★ | `['pitagoras-figura', 2]` Un cateto | U8-3C-06 (repaso del examen 4) |
| ★ | `['errores8', 3]` Corrígelo | U8-2C-07 y el resto del bloque A (repaso) |
| ★ | `['multiplica-divide-decimales', 5]` Problemas | U5-2A-02 (repaso del examen 4) |
| ★ | `['escalas', 1]` Del plano a la realidad | U7-4A-02 (repaso del examen 4) |
| elegir | `['nombre-mas-preciso', 1]` Por sus marcas · `['nombre-mas-preciso', 4]` ¿Qué nombres le valen? | U8-4C-12 (14, el día del plazo) |
| elegir | `['nombre-mas-preciso', 2]` Por sus propiedades · `['nombre-mas-preciso', 3]` ¿Verdadero o falso? · `['angulo-que-falta', 2]` En el triángulo | U8-4C-12 (14); U8-1C-08 (repaso, enlaza con la sesión 13) |

### Planes B (si el lun 17-5 falta alguna)

- **Sin `nombre-mas-preciso`**: los dos «a elegir» pasan a `['angulo-que-falta', 2]` · `['leelo8', 1]` y `['perimetro-o-area', 2]` ·
  `['escalas', 2]`. El nombre más preciso, solo en la hoja 4.
- **Sin `nombra-poligono`**: sus tres ★ pasan a `['angulo-que-falta', 2]`, `['leelo8', 1]` (con el reloj del 17-5, `leelo8` ya da las
  palabras del paquete 4) y `['escalas', 2]`; los nombres de polígonos, solo en la hoja 4.
- **Sin `pitagoras-figura` o sin `errores8`** (siguen reabiertas, la primera esperando la decisión de Pitágoras): su ★ pasa a
  `['perimetro-o-area', 2]` o `['unidades-superficie', 2]`; y si tampoco están, a `['problemas-proporcion', 1]`.
- **Sin nada de la U8** (hoy, 16-12, las diez revisadas están reabiertas): la tarea es de repaso de unidades anteriores con lo que pide
  el examen 4 (`['multiplica-divide-decimales', 5]`, `['multiplica-divide-decimales', 7]`, `['escalas', 1]`, `['escalas', 2]`,
  `['problemas-proporcion', 1]`, `['leelo7', 1]` y la ortografía) y la geometría, solo en papel. Lo decide Juan Luis en la 277.

## Propuestas (para la coordinadora)

1. **Diez prácticas de la U8 esperan revisión y publicación**: las del paquete 1 (258, 259, 270; reabiertas cerradas el 10-12), las del
   2 (260, 261; cerradas el 14-12), las del 3 (262, 263, 269; abiertas, Pitágoras pendiente de Juan Luis) y ahora las del 4 (264, 265).
   Ninguna ficha de publicación (275, 276) las nombra en «Ficheros que toca». Propuesta (la misma de la 273, punto 2): **una tarea corta
   de publicación de lo re-cerrado** (repetir barridos y clics solo de lo reabierto, cotejar contra el papel que exista y poner
   `disponible: true`), que se pueda repetir según vayan cerrando; plazo del paquete 1: mié 21-4-2027.
2. **El criterio «la forma, y lo que no tiene datos libres es contenido»** (nota del cotejo) valdría también para `clasifica-angulo`
   (paquete 1), `elementos-circunferencia` y `que-movimiento` (paquete 5) y `cuenta-ejes` (paquete 6): figuras sin números cuya respuesta
   es un nombre o un recuento. Conviene que las publicaciones 275 y 276 lo usen igual (está en §3 de `docs/practicas-unidad8.md`).
3. Toda práctica que ponga un artículo delante de un nombre calculado en inglés: un test que vigile «a» delante de vocal en todo el
   feedback (lo pide la reabierta 264; `leelo8` y `errores8` también construyen frases con nombres).
4. El reclamo `hechos/reclamos/269--s-20261209T015622-4dfff604.md` sigue sin versionar en el árbol (caducado el 9-12, relevado): no es
   de esta sesión y no se ha tocado (ya lo dijo la 273).

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/nombra-poligono/?probar=1&ejercicio=2&idioma=en : escribe un número que no toca con un
octágono (o el 8 con otro polígono) y el feedback dice «a octagon». Y http://localhost:8080/practicas/nombre-mas-preciso/?probar=1&ejercicio=1 :
con un cuadrado, elige «Romboide»: «un romboide no tiene lados iguales…». En una ventana de 375 px, el ej. 4: «Paralelogram / o».
