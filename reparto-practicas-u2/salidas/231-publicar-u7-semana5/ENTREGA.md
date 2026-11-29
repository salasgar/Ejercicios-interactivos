# ENTREGA tarea 231 · Revisión y publicación del paquete 5 de la unidad 7 — PRIMERA PASADA (PARCIAL)

Sesión `s-20261129T194601-24dc7a9d` (29-11-2026, desde las 19:46 UTC), lanzada por el lanzador automático, sin nadie delante.

**Precondiciones, comprobadas en `hechos/`**: 224 y 225 LISTAS (las dos del 19-11; `errores7` la tocaron después la 238 y la 244); 230 LISTA
(19:34Z, paquete 4 publicado); en el reparto de la U7, la hoja 5 (tarea 11), el tipo test 5 (26), el examen final (29) y el modelo 2 (31),
cerrados. `leelo7` ya la publicó la 227. Pages en verde antes de empezar.

## Qué se publicó

**Nada.** Ni `catalogo.js` ni `docs/practicas-unidad7.md` cambian en esta pasada: las dos prácticas del paquete se escribieron el 19-11,
antes del acta de la 02 de la U7 (23-11) y antes del papel, y ninguna pasa todavía.

| Práctica | Resultado | Reabierta |
|---|---|---|
| `problemas-proporcion` (224) | **No se publica.** Le faltan dos de las tres nucleares del paquete 5 (la velocidad, U7-5A-01 y 5C-01, y la casilla «inversa» de U7-5A-04) y el cambio de moneda; en «¿Tiene sentido?», con escalas, «la cuenta está mal» y «la unidad está mal» valen las dos (5,5 % de los ítems); en «¿Qué tipo?», la casilla «directa (sin porcentajes ni escalas)» también vale para un reparto; ofertas poco creíbles (5,35 €/kg frente a 1,30 €/kg); reserva vacía | `hechos/reabiertas/224--s-20261129T194601-24dc7a9d-revision.md` (MEDIO, ~1 h 15 min; vuelve a 5 ejercicios: `nEjercicios` 3 → 5 y el total de la U7 59 → 61, en el mismo commit) |
| `errores7` (225) | **No se publica, solo por la reserva**: saca casos de las hojas y de los exámenes de la U7 (31, 29 y 29 casos distintos). Todo lo demás, bien | `hechos/reabiertas/225--s-20261129T194601-24dc7a9d-revision.md` (MEDIO, ~20 min; la lista, calculada y simulada) |

Y el repaso: **diez prácticas ya publicadas** de los paquetes 1-4 sacan casos del tipo test 5, de los finales o de la parte de repaso de la
hoja 5, que se escribieron después de ellas. **Siguen publicadas** (la U7 no sale en la portada hasta el lun 1-3), cada una con su reabierta
de pegar una reserva ya calculada (MEDIO, ~15 min; plazo, antes del lun 1-3): 212 `razones`, 214 `regla-de-tres`, 215 `inversa`, 216
`directa-o-inversa`, 217 `repartos`, 218 `tres-escrituras`, 219 `tanto-por-ciento`, 220 `que-porcentaje`, 221 `descuentos` y 222 `escalas`
(esta, con otra reabierta abierta de la 230). Y `leelo7` (226), publicada, con una reabierta que no la retira: no tiene nada del vocabulario
del paquete 5 (U7-5B-01).

Las listas de reserva, **simuladas (dan 0)**: `hechos/notas/s-20261129T194601-24dc7a9d-reserva-errores7.md` y
`hechos/notas/s-20261129T194601-24dc7a9d-reserva-repaso5.md` (las hojas en claro; los exámenes, solo huellas).

**Siguiente**: cuando cierren la 224 y la 225, **una segunda pasada de la 231** (ALTO) repite barrido, cotejo y clics de las dos, las publica,
escribe el paquete 5 y «Publicadas» en `docs/practicas-unidad7.md` y comprueba que las diez del repaso hayan pegado su reserva. Después de la
231 no hay otra publicación de la unidad.

