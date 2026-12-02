# ENTREGA tarea 231 · Revisión y publicación del paquete 5 de la unidad 7 — CUARTA PASADA (2-12 de madrugada, LISTA)

Sesión `s-20261202T001834-18a81b72` (desde las 00:18 UTC del 2-12-2026), lanzada por el lanzador automático, sin nadie delante. Debajo, la
tercera pasada (1-12), la segunda (30-11) y la primera (29-11), que siguen valiendo en lo que esta no corrige.

**Precondiciones**: la reabierta de la 224 de la tercera pasada está cerrada (LISTA, 1-12 23:13Z, 6226bfdb). Desde la copia que revisó la
tercera pasada (928d1bb), la práctica solo cambia en `practicas/problemas-proporcion/textos.js` y su test; ni `logica.js`, ni `reserva.js`,
ni `_comun/proporcion.js`. El papel de la U7 (hojas, exámenes semanales y finales) no tiene ningún fichero posterior a su cotejo. Por eso
**el cotejo de la tercera pasada sigue valiendo** (570 casos, los 570 en la reserva; 0 ítems del papel en los cinco ejercicios) y no se ha
repetido. Revisión sobre una copia de HEAD 630848fc en `/tmp/pu2-231-18a8/arbol` (con el parche de `window.__item` solo en la copia). Pages:
la ejecución de la 250 (7d8bb36b) falló en `deploy-pages` («No artifacts named github-pages»: fallo de GitHub, no de los tests); la de la
251 (9a24d449), en curso al empezar, la vuelve a publicar.

## Qué se publicó (commit f998f1f2)

| Práctica | Resultado |
|---|---|
| `problemas-proporcion` (224) | **Publicada** (`disponible: true`), con una reabierta de redacción **que no la retira** (`hechos/reabiertas/224--s-20261202T001834-18a81b72-redaccion.md`, MEDIO, ~15 min, antes del lun 1-3) |

`docs/practicas-unidad7.md`: la fila de la práctica (sin «sin publicar»; el tiempo de `velocidad-corriendo`, de 10 a 60 min de 5 en 5, que la
fila daba de 15 en 15), «**Publicadas** (a 2026-12-02), las quince» y el párrafo del paquete 5 (tercera y cuarta pasadas).
**Con esto están publicadas las quince prácticas de la U7.** `npm test` 2976/2976.

## Cómo se revisó

- **Cuentas de la explicación del ej. 2** (`pasos2.mjs` de la tercera pasada, sobre la HEAD nueva; 20 000 ítems, semilla 231302, 57 066
  pasos en los dos idiomas, con `BigInt`): **0 fracciones en texto plano, 0 igualdades falsas leídas con la jerarquía, 0 ilegibles, 0 mal
  como bloque** (antes, 1134, 537 y —). **Pasos triviales: 0** (antes, 3575). Ítems por modo: velocidad, 4249 con las horas en decimal,
  1758 con horas enteras y 537 con los minutos; distancia, 4284, 1817 y 597; tiempo, 6758.
- **Explicaciones leídas a mano** en los dos idiomas, una por pregunta y modo (`muestra2.mjs`, `muestra3.mjs`): la frase dice lo mismo que la
  cuenta; con las horas enteras ya no habla de pasar minutos a horas; espacio duro entre número y unidad.
- **Tests**: `practicas-comun`, `practicas-problemas-proporcion*` y `practicas-no-lo-se`, 179/179; `npm test` 2976/2976 con el catálogo nuevo.
- **Clics** (CDP, fecha del navegador lun 19-4-2027): **20/20** (cinco ejercicios, es/en, 375 y 1200 px, un acierto y un fallo cada uno), sin
  errores de JavaScript ni desbordes. Los fallos del ej. 2 salieron en los tres modos (horas enteras, tiempo y, en inglés a 375 px, el modo con
  minutos: «10 · 60 : 50 = 12 km/h»); captura leída. (El primer intento dio 0 combinaciones: la espera inicial de 1,2 s no bastó con el
  Chrome recién abierto; con 4 s, bien.)

