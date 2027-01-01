# ENTREGA 30 — «Ecuaciones con dos incógnitas» (`2e-dos-incognitas`)

Commit: 39d4b3df. `npm test`: 4391/4391, código de salida 0. La práctica sigue oculta (`disponible` sin tocar) y no está en ninguna tarea.

## Archivos
`practicas/2e-dos-incognitas/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-dos-incognitas.test.js` y `tests/practicas-ayuda-2e-dos-incognitas.test.js` (nuevos).

## Ejercicios
- **2E-SIS-01**: dada una incógnita, calcular la otra en `ax + by = c`. Coeficientes ±1..9, valor dado ±1..9, respuesta entera o fracción; se escribe.
- **2E-SIS-02**: elegir, entre 4 pares, el que cumple un sistema de 2 ecuaciones (`generarSistema`, solución entera).
- **2E-SIS-03**: despejar una letra (`ax + by = c` o `ax = by + c`); se escribe la expresión y se compara por igualdad de polinomios.

Cotas: coeficientes ±9, constantes hasta `COTAS.constante` (ver `logica.js`), pares de ±12 como máximo.

## Errores con nombre
13 en total, cada uno con pista en es/en. Ej. 1: sustituir sin signo, sin dividir, dividir solo un término, valor en la otra letra, signo del coeficiente. Ej. 2: solo la 1.ª, solo la 2.ª, x e y cambiadas, signo de x, de y, de los dos. Ej. 3: sin cambiar signo, sin dividir, dividir solo un término, despejar la otra letra.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que el mecanismo funciona si se rellenan.

## Ejercicios de varios pasos, figuras
Ninguno. Sin SVG ni figuras.

## Decisiones
- El par con x e y cambiadas se ofrece como distractor en el ej. 2; se verifica falso por ítem con `esSolucion`.
- Ej. 1 solo da valores enteros (la respuesta sí puede ser fracción).
- En el ej. 3 la pieza rechaza `1/2x`; el ejemplo del enunciado usa `(10 − 3x)/2`.
- Durante los tests se arreglaron dos fallos del generador: el ej. 3 sacaba ecuaciones ya despejadas (`x = 5y + 19`), y `signo-del-coeficiente` del ej. 3 duplicaba siempre a `sin-cambiar-signo` (se quitó del ej. 3).
- Rotura a propósito hecha una vez (quitar el filtro de ecuaciones ya despejadas): el test falla; restaurado.

## No comprobado
- **Navegador (Chrome a 375 y 1200 px, es y en)**: no se ha hecho; solo `node --check` de `practica.js` y los tests de lógica y textos. Conviene mirarlo antes de activarla.
- La rotura a propósito se hizo en un solo test, no en los dos archivos.

## Probar en un minuto
`node --test tests/practicas-2e-dos-incognitas.test.js tests/practicas-ayuda-2e-dos-incognitas.test.js`; para verla, abrir `practicas/2e-dos-incognitas/index.html` con el servidor de la app.

## Propuestas (fuera de mi alcance)
- Un `pasos()` en `Ecuacion` de `polinomios.js` para generar explicaciones paso a paso sin repetir código.
