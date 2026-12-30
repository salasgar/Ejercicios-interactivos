# Entrega de la tarea 02 del reparto P2E: diseño del curso en la app y los pendientes de 1.º

Sesión s-20261230T150447-bb7f53fa («P2E T02 (ALTO)»), 2026-12-30. El documento completo es `docs/diseno-curso-2eso.md`.
No toca código ni tests.

## Lo decidido

1. **Curso y pendientes, en el código del alumno**: `practicas-alumnos/{código}` gana `curso` y `pendientes`, los dos
   opcionales. Sin ellos, es de 1.º y sin pendientes, así que los códigos de hoy no cambian. El alumno ya lee ese
   documento al entrar y el panel ya lo lista: **ninguna lectura más**. El curso se elige al generar los códigos.
2. **Unidades de 2.º en otra tabla**, `UNIDADES_2`, con `n` fijo por tema del 21 al 29 (ENT…EST). `numero` (el orden que
   se enseña) y `desde` se rellenan cuando haya temporización. **`UNIDADES` no cambia.** La tarea y la práctica dicen su
   curso por su unidad, sin campo nuevo.
3. **Pendientes de 1.º**: la casilla en «Mis alumnos» escribe `pendientes: [1]`, y sus tareas van en la **unidad 20**
   («Matemáticas de 1.º pendientes»), con ejercicios de 1.º. Todo alumno de 2.º ve, plegado, un bloque de 1.º con sus
   prácticas. El pendiente ve además ahí sus tareas.
4. **Interruptor `CURSOS` en `catalogo.js`** (2.º, `activo: false`, vigilado por un test): con él apagado, la portada trata
   a todos como de 1.º y el panel es el de hoy. Para mirar 2.º antes: `practicas/?curso=2` (sin código) y
   `profesor.html?previa=2`.
5. **Panel con tres vistas**: 1.º, 2.º y Pendientes de 1.º. Cada una filtra alumnos, tareas, prácticas, «Hoy», el CSV y el
   informe diario (`--vista`).
6. **Reglas**: solo `practicas-alumnos` (create y update), con el texto exacto en el §8. La 03 lo escribe; **lo publica
   Juan Luis** cuando quiera, porque publicarlo no cambia nada para 1.º.
7. **Slugs de 2.º con `2e-`**, de 30 caracteres como mucho. Una tarea puede llevar prácticas de su curso o de uno anterior.

## Para la 03

La lista de ficheros y de tests está en el §10, en dos bloques: A (datos, alumno y reglas) y B (panel e informe). Si no
le caben los dos, cierra A entero y deja B en `hechos/notas/` para que la 05 lo dé de alta.

## Pregunta de fondo para Juan Luis (no bloquea la 03)

¿Las tareas de los pendientes cuentan para aprobar 1.º, y cómo? Hoy el diseño da un marcador sobre 100 por tarea y sus
resultados en el panel, sin ninguna nota de 1.º para el alumno. Una decisión que se cambia con una línea si no le
convence: todos los de 2.º ven las prácticas de 1.º para repasar, no solo los pendientes.
