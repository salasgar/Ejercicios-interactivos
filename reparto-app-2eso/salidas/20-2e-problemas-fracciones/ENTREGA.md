# ENTREGA · Tarea 20 · Práctica de 2.º «Problemas con fracciones y decimales» (`2e-problemas-fracciones`)

Sesión `s-20270101T033740-7d7371b5` («P2E T20 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 03:37 UTC y cerrada a las 2027-01-01T03:54:48Z.
**Commit del código: `25fff6e7`.** `npm test`: **4199/4199, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-problemas-fracciones/logica.js`, `reserva.js` (nuevos) | generadores, soluciones y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-problemas-fracciones/textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé», montaje de los tres ejercicios y la barra del reparto en SVG generado desde los datos |
| `tests/practicas-2e-problemas-fracciones.test.js` (11 tests) y `tests/practicas-ayuda-2e-problemas-fracciones.test.js` (3) | 3000 ítems por ejercicio con un segundo camino de racionales; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 124, 3 ejercicios, un campo numérico con unidad cada uno)

1. **Fracción de, de una fracción y del resto** (2E-FRD-27): cinco contextos (dinero, litros, páginas, km, alumnos) y tres tipos (fracción de, fracción de una fracción, fracción del resto, con pregunta por la segunda parte o por lo que queda). El fallo enseña la barra del reparto.
2. **El total a partir de una parte** (2E-FRD-28): la parte dada o lo que queda tras gastar una fracción. El fallo enseña la barra.
3. **Varios pasos con decimales** (2E-FRD-29): cambio de una compra de dos artículos, precio de un peso (se redondea a céntimos) y trozos enteros de una cinta, cuerda o tabla.

## Cotas de realismo

- Ej. 1 y 2, total: dinero 40-800 €, litros 60-1500, páginas 120-640, km 30-240, alumnos 40-600; todo entero y cada cantidad intermedia ≥ 4.
- Ej. 3: precios por artículo (p. ej. cuaderno 0,90-3,50 €, bocadillo 1,80-4,50 €); productos al peso con su precio por kilo y su peso creíbles (jamón 100-500 g a 12-28 €/kg, manzanas 0,5-3,5 kg…); el cambio es ≥ 1 € y el pago de 10, 20 o 50 €; trozos: longitud 2-12 m, trozo 15-90 cm, 4-40 trozos. El peso nunca queda en un empate de 0,5 céntimos. Un test comprueba cada cota.

## Casos reservados

Vacíos. `esReservado` existe y se prueba que no sale nada reservado.

## Ejercicios de varios pasos (para que decida Juan Luis si los quiere así)

Todos tienen **una sola pregunta y un solo campo**, pero el alumno hace varios pasos por dentro, como pide el enunciado de la ficha:
- Ej. 1, tipos «fracción de una fracción» y «del resto» (2-4 operaciones).
- Ej. 3 entero (cambio: 4 operaciones; peso: producto y redondeo; trozos: división y cortar).

## Errores con nombre

21 ids en `ERRORES_PROPIOS` (p. ej. `calcula-lo-que-queda`, `fraccion-del-total`, `solo-primer-paso`, `no-redondea`, `redondea-truncando`, `redondea-al-alza`, `coma-corrida`), todos con nombre y pista en es/en (test). Cada ítem tiene al menos 2. Se rompió la lógica una vez (se quitó el filtro de igualdad con la buena): 3 tests fallan.

## No comprobado

- **Chrome**: el navegador headless de esta sesión no llega a cargar ni la práctica ya entregada `2e-decimales` (se queda en «Cargando…», también con `?probar=1`), así que no se ha visto el DOM a 375 y 1200 px ni probado un acierto, un fallo y «No lo sé» en es/en. Lo más delicado: que la barra SVG quepa a 375 px y el campo con la unidad al lado.
- Las explicaciones y enunciados se revisaron a mano solo en una muestra; los tests comprueban que limpian y acaban en la solución.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-problemas-fracciones.test.js tests/practicas-ayuda-2e-problemas-fracciones.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-problemas-fracciones/?probar=1
```
