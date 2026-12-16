# Cotejo de Pitágoras con el papel de la U8 (tarea 273, s-20261215T232705-a4e03ac0, 16-12-2026)

Escrito por la publicación del paquete 3. **No lleva ningún caso de examen** (solo recuentos). Los scripts se quedaron fuera
del repositorio (/tmp/s273, se pierden al reiniciar): abajo va el método para rehacerlo.

## Qué se ha hecho
Extractor (Python) sobre todo el papel de la U8 que existe el 16-12: las seis hojas, sus soluciones, el banco y los
`figuras-semanaN.json` (en claro); las filas de `casos-examen-semanaN.tsv` y `cuestionario-semanaN-casos.tsv` (todas las
variantes de los exámenes semanales 1-5); y las versiones de los dos finales (examen, ejemplo, recuperación y breve, con sus
soluciones). Cada trozo (ejercicio del .tex, fila del TSV, figura del JSON) **que habla de Pitágoras** (hipotenusa, cateto, diagonal,
escalera, cable, rampa, rombo, trapecio, √…) y en el que aparecen **dos o tres lados de una de las 54 ternas del acta** cuenta como
un caso. Es **conservador**: en los finales, los trozos de las soluciones son largos y cuentan de más.

Resultado: la hoja 3 (con sus soluciones y figuras) usa unas 30 de las 54 ternas; el examen 3 (todas sus variantes), 14; el final A,
hasta 30 (sobrecontado); entre las hojas, los exámenes y los finales, **52 de 54 ternas**.

## Lo que pasa con las tres prácticas del paquete 3 (20 000 ítems por ejercicio, semilla fija)
| Práctica | Sin reserva: de la hoja / de examen | Con todo apartado |
|---|---|---|
| `hipotenusa-o-cateto` (por triángulo entero) | ej. 1: 11 070 / 12 840 (de 14 942 con ángulo recto); ej. 2: 14 773 / 16 377; ej. 3: 16 309 / 15 924 | no genera («sin ternas libres») |
| `pitagoras-figura` (por lo que se sabe) | ej. 1-4: 16 381 / 16 209 · 15 979 / 17 315 · 17 507 / 17 507 · 16 728 / 17 381 | no genera («todo reservado») |
| `errores8`, tipos de Pitágoras (por lo que se sabe) | unos 3000 / 2700 de cada ~4700 por ejercicio | 10 casos de Pitágoras |

Prueba suave: apartando **solo el examen 3 y el final A** y **por lo que se sabe** (no por triángulo entero), `hipotenusa-o-cateto`
2 y 3 se quedan bien (52 y 61 casos, máximo 3 % y 6,7 %), pero `pitagoras-figura` no: ej. 1, 18 casos (máximo 22 %); ej. 3, 3 casos
(máximo 37 %); ej. 4, 14 %.

## Por qué no tiene arreglo sin decidir
El acta deja **54 ternas** (sin calculadora, hipotenusa reconocible), la regla 11 dice que el mismo triángulo en otro contexto es
el mismo caso, y la hoja 3, el examen 3 (con todas sus variantes) y el final A ya usan casi todas. Lo que pide la regla 11 no cabe con
la variedad del 10 %. **Es una decisión de Juan Luis** (está en su lista de decisiones del lanzador). Opciones:
- **A.** En Pitágoras, el caso es **el triángulo con lo que se sabe y su contexto** (la escalera 3-4-5 no es el triángulo de catetos 3 y
  4). Se apartan así los del examen 3 y el final A, y de la hoja 3 sus ítems tal cual. Es la que más variedad deja.
- **B.** Se apartan solo **el examen 3 y el final A**, por lo que se sabe (sin contexto), y la hoja no; `pitagoras-figura` necesita
  entonces más ternas en el ej. 3 (por ejemplo, decimales en el patio y el campo) o bajar el listón de variedad en ese ejercicio.
- **C.** Que la app no aparte nada en Pitágoras: la hoja y el examen se hacen en papel y la app es práctica de la destreza (es lo que
  hace hoy, con la reserva vacía).
Recomendación de esta sesión: **A**, por ser la regla 11 con el contexto como parte del caso. Con cualquiera, la reabierta tiene que
volver a cotejar con un extractor más fino en los finales (un caso por apartado, no por ejercicio).

## Para rehacerlo
Por trozo, los números con un decimal como mucho, en décimas; las líneas `\draw`/`\fill` y las coordenadas `at (…)` fuera; los
`.tex` de los semanales no (sus variantes ya están en el TSV). Huellas con `huellaCaso('pitagoras', …)` de `geometria.js`: lo que se
sabe con `incognita` (dos catetos → `{ a, b, incognita: 'c' }`; cateto e hipotenusa → `{ a, c, incognita: 'b' }`); el triángulo entero,
sin `incognita`. Los recuentos de arriba salen de generar con `declaracionDe` (como la base) y contar las huellas.

## Decisión de Juan Luis (16-12-2026): opción A
En Pitágoras, el caso es **el triángulo con lo que se sabe y su contexto**: la escalera 3-4-5 no es el mismo caso que el triángulo
de catetos 3 y 4 sin contexto, ni que el cable 3-4-5. Se apartan así los casos del examen 3 (todas sus variantes) y del final A, y de
la hoja 3 sus ítems tal cual. `esReservado` de `hipotenusa-o-cateto`, `pitagoras-figura` y los tipos de Pitágoras de `errores8` pasa
a esa huella (lo que se sabe + contexto). Quien lo aplique vuelve a cotejar con el extractor más fino en los finales (un caso por
apartado) y comprueba que la variedad del 10 % se cumple. Lo dijo él en la sesión de correo del 16-12, a la pregunta de su lista.
