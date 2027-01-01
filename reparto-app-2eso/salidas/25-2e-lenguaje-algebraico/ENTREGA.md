# ENTREGA · Tarea 25 · Práctica de 2.º «Lenguaje algebraico» (`2e-lenguaje-algebraico`)

Sesión `s-20270101T115351-9c5ca6ab` («P2E T25 (MEDIO)», abierta por el lanzador, sin nadie delante), relevo de
`s-20270101T052647-87947304` (su reclamo caducó sin cierre; dejó el código y los dos tests sin comitear, que se recogen aquí).
**Commit del código: `d941c57e`.** `npm test`: **4442/4442, código de salida 0**.

## Qué se entrega

| Fichero | Qué |
|---|---|
| `practicas/2e-lenguaje-algebraico/logica.js`, `reserva.js` (nuevos) | generadores, soluciones por valor (`polinomios.js`), errores con nombre, cotas por contexto; `CASOS_HOJA` y `HUELLAS_EXAMEN` vacíos |
| `textos.js`, `practica.js`, `estilos.css` | textos es/en, explicaciones «No lo sé», montaje de los 4 ejercicios |
| `tests/practicas-2e-lenguaje-algebraico.test.js` y `tests/practicas-ayuda-2e-lenguaje-algebraico.test.js` | fuerza bruta (3000 ítems por ejercicio) y ayuda (1000 por ejercicio e idioma) |

No se ha tocado `_comun/`, otras prácticas, `src/`, el catálogo ni `disponible`. Los alumnos no ven nada.

## Ejercicios (id de catálogo 129, 4 ejercicios)

1. **Traduce** (2E-ALG-01): 10 plantillas con dos o más operaciones y paréntesis; se construye/teclea la expresión y se compara por polinomio (`2(x+5)` = `2x+10`).
2. **Expresa con letras** (2E-ALG-02): 7 contextos (edad dentro de/hace n años, edad de la madre, compra, perímetro, consecutivos/pares/impares, descuento).
3. **¿Para qué es la letra?** (2E-ALG-03): tres botones (incógnita, variable de una fórmula, número cualquiera); ecuaciones, 8 fórmulas reales y 5 identidades.
4. **La fórmula de la relación** (2E-ALG-32): taxi, gimnasio, móvil, fiesta (lineales), cuadrado y rectángulo (cuadráticas).

## Cotas de realismo

Cada contexto declara su rango en `CTX2`/`CTX4` (p. ej. edad dentro de 2-20 años, la madre 3-4 veces la hija, compra de 2-6 unidades a 1-5 €, descuento 1-10 € por unidad, bajada de taxi 2-5 € y 0,80-2,00 €/km). Los tests las tienen escritas aparte y fallan si se sueltan.

## Casos reservados

Vacíos; `esReservado` se consulta en todos los generadores y se prueba con un caso temporal.

## Ejercicios de varios pasos

Ninguno: cada ítem pide una sola cosa.

## Errores con nombre

38 (`ERRORES_PROPIOS`), con nombre es/en; el fallo se pasa a `api.responder` con su `error`. Los que valen lo mismo que la buena o que otro se descartan por ítem.

## No comprobado

- **Chrome**: no se ha abierto la práctica en navegador (sesión automática, sin nadie delante). Solo tests y `npm test`. Lo delicado: fichas/teclado a 375 px y los botones del ej. 3. Lo mira la revisión del tema ALG.
- Las mutaciones a propósito las hizo la sesión anterior (latido de las 05:36Z); en esta no se repitieron.

## Cómo probarla en 1 minuto

```
node --test tests/practicas-2e-lenguaje-algebraico.test.js tests/practicas-ayuda-2e-lenguaje-algebraico.test.js tests/practicas-no-lo-se.test.js
npm run servir   # y abrir /practicas/2e-lenguaje-algebraico/?probar=1
```
