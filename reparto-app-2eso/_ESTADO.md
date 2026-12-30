# TABLÓN DE ESTADO — La app para 2.º ESO (reparto P2E)

**VISTA DERIVADA. No se edita a mano y no es la fuente de verdad.** La verdad está en la
carpeta `hechos/`: un fichero por hecho, cada uno con el identificador de la sesión que
lo escribió en el nombre. Si la tabla de abajo contradice a `hechos/`, gana `hechos/` y
este tablón hay que regenerarlo entero. Reclamar una tarea **no** es escribir aquí: es
escribir un fichero propio en `hechos/reclamos/`; si este fichero está reservado por
otra sesión cuando te toque regenerarlo, no esperes —tu reclamo ya vale— y regenera
cuando puedas. Este párrafo se copia tal cual en cada regeneración.

Ficha del proyecto —rutas, decisiones, git, frase de arranque—: `proyecto.md`
Autorizaciones firmadas: `autorizaciones.md`
Ninguno de los dos se regenera nunca; este fichero sí, entero.

Regenerado: 2026-12-30T21:09:17Z por s-20261230T210837-4a57a89e (P2E T05, al reclamar la 05)

## Antes de hacer nada

0. Lee `CLAUDE.md` y `proyecto.md`. 1. Lee este fichero entero. 2. `git fetch origin` y lista `hechos/reclamos/`,
`terminadas/`, `reabiertas/`, `sustituidas/` y `fallos/`. 3. `date -u`; toda hora la genera el comando que la escribe.
4. El sid se genera en el mismo comando que escribe y comitea el reclamo (comando exacto en cada ficha). 5. `sleep 30` y
volver a mirar; cede si otra sesión llegó antes. 6. Si ganas, regenera este tablón entero y sigue hasta cerrar o soltar.

## Reglas de operación

1. **Una sesión, una tarea, reclamada** en `hechos/reclamos/NN--<sid>.md` (`sesión:`, `tarea:`, `abierto:`, `caduca:` =
   2 × la duración, mínimo 90 min; cierre en línea propia: `CERRADA`, `CEDIDA` o `ABANDONADA`). Con dos reclamos vivos,
   gana el más antiguo. Uno caducado se releva con `releva a: <sid>`.
2. **Cada sesión escribe solo lo suyo**; a `hechos/` solo se añade (`>>`). Nada cuenta sin su marcador `.ok-<sid>`.
3. **Fallos**: `hechos/fallos/NN--<sid>.md` con `parada por: sesión agotada|avería|mal cortada`. Cierres en falso:
   `hechos/reabiertas/`. Choques: `hechos/incidencias/<sid>.md`.
4. **Git**: desde este árbol, rutas explícitas, `add` nunca separado de `commit`, push a `main` (`proyecto.md`). Lo que
   llega a `main` se publica: nada de 2.º visible para los alumnos.
5. **Nada se activa para los alumnos ni se publica en Firestore** sin firma de `autorizaciones.md` (hoy no hay ninguna).
6. **Nombres de alumnos, nunca**: el repositorio es público.
7. **Como mucho 2 subagentes a la vez**, con `model: "sonnet"`. Quien coordina no produce.

El protocolo completo: skill `reparto`, `referencias/concurrencia.md`.

## Tareas

| N.º | Tarea | Precondición | Duración | Banda | Encadenable con | Estado |
|---|---|---|---|---|---|---|
| 01 | Inventario de destrezas de 2.º, por tema, con requisitos y test | ninguna | 90 min | ALTO | — | LISTA (s-20261230T142423-48d8674b, 2026-12-30T14:41:15Z) |
| 02 | Diseño técnico: el curso en la app y los pendientes de 1.º | ninguna | 60 min | ALTO | — | LISTA (s-20261230T150447-bb7f53fa, 2026-12-30T15:14:54Z) |
| 03 | Implementar el curso y los pendientes de 1.º | 02 LISTA | 120 min | ALTO | — | LISTA (s-20261230T173524-879d8786, 2026-12-30T18:09:23Z) |
| 04 | Revisar los tipos de 2.º de septiembre | 01 LISTA | 60 min | MEDIO | — | LISTA (s-20261230T172643-b431b937, 2026-12-30T17:32:44Z) |
| 05 | Plan de las prácticas de 2.º y alta de sus fichas | 01, 02, 04 LISTAS | 90 min | ALTO | — | EN CURSO (s-20261230T210837-4a57a89e, desde 2026-12-30T21:08:37Z, caduca 2026-12-31T00:08:37Z) |

Bandas: ALTO = Opus 5.5, esfuerzo Alto · MEDIO = Sonnet 5.5, esfuerzo Medio · BAJO = Haiku 5.5, esfuerzo Medio (tabla de `proyecto.md`).

## Registro de finalizaciones

- 01 · s-20261230T142423-48d8674b · 2026-12-30T14:41:15Z · 17 min · `docs/inventario-2eso.tsv` (241 destrezas), `.md`, test; dos preguntas no bloqueantes en `salidas/01-inventario-destrezas/ENTREGA.md`
- 02 · s-20261230T150447-bb7f53fa · 2026-12-30T15:14:54Z · 10 min · `docs/diseno-curso-2eso.md` (curso en `practicas-alumnos`, unidades 21-29 y 20, interruptor, reglas sin publicar, ficheros y tests de la 03); una pregunta no bloqueante en `salidas/02-diseno-curso/ENTREGA.md`
- 04 · s-20261230T172643-b431b937 · 2026-12-30T17:32:44Z · 7 min · `docs/revision-tipos-2eso.md` (10 tipos: 4 tal cual, 6 con cambios; dos fallos de doble respuesta correcta en `ecuaciones_segundo_grado` y `potencias`)
- 03 · s-20261230T173524-879d8786 · 2026-12-30T18:09:23Z · 34 min · bloque A del diseño (commit 0388743f): curso y pendientes en el código, unidades 20-29, interruptor `CURSOS` (2.º apagado), portada de 2.º con bloque de 1.º y `?curso=2`, reglas escritas **sin publicar**; bloque B (panel e informe) para que la 05 lo dé de alta (`hechos/notas/s-20261230T173524-879d8786.md`)

## Incidencias de coordinación

(ninguna)
