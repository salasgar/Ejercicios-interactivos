# Entrega de la tarea 270 · «Léelo en inglés» de la unidad 8 (`leelo8`)

Sesión `s-20261210T073841-30e12995` (relevo de `s-20261209T015623-cd4d8a53`, que no dejó nada en `practicas/leelo8/` salvo el esqueleto de la 257), 2026-12-10. Commit del código: 7f6e86b8. Catálogo, id 115.

## Ficheros
`practicas/leelo8/{index.html,practica.js,logica.js,textos.js,estilos.css}` (sustituyen el esqueleto), `tests/practicas-leelo8.test.js` y `tests/practicas-ayuda-leelo8.test.js`. Modelo: `leelo7` (misma interfaz y misma estructura de ítems). Los casos reservados están dentro de `logica.js` (`RESERVADOS_HOJA`, `HUELLAS_EXAMEN`), no en un `reserva.js` aparte.

## Ejercicios y destrezas (todos de elegir una opción entre cuatro)
| # | Ejercicio | Qué sale |
|---|---|---|
| 1 | La palabra | término en inglés → definición en español, y al revés; la mitad de los ítems, con figuras de `geometria.js` (ángulo → clase; desde el P5, parte de la circunferencia) |
| 2 | Léelo | leer y escribir: amplitud (125°), ángulo con gorro (Â, AB̂C), π ≈ 3,14 (P1); superficies (30 cm², 2,5 ha) (P2); 8² y √100, y a² + b² = c² (P3) |
| 3 | La consigna | consigna de examen en inglés → acción en español (29 consignas) |
| 4 | Completa | frase con un hueco y cuatro palabras (artículo dentro de la opción); 29 frases, 15 en el paquete 1 |

Vocabulario: 70 términos por paquete (P1 hoja 1, P2, P3, P4, P5, P6), cada uno con `fam` (familias que no se enfrentan). Contrarios (acute/obtuse, complementary/supplementary, radius/diameter, clockwise/anticlockwise…) entran siempre como distractor si ya se han dado.

## Fechas de los paquetes (mías, a cotejar con el calendario)
`PAQUETES_DESDE`: P1 26-4, P2 4-5, P3 10-5, P4 17-5, P5 24-5, P6 31-5 (2027). Nada de un paquete sale antes de su fecha (test con palabras de cada paquete). Las introducciones solo hablan del P1.

## Cotas de realismo
Figuras sin contexto: lados 2-30 cm; ángulos enteros 5°-175° y ≥ 5° de 90°/180° salvo exactamente 90°/180° (agudos 20-80, obtusos 100-160). Rectángulos de las consignas 3-15 cm (largo ≠ ancho); valla 10-60 m; baldosas 3-8 × 2-6 m; ternas pitagóricas solo de las conocidas; raíces de cuadrados perfectos ≤ 400; π = 3,14. Quitada la consigna «¿tiene sentido?» (el perímetro de un aula en cm era absurdo).

## Casos de la hoja y del examen reservados
Las dos listas están **vacías** pero cableadas (`esReservado` / `libre`, que consultan los cuatro generadores; probado con un caso inventado). Las hojas 1-3 y los exámenes ya existen pero sus casos no se han enumerado. **La 271 tiene que cotejarlos** (hoja con clave `tipo:dato,dato` en `RESERVADOS_HOJA`; examen por huella `huellaCaso` en `HUELLAS_EXAMEN`, nunca en claro).

## Decisiones y divergencias
- `diameter` y `radius` pasan al **P1** (están en el vocabulario de pizarra de la hoja 1); la ficha los ponía en el P5. `edge`/`fence` también en el P1 (hoja 1), con «fence (valla)» glosado.
- Los términos `parallelogram` y `rhomboid` van en el P4 (ficha); el acta los daba en la semana 5. A cotejar.
- Isósceles exclusivo («exactamente dos lados iguales»); por eso equilateral/isosceles/scalene pueden enfrentarse sin que ninguno sea también correcto.
- Las opciones de figura llevan `texto` `fig:<término>:<amplitud>` (único) y el SVG en `html`; el texto alternativo de las figuras es neutro (no da la clase).
- En el ej. 3 hay consignas que comparten familia (`area`, `perimetro`, `nombre`, `pit`, `simetria`…): nunca van juntas salvo el contrario fijado.
- Una lectura alternativa válida de unidades de superficie no existe en `proporcion.js` (solo «square centimetres»), así que no se enfrentan lecturas equivalentes.

## Comprobado
- `npm test`: 3277/3277. Tests propios (43 + 15): 3000 ítems por ejercicio y fecha de los seis paquetes; 4 opciones distintas, una buena; errores definidos con «por qué» en los dos idiomas; ninguna palabra de un paquete posterior; sin «trapezoid», «∠», « × », brújula, sector ni volumen; familias del vocabulario con lista de solapes independiente; figuras (la buena cumple la clase, las otras no); lector de inglés escrito en el test para amplitudes, cuadrados y raíces; π, gorros y superficies; variedad ≤ 10 %; filtro por fecha; reservados; explicaciones del «No lo sé» (1400 ítems por ejercicio, es y en).

## No comprobado
- **El navegador**: no se ha abierto la página (ni a 375 px ni en escritorio), ni se han hecho clics, ni se ha visto el tamaño de las figuras dentro de las opciones (`.elecciones--fig`, 2 columnas). Mirarlo en la 271.
- Las 15 explicaciones por ejercicio y idioma se han leído solo en una muestra de 11.

## Probarla en 1 minuto
`npm run servir` → http://localhost:8080/practicas/leelo8/ (todavía sin `disponible: true`; eso es la 271).
