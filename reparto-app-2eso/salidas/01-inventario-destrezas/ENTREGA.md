# Entrega de la tarea 01 del reparto P2E: inventario de destrezas de 2.º

Sesión s-20261230T142423-48d8674b («P2E T01 (ALTO)»), 2026-12-30.

## Qué hay

- `docs/inventario-2eso.tsv`: **241 destrezas** con id `2E-<TEMA>-NN`, sin semana, en los nueve temas, cada una con sus
  saberes del decreto, si es esencial, sus requisitos de 2.º, lo que hay que traer sabido de 1.º, la dificultad y las
  prácticas de 1.º que ya la practican.
- `docs/inventario-2eso.md`: cómo se lee, cifras por tema, la cobertura de los 52 saberes de A-E, lo que no se practica
  en la app y por qué, y los contenidos esenciales del departamento con sus destrezas.
- `tests/inventario-2eso.test.js`: 8 pruebas (forma, saberes válidos, requisitos sin ciclos, cobertura, esenciales
  coherentes con el .md, ids citados en el .md, prácticas y destrezas de 1.º que existen, y la lista de saberes igual a la
  del decreto si la copia local está). Lo he roto ocho veces, una por comprobación (id repetido, requisito inexistente,
  ciclo, saber sin fila, slug inexistente, destreza de 1.º inexistente, esencial descuadrado, id inexistente en el .md), y
  ha fallado las ocho. `npm test`: 3822/3822, código de salida 0.

## Cifras

| Tema | Filas | Esenciales | Sin práctica de 1.º |
|---|---|---|---|
| ENT Integers, powers and roots | 27 | 10 | 10 |
| FRD Fractions and decimals | 32 | 11 | 14 |
| PRO Proportionality and percentages | 26 | 12 | 10 |
| ALG Algebra and equations | 39 | 15 | 26 |
| SIS Systems of equations | 16 | 11 | 16 |
| FUN Functions | 25 | 15 | 24 |
| GEO Plane geometry | 31 | 13 | 18 |
| CUE Solid shapes | 23 | 7 | 22 |
| EST Statistics | 22 | 8 | 22 |
| **Total** | **241** | **102** | **162** |

Los 52 saberes de A-E: 51 con fila; C.1.3 (construir con herramientas manipulativas y digitales) no se practica en la app,
con la razón en el .md. D.5.3 y E.1.3 se cubren solo en parte (dicho en el .md). El bloque F es transversal.

## Decisiones que he tomado (para las tareas 04 y 05)

1. **Cada contenido, en el tema del reparto SEG**: m.c.d. y m.c.m. en ENT, estimación y error en FRD, coordenadas en FUN,
   movimientos y unidades de superficie en GEO, volumen y capacidad en CUE, pensamiento computacional en ALG.
2. **`practica_1o` usa el `slug`** del catálogo, no el id numérico: es igual de estable y se lee mejor.
3. **La unidad 1 de 1.º no tiene ids en `registro.js`**: lo que viene de ella (jerarquía con naturales, potencias, raíz,
   potencias de 10) se enlaza solo por `practica_1o`.
4. **`esencial` = sí solo si forma parte de un contenido esencial literal del departamento**; las coordenadas (FUN-01)
   cuentan como parte de «Estudio e identificación de gráficas».
5. **Cada tema acaba con una fila de vocabulario y otra de errores típicos**, como las unidades de 1.º, para su «Léelo en
   inglés» y su «Caza el error».
6. **Requisitos entre temas**: el método gráfico de sistemas (SIS-09) y los movimientos con coordenadas (GEO-24 a 26)
   requieren FUN-01. Para la temporización, eso quiere decir que las coordenadas tienen que darse antes que el método
   gráfico, aunque Funciones vaya después de Sistemas, como en la propuesta del 28-12.

## Preguntas de fondo para Juan Luis (no bloquean nada)

- **Fracción generatriz de los decimales periódicos** (`2E-FRD-17`): el decreto no la nombra y la propuesta del 28-12 la
  dejaba «si el departamento la mantiene». Está como no esencial y de dificultad 3. ¿Se queda o se retira?
- **Cuartiles** (`2E-EST-16`): el decreto pide medidas de localización (los incluye) y el departamento solo da media, moda
  y mediana. Están, como no esenciales. Si el departamento no los da, se puede retirar la práctica, no la fila.
