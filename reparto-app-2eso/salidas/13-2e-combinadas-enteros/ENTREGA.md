# ENTREGA — tarea 13, «Combinadas con enteros» (`2e-combinadas-enteros`)

Sesión s-20261231T233831-5a2ed04b (relevo de s-20261231T052832-b7697726, que no dejó nada en el árbol). Commit del código: `fc26928c`.
Catálogo: fila 117, unidad 21, **sigue `disponible: false`** (no se ha tocado ni el catálogo ni nada común).

## Ficheros
`practicas/2e-combinadas-enteros/{logica,reserva,textos,practica}.js`, `estilos.css`; `tests/practicas-2e-combinadas-enteros.test.js` y `tests/practicas-ayuda-2e-combinadas-enteros.test.js`.

## Ejercicios
1. **Corchetes, de dentro afuera** (2E-ENT-04): seis formas con `[ ]` y `( )`, paso a paso como el 4 de 1.º (toca el paréntesis interno y escribe su valor). Errores: derecha-a-izquierda, sin-jerarquía, signo-cambiado.
2. **Con potencias y raíces** (2E-ENT-21): cada potencia o raíz es una pieza que se toca y se calcula; después se escribe el resultado. Errores: raíz-mitad, raíz-negativa, base-por-exponente, (−2)³ / −2² y variantes.
3. **Problemas con signo** (2E-ENT-25): temperatura, submarino, saldo y ascensor; un campo con el número con su signo. Cotas por contexto, con test: −40…50 °C, −400…0 m, −2000…5000 €, plantas −4…15 (recorrido completo, no solo el final; las cotas del test están escritas a mano, independientes de las de la lógica).
4. **Cálculo mental** (2E-ENT-23): compensar en sumas, descomponer y compensar en productos, potencias de 10; la explicación enseña la estrategia. Sin cronómetro.

Todos: producto con «·», inglés sencillo, cada error se pasa a `api.responder` con `error` y `respuesta`, «No sé hacerlo / I don’t know how», explicación que acaba con «La respuesta es …». Reservados (`CASOS_HOJA`, `HUELLAS_EXAMEN`, `esReservado`) desde el principio, vacíos. Sin `PAQUETES_DESDE`, sin filtros de sesión. Sin nombres de alumnos.

## Ejercicios de varios pasos
El 1 y el 2 van por pasos dentro del mismo ítem (objetivo 6 aciertos en vez de 8). Cualquier fallo cierra el ítem como fallo con su error; los pasos bien hechos no se repiten.

## Comprobado
- `npm test`: 4081/4081, código de salida 0 (incluidos `practicas-no-lo-se` y `practicas-cursos`, sin tocarlos).
- 3000 ítems por ejercicio con evaluador independiente (con raíces): valores, errores (enteros, distintos del bueno y entre sí, con texto en TX.error), cotas, variedad (ninguna clave sobre el 10 %), reservados, textos sin `undefined`/`NaN`/`×` en es y en en. 1000 ítems por ejercicio en el test de ayuda.
- Rotura a propósito: una cota de temperatura cambiada → el test falla; restaurada → pasa. (Un distractor igual a la respuesta lo filtra `sinRepetir` de la lógica antes de llegar al test: doble defensa.)
- Carga del módulo en Chrome headless: la pantalla de entrada se pinta sin errores.

## No comprobado
- **El flujo interactivo en el navegador** (tocar, escribir, «No lo sé», 375 y 1200 px, es/en). El guion de clics automático no devolvió resultado y no se repitió. Conviene una pasada a mano: `npm run servir`, `/practicas/2e-combinadas-enteros/`, «Probar sin código». Lo más delicado: las piezas tocables del ejercicio 2 (raíz con raya superior) y el ancho a 375 px.

## Proponer (no hecho, por prohibido)
- `_comun/enteros.js` no entiende `√`: el ejercicio 2 lleva su propio modelo de piezas en `logica.js`. Si la 14/15 necesitan raíces en cuentas, valdría subir `√` al analizador común (tarea de base, ALTO).

## Probarla en un minuto
`npm run servir` → `http://localhost:8080/practicas/2e-combinadas-enteros/` → «Probar sin código» → los cuatro ejercicios.
