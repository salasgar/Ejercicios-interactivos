# ENTREGA 42 — «Poliedros y cuerpos» (`2e-poliedros`)

`npm test`: 4683/4683, código de salida 0. La práctica sigue oculta (`disponible` sin tocar). Commit: `c4359902`.

## Archivos
`practicas/2e-poliedros/{logica,reserva,textos,practica}.js` y `estilos.css`; tests nuevos `tests/practicas-2e-poliedros.test.js` y `tests/practicas-ayuda-2e-poliedros.test.js`. `index.html` ya era correcto. Todo (recuentos, clasificación inclusiva, Euler, errores típicos, figuras en perspectiva) sale de `_comun/cuerpos.js` (ficha 11). No hay `figuras.js` propio.

## Ejercicios
- **2E-CUE-01 (ej. 1)**: caras, aristas o vértices de un poliedro dibujado (cubo, ortoedro, prismas y pirámides de 3 a 8 lados), contando las ocultas. Un campo con un número entero (acepta «12» o «12 aristas»).
- **2E-CUE-02 (ej. 2)**: elegir entre 4 nombres (o 2 en «recto u oblicuo»). Tres modos: el nombre más exacto, el nombre que le sirve (solo uno de los cuatro vale) y recto/oblicuo (prismas y pirámides de 3 a 6 lados). Incluye cilindro, cono y esfera.
- **2E-CUE-03 (ej. 3)**: fórmula de Euler, el dato que falta (caras, aristas o vértices) de un poliedro real (prismas, pirámides y los cinco regulares; 15 poliedros distintos). Un campo numérico.
- **2E-CUE-04 (ej. 4)**: poliedros regulares: nombre (con figura), número de caras o polígono de las caras. Elegir entre 4.

## Cotas de realismo
Geometría pura, sin contexto ni unidades a la vista: no hay situaciones que puedan ser absurdas. Las medidas de las figuras (de 3 a 9 cm) no se ven en el ejercicio.

## Errores con nombre (16, con pista es/en)
`caras-sin-bases`, `aristas-solo-de-las-bases`, `vertices-de-una-base`, `contar-lo-que-se-ve`, `euler-sin-el-2`, `euler-2-al-reves`, `prisma-por-piramide`, `piramide-por-prisma`, `lados-de-mas`, `lados-de-menos`, `cilindro-por-prisma`, `dodecaedro-por-icosaedro`, `octaedro-por-tetraedro` (de `cuerpos.js`) y tres propios: `recto-por-oblicuo`, `oblicuo-por-recto`, `poliedro-por-otro`. Lo demás: `otro-error`.

## Distractores (regla de oro)
Ej. 2: el test tiene su propia función `vale(cuerpo, nombre)` (reglas de nombres independientes de `cuerpos.js`) y exige que, de las opciones, **exactamente una** valga, en 3000 ítems; un cubo vale «prisma», «ortoedro» y «paralelepípedo», así que nunca salen de distractor. En las pirámides triangulares se excluye «tetraedro». Ej. 4: las opciones de caras son números distintos (4, 6, 8, 12, 20 no se repiten) y los polígonos son los cuatro distintos. Ej. 1 y 3: cada candidato a error es distinto de la correcta, sin repetidos y clasificado con su nombre.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que un caso reservado no sale.

## Ejercicios de varios pasos
Ninguno: una pregunta por ejercicio; el «No lo sé» da los pasos y acaba con la solución.

## Roturas a propósito
Tres, cada una hizo fallar su test y se restauró: dejar los nombres válidos entre los distractores del ej. 2, cambiar `3 * n` por `3 * n + 1` en las aristas del prisma (ej. 3) y sumar 1 a las caras correctas del ej. 4.

## Comprobado en el navegador
Chrome sin pantalla con perfil propio, manejado por CDP (sin puppeteer), en `?probar=1`: los 4 ejercicios a 375 px (es) y a 1200 px (en). En cada uno: la figura sale, un fallo (999 o la primera opción) enseña «Tú has escrito/elegido…», pista y explicación, y «No sé hacerlo» enseña los pasos y la solución. Sin errores de consola y sin desborde horizontal. Revisé capturas de los ej. 1 y 2 a 375 px.

## No comprobado
- Un acierto tecleado en pantalla (no lo probé; el código es el mismo que el del fallo salvo el mensaje).
- Las figuras del icosaedro y del dodecaedro de cerca en móvil; salen de `cuerpos.js`.
- Ningún dedo real en un móvil.

## Una prueba de un minuto
Abre `practicas/2e-poliedros/?probar=1`, entra en el ejercicio 2 y pulsa «No sé hacerlo» en un cubo o un prisma: la explicación lista los nombres que le valen. Después el ejercicio 1: escribe `999` y mira la pista.