## Hallazgo (la reabierta que no retira)

En los ítems del ej. 2 que se explican con los minutos (597 de distancia y 537 de velocidad de 20 000), los mensajes de los errores
`minutos-sin-pasar` y `hora-decimal` siguen diciendo «hay que pasar los minutos a horas (dividir entre 60)», y la cuenta de debajo no pasa a
horas (en la velocidad, multiplica por 60). No es falso, por eso no la retira; pero confunde. El arreglo, solo en `textos.js` y sin cambiar
ningún ítem, está en la reabierta; cuando se cierre **no hace falta otra pasada de la 231**.

## Propuesta de la tarea semanal del lun 19-4

**Vale el plan A** de la primera pasada (abajo), sin cambios: todo lo que usa está publicado (`problemas-proporcion`, `errores7`, `unidades`,
`escalas`) y el ★ de ortografía, `['ortografia-palabras', 1]` ¿Junto o separado?, es la fila «U7 · 5 · lun 19-4» de
`comun/CALENDARIO-CURSO-2026-27.md` y su bloque (id 67) sigue con `disponible: true` (comprobado hoy). Los planes B y C ya no hacen falta.
El nombre de la tarea lo decide Juan Luis en la 232.

## Qué queda sin publicar de la unidad

Nada: las quince prácticas de la U7 están publicadas. Solo queda abierta la reabierta de redacción de `problemas-proporcion`, que no la
retira (antes del lun 1-3); las tareas de las otras catorce (211-223, 225 y 226) están LISTAS en `hechos/`.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/problemas-proporcion/?probar=1&idioma=en → ej. 2, falla uno y lee la explicación.
`node /tmp/pu2-231-18a8/pasos2.mjs` (mientras no se reinicie el Mac): los recuentos, todos en 0.

---

# ENTREGA tarea 231 · Revisión y publicación del paquete 5 de la unidad 7 — TERCERA PASADA (2-12 de madrugada, PARCIAL)

Sesión `s-20261201T225623-2b156a7c` (desde las 22:56 UTC del 1-12-2026). Debajo, la segunda pasada (30-11) y la primera (29-11), que siguen
valiendo en lo que esta no corrige.

**Precondiciones**: la 224 cerró su reabierta (LISTA, 30-11 12:13Z, 567462e). El papel de la U7 (`.tex`, `.tsv` y `.md` de hojas, exámenes
y finales) no ha cambiado desde la segunda pasada: ninguno tiene fecha posterior. Antes de empezar, la última publicación terminada de
Pages estaba en verde, y la de 928d1bb seguía en curso. Revisión sobre una copia de HEAD 928d1bb en `/tmp/pu2-231-2b15/arbol` (con el
parche de `window.__item` solo en la copia).

## Qué se publicó

**Nada. `problemas-proporcion` no se publica** (reabierta: `hechos/reabiertas/224--s-20261201T225623-2b156a7c-revision.md`, MEDIO,
~20 min). Lo impide la explicación del ej. 2 (velocidad), que cambió en 567462e y sale tanto al acertar y al fallar como en la tarjeta
del «No lo sé». Ningún fichero de código cambia: ni `catalogo.js` ni `docs/practicas-unidad7.md`.

| Fallo (20 000 ítems del ej. 2, semilla 231302) | Ítems |
|---|---|
| Fracción en texto plano («35 min = 35 : 60 = 7/12 h») | 1134 (5,7 %): 597 de distancia y 537 de velocidad |
| De esos, **igualdad falsa si se lee con la jerarquía** («1,5 : 1/6 = 9 km/h» da 0,25) | 537 (2,7 %), todos de velocidad |
| Paso trivial («1 h = 60 : 60 = 1 h»), que la 224 daba por quitado | 3575 (17,9 %) |

Parte de la culpa es de la reabierta de la segunda pasada: decía que los tiempos van de 15 en 15 min, y en `velocidad-corriendo` van de
5 en 5. El paso trivial sigue saliendo porque se comparan dos textos con espacios distintos (uno duro y otro normal). El arreglo que
propone la reabierta no cambia ningún ítem, así que **el cotejo de esta pasada seguirá valiendo** si solo se tocan `textos.js` y su test.

