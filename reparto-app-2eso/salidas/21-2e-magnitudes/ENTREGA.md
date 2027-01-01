# ENTREGA · Tarea 21 · Práctica de 2.º «¿Directa, inversa o ninguna?» (`2e-magnitudes`)

Sesión `s-20270101T035631-b59322f2` («P2E T21 (MEDIO)», Sonnet 5.5, abierta por el lanzador, sin nadie delante), abierta el 2027-01-01 03:56 UTC.
**Commit del código: `03b69c3d`.** `npm test`: **4213/4213, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-magnitudes/logica.js`, `reserva.js` (nuevos) | generadores, soluciones y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos (aún no hay hojas de 2.º de este tema) |
| `practicas/2e-magnitudes/textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé», montaje de los tres ejercicios, proporción en fracciones y tabla HTML |
| `tests/practicas-2e-magnitudes.test.js` (11 tests) y `tests/practicas-ayuda-2e-magnitudes.test.js` (3) | 3000 ítems por ejercicio con un segundo camino; 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 125, 3 ejercicios)

1. **El término que falta** (2E-PRO-02): proporción a/b = c/d con enteros (términos ≤ 150), un campo.
2. **¿Qué relación es?** (2E-PRO-03): una situación por ítem y tres botones (directa, inversa, ninguna). Reutiliza el banco de 31 situaciones de 1.º (`directa-o-inversa`), ya revisado.
3. **Completa la tabla** (2E-PRO-04): tabla de 4 columnas, un hueco (en x o en y) o la constante (30 %); cinco contextos directos y cinco inversos.

## Cotas de realismo

- Ej. 3 directas: fruta, entradas, trabajo, raciones, grifo; inversas: obreros, grifos, velocidad, amigos, páginas. Cada contexto declara sus `xs`, su constante `K` y, en las inversas, `ymin`/`ymax`; respuesta siempre entera. Un test comprueba cada cota y la ley de su clase.
- Ej. 2: sin números generados (banco fijo revisado en 1.º).

## Casos reservados

Vacíos. `esReservado` existe y se prueba (con un caso reservado temporal) que no sale nada reservado.

## Ejercicios de varios pasos

Ninguno: una pregunta y un campo (o tres botones) por ítem.

## Errores con nombre

10 ids propios (`producto-sin-dividir`, `cruzado-mal`, `suma-lo-mismo`, `compensa-con-la-resta`, `usa-la-otra-constante`, `opera-al-reves`, `producto-en-vez-de-cociente`, `cociente-en-vez-de-producto`, `cociente-al-reves`, `suma-de-los-datos`) más los de 1.º en el ej. 2 (`directa-por-inversa`…), todos con nombre y pista es/en (test). Cada ítem tiene ≥ 2 errores distintos entre sí y de la buena. Se rompió `respuestaEj1` una vez: falla el test del ej. 1.

## No comprobado

- **Chrome**: el navegador headless de esta sesión se queda en «Cargando…» (igual que en la 20), así que no se ha visto el DOM a 375 y 1200 px ni probado acierto, fallo y «No lo sé» en es/en. Lo más delicado: que la tabla (`.tabla-prop`) y las fracciones de la proporción quepan a 375 px. Se comprobó solo `node --check` de `practica.js` y que existen todas las importaciones.

## Propuestas para Juan Luis

- En `practicas/2e-magnitudes/` hay versionados `index 2.html`, `practica 2.js` y `textos 2.js` (duplicados de Finder). Los borré por error y los restauré con `git checkout`; no son de esta tarea, conviene eliminarlos a propósito.
- El ej. 2 reutiliza el banco de 1.º; si quiere situaciones propias de 2.º, es tarea aparte.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-magnitudes.test.js tests/practicas-ayuda-2e-magnitudes.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-magnitudes/?probar=1
```
