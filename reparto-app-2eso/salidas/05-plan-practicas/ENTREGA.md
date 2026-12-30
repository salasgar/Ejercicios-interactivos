# Entrega de la tarea 05 del reparto P2E: plan de las prácticas de 2.º y alta de sus fichas

Sesión s-20261230T210837-4a57a89e («P2E T05 (ALTO)»), 2026-12-30. No toca código de la app ni tests.

## Qué hay

- `docs/practicas-2eso.md`: el plan. Decisiones (§2), reglas de contenido de las prácticas de 2.º (§3), catálogo con ids
  117-187 y la tabla de ejercicios con su destreza, su interacción y lo que reutiliza (§4), la cobertura id a id (§5), el
  orden de las fichas (§6) y dos preguntas abiertas (§7).
- **81 fichas nuevas, 06-86**, en `reparto-app-2eso/tareas/`. `pendientes.py --reparto P2E`: las 82 vivas entendidas,
  ninguna «SIN ENTENDER»; la 06 sale LIBRE y las demás en ESPERA de lo que les toca.
- La sección «Alta del 2026-12-30: tareas 06-86» al final de `proyecto.md`.
- La firma **F1** (activar 2.º, tarea 85) en `autorizaciones.md`, con su línea vacía, como manda su primer párrafo.
- `plan.py` y `fichas.py` en esta carpeta: la fuente de datos del plan. `python3 …/plan.py` comprueba la cobertura contra el
  TSV; con `--escribir` rehace las tablas del .md y escribe las fichas que no existan.
- Un aviso a PU2 del fallo de `potencias` que encontró la 04 (`reparto-practicas-u2/hechos/notas/s-20261230T210837-4a57a89e-aviso-potencias.md`),
  como pedía la 04: ese generador lo usa 1.º y este reparto no lo toca.

## Cifras

| | |
|---|---|
| Prácticas | **71**: 53 de contenido (38 con algún contenido esencial, 15 sin ninguno) y 18 de «Léelo en inglés» y «Caza el error» (dos por tema) |
| Ejercicios de las de contenido | 210 (3 a 5 por práctica), cada uno una destreza |
| Fichas | 81: panel (06), base (07), cinco piezas comunes (08-12), 53 prácticas (13-65), 9 de Léelo y Caza el error (66-74), 9 revisiones (75-83), publicar (84), activar (85), temporización (86) |
| Cobertura | **241 de 241** ids del inventario, cada uno en un solo sitio: 210 en ejercicios de 2.º, 18 en Léelo o Caza el error, 13 en prácticas de 1.º (repasos puros) |
| Bandas | ALTO: 06, 08-12, 75-83, 85 (16 fichas) · MEDIO: 07, 13-74, 84, 86 (65 fichas) |

## Decisiones que he tomado (todas técnicas; explicadas en el §2 del plan)

1. Los 13 repasos puros de 1.º se practican con las prácticas de 1.º, no con copias para 2.º.
2. El enlace con el inventario va por `DESTREZAS` (`registro.js`) y una tabla `REPASO_1O` nueva, con un test de cobertura
   (lo escribe la 07). Los tipos de `src/ejercicios/` no llevan ids de 2.º (pregunta 2 de la 04).
3. Los generadores de septiembre se importan «solo leyendo»; los arreglos que pidió la 04 se hacen en la lógica de cada
   práctica. `src/ejercicios/` no se edita desde P2E.
4. Cinco piezas comunes nuevas (ALG/SIS, gráficas, geometría de 2.º, cuerpos, estadística); `geometria.js` de 1.º no se toca.
5. Una sola ficha (07) toca el catálogo para dar de alta; otra (84) para publicar. Así ninguna pareja de fichas que pueda
   ir a la vez comparte fichero, y las revisiones por tema van en paralelo.
6. «Caza el error» con el formato vigente (tipo test con los errores típicos como distractores).
7. Sin filtro por fecha dentro de las prácticas de 2.º.

## Para Juan Luis (nada bloquea)

- Las dos preguntas de la 01 siguen abiertas y no frenan nada: **fracción generatriz** y **cuartiles**. Las prácticas los
  traen en un ejercicio propio que se oculta si el departamento no los da.
- **Las reglas de Firestore** que escribió la 03 siguen sin publicar. No corren prisa (hacen falta para la 85, en
  septiembre), pero publicarlas cuando quiera tampoco cambia nada para 1.º.
- La 86 espera a que diga la temporización de 2.º; la 85, su firma F1 y que haya publicado las reglas.

## Comprobado

- `plan.py`: 241 de 241, sin ids de más ni repetidos; las fichas 13-50 son exactamente las prácticas con algún esencial.
- `pendientes.py --reparto P2E`: ninguna «SIN ENTENDER».
- Lectura a mano de las fichas 06, 07, 09, 29, 66, 75, 84, 85 y 86 (cabecera, reclamo, rutas citadas: existen).
- No he tocado código ni tests: no he pasado `npm test`.