## Cómo se revisó

- **Tests**: `practicas-comun`, `practicas-problemas-proporcion*` y `practicas-no-lo-se`, 178/178. No detectan ninguno de los tres fallos.
  No he pasado `npm test` entero: esta tarea no cambia código.
- **Cotejo con todo el papel** (20 000 ítems por ejercicio, semillas 231101-231105): 570 casos, los 570 en la reserva; **0 de las hojas y
  0 de los exámenes en los cinco ejercicios** (en la segunda pasada, 69 en el ej. 1 y 48 en el ej. 5).
- **Barrido** (20 000 ítems por ejercicio, semillas 231201-231205): regla de oro, 0 fallos; realismo, 0; variedad 0,38 % · 0,06 % ·
  0,12 % · 0,05 % · 0,26 %. `premio-tres` ya no sale. Los demás avisos de texto tienen el mismo patrón que el 30-11. En las muestras de los
  de dinero, el patrón confunde «1 €» como tipo de cambio y el espacio de los miles («€11 940.00»). Los de minúscula tras dos puntos los
  miré solo en una muestra de cuatro de los grupos. **Ese barrido no comprueba las cuentas de las explicaciones**: por eso no vio estos
  fallos.
- **Cuentas de la explicación del ej. 2** (`pasos2.mjs`, con `BigInt`, 66 484 pasos en los dos idiomas): todas correctas si la fracción se
  lee como un bloque, y 537 ítems con una igualdad falsa si se lee con la jerarquía. Mis dos primeros comprobadores fallaban: el primero
  daba por malos todos los pasos, y el segundo comparaba mal las cuentas sin unidad. Los recuentos de fracciones y jerarquía son del
  tercero (`pasos2.mjs`); del segundo (`pasos.mjs`) solo vale el de pasos triviales, que compara textos.
- **Clics** (CDP, fecha del navegador lun 19-4-2027): es/en, 375 y 1200 px, un acierto y un fallo por ejercicio. En la primera tanda, 19 de
  20: el ej. 2 en inglés a 375 px dio «no está: [data-ejercicio="1"]» (no encontró el botón del ejercicio). Al repetirlo pasó, con 14
  ítems; es posible que la página tardara en cargar, porque había barridos a la vez, pero no lo he comprobado. Con la repetición, las 20
  combinaciones tienen acierto y fallo, sin errores de JavaScript ni desbordes.
- **Horas vacías** (arreglo de 567462e, que no se había probado con clics): 6 comprobaciones, con la casilla de las horas vacía y los
  minutos escritos. Las 2 acertadas salen bien y las 4 falladas, mal; con las dos casillas vacías, «Comprobar» está desactivado.
- **Textos de fallo a 375 px**: leídos los de los cinco ejercicios (el del ej. 2 en inglés, en la repetición) y, a la vista, tres
  capturas: ej. 2 y 4 en español y ej. 5 en inglés. El paso trivial también salió en los clics.
- **Repaso del paquete 5 contra lo ya publicado** (`cotejo-repaso5.mjs`: 200 000 ítems por ejercicio en los paquetes 1 y 2; 20 000 en el 3
  y el 4): **0 en los 42 ejercicios**, también en `descuentos`, que el 30-11 daba 38 · 18 · 450 · 165 · 0 y cerró su reabierta el 1-12
  (f9500b4). Con esto se cierra el hallazgo 3 de la segunda pasada. `unidades` y `leelo7` no entran en ese guion, como en las anteriores.

## Choque con la 250

Las dos tocan `catalogo.js`. Se acordaron turnos por mensaje y esta tarea devolvió el suyo sin usarlo
(`hechos/incidencias/s-20261201T225623-2b156a7c.md`).

## Propuesta de la tarea semanal del lun 19-4

La de la primera pasada (abajo), **sin cambios**. Hasta que se publique `problemas-proporcion`, vale el plan B «sin
`problemas-proporcion`»; si se publica antes del jue 15-4, el plan A. El ★ de ortografía sigue siendo `['ortografia-palabras', 1]`.

