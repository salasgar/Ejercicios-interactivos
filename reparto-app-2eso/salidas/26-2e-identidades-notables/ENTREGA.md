# ENTREGA · Tarea 26 · Práctica de 2.º «Identidades notables» (`2e-identidades-notables`)

Sesión `s-20270101T054638-f547728b` («P2E T26 (MEDIO)», abierta por el lanzador, sin nadie delante).
**Commit del código: `93e50a94`.** `npm test`: **4304/4304, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-identidades-notables/logica.js`, `reserva.js` (nuevos) | generadores, soluciones, lectura de lo tecleado y errores con nombre; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `textos.js`, `practica.js`, `estilos.css` | textos es/en, pistas, explicaciones «No lo sé» con modelo de áreas (`modeloDeAreas` de `_comun/polinomios.js`), campo de desarrollo y casillas |
| `tests/practicas-2e-identidades-notables.test.js` (11 tests) y `tests/practicas-ayuda-2e-identidades-notables.test.js` (7) | 3000 ítems por ejercicio con segundo camino (evaluar en números); 1000 por ejercicio e idioma para «No lo sé» |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 130, 3 ejercicios)

1. **Cuadrado de una suma o diferencia** (2E-ALG-13): se teclea el desarrollo `(ax ± b)²` de tres términos; cuatro plantillas.
2. **Suma por diferencia** (2E-ALG-14): se teclea el desarrollo de `(u + v)(u − v)`; ocho variantes (plantilla y orden).
3. **Al revés** (2E-ALG-15): dado el desarrollo, se rellenan casillas: 2 para `(□ + □)²`, 4 para `(□ + □)(□ − □)`.

## Cotas de realismo

Sin contextos: cotas numéricas en `COTAS` (coeficiente de la letra ≤ 5, número ≤ 12 en suma por diferencia y ≤ 9 en el cuadrado, primer término positivo, sin términos semejantes). Los tests las tienen escritas aparte y fallan si se sueltan.

## Casos reservados

Vacíos; `esReservado` se prueba con un caso temporal.

## Ejercicios de varios pasos

Ninguno: cada ítem pide una sola cosa (el desarrollo o las casillas).

## Errores con nombre

Los comunes de `polinomios.js` (7 ids usados) y tres propios: `copia-los-cuadrados`, `signo-del-segundo`, `no-conjugados`; todos con nombre es/en y pista. En los ej. 1 y 2 no hay opciones: lo tecleado se reconoce contra esos errores.

## No comprobado

- **Chrome**: no se ha abierto la práctica en navegador (las sesiones automáticas no lo consiguen). Solo tests y `npm test`. Lo delicado: el mensaje de lectura en vivo, las casillas a 375 px y la figura de áreas en la explicación.

## Propuestas

- `polinomios.js` no tiene lector de casillas; `logica.js` lo resuelve con `leerCasilla`. Podría subir a la pieza común.
- Ej. 3 producto: solo se aceptan factores conjugados (a+b)(a−b) o (b+a)(a−b); (a+b)(b−a) se da por mala porque vale lo opuesto.
- Desarrollos sin reducir o con paréntesis se rechazan con un aviso, sin contar como fallo.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-identidades-notables.test.js tests/practicas-ayuda-2e-identidades-notables.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-identidades-notables/?probar=1
```
