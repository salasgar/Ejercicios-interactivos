# Repaso de todo (`practicas/repaso/`)

Pedida por Juan Luis el 2026-12-26: un repaso para después del examen final de cada unidad, con todas las unidades
dadas hasta entonces y el mismo peso para todas; preguntas cortas, que se contesten rápido y sin operaciones largas, de
los contenidos principales y sobre todo de lo que más se falla. Vale para lo que queda del curso 2026-27 (U4 a U8) y,
entero, para los cursos siguientes.

## Qué ejercicio va en cada momento

| Ejercicio | Cuándo | Unidades | Preguntas sin fallos | Puntos | Vidas |
|---|---|---|---|---|---|
| 1 | tras el examen final de la U1 | 1 | 9 | 10 | 5 |
| 2 | tras el de la U2 | 1-2 | 10 (5 de cada) | 12 | 6 |
| 3 | tras el de la U3 | 1-3 | 9 (3 de cada) | 10 | 5 |
| 4 | tras el de la U4 | 1-4 | 8 (2 de cada) | 9 | 5 |
| 5 | tras el de la U5 | 1-5 | 10 (2 de cada) | 12 | 6 |
| 6 | tras el de la U6 | 1-6 | 12 (2 de cada) | 14 | 7 |
| 7 | tras el de la U7 | 1-7 | 14 (2 de cada) | 16 | 8 |
| 8 | tras el de la U8 | 1-8 | 16 (2 de cada) | 19 | 10 |

Enlace directo: `practicas/repaso/?ejercicio=N`. En una tarea semanal: `['repaso', N]`.

## Cómo reparte las preguntas

- **Mismo peso para todas las unidades**: por rondas. En cada ronda sale una pregunta de cada unidad, en orden al azar.
  Los puntos están puestos para que, sin fallos, salgan rondas enteras.
- **Dentro de la unidad** se sortea por el `peso` de cada plantilla: 3, lo que más se falla; 2, lo principal; 1, lo
  principal que suelen saber. En las unidades 1 a 3, el peso sale de los exámenes (`informe-unidadN-por-destreza.md` de
  cada `cierre/`) y de los fallos de la app ([cruce](cruce-fallos-examenes.md)); en las unidades 4 a 8, de los errores
  típicos del inventario, porque sus exámenes no se habían hecho. **Al cerrar cada unidad, revisar esos pesos** con su
  informe: es cambiar un número en `practicas/repaso/banco/uN.js`.
- Tras un fallo, la explicación acaba diciendo de qué unidad es la pregunta, para saber dónde repasarla.

## Ficheros

- `practicas/repaso/comun.js`: el contrato de una pregunta (léelo antes de añadir una).
- `practicas/repaso/banco/u1.js` … `u8.js`: las plantillas de cada unidad.
- `practicas/repaso/logica.js`: las rondas, los puntos y las vidas.
- `tests/practicas-repaso.test.js` (lo común; `UNIDAD=3` para un solo banco) y `tests/practicas-repaso-uN.test.js` (recalcula
  aparte la respuesta de cada plantilla y que toda falsa es falsa).