## Qué queda sin publicar de la unidad

`problemas-proporcion`, hasta una **cuarta pasada de la 231** (ALTO, ~15 min) cuando cierre la reabierta de la 224. Si solo cambian
`textos.js` y su test, basta con repetir `pasos2.mjs` y el recuento de pasos triviales, leer las explicaciones del ej. 2, repetir sus
clics y publicar. Si cambian la lógica, la reserva o `_comun/proporcion.js`, hay que repetir también el barrido y el cotejo. Las otras
catorce prácticas de la U7 están publicadas.

## Cómo comprobarlo en 1 minuto

`node /tmp/pu2-231-2b15/pasos2.mjs`: los recuentos y hasta ocho ejemplos de igualdades falsas. Los guiones están en
`/tmp/pu2-231-2b15` y se pierden al reiniciar el Mac; los `*PRIVADO*` y `cotejo-repaso5.mjs` llevan casos de examen en claro y no salen de
`/tmp`.

---

# ENTREGA tarea 231 · Revisión y publicación del paquete 5 de la unidad 7 — SEGUNDA PASADA (30-11, PARCIAL)

Sesión `s-20261130T115033-be2bb1f9` (30-11-2026, desde las 11:50 UTC), lanzada por el lanzador automático, sin nadie delante. Debajo, la
primera pasada (29-11), que sigue valiendo en lo que esta no corrige.

**Precondiciones, comprobadas en `hechos/`**: la 224 cerró su reabierta (LISTA, 29-11 20:52Z, c9ad43b: cinco ejercicios) y la 225 la suya
(LISTA, 30-11 11:07Z, 8e056f3: reserva pegada). De las diez reabiertas de repaso, nueve cerradas (212, 214-220 y 222) y `leelo7` (226)
también; la de `descuentos` (221) la tiene una sesión viva (s-20261130T113032-57ea6f94, hasta las 12:15Z), que no retira la práctica.
Pages en verde antes de empezar. Revisión sobre una copia de HEAD 2d0d3d3 en `/tmp/pu2-231-be2b/arbol` (con el parche de `window.__item`
solo en la copia).

## Qué se publicó (commit 9d6faca)

| Práctica | Resultado |
|---|---|
| `errores7` (225) | **Publicada** (`disponible: true`). Barrido de 20 000 ítems por ejercicio (semillas 231001-231003): 0 casos de las hojas y 0 de los exámenes en los tres ejercicios; regla de oro, 0 fallos; textos, 0 avisos en los dos idiomas; variedad 0,05 % · 0,33 % · 0,33 %. Clics 12/12 |
| `problemas-proporcion` (224) | **No se publica** (reabierta otra vez, `hechos/reabiertas/224--s-20261130T115033-be2bb1f9-revision.md`, MEDIO, ~30 min). Ya tiene los cinco ejercicios del acta y todo lo demás está bien, pero **69 ítems de 20 000 del ej. 1 y 48 del ej. 5** son casos del papel (31 de las hojas; los demás, de los exámenes); los ej. 2, 3 y 4 dan 0. Y `premio-tres` sigue con el dinero sin decimales («2 €, 10 € y 3 €») |

`docs/practicas-unidad7.md`: las filas de las dos prácticas, «Publicadas» (a 30-11) y el párrafo del paquete 5. `npm test` 2878/2878.

## Cómo se revisó

- **`problemas-proporcion`**: barrido de 20 000 ítems por ejercicio (semillas 231201-231205): regla de oro con aritmética propia (ej. 2,
  d = v · t; ej. 3, exacto al céntimo y el tipo entre 0,80 y 1,30; ej. 4, la buena con enteros y la diferencia ≤ 30 %; ej. 5, un solo
  defecto o ninguno), realismo (las velocidades del acta, minutos enteros, un decimal en la distancia), textos de enunciados, explicaciones
  y **todos** los feedbacks de fallo (llamando a las funciones con cada opción falsa y cada error), variedad. Resultado: 0 fallos de oro y
  de realismo; variedad 0,39 % · 0,06 % · 0,13 % · 0,04 % · 0,26 %; en los textos, solo `premio-tres`.
