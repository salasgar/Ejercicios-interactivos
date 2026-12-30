# Pendiente para cuando Juan Luis dé clase en 2.º ESO

> **Desde el 30-12-2026 esto está en marcha** en dos repartos del lanzador, de prioridad baja: **P2E**
> (`reparto-app-2eso/`: inventario de destrezas sin semana, el curso en la app y los pendientes de 1.º, revisión de los
> tipos de septiembre y plan de prácticas) y **SEG** (`mat/2º ESO/apuntes-2eso-bilingue/reparto-2eso/`: infografías y
> hojas). El punto 1 de abajo quedó decidido: prácticas por unidad como en 1.º, en esta misma app con un campo de curso.
> La cobertura la manda el Decreto 235/2022 (`mat/2º ESO/apuntes-2eso-bilingue/comun/saberes-2eso-decreto.md`).

Anotado el 16-12-2026 a petición suya. En el curso 2026-2027 solo da 1.º ESO, y la parte de 2.º
de la app se quedó a medias en septiembre. Antes de empezar, leer también
[decisiones-motor.md](decisiones-motor.md).

## Lo que ya hay

En septiembre de 2026 se escribieron tipos de ejercicio de 2.º ESO en `src/ejercicios/`, siguiendo la
programación del departamento (`2eso_ud-y-temporalizacion_25-26.pdf`, en la raíz del repo pero sin
comitear: si no está, pedírsela):

| Evaluación | UD | Tipo |
|---|---|---|
| 1.ª | UD1 Repaso, potencias | `potencias` (con exponente negativo y cero); la geometría, con `teorema_pitagoras` |
| 1.ª | UD2 Decimales y fracciones | `operaciones_racionales` (nuevo) |
| 1.ª | UD3 Proporcionalidad y porcentajes | `proporcionalidad` (reparto proporcional) y `porcentajes` (aumentos encadenados, interés compuesto) |
| 2.ª | UD4 Polinomios y ecuaciones | `ecuaciones_primer_grado` (x en los dos miembros), `polinomios` y `ecuaciones_segundo_grado` (nuevos) |
| 2.ª | UD5 Sistemas | `sistemas_ecuaciones` (nuevo; sustitución y reducción) |
| 2.ª | UD6 Estadística | `estadistica` (nuevo; Juan Luis eligió el alcance el 12-09-2026) |

Todo esto está en el **modelo antiguo** de la app: tipos sueltos que el profesor reúne en una tarea.
Durante el curso 2026-2027, 1.º ESO pasó a **prácticas por unidad** (`practicas/`), con su contador,
«Caza el error», tareas por semana y un inventario de destrezas común con las hojas y los exámenes
(`docs/coordinacion-unidad1.md`). Los tipos de 2.º no han pasado por nada de eso ni los ha usado ningún
alumno.

## Qué hay que hacer

1. **Decidir con Juan Luis el modelo para 2.º**: prácticas por unidad como en 1.º (lo esperable) o
   los tipos sueltos de `src/ejercicios/`. Hay que hacerlo antes de escribir nada, porque cambia todo
   lo demás.
2. **Fase 7, la 3.ª evaluación**, que nunca se llegó a hacer:
   - UD7 Funciones: tablas de valores, pendiente, ordenada en el origen, lectura de gráficas. Decidir
     con él cómo se pregunta la lectura de gráficas (en septiembre el generador no podía dibujar; hoy
     las prácticas sí tienen figuras).
   - UD8 Geometría plana: preguntarle si basta con los tipos de geometría de 1.º más
     `teorema_pitagoras` o si hace falta algo propio de 2.º.
   - UD9 Cuerpos geométricos: áreas y volúmenes de prismas y cilindros.
3. **Revisar los tipos de 2.º ya hechos** con las reglas que han ido saliendo en 1.º: distractores
   inequívocamente falsos (`CLAUDE.md` y `tests/distractores.test.js`), realismo de todos los números de
   los problemas con contexto (`CLAUDE.md`), no explicar el error en la pregunta, «No lo sé», no repetir
   ítems recientes…
4. **Comprobar la programación del año**: el PDF de 2.º es del curso 2025-2026. Pedirle la
   distribución vigente y cotejar las UD de arriba.
5. **Material de otros cursos**: mirar `ex Dropbox/mat/2º ESO/` (por curso y por unidad, con la
   numeración antigua) antes de hacer material nuevo.
6. Al terminar 2.º, preguntarle si quiere seguir con 3.º ESO o dar la ampliación por cerrada.
