# ENTREGA · Tarea 22 · Práctica de 2.º «Problemas de proporcionalidad» (`2e-proporcionalidad`)

Sesión `s-20270101T042634-d39e3779` («P2E T22 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 04:26 UTC.
**Commit del código: `2dc9697c`.** `npm test`: **4230/4230, código de salida 0** (lanzado antes de pulir dos frases de las explicaciones de ej. 1 y 2; después se repasaron los dos tests propios: 17/17).

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-proporcionalidad/logica.js`, `reserva.js` (nuevos) | generadores, soluciones y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `practicas/2e-proporcionalidad/textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé», montaje de los cuatro ejercicios, tabla de magnitudes del ej. 3 |
| `tests/practicas-2e-proporcionalidad.test.js` (11 tests) y `tests/practicas-ayuda-2e-proporcionalidad.test.js` (4) | 3000 ítems por ejercicio con segundo camino; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 126, 4 ejercicios)

1. **Directa** (2E-PRO-05): siete contextos, un campo con su unidad.
2. **Inversa** (2E-PRO-06): seis contextos, un campo con su unidad.
3. **Compuesta** (2E-PRO-07): cinco contextos; el feedback trae la tabla antes/después y si cada magnitud es directa o inversa.
4. **¿Qué método?** (2E-PRO-24): directa, inversa, compuesta, porcentaje, reparto o escala, cuatro botones. Nunca se ofrece «directa» como distractor de porcentaje, reparto o escala (también se resolverían con ella); hay test.

## Cotas de realismo

Tasas: naranjas 1-6 €/kg, entradas 4-14 €, trabajo 8-20 €/h, harina 50-125 g/persona, grifo 5-15 L/min, coche 4-9 L/100 km, atleta 2-5 min/vuelta. Inversas: obreros 2-12 (2-40 días), grifos 2-10 (1-24 h), amigos 2-12 (regalo ≤ 300 €), velocidad 40-120 km/h (1-12 h), lectura ≤ 600 págs, pienso 5-60 vacas. Compuestas: cota propia por contexto comprobada antes y después. Ej. 4: descuentos y porcentajes con resultado entero, repartos exactos, escalas con medida real creíble (plano 2-20 m, maqueta 10-300 m). El test del ej. 4 cazó descuentos con decimales (50 € al 15 %); corregido en el generador.

## Casos reservados

Vacíos; `esReservado` se prueba con un caso temporal.

## Ejercicios de varios pasos

Ninguno.

## Errores con nombre

10 ids propios de ej. 1-3 (`inversa-en-directa`, `directa-en-inversa`, `suma-lo-mismo`, `compensa-con-la-resta`, `producto-sin-dividir`, `cociente-al-reves`, `olvida-dividir`, `todas-directas`, `todas-inversas`, `olvida-una-magnitud`) y 30 `metodo-<real>-por-<elegido>` del ej. 4, todos con nombre es/en; los de ej. 1-3 con pista. Se rompió una cota del ej. 1 a propósito: el test falla.

## No comprobado

- **Chrome**: no se ha abierto la práctica en navegador (máquina saturada por otro proceso; el headless se queda en «Cargando…» en estas sesiones). Solo `node --check`, que existen todas las importaciones y pruebas de los textos. Lo delicado: la tabla `.tabla-prop` a 375 px y los cuatro botones del ej. 4 en dos columnas.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-proporcionalidad.test.js tests/practicas-ayuda-2e-proporcionalidad.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-proporcionalidad/?probar=1
```
