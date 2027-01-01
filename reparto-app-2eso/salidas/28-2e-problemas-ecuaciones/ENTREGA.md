# ENTREGA · Tarea 28 · Práctica de 2.º «Problemas con ecuaciones» (`2e-problemas-ecuaciones`)

Sesión `s-20270101T100207-08ec8931` («P2E T28 (MEDIO)», abierta por el lanzador, sin nadie delante).
**Commit del código: `54cc0945`.** `npm test`: **4348/4348, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-problemas-ecuaciones/logica.js`, `reserva.js` (nuevos) | 11 plantillas de problema en 5 familias (diferencia, consecutivos, perímetro, compra, «veces»), ecuaciones `a·x + b = T` con tres errores con nombre cada una, fracciones del total o del resto, clasificación de soluciones y equivalencia de ecuaciones; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `textos.js`, `practica.js`, `estilos.css` | enunciados y explicaciones es/en, pistas por error, campo numérico y botones de elegir |
| `tests/practicas-2e-problemas-ecuaciones.test.js` (11 tests) y `tests/practicas-ayuda-2e-problemas-ecuaciones.test.js` (9) | 3000 ítems por ejercicio con segundo camino (leer los números del enunciado y buscar x a fuerza bruta); 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 132, 4 ejercicios)

1. **Plantea y resuelve** (2E-ALG-22): 11 historias; o se teclea x, o se elige la ecuación entre cuatro (buena + tres con error con nombre).
2. **Fracciones del total o del resto** (2E-ALG-23): se teclea la cantidad del principio; tres tipos (una fracción, dos del total, la segunda de lo que queda) y tres contextos.
3. **¿Vale la solución?** (2E-ALG-24): con la ecuación y su solución delante, se elige si vale (entera, positiva y razonable) o por qué no.
4. **El mismo problema** (2E-ALG-36): se elige, entre cuatro historias, la que tiene la misma ecuación que la dada (mismos números).

## Cotas de realismo

Una cota por historia (`PLANTILLAS`, rangos de `ej1` y de `comun` para el ej. 4), repetidas aparte en el test: edades 6–19 (padre e hijo: padre 25–56, diferencia ≥ 18), cuerdas 6–40 m, patio 5–25 m de ancho, cuadernos 2–10, ahorros 10–60 €, etc. En el ej. 2 el total es múltiplo de los denominadores (todo entero), ahorros 60–600 €, libro 120–480 páginas, depósito 200–1000 l, y queda al menos 10 y como mucho el 60 %. Las cotas del ej. 3 (edades creíbles 6–16 o increíbles 110–140, etc.) también están en el test. Se descartan los ítems en los que dos errores dan el mismo valor (p. ej. x = d).

## Casos reservados

Vacíos; `esReservado` se prueba con un caso temporal.

## Ejercicios de varios pasos

Ninguno: cada ítem pide una sola cosa (un número o elegir una opción).

## Errores con nombre

Todos los distractores se plantan con un error con nombre (nombre es/en y pista): `olvidar-la-diferencia`, `diferencia-al-reves`, `sumando-suelto`, `consecutivos-como-multiplos`, `repetir-el-siguiente`, `olvidar-un-sumando`, `dos-lados`, `diferencia-una-vez`, `olvidar-el-extra`, `restar-en-vez-de-sumar`, `extra-por-unidad`, `veces-como-mas`, `olvidar-el-multiplicador`, `multiplicador-suelto` (solo con «el doble»), `contestar-lo-gastado`, `contestar-el-resto`, `sumar-en-vez-de-restar`, `solo-una-fraccion`, `solo-la-primera`, `fraccion-del-total`, `sentido-bien`, `sentido-mal`, `sentido-motivo`, `otra-ecuacion` y `otra-respuesta` (número que no es ninguno de los anteriores).

## No comprobado

- **Chrome**: no se ha abierto la práctica en navegador (las sesiones automáticas no lo consiguen). Solo tests y `npm test`. Lo delicado: las cuatro opciones de ecuación y las de historias (texto largo) a 375 px, y el campo numérico.
- Los enunciados de «¿Vale la solución?» con solución negativa o increíble describen situaciones imposibles a propósito (p. ej. «suman 12 años» con 24 de diferencia): es lo que se quiere que el alumno detecte.

## Propuestas

- Ej. 3: un ítem en el que la solución sea entera y positiva pero no creíble solo existe en edades y jardín; el resto de contextos reparten entre válida, con decimales y negativa.
- Ej. 2: las fracciones se escriben «3/4»; podría dibujarse una barra con la pieza común de figuras.
- Una hoja en papel del mismo tema podría reservar casos en `CASOS_HOJA`.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-problemas-ecuaciones.test.js tests/practicas-ayuda-2e-problemas-ecuaciones.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-problemas-ecuaciones/?probar=1
```