## Cómo se revisó (copia de HEAD ff327f7 en /tmp/pu2-231-24dc/arbol, con el parche de `window.__item` solo en la copia)

- **Barrido de `errores7`** (`barrido-e7.mjs`, 20 000 ítems por ejercicio, semillas 231001-231003): regla de oro (en el ej. 1, cada pregunta
  con el nombre bueno una vez y dos de otro tipo; en el ej. 2, cuatro nombres distintos y ninguno de su clase que dé el mismo resultado malo;
  en el ej. 3, la buena se acepta con y sin unidad en los dos idiomas), textos (enunciados, columnas, explicaciones del «No lo sé» y porqués con
  lo que escribe el alumno), variedad y cotejo.
- **`problemas-proporcion`**: muestras leídas a mano en los dos idiomas (`muestra-pp.mjs`) y un barrido del ej. «¿Tiene sentido?» por motivo
  (`sentido-escala.mjs`). No hizo falta más: no se puede publicar sin los ejercicios del acta, y la segunda pasada barrerá la versión nueva.
- **Clics** (`clics.mjs`, fecha del navegador lun 19-4-2027): **24/24** (las dos prácticas, es/en, 375/1200 px, un acierto y un fallo por
  ejercicio; en el ej. 1 de `errores7`, marcando la línea mala de cada columna mala y contestando las preguntas). Sin errores de JavaScript
  ni desbordes. Capturas a 375 px leídas a mano.
- **Cotejo con el papel, por valor**: para `errores7`, todo el papel de la U7 normalizado como lo normaliza la práctica (`papel-e7-PRIVADO.mjs`:
  hojas 1-5 y exámenes 1-4 con las listas de la 227-230, y a mano el repaso de los exámenes 2 y 3, la hoja 5, el tipo test 5 y los tres
  finales; el adaptado-A y la versión dislexia llevan los números del modelo 1). Para el repaso, cada caso del tipo test 5, de los finales y
  de la hoja 5 en el formato de `huellasDe` de cada práctica publicada, con variantes de unidad (`cotejo-repaso5.mjs`; 200 000 ítems por
  ejercicio en los paquetes 1 y 2 y 20 000 en el 3 y el 4).

## Recuentos (ítems con un caso del papel; nunca los casos del examen)

| Práctica · ejercicio | Hojas | Exámenes |
|---|---|---|
| `errores7` ej. 1 · 2 · 3 (de 20 000) | 549 · 803 · 855 | 267 · 523 · 456 |

Con la reserva simulada (128 huellas de las hojas y 242 de los exámenes): **0 · 0 · 0**, con la variedad en el 0,05 %, 0,33 % y 0,33 %.

**El repaso contra lo publicado** (tipo test 5, finales y hoja 5 juntos; sin la reserva nueva):

| Práctica | Ítems con un caso del papel, por ejercicio |
|---|---|
| `razones` (de 200 000) | ej. 1, 49 047 · ej. 2, 332 · ej. 4, 216 |
| `regla-de-tres` (de 200 000) | ej. 1, 65 · ej. 3, 16 · ej. 4, 25 |
| `inversa` (de 200 000) | ej. 1, 5490 · ej. 2, 12 720 · ej. 3, 891 · ej. 4, 366 |
| `directa-o-inversa` (de 200 000) | ej. 2, 2839 · ej. 3, 798 |
| `repartos` (de 200 000) | ej. 1, 1699 · ej. 2, 1607 · ej. 3, 1886 · ej. 4, 1914 |
| `tabla-proporcional` | 0 |
| `tres-escrituras` (de 20 000) | ej. 2, 758 |
| `tanto-por-ciento` (de 20 000) | ej. 1, 825 · ej. 2, 135 · ej. 3, 89 · ej. 4, 718 |
| `que-porcentaje` (de 20 000) | ej. 1, 2141 · ej. 2, 2052 · ej. 3, 761 · ej. 4, 741 |
| `descuentos` (de 20 000) | ej. 1, 38 · ej. 2, 18 · ej. 3, 450 · ej. 4, 165 |
| `escalas` (de 20 000) | ej. 1, 281 · ej. 2, 310 · ej. 3, 313 |

