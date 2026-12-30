# ENTREGA tarea 295 · Revisión y publicación de los paquetes 1 y 2 de la unidad 8 (y `leelo8`)

Sesión `s-20261230T092521-d129ef70` (30-12-2026, desde las 09:25 UTC; Opus 5.5, abierta por el lanzador, sin nadie delante).

## Qué se publicó

**Las cinco**, con `disponible: true` en `catalogo.js` (commit **de0fec25**, subido):

| id | Práctica | Ejercicios | Arreglos de esta tarea (cada uno en su commit, con su test) |
|---|---|---|---|
| 103 | `clasifica-angulo` | 3 | reserva: 1 huella más (un ángulo de los finales A) — f6cefc4e |
| 104 | `angulo-que-falta` | 4 | reserva: 55 huellas de examen (exámenes 2 y 6, cuestionarios 1, 2 y 6, finales A) y 8 casos de las hojas 1 y 3 — d7aa53bd |
| 105 | `unidades-superficie` | 4 | reserva: 106 huellas (examen 3, cuestionario 2, las cadenas enteras de los finales A) — 7de09eb6 |
| 106 | `perimetro-o-area` | 3 | reserva: 38 huellas y 9 rectángulos de hoja; el contexto se sortea una vez (con la reserva nueva la pista de baloncesto pasaba al 10,03 % del ej. 2; ahora 7,2 %) — 60c434b9; introducciones del ej. 2 y 3 con espacio duro («…por 8 / m.» partido a 375 px) — 56461d20 |
| 115 | `leelo8` | 4 | cotejo final: 105 huellas y 60 claves de hoja (consignas y «Completa» con datos); «10 000 m²» con espacio fino y duro (era «10,000» en inglés y espacios normales en español) y «1250» sin coma en el nombre de un error — d636ac81 |

`docs/practicas-unidad8.md`: la línea «**Publicadas** (a 2026-12-30)» y las cinco filas de §6 (de0fec25). Ninguna reabierta: todo lo
encontrado era pequeño. `npm test`: **3814/3814** (salida 0). La portada sigue ocultando la U8 hasta el lun 26-4-2027.

## Cómo se revisó

Copia del árbol de trabajo en `/tmp/s295/copia` (con `globalThis.__item` en su `base.js`), servida en el puerto 8295; Chrome sin
ventana por CDP en el 9295, con perfil propio, Firestore bloqueado y la fecha del navegador en el 4-5-2027. Scripts fuera del repo.

- **Barridos de 20 000 ítems por ejercicio** (360 000; `leelo8` en las seis fechas de paquete, 26-4, 4-5, 10-5, 17-5, 24-5 y 31-5),
  con la declaración real de cada práctica y comprobaciones propias: la clase de cada ángulo; la respuesta del ángulo que falta por
  su suma; los cambios de unidad por valor exacto; perímetro y área con enteros; exactamente una buena y ninguna pareja de opciones
  que valga lo mismo (`mismoValor`, por valor y dimensión, también las falsas entre sí); errores con nombre distintos de la buena;
  el texto alternativo no da la respuesta; ningún paquete posterior a la fecha en `leelo8`; y todos los textos (enunciado, opciones,
  feedback de **cada** fallo, «No lo sé», introducciones, nombres y detalles) buscando restos, `×`, `÷`, `∠`, *trapezoid*, dobles
  espacios, `m2`, guion como signo, cinco cifras sin espacio fino, coma decimal en inglés y punto en español. **Sin fallos** (lo único
  que salió son falsos: el inglés y el español mezclados a propósito en `leelo8`, «1.º A», los rótulos del dibujo). Variedad máxima:
  7,7 % (`clasifica-angulo` ej. 1); en el resto, por debajo del 7,5 %.
- **Clics reales**: los 18 ejercicios, en español y en inglés, a 375 y a 1200 px (72 combinaciones): la introducción, el enunciado,
  un fallo, un acierto y el «No lo sé», con captura de cada paso. Sin errores de JavaScript, sin diálogos y nada desborda. **Capturas
  miradas**: a 375 px todos los pasos de cada ejercicio en un idioma (y el otro idioma, enunciado y fallo), y en ancho las de cada
  ejercicio. Las figuras salen de `geometria.js`, a escala, con los rótulos legibles (los de medida del ej. 3 de `clasifica-angulo`
  también, la reabierta de la 271), nada cortado. De ahí sale el «8 / m.» partido. (Una carga sin ítem, `perimetro-o-area` ej. 1 en
  español a 375 px, en la primera carga con el perfil en frío; el mismo ejercicio salió bien en los otros dos pases.)