- **Cotejo de `problemas-proporcion` con todo el papel**, por valor y con el criterio de la propia práctica (`casoDe`): los exámenes
  semanales 1-5 leídos de los `.tex` (velocidad, moneda, ofertas por parejas, inversas, repartos, «¿qué tipo?» y las respuestas de U7-5A-06),
  las hojas 2 y 5 y los finales a mano, y las directas, porcentajes, descuentos y escalas del papel normalizado de la primera pasada: **570
  casos, 493 ya en `reserva.js`**. Faltan 77 (22 de las hojas y 55 de los exámenes): repartos con la razón en el otro orden (`casoDe` no la
  ordena; `repartos` sí), inversas con el tiempo en otra unidad, las cuatro respuestas de U7-5A-06 del examen 5 y unas pocas de la hoja 2. La
  lista, **calculada y simulada (0 en los cinco ejercicios, misma variedad)**: `hechos/notas/s-20261130T115033-be2bb1f9-reserva-problemas-proporcion.md`.
- **El repaso del paquete 5 contra lo ya publicado** (el guion de la primera pasada sobre la HEAD nueva): **0 en todas** (200 000 ítems por
  ejercicio en los paquetes 1 y 2, 20 000 en el 3 y el 4) **salvo `descuentos`** (38 · 18 · 450 · 165 · 0, lo mismo que el 29-11), cuya
  reabierta está en curso. Sus huellas están en la nota de la primera pasada.
- **Clics** (CDP, fecha del navegador lun 19-4-2027): `problemas-proporcion` 20/20, `errores7` 12/12; es/en, 375 y 1200 px, un acierto y
  un fallo por ejercicio, sin errores de JavaScript ni desbordes. Capturas de fallo a 375 px leídas a mano.

## Hallazgos para Juan Luis y la coordinadora

1. **La reserva de `problemas-proporcion` necesitó una tercera mirada** porque junta casos de cinco tipos de toda la unidad y su
   normalización no es la de las prácticas de cada tipo (el reparto, sin ordenar la razón). La lista ya va calculada en la nota.
2. **Ej. 2 de `problemas-proporcion`, por debajo de una hora** (un 30 % de las preguntas de tiempo): hay que escribir «0» en las horas;
   vacía, «Comprobar» no se activa y no dice por qué. Va en la reabierta. Y el primer paso de la explicación, con menos de una hora, es
   «15 min = 15 min»; mejor seguir el método de la hoja 5 (pasar a horas decimales: 15 min = 0,25 h).
3. **`descuentos`** sigue sacando casos del repaso hasta que cierre su reabierta (la tiene una sesión viva): no la retira; si no cierra antes
   del lun 1-3, díselo a Juan Luis con la frase de arranque.

## Propuesta de la tarea semanal del lun 19-4

La de la primera pasada (abajo) **sin cambios**: plan A con las dos publicadas; **hoy vale el plan B «sin `problemas-proporcion`»** hasta
que la tercera pasada la publique (plazo jue 15-4). El ★ de ortografía, `['ortografia-palabras', 1]`, comprobado otra vez: es la fila
«U7 · 5 · lun 19-4» de `comun/CALENDARIO-CURSO-2026-27.md` y el bloque (id 67) sigue con `disponible: true`.

## Qué queda sin publicar de la unidad

`problemas-proporcion`, hasta una **tercera pasada de la 231** (ALTO, ~20 min) cuando cierre su reabierta. Las otras catorce prácticas de
la U7 están publicadas.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/errores7/?probar=1&idioma=es (ej. 3: escribe el resultado equivocado y lee el porqué).
Los guiones de esta pasada, en `/tmp/pu2-231-be2b` (se pierden al reiniciar el Mac; los `*-PRIVADO*` llevan casos de examen en claro y no
salen de /tmp).

---

# Primera pasada (29-11, PARCIAL)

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
