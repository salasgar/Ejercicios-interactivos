# ENTREGA tarea 254 · `fraccion-de`, ejercicio 5: «Fracción del resto» (U4-3A-03, 3A-04)

Commit 4fcdcbec. Escrito por s-20261207T005244-6e3af077 (caducó sin cerrar) y terminado por s-20261207T073308-fbca26be.

## Qué hace

Gasta a/b de su dinero en una cosa y c/d **de lo que le queda** en otra. Mitad de las veces **hacia delante** (tenía T €, ¿cuánto le queda?) y mitad **hacia atrás** (le quedan N €, ¿cuánto tenía?). Cuatro opciones, como el ejercicio 4.

- Cotas de la ficha (D4.1): denominadores 2, 3, 4, 5, 6, 8 y 10, irreducibles; T de 20 a 200 € en múltiplos de 10; cada gasto y lo que queda, enteros y ≥ 5 €. 1428 casos, 317 parejas, 19 totales (comprobado en el test); sin las 4 parejas de las hojas ni las de los exámenes de la U4 (por huella), ni un paso suelto de un examen.
- Tres escenarios con su cota: cumpleaños de Lucía (ropa y libros; **libros ≤ 80 €**), paga de Hugo (regalo ≤ 60 €, cine ≤ 30 €), fiesta de clase (comida ≥ 20 €, decoración ≤ 60 €).
- Errores con nombre: `del-resto-como-del-total` (hacia delante, si deja 0 € o menos no se ofrece y la solución dice «si fuera del total, no quedaría nada»), `aplica-la-fraccion-a-lo-que-queda`, `olvida-restar-la-segunda`, `olvida-deshacer-la-primera`, `gastado-como-queda`, `da-la-segunda-compra`, `da-la-fraccion-en-vez-de-la-cantidad`, `cuenta-una-parte-de-menos/de-mas`, `duplica-el-dato`. Cada explicación lleva los números del ítem.
- Feedback y «No lo sé» con la barra partida dos veces (la segunda partición, solo en lo que queda) y su leyenda en euros.
- Registrado al final (5.º); `nEjercicios: 5` en la fila 51 del catálogo; fila de `docs/practicas-unidad4.md`.

## Cómo probarlo

`npm run servir` → http://localhost:8080/practicas/fraccion-de/ → «Probar sin código» → ejercicio 5. **Clics pendientes**: sesión del lanzador, sin navegador. Mirar a 375 px que la barra y la leyenda caben.

## Para Juan Luis

- **¿★ en la tarea semanal de la U4, semana 3?** El ejercicio es de la sesión 10 (semana 3), aunque la práctica sale en la semana 2: si lo quieres como ★, va en la de la semana 3. No lo he metido en ninguna.
- Pendiente de una tarea de base: añadir U4-3A-03 y 3A-04 a `DESTREZAS['fraccion-de']` de `_comun/registro.js` (y a la tabla de destrezas de `docs/practicas-unidad4.md`, que hoy dice «—»).