- **Ejemplos fijos de las introducciones**: ninguno es un caso del papel.

## Cotejo con el papel (solo recuentos)

Contra **todo** el papel de la U8: las seis hojas con sus versiones breve y espaciada, sus soluciones, `figuras-semanaN.json` y el
banco; los seis exámenes (sus `casos-examen-semanaN.tsv`, que traen todas las variantes; las versiones de dislexia, comprobadas
subconjunto del TSV; el extra de la semana 1); los cuestionarios 1, 2, 4, 5 y 6 (`cuestionario-semanaN-casos.tsv`; no hay del 3) y
los dos finales con todas sus versiones. Criterios de las notas de cotejo: el mismo caso por valor y por figura, **con la misma
pregunta**; lo que no tiene ningún dato libre (90°, 180°, 360°, las definiciones) es contenido. 20 000 ítems por ejercicio, semilla
fija; «antes» = con la reserva que tenían, «después» = con la de esta tarea.

| Práctica | Hojas antes → después | Exámenes antes → después |
|---|---|---|
| `clasifica-angulo` ej. 1 / 2 / 3 | 0 / 0 / 0 → 0 | 366 / 568 / 1828 → 0 |
| `angulo-que-falta` ej. 1 / 2 / 3 / 4 | 0 / 8 / 329 / 340 → 0 | 1545 / 44 / 1008 / 2056 → 0 |
| `unidades-superficie` ej. 1 / 2 / 3 / 4 | 0 → 0 (la reserva de hoja de la 272 ya valía) | 172 / 170 / 214 / 539 → 0 |
| `perimetro-o-area` ej. 2 / 3 (el 1 no tiene números) | 694 / 639 → 0 | 2567 / 2454 → 0 (38 rectángulos nuevos) |
| `leelo8` (las plantillas con datos) | 188 casos distintos posibles coincidían → 0 | |

En `perimetro-o-area` cuentan los rectángulos sueltos con o sin contexto (y, por prudencia, los de «¿cuál es semejante?» y las fotos
de la hoja 6), no la parte rectangular de una figura compuesta ni las figuras en cuadrícula (el criterio de la 272). En `leelo8`
se apartan las consignas y las frases de «Completa» con números que repiten un caso del papel (rectángulos, complementos y
suplementos, radios, triángulos, cambios de m² a cm², lecturas de una medida); las frases de definición sin datos («A square has four
lines of symmetry») coinciden con preguntas de vocabulario de los exámenes 1-6 por significado, pero son el contenido que se aprende y
no se apartan (criterio de la 274-276). En `leelo8`, con el reloj en cada paquete, nada de un paquete posterior (barrido y tests).

## Propuesta de las tareas semanales 1 y 2 (para la 277, con Juan Luis)

Comprobado con `catalogo.js`: cada ejercicio existe, está publicado y no está en `ocultos`. Sin cambios en las fechas ni en las
sesiones respecto de la 271 y la 272. 10 puntos por ejercicio; lo de la sesión del mismo día del plazo, «a elegir».

### Tarea 1 · `U8 · 1 · Ángulos y perímetros` / `Angles and perimeters` · `desde: '2027-04-26'`, `hasta: '2027-04-29'` (lun 8:00 → jue 23:59)

8 ★ + 2 a elegir = 100 puntos (el plan A de la 271, ahora sin condiciones: las tres prácticas están publicadas).

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-letras', 2]` ¿b o v? | ortografía (§5) |
| ★ | `['clasifica-angulo', 1]` Por su medida | U8-1C-04 (1) |
| ★ | `['clasifica-angulo', 2]` En la figura | U8-1C-04 (1) |
| ★ | `['clasifica-angulo', 3]` ¿Cuál es…? | U8-1C-04 (1) |
| ★ | `['angulo-que-falta', 1]` Dos rectas que se cortan | U8-1C-07 (2) |
| ★ | `['angulo-que-falta', 2]` En el triángulo | U8-1C-08 (2) |
| ★ | `['angulo-que-falta', 3]` En línea recta | U8-1C-07 (2) |
| ★ | `['angulo-que-falta', 4]` Entre paralelas | U8-1C-13 (2) |
| elegir | `['leelo8', 1]` La palabra · `['leelo8', 2]` Léelo · `['leelo8', 3]` La consigna · `['leelo8', 4]` Completa | U8-1B-01 (1-2), U8-1B-02 (3) |
| elegir | `['unidades', 1]` Longitud · `['tanto-por-ciento', 1]` De cabeza · `['transposicion', 2]` Una operación · `['raiz', 2]` Sin dibujo | repaso de la prueba 1: U7-4C-04, U7-3C-02, U6-2C-07, U1 raíz exacta |
| elegir | `['ortografia-verbos', 1]` ¿-bir o -vir? · `['ortografia-verbos', 2]` -aba, iba, tuve · `['ortografia-letras', 5]` Dos veces b o v | ortografía y gramática, «a elegir» de la U8 · 1 (§5, aprobados por Juan Luis el 1-12) |

