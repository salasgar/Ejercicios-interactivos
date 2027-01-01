# ENTREGA · Tarea 23 · Práctica de 2.º «Porcentajes» (`2e-porcentajes`)

Sesión `s-20270101T044637-2a5ab2aa` («P2E T23 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante).
**Commit del código: `c1a68daf`.** `npm test`: **4248/4248, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-porcentajes/logica.js`, `reserva.js` (nuevos) | generadores, soluciones y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `practicas/2e-porcentajes/textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé», montaje, fracciones en HTML |
| `tests/practicas-2e-porcentajes.test.js` (13 tests) y `tests/practicas-ayuda-2e-porcentajes.test.js` (4) | 3000 ítems por ejercicio con segundo camino; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 127, 4 ejercicios)

1. **Porcentaje, decimal y fracción** (2E-PRO-13): %→decimal, decimal→%, fracción→%; incluye menores que 1 % y mayores que 100 %.
2. **Interpretar un porcentaje** (2E-PRO-14): elegir entre cuatro frases («f veces…» o «k de cada 1000»); una sola verdadera.
3. **Porcentaje de una cantidad** (2E-PRO-15): seis contextos, resultado siempre entero.
4. **Parte, total y porcentaje** (2E-PRO-16): calcular el porcentaje, la comparación o el total.

## Cotas de realismo

Cada contexto declara su cota (`pmax` en ej. 2, rangos de cantidad y porcentaje en ej. 3 y 4); los tests las comprueban. En ej. 4 el porcentaje de «parte» va de 5 a 95 % con a lo sumo un decimal (se descartó una bicicleta al 98 %).

## Casos reservados

Vacíos; `esReservado` se prueba con un caso temporal.

## Ejercicios de varios pasos

Ej. 4 «total» son 2-3 pasos solo en la explicación; cada ítem pide una única cosa.

## Errores con nombre

12 ids propios (`coma-1-izq`, `coma-1-der`, `coma-2-der`, `sin-dividir-100`, `sin-por-100`, `fraccion-al-reves`, `cociente-al-reves`, `solo-el-exceso`, `el-complementario`, `pct-de-la-parte`, `olvida-dividir-entre-p`, `olvida-por-100`), todos con nombre es/en y pista.

## No comprobado

- **Chrome**: no se ha abierto la práctica en navegador (las sesiones automáticas no lo consiguen: el headless se queda en «Cargando…»). Solo tests y `node --check`. Lo delicado: las fracciones `.prop-frac` y las cuatro frases del ej. 2 (una columna) a 375 px.

## Propuestas

- Ej. 1 «fracción→%» usa un decimal tecleado; no hay lector de fracciones en `_comun`.
- En ej. 2 las opciones se expresan como «f veces» o «k de cada 1000» para que el porcentaje no se confunda con la frase.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-porcentajes.test.js tests/practicas-ayuda-2e-porcentajes.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-porcentajes/?probar=1
```