Con las reservas simuladas, **0 en los 42 ejercicios** (dos vueltas: la primera reserva destapa casos que antes no salían) y la variedad,
por debajo del 2,5 %. `unidades` no se cotejó: el papel del paquete 5 solo trae horas «y media» y «y cuarto», que la 230 y la 223 dejaron a
propósito (son la tabla del «Recuerda» de la hoja 4). `leelo7`, contra la pregunta 9 del tipo test 5: no comparte ninguna frase (no tiene
nada del paquete 5).

## Lo que está bien

- **`errores7`**: regla de oro, 0 fallos; textos, 0 avisos en los dos idiomas; variedad, 0,06 %, 0,34 % y 0,34 %; los nombres de los errores,
  distintos y uno solo verdadero; las columnas, legibles a 375 px; el fallo de cuenta, bien explicado. Ninguno de los errores es de
  superficie (el acta la mandó a la U8). Menor: en inglés, el «€» del campo del ej. 3 va detrás (`100.00 €`).
- **`problemas-proporcion`**: lo que ya existe se ve bien en el navegador; la mejor oferta, exacta al céntimo; el redondeo, bien explicado.

## Hallazgos para Juan Luis y la coordinadora

1. **Las prácticas escritas antes del acta y del papel necesitan dos pasadas** (como la 159 de la U6 y la 229 y la 230 de esta unidad). Aquí,
   además, el papel acumulativo (tipo test 5 y finales) cae sobre las diez prácticas ya publicadas: por eso tantas reabiertas, todas cortas.
2. **`razones` ej. 1 pierde un cuarto de sus ítems** con la reserva (siete razones sencillas en sus dos órdenes, con el criterio de la propia
   práctica: la razón sin el total). La variedad sigue bien; si se quiere un criterio menos estricto para las razones de dos cifras pequeñas,
   lo decide la coordinadora, no una reabierta.
3. **`leelo7` no tiene el vocabulario del paquete 5** (U7-5B-01: velocidad, cambio de moneda, «value for money», interés): reabierta 226.
4. **La base** (`_comun/proporcion.js`): el contexto `premio-tres` escribe «3 €, 8 € y 9 €» sin decimales y, con c = 1, «How much do 1 kg
   cost?». Solo los usa `problemas-proporcion` (está en su reabierta); si se quiere arreglar en la base, es de la 211.

## Propuesta de la tarea semanal del paquete 5 (para Juan Luis; no está creada: la monta la 232 en el panel y la programa en Classroom la tarea 40 del reparto de la U7)

`U7 · 5 · Problemas de toda la unidad` / `U7 · 5 · Mixed problems` (el nombre lo decide Juan Luis en la 232) · `unidad: 7` ·
`desde: '2027-04-19'` · `hasta: '2027-04-22'` (sale el **lun 19-4 a las 8:00**; entrega el **jue 22-4 a las 23:59**, la víspera del examen
final del vie 23-4). Sesiones (inventario): 20 lun 19-4 (velocidad, moneda, ofertas, tique, interés), 21 mar 20-4 (elegir el método,
varios pasos, interpretar la solución), 22 jue 22-4 (repaso, nada nuevo: todo puede ser ★). 10 puntos por ejercicio.

**El ★ de ortografía**: `['ortografia-palabras', 1]` ¿Junto o separado?, de la fila «U7 · 5» de `comun/CALENDARIO-CURSO-2026-27.md` («lun 19-4»;
la puso la tarea 03 de la U7). El bloque `ortografia-palabras` (id 67) sigue con `disponible: true`. No se corre nada: la U7 tiene cinco
filas, una por paquete, como las cinco tareas del acta (punto u).