### Tarea 2 · `U8 · 2 · Áreas y unidades de superficie` / `Areas and units of area` · `desde: '2027-05-04'`, `hasta: '2027-05-06'` (mar 8:00, el lun 3-5 es festivo → jue 23:59)

8 ★ + 2 a elegir = 100 puntos (el plan A de la 272). El ej. 3 de `perimetro-o-area` se llama hoy **«Calcula lo que piden»** (uno por ítem,
el perímetro o el área; el campo dice «Resultado» desde la 290).

| | Ejercicio | Destreza (sesión) |
|---|---|---|
| ★ | `['ortografia-letras', 3]` ¿g o j? Y la diéresis | ortografía (§5) |
| ★ | `['unidades-superficie', 1]` ¿Por cuánto se multiplica? | U8-2C-02 (5) |
| ★ | `['unidades-superficie', 2]` Cambia de unidad | U8-2C-02 (5) |
| ★ | `['unidades-superficie', 3]` La hectárea | U8-2C-03 (5) |
| ★ | `['unidades-superficie', 4]` ¿Cuál es mayor? | U8-2C-02, U8-2C-03 (5) |
| ★ | `['angulo-que-falta', 2]` En el triángulo | U8-1C-08 (repaso de la prueba 2) |
| ★ | `['multiplica-divide-decimales', 1]` Coloca la coma | U5-2C-01 (repaso) |
| ★ | `['unidades', 1]` Longitud | U7-4C-04, lo más cercano a U7-4C-09 (repaso) |
| elegir | `['perimetro-o-area', 1]` ¿Qué te piden? · `['perimetro-o-area', 2]` Elige la respuesta · `['perimetro-o-area', 3]` Calcula lo que piden | U8-2A-03 (6, el mismo jueves del plazo) |
| elegir | `['clasifica-angulo', 1]` Por su medida · `['angulo-que-falta', 1]` Dos rectas que se cortan | repaso del paquete 1 |
| elegir | `['ortografia-verbos', 3]` g o j en los verbos · `['ortografia-ampliacion', 2]` Formas verbales que se escriben mal | ortografía y gramática, «a elegir» de la U8 · 2 (§5 y la ENTREGA de la 196) |

U8-1C-11 (la longitud de la circunferencia, repaso del examen 2) solo la trabaja `errores8`, que publica la 296: si está publicada
el 4-5, puede ir entre los «a elegir».

## Propuestas (para la coordinadora)

1. **El espacio entre un número y su unidad es normal (no duro) en el texto corrido de muchas prácticas** (aquí: feedback de
   `unidades-superficie` y de `perimetro-o-area`, frases de `leelo8`; seguramente también en las publicadas de otras unidades). A 375 px
   puede partir «8 / m», como pasaba en la introducción arreglada aquí. Propuesta para la base: al pintar el feedback y el enunciado,
   cambiar `(\d) (?=(?:k|c|d)?m²?\b|ha\b|€)` por espacio duro (como ya hace `pegarEuros` con el euro, tarea 287), con su test. Es de
   `_comun/`: no se toca desde aquí.
2. En `perimetro-o-area` ej. 3, el `escrito` del feedback («Has escrito 12 m:») se arma en `practica.js` con espacio normal; entra en la
   propuesta 1.
3. (De la 286, sigue igual) *they* neutro con un nombre en `perimetro-o-area` y «El B mide 180°: mide justo 180°» en `clasifica-angulo`:
   menores, anotados.

## Cómo comprobarlo en 1 minuto

`npm run servir` y http://localhost:8080/practicas/perimetro-o-area/?probar=1&ejercicio=2 (la introducción: «12 m por 8 m» sin partir a
375 px) y http://localhost:8080/practicas/leelo8/?probar=1&ejercicio=4&idioma=en (hasta que salga la de la hectárea: «A hectare is
10 000 m²»). Las cinco aparecen en la portada desde el lun 26-4-2027 (para verlas antes, fecha de prueba en `unidadActual`).
