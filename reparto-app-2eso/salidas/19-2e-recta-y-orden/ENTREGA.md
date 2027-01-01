# ENTREGA · Tarea 19 · Práctica de 2.º «Ordenar y situar en la recta» (`2e-recta-y-orden`)

Sesión `s-20270101T030556-fdf0ae11` («P2E T19 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 03:05 UTC y cerrada a las 2027-01-01T03:24:33Z.
**Commit del código: `3b865eeb`.** `npm test`: **4185/4185, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-recta-y-orden/logica.js`, `reserva.js` (nuevos) | generadores, soluciones y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-recta-y-orden/textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé», montaje de los cuatro ejercicios y la recta en SVG generado |
| `tests/practicas-2e-recta-y-orden.test.js` (19 tests) y `tests/practicas-ayuda-2e-recta-y-orden.test.js` (4) | 3000 ítems por ejercicio con un segundo camino; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 123, 4 ejercicios, una pregunta cada uno)

1. **Comparar fracciones** (2E-FRD-02): tocar `<`, `=` o `>`; también negativas; 18 % de parejas equivalentes.
2. **Situar / leer en la recta** (2E-FRD-03): situar un número tocando su marca, o leer el que marca el punto A entre cuatro opciones.
3. **Intercalar un decimal** (2E-FRD-04): escribir uno entre otros dos (se comprueba por rango; coma o punto).
4. **Ordenar cuatro cantidades** (2E-FRD-18): fracciones, decimales y porcentajes, nunca dos de igual valor.

## Cotas de realismo

- Ej. 1: denominadores 2-12 (2-8 en las equivalentes), |valor| ≤ 2.
- Ej. 2: recta de 3 a 8 marcas (zona de toque ≈ 44 px a 375 px), tramo de 1 o 2 unidades, inicio entre −3 y 2; el punto nunca cae en un entero; decimal solo con 2, 4 o 5 partes.
- Ej. 3: extremos de 0 a 3 cifras decimales, separados 1-3 unidades de la última cifra, valores absolutos ≤ 12.
- Ej. 4: valores m/20 con m de 1 a 30 (0,05 a 1,5), denominadores de 2 a 25.

## Casos reservados

Vacíos. El test reserva un caso a propósito por ejercicio y comprueba que no sale.

## Errores con nombre

`compara-solo-numeradores`, `compara-solo-denominadores`, `ignora-el-signo`, `no-ve-equivalentes`, `da-por-iguales`, `signo-invertido`, `marca-vecina`, `igual-a-un-extremo`, `fuera-del-intervalo`, `orden-invertido`, `compara-solo-las-cifras`; todos con pista en es/en (test). Se probó romper la lógica de cada ejercicio una vez: los tests fallan.

## Propuestas (para que decida Juan Luis)

- La ficha decía «arrastrar» el punto (ej. 2) y las tarjetas (ej. 4). Se ha hecho **tocar la marca** y **tocar las tarjetas en orden** (con «Quitar la última»): mismo contenido, accesible con teclado y táctil sin gestos. Si se quiere arrastrar, habría que cambiar solo `montar2` y `montar4`.
- El ej. 2 es un SVG propio porque `recta-decimales.js` no admite fracciones.

## No comprobado

- **Chrome**: el navegador headless de esta sesión no llega a cargar ni la práctica ya entregada `2e-fracciones-signo` (se queda en «Cargando…»), así que no se ha visto el DOM a 375 y 1200 px ni probado un acierto, un fallo y «No lo sé» en es/en. Lo más delicado: zonas de toque de la recta a 375 px y el orden de las tarjetas.
- Las explicaciones se revisaron a mano solo en una muestra; los tests comprueban que acaban en la solución.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-recta-y-orden.test.js tests/practicas-ayuda-2e-recta-y-orden.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-recta-y-orden/?probar=1
```