Los ejercicios de `problemas-proporcion` llevan la numeración que pide su reabierta: 1 ¿Qué tipo?, 2 Velocidad, 3 Moneda, 4 La mejor oferta,
5 ¿Tiene sentido? Si la reabierta los ordena de otra forma, la segunda pasada lo corrige aquí.

### Plan A (con las dos publicadas): 8 ★ + 2 a elegir = 100 puntos

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-palabras', 1]` ¿Junto o separado? | — (ortografía) |
| ★ | `['problemas-proporcion', 1]` ¿Qué tipo de problema es? | U7-5A-04 (21) |
| ★ | `['problemas-proporcion', 2]` Velocidad | U7-5A-01, 5C-01 (20) |
| ★ | `['problemas-proporcion', 4]` La mejor oferta | U7-5A-03 (20) |
| ★ | `['problemas-proporcion', 5]` ¿Tiene sentido la respuesta? | U7-5A-06 (21) |
| ★ | `['errores7', 1]` ¿Dónde está el error? | toda la unidad (repaso para el final) |
| ★ | `['unidades', 3]` Horas y minutos | U7-4C-10 (18; «a elegir» en la del 12-4) |
| ★ | `['escalas', 4]` ¿Qué escala le va? | U7-4C-01, 4C-02 (16; «a elegir» en la del 12-4) |
| elegir | `['problemas-proporcion', 3]` Cambio de moneda | U7-5A-02 (20; no va en el final) |
| elegir | `['errores7', 2]` ¿Qué error es? · `['errores7', 3]` Corrígelo | toda la unidad |
| elegir | repaso para el final: `['inversa', 3]` Problemas · `['repartos', 2]` Reparte · `['que-porcentaje', 2]` ¿De cuánto? · `['descuentos', 1]` En dos pasos | U7-2A-01, 2C-04, 3C-07, 3A-05 |

Los ★ de contenido cubren las tres nucleares del paquete 5 (U7-5A-01, 5A-04 y 5C-01) y lo que la tarea del 12-4 dejó «a elegir» (el tiempo y la
escala sensata), más un `errores7` de toda la unidad, como pide la ficha.

### Planes B y C (si alguna no llega publicada al jue 15-4)

- **Sin `problemas-proporcion`**: sus cuatro ★ pasan a `['errores7', 3]`, `['inversa', 3]`, `['repartos', 2]` y `['que-porcentaje', 4]`; «a elegir»,
  `['errores7', 2]`, `['descuentos', 1]`, `['regla-de-tres', 3]` y `['tanto-por-ciento', 4]`. La velocidad y elegir el método quedan solo en la
  hoja 5 y en clase: decírselo a los alumnos en la tarea.
- **Sin `errores7`**: su ★ pasa a `['inversa', 3]`; «a elegir», `['problemas-proporcion', 3]`, `['repartos', 2]`, `['que-porcentaje', 4]` y
  `['descuentos', 1]`.
- **Plan C, sin ninguna**: ★ ortografía, `['unidades', 3]`, `['unidades', 4]`, `['escalas', 4]`, `['inversa', 3]`, `['repartos', 2]`,
  `['que-porcentaje', 4]` y `['descuentos', 1]`; «a elegir», `['regla-de-tres', 3]`, `['tanto-por-ciento', 4]`, `['directa-o-inversa', 3]` y
  `['razones', 4]`. Todo repaso: avisarlo en la tarea.

## Qué queda sin publicar de la unidad

`problemas-proporcion` y `errores7`, hasta la segunda pasada de esta tarea. Todo lo demás de la U7 (trece prácticas) está publicado; diez
con una reabierta corta de reserva y `leelo7` con la del vocabulario del paquete 5, ninguna de las cuales las retira.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/problemas-proporcion/?probar=1&idioma=es (ej. 3, un ítem de escala con «La cuenta está
mal»: la explicación dice «Falta cambiar de unidad»). Los guiones de la revisión, en /tmp/pu2-231-24dc (se pierden al reiniciar el Mac;
`papel-e7-PRIVADO.mjs` lleva casos de examen en claro y no sale de /tmp).
