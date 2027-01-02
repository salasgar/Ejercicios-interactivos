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

Regenerado: 2027-01-02T15:46:56Z por s-20270102T152553-8c5607fb (P2E T84, al cerrar la 84: su fila, su línea del registro y la hora)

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

| N.º | Tarea | Precondición (Espera) | Duración | Banda | Encadenable con | Estado |
|---|---|---|---|---|---|---|
| 01 | Inventario de destrezas de 2.º, por tema, con requisitos y test | ninguna | 90 min | ALTO | — | LISTA (s-20261230T142423-48d8674b, 2026-12-30T14:41:15Z) |
| 02 | Diseño técnico: el curso en la app y los pendientes de 1.º | ninguna | 60 min | ALTO | — | LISTA (s-20261230T150447-bb7f53fa, 2026-12-30T15:14:54Z) |
| 03 | Implementar el curso y los pendientes de 1.º | 02 LISTA | 120 min | ALTO | — | LISTA (s-20261230T173524-879d8786, 2026-12-30T18:09:23Z) |
| 04 | Revisar los tipos de 2.º de septiembre | 01 LISTA | 60 min | MEDIO | — | LISTA (s-20261230T172643-b431b937, 2026-12-30T17:32:44Z) |
| 05 | Plan de las prácticas de 2.º y alta de sus fichas | 01, 02, 04 LISTAS | 90 min | ALTO | — | LISTA (s-20261230T210837-4a57a89e, 2026-12-30T21:23:48Z) |
| 06 | Bloque B del curso: el panel y el informe por vista | 03 | 120 min | ALTO | — | LISTA (s-20261230T212914-36d47589, 2026-12-30T21:48:55Z) |
| 07 | Base de las prácticas de 2.º: catálogo, destrezas, esqueletos y test de cobertura | 01, 03, 05 | 90 min | MEDIO | — | LISTA (s-20261230T215859-be6df9ec, 2026-12-30T22:09:07Z) |
| 08 | Pieza común de 2.º: `practicas/_comun/polinomios.js` (monomios, polinomios y ecuaciones exactas) | 05 | 120 min | ALTO | — | LISTA (s-20261230T222834-3f69f8d7, 2026-12-30T23:10:53Z) |
| 09 | Pieza común de 2.º: `practicas/_comun/graficas.js` (el plano cartesiano y las gráficas en SVG) | 05 | 120 min | ALTO | — | LISTA (s-20261230T223932-21ec92a4, 2026-12-30T23:20:59Z) |
| 10 | Pieza común de 2.º: `practicas/_comun/geometria2.js` (la geometría plana de 2.º sobre geometria.js de 1.º) | 05 | 120 min | ALTO | — | LISTA (s-20261230T233841-72b86b36, 2026-12-31T00:32:26Z) |
| 11 | Pieza común de 2.º: `practicas/_comun/cuerpos.js` (los cuerpos geométricos en SVG, sus desarrollos, vistas, áreas y volúmenes) | 05 | 120 min | ALTO | — | LISTA (s-20261230T234843-7a8b9b4a, 2026-12-31T00:46:41Z) |
| 12 | Pieza común de 2.º: `practicas/_comun/estadistica.js` (datos con contexto, tablas de frecuencias, gráficos y medidas) | 05 | 120 min | ALTO | — | LISTA (s-20261231T020356-bc7087bb, 2026-12-31T02:43:10Z) |
| 13 | Práctica de 2.º «Combinadas con enteros» (`2e-combinadas-enteros`) | 07 | 60 min | MEDIO | — | LISTA (s-20261231T233831-5a2ed04b, 2027-01-01T01:26:30Z) |
| 14 | Práctica de 2.º «Potencias y sus propiedades» (`2e-potencias`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T011748-cd4be9fe, 2027-01-01T01:31:57Z) |
| 15 | Práctica de 2.º «Raíces cuadradas» (`2e-raices`) | 07 | 90 min | MEDIO | — | LISTA (s-20270101T014554-4d4a6168, 2027-01-01T01:58:48Z) |
| 16 | Práctica de 2.º «Operaciones con fracciones» (`2e-fracciones-signo`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T020606-d3ef64ca, 2027-01-01T02:19:24Z) |
| 17 | Práctica de 2.º «Combinadas y potencias de fracciones» (`2e-combinadas-fracciones`) | 07 | 90 min | MEDIO | — | LISTA (s-20270101T022610-26a7fb12, 2027-01-01T02:45:39Z) |
| 18 | Práctica de 2.º «Operaciones con decimales» (`2e-decimales`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T025610-d6e64ede, 2027-01-01T03:29:24Z) |
| 19 | Práctica de 2.º «Ordenar y situar en la recta» (`2e-recta-y-orden`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T030556-fdf0ae11, 2027-01-01T03:24:33Z) |
| 20 | Práctica de 2.º «Problemas con fracciones y decimales» (`2e-problemas-fracciones`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T033740-7d7371b5, 2027-01-01T03:54:48Z) |
| 21 | Práctica de 2.º «¿Directa, inversa o ninguna?» (`2e-magnitudes`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T035631-b59322f2, 2027-01-01T04:17:36Z) |
| 22 | Práctica de 2.º «Problemas de proporcionalidad» (`2e-proporcionalidad`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T042634-d39e3779, 2027-01-01T04:42:48Z) |
| 23 | Práctica de 2.º «Porcentajes» (`2e-porcentajes`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T044637-2a5ab2aa, 2027-01-01T05:00:33Z) |
| 24 | Práctica de 2.º «Aumentos y disminuciones» (`2e-variaciones`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T050633-e51907a8, 2027-01-01T05:18:02Z) |
| 25 | Práctica de 2.º «Lenguaje algebraico» (`2e-lenguaje-algebraico`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T115351-9c5ca6ab, 2027-01-01T11:58:54Z) |
| 26 | Práctica de 2.º «Identidades notables» (`2e-identidades-notables`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T054638-f547728b, 2027-01-01T06:00:55Z) |
| 27 | Práctica de 2.º «Ecuaciones de primer grado» (`2e-ecuaciones`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T100646-d072be1b, 2027-01-01T10:15:40Z) |
| 28 | Práctica de 2.º «Problemas con ecuaciones» (`2e-problemas-ecuaciones`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T100207-08ec8931, 2027-01-01T10:20:10Z) |
| 29 | Práctica de 2.º «Ecuaciones de segundo grado» (`2e-segundo-grado`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T140551-1759f805, 2027-01-01T14:15:05Z) |
| 30 | Práctica de 2.º «Ecuaciones con dos incógnitas» (`2e-dos-incognitas`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T104345-06a94879, 2027-01-01T10:57:22Z) |
| 31 | Práctica de 2.º «Métodos de resolución» (`2e-metodos-sistemas`) | 07, 08 | 90 min | MEDIO | — | LISTA (s-20270101T105554-a4edf11c, 2027-01-01T11:28:50Z) |
| 32 | Práctica de 2.º «Sistemas gráficos» (`2e-sistema-grafico`) | 07, 08, 09 | 60 min | MEDIO | — | LISTA (s-20270101T110429-2386e09a, 2027-01-01T11:38:02Z) |
| 33 | Práctica de 2.º «Problemas con sistemas» (`2e-problemas-sistemas`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T114432-ca58767f, 2027-01-01T12:05:45Z) |
| 34 | Práctica de 2.º «Coordenadas y funciones» (`2e-coordenadas`) | 07, 08, 09 | 60 min | MEDIO | — | LISTA (s-20270101T120451-8916f6d5, 2027-01-01T12:21:43Z) |
| 35 | Práctica de 2.º «Lee la gráfica» (`2e-lee-la-grafica`) | 07, 09 | 60 min | MEDIO | — | LISTA (s-20270101T121554-ea15bf89, 2027-01-01T12:45:45Z) |
| 36 | Práctica de 2.º «Crecimiento, máximos y mínimos» (`2e-crecimiento`) | 07, 09 | 60 min | MEDIO | — | LISTA (s-20270101T125527-3d901551, 2027-01-01T13:14:35Z) |
| 37 | Práctica de 2.º «Función lineal y afín» (`2e-funcion-lineal`) | 07, 08, 09 | 60 min | MEDIO | — | LISTA (s-20270101T132738-06f51fd6, 2027-01-01T13:50:51Z) |
| 38 | Práctica de 2.º «Rectas y modelos» (`2e-rectas-y-modelos`) | 07, 08, 09 | 60 min | MEDIO | — | LISTA (s-20270101T141527-c863f39f, 14:44Z) |
| 39 | Práctica de 2.º «Teorema de Pitágoras» (`2e-pitagoras`) | 07, 10 | 90 min | MEDIO | — | LISTA (s-20270101T130426-a2320abd, 2027-01-01T13:25:56Z) |
| 40 | Práctica de 2.º «Áreas y perímetros» (`2e-areas`) | 07, 10 | 90 min | MEDIO | — | LISTA (s-20270101T142537-4208abc2, 2027-01-01T14:53:15Z) |
| 41 | Práctica de 2.º «Semejanza y Tales» (`2e-semejanza`) | 07, 10 | 90 min | MEDIO | — | LISTA (s-20270101T145833-d33c2370, 2027-01-01T15:20:58Z) |
| 42 | Práctica de 2.º «Poliedros y cuerpos» (`2e-poliedros`) | 07, 11 | 60 min | MEDIO | — | LISTA (s-20270101T150416-73d77352, 2027-01-01T15:28:11Z) |
| 43 | Práctica de 2.º «Áreas de cuerpos» (`2e-areas-cuerpos`) | 07, 11 | 90 min | MEDIO | — | LISTA (s-20270101T153456-852a9539, 2027-01-01T15:56:39Z) |
| 44 | Práctica de 2.º «Volúmenes» (`2e-volumenes`) | 07, 11 | 90 min | MEDIO | — | LISTA (s-20270101T154420-c16d78b9, 2027-01-01T16:03:33Z) |
| 45 | Práctica de 2.º «Volumen y capacidad» (`2e-capacidad`) | 07, 11 | 60 min | MEDIO | — | LISTA (s-20270101T160636-b7c3de45, 2027-01-01T16:23:44Z) |
| 46 | Práctica de 2.º «Población, muestra y variables» (`2e-poblacion-y-variables`) | 07, 12 | 60 min | MEDIO | — | LISTA (s-20270101T163415-46c56653, 2027-01-01T16:44:21Z) |
| 47 | Práctica de 2.º «Tablas de frecuencias» (`2e-frecuencias`) | 07, 12 | 60 min | MEDIO | — | LISTA (s-20270101T165521-25ba9a5a, 2027-01-01T17:10:08Z) |
| 48 | Práctica de 2.º «Gráficos estadísticos» (`2e-graficos`) | 07, 12 | 90 min | MEDIO | — | LISTA (s-20270101T171536-13ddc805, 2027-01-01T17:32:07Z) |
| 49 | Práctica de 2.º «Media, mediana y moda» (`2e-centralizacion`) | 07, 12 | 60 min | MEDIO | — | LISTA (s-20270101T172448-180be33d, 2027-01-01T17:34:30Z) |
| 50 | Práctica de 2.º «Analiza los datos» (`2e-analiza-los-datos`) | 07, 12 | 60 min | MEDIO | — | LISTA (s-20270101T173536-a9b9710c, 2027-01-01T17:48:46Z) |
| 51 | Práctica de 2.º «Exponente cero y negativo» (`2e-exponente-negativo`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T175532-cc875f2b, 2027-01-01T18:03:52Z) |
| 52 | Práctica de 2.º «Notación científica» (`2e-notacion-cientifica`) | 07 | 90 min | MEDIO | — | LISTA (s-20270101T180834-4a926270, 2027-01-01T18:22:30Z) |
| 53 | Práctica de 2.º «Decimales periódicos» (`2e-decimales-periodicos`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T181417-47436ded, 2027-01-01T18:25:09Z) |
| 54 | Práctica de 2.º «Redondeo y error» (`2e-aproximacion`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T182639-c79b0388, 2027-01-01T18:37:33Z) |
| 55 | Práctica de 2.º «Repartos, escalas y velocidad» (`2e-repartos-y-escalas`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T184628-235182ae, 2027-01-01T18:57:42Z) |
| 56 | Práctica de 2.º «Compras, divisas y facturas» (`2e-compras-y-facturas`) | 07 | 60 min | MEDIO | — | LISTA (s-20270101T190525-5c6b36e2, 2027-01-01T19:27:12Z) |
| 57 | Práctica de 2.º «Valor numérico y monomios» (`2e-monomios`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T192428-4a01709a, 2027-01-01T19:38:09Z) |
| 58 | Práctica de 2.º «Polinomios» (`2e-polinomios`) | 07, 08 | 90 min | MEDIO | — | LISTA (s-20270101T193422-66456483, 2027-01-01T19:47:29Z) |
| 59 | Práctica de 2.º «Más segundo grado» (`2e-segundo-grado-problemas`) | 07, 08 | 60 min | MEDIO | — | LISTA (s-20270101T195428-377897d5, 2027-01-01T20:08:32Z) |
| 60 | Práctica de 2.º «Patrones y algoritmos» (`2e-algoritmos-y-patrones`) | 07, 08 | 90 min | MEDIO | — | LISTA (s-20270101T201925-ab1ab18b, 2027-01-01T20:33:46Z) |
| 61 | Práctica de 2.º «Parábolas» (`2e-parabolas`) | 07, 08, 09 | 60 min | MEDIO | — | LISTA (s-20270101T202428-8228f6fc, 2027-01-01T20:37:53Z) |
| 62 | Práctica de 2.º «Ángulos de polígonos y triángulos» (`2e-angulos-y-triangulos`) | 07, 10 | 60 min | MEDIO | — | LISTA (s-20270101T204427-3bcda698, 2027-01-01T20:54:50Z) |
| 63 | Práctica de 2.º «Medir y localizar» (`2e-medir-y-localizar`) | 07, 10 | 90 min | MEDIO | — | LISTA (s-20270101T205544-c9cb8ecf, 2027-01-01T21:14:06Z) |
| 64 | Práctica de 2.º «Movimientos en el plano» (`2e-movimientos`) | 07, 09, 10 | 90 min | MEDIO | — | LISTA (s-20270101T210427-f16024cd, 2027-01-01T21:19:45Z) |
| 65 | Práctica de 2.º «Desarrollos y vistas» (`2e-desarrollos-y-vistas`) | 07, 11 | 90 min | MEDIO | — | LISTA (s-20270101T212431-1d5778ac, 2027-01-01T21:44:32Z) |
| 66 | «Léelo en inglés» y «Caza el error» de 2.º, tema ENT (Enteros, potencias y raíces) | 13, 14, 15, 51, 52 | 90 min | MEDIO | — | LISTA (s-20270102T030755-676c2ed2, 2027-01-02T03:44:13Z) |
| 67 | «Léelo en inglés» y «Caza el error» de 2.º, tema FRD (Fracciones y decimales) | 16, 17, 18, 19, 20, 53, 54 | 90 min | MEDIO | — | LISTA (s-20270101T221512-7e6aa153, 2027-01-01T22:30:11Z) |
| 68 | «Léelo en inglés» y «Caza el error» de 2.º, tema PRO (Proporcionalidad y porcentajes) | 21, 22, 23, 24, 55, 56 | 90 min | MEDIO | — | LISTA (s-20270102T033420-ee7889e2, 2027-01-02T03:44:44Z) |
| 69 | «Léelo en inglés» y «Caza el error» de 2.º, tema ALG (Álgebra y ecuaciones) | 25, 26, 27, 28, 29, 57, 58, 59, 60 | 90 min | MEDIO | — | LISTA (s-20270101T232650-e34882fc, 2027-01-01T23:41:49Z) |
| 70 | «Léelo en inglés» y «Caza el error» de 2.º, tema SIS (Sistemas de ecuaciones) | 30, 31, 32, 33 | 90 min | MEDIO | — | LISTA (s-20270101T133520-f33201be, 2027-01-01T14:01:42Z) |
| 71 | «Léelo en inglés» y «Caza el error» de 2.º, tema FUN (Funciones) | 34, 35, 36, 37, 38, 61 | 90 min | MEDIO | — | LISTA (s-20270101T233614-c6ef5d40, 2027-01-01T23:49:52Z) |
| 72 | «Léelo en inglés» y «Caza el error» de 2.º, tema GEO (Geometría plana) | 39, 40, 41, 62, 63, 64 | 90 min | MEDIO | — | LISTA (s-20270101T234508-8d948b04, 2027-01-01T23:59:44Z) |
| 73 | «Léelo en inglés» y «Caza el error» de 2.º, tema CUE (Cuerpos geométricos) | 42, 43, 44, 45, 65 | 90 min | MEDIO | — | LISTA (s-20270101T235513-8e251fd5, 2027-01-02T00:11:59Z) |
| 74 | «Léelo en inglés» y «Caza el error» de 2.º, tema EST (Estadística) | 46, 47, 48, 49, 50 | 90 min | MEDIO | — | LISTA (s-20270101T214427-2516242c, 2027-01-01T21:58:59Z) |
| 75 | Revisar las prácticas de 2.º del tema ENT (Enteros, potencias y raíces) | 66 | 90 min | ALTO | — | LISTA (s-20270102T040711-5ba8c71f, 2027-01-02T04:46:11Z) |
| 76 | Revisar las prácticas de 2.º del tema FRD (Fracciones y decimales) | 67 | 90 min | ALTO | — | LISTA (s-20270102T035736-1754f08f, 2027-01-02T04:28:02Z) |
| 77 | Revisar las prácticas de 2.º del tema PRO (Proporcionalidad y porcentajes) | 68 | 90 min | ALTO | — | LISTA (s-20270102T081642-29030d3c, relevo de s-20270102T043635-87aa2c08, 2027-01-02T08:45:47Z) |
| 78 | Revisar las prácticas de 2.º del tema ALG (Álgebra y ecuaciones) | 69 | 90 min | ALTO | — | LISTA (s-20270102T004556-98893a1a, 2027-01-02T01:52:49Z) |
| 79 | Revisar las prácticas de 2.º del tema SIS (Sistemas de ecuaciones) | 70 | 90 min | ALTO | — | LISTA (s-20270101T162521-d5a5de6e, 2027-01-01T17:05:32Z) |
| 80 | Revisar las prácticas de 2.º del tema FUN (Funciones) | 71 | 90 min | ALTO | — | LISTA (s-20270102T050624-713556e7, relevo, 2027-01-02T05:39:23Z) |
| 81 | Revisar las prácticas de 2.º del tema GEO (Geometría plana) | 72 | 90 min | ALTO | — | LISTA (s-20270102T014630-0309ed5b, 2027-01-02T03:03:53Z) |
| 82 | Revisar las prácticas de 2.º del tema CUE (Cuerpos geométricos) | 73 | 90 min | ALTO | — | LISTA (s-20270102T052629-b7aec57a, relevo de s-20270102T015649-3d6fb67a, 2027-01-02T06:11:33Z) |
| 83 | Revisar las prácticas de 2.º del tema EST (Estadística) | 74 | 90 min | ALTO | — | LISTA (s-20270102T144549-03e692ca, relevo de s-20270102T045659-60c51656, 2027-01-02T15:21:00Z) |
| 84 | Publicar en el catálogo las prácticas de 2.º revisadas (`disponible: true`) | 75, 76, 77, 78, 79, 80, 81, 82, 83 | 45 min | MEDIO | — | LISTA (s-20270102T152553-8c5607fb, 2027-01-02T15:46:56Z) |
| 85 | Activar 2.º para los alumnos (septiembre de 2027) | 06, 84, firma F1, Juan Luis: reglas de Firestore publicadas | 120 min | ALTO | — | PENDIENTE |
| 86 | Temporización de 2.º en la app: semanas, fechas de las unidades y plantilla de tareas | 84, Juan Luis: temporización de 2.º decidida | 90 min | MEDIO | — | PENDIENTE |

Bandas: ALTO = Opus 5.6, esfuerzo Alto · MEDIO = Sonnet 5.6, esfuerzo Medio · BAJO = Haiku 5.5, esfuerzo Medio (tabla de `proyecto.md`).

## Registro de finalizaciones

- 01 · s-20261230T142423-48d8674b · 2026-12-30T14:41:15Z · 17 min · `docs/inventario-2eso.tsv` (241 destrezas), `.md`, test; dos preguntas no bloqueantes en `salidas/01-inventario-destrezas/ENTREGA.md`
- 02 · s-20261230T150447-bb7f53fa · 2026-12-30T15:14:54Z · 10 min · `docs/diseno-curso-2eso.md` (curso en `practicas-alumnos`, unidades 21-29 y 20, interruptor, reglas sin publicar, ficheros y tests de la 03); una pregunta no bloqueante en `salidas/02-diseno-curso/ENTREGA.md`
- 04 · s-20261230T172643-b431b937 · 2026-12-30T17:32:44Z · 7 min · `docs/revision-tipos-2eso.md` (10 tipos: 4 tal cual, 6 con cambios; dos fallos de doble respuesta correcta en `ecuaciones_segundo_grado` y `potencias`)
- 03 · s-20261230T173524-879d8786 · 2026-12-30T18:09:23Z · 34 min · bloque A del diseño (commit 0388743f): curso y pendientes en el código, unidades 20-29, interruptor `CURSOS` (2.º apagado), portada de 2.º con bloque de 1.º y `?curso=2`, reglas escritas **sin publicar**; bloque B (panel e informe) para que la 05 lo dé de alta (`hechos/notas/s-20261230T173524-879d8786.md`)
- 05 · s-20261230T210837-4a57a89e · 2026-12-30T21:23:48Z · 15 min · `docs/practicas-2eso.md` (71 prácticas, 241/241 ids), fichas 06-86 (81), sección de alta en `proyecto.md`, firma F1 en `autorizaciones.md`; aviso del fallo de `potencias` a PU2
- 06 · s-20261230T212914-36d47589 · 2026-12-30T21:48:55Z · 20 min · bloque B del diseño (commit 4ab35037): selector de vista solo con 2.º activo o `?previa=2` (sin vistas, el panel de siempre, comprobado en Chrome contra HEAD), curso y pendiente en «Mis alumnos», resultados/«Hoy»/editor/«Asignar»/fallos/CSV por vista, `informe-actividad --vista`; las escrituras de curso esperan a que Juan Luis publique las reglas de la 03

- 07 · s-20261230T215859-be6df9ec · 2026-12-30T22:09:07Z · ~25 min · catálogo 117-187, DESTREZAS, REPASO_1O, 71 esqueletos y test de cobertura; npm test 3964; Chrome sin hacer (ENTREGA.md)
- 08 · s-20261230T222834-3f69f8d7 · 2026-12-30T23:10:53Z · 42 min · `practicas/_comun/polinomios.js` y su test (commit 45291a97): polinomios exactos, lector, ecuaciones, sistemas, generadores, 43 errores típicos, modelo de áreas y patrón, huella; npm test 3985/3985 sin el test sin comitear de la 09
- 09 · s-20261230T223932-21ec92a4 · 2026-12-30T23:20:59Z · 41 min · `practicas/_comun/graficas.js` y su test (commit 3cf052e0): plano en SVG, lecturas exactas de gráficas a trozos, rectas, parábolas, movimientos con coordenadas, interacción (cursor + confirmar: cuadros < 44 px), 30 errores típicos, 10 contextos con cota; escritura cotejada con polinomios.js; npm test 4003/4003; Chrome a 375 y 1200 px e interactivo

- 10 · s-20261230T233841-72b86b36 · 2026-12-31T00:32:26Z · 54 min · `practicas/_comun/geometria2.js` y su test (commit d1a7a0ed): Pitágoras no exacto (redondeo con enteros, `valorarAproximacion`, `leerRaiz`), 11 figuras de Pitágoras (con `ambiguo` en el doble redondeo), polígonos, congruencia, círculo, 9 plantillas de compuestas, semejanza y Tales, mapa, 47 errores típicos, 27 contextos con cota; npm test 4026/4026; 22 roturas detectadas; Chrome a 375 y 1200 px
- 11 · s-20261230T234843-7a8b9b4a · 2026-12-31T00:46:41Z · 57 min · `practicas/_comun/cuerpos.js` y su test (commit ca56b79c): cuerpos en perspectiva en SVG (ocultas a trazos, rótulos), policubos, vistas, desarrollos (35 hexominós, 11 cierran; los que no cierran con su defecto), revolución, recuentos, clasificación inclusiva, áreas, volúmenes y Pitágoras en el espacio con pasos, medidas cúbicas y su lector (36π, 3,14 y la tecla π), 54 errores típicos, 18 contextos, llenados y estimaciones con cota; npm test 4048/4048; Chrome a 375 y 1200 px
- 12 · s-20261231T020356-bc7087bb · 2026-12-31T02:43:10Z · 39 min · `practicas/_comun/estadistica.js` y su test (commit 42b2fefc): tablas exactas (h como Fraccion, acumuladas, intervalos [a, b) con marca), media/moda/mediana/rango con pasos, cuartiles con la regla de la infografía (1 + k(n − 1) : 4, = CUARTIL) y las otras cuatro reglas fuera de los distractores, lector (relativa, %, grados, unidad), barras/polígono/histograma/sectores en SVG con cuadrícula legible y 4 engaños con `defectos`, hoja de cálculo con fórmulas es/en, 42 errores típicos, 18 contextos con cota, 30 variables, 8 estudios, conclusiones con su verdad; npm test 4067/4067; 22 mutaciones detectadas; Chrome a 375 y 1200 px
- 13 · s-20261231T233831-5a2ed04b · 2027-01-01T01:26:30Z · 107 min · `practicas/2e-combinadas-enteros/` (commit fc26928c): 4 ejercicios (corchetes de dentro afuera, potencias y raíces con piezas tocables, problemas con signo en 4 contextos con cota, cálculo mental), lógica pura, reservados desde el inicio, 2 tests de fuerza bruta; npm test 4081/4081; sin comprobar el flujo interactivo en navegador
- 14 · s-20270101T011748-cd4be9fe · 2027-01-01T01:31:57Z · 20 min · `practicas/2e-potencias/` (commit 12b73887): 4 ejercicios (signo de la potencia, producto/cociente de igual base, propiedades con base o exponente fijado, combinadas con bases 2, 3 y 5), comparación por valor con BigInt y `otra-forma-equivalente` como fallo (propuesta en la ENTREGA); npm test 4098/4098; Chrome sin comprobar
- 17 · s-20270101T022610-26a7fb12 · 2027-01-01T02:45:39Z · 19 min · `practicas/2e-combinadas-fracciones/` (commit fca37b9e): 4 ejercicios (potencia de una fracción con base y exponente negativos, propiedades con base o exponente fijado, combinada con un paréntesis y combinada larga con potencias y corchetes, estos dos por pasos con opciones también para las potencias); npm test 4146/4146; Chrome sin comprobar
- 18 · s-20270101T025610-d6e64ede · 2027-01-01T03:29:24Z · 33 min · `practicas/2e-decimales/` (commit 9b646391): 4 ejercicios (dividir entre un decimal, combinada con decimales paso a paso, ¿más o menos?, cálculo mental con 0,5/0,25/0,2/0,75); npm test 4185/4185; Chrome 375 px hecho, 1200 px sin hacer
- 19 · s-20270101T030556-fdf0ae11 · 2027-01-01T03:24:33Z · 30 min · `practicas/2e-recta-y-orden/` (commit 3b865eeb): 4 ejercicios (comparar fracciones, situar o leer en la recta, intercalar un decimal, ordenar cuatro cantidades; tocar en vez de arrastrar); npm test 4185/4185; Chrome sin comprobar
- 20 · s-20270101T033740-7d7371b5 · 2027-01-01T03:54:48Z · 17 min · `practicas/2e-problemas-fracciones/` (commit 25fff6e7): 3 ejercicios (fracción de, de una fracción y del resto; el total a partir de una parte; varios pasos con decimales), barra del reparto en SVG; npm test 4199/4199; Chrome sin comprobar
- 21 · s-20270101T035631-b59322f2 · 2027-01-01T04:17:36Z · 21 min · `practicas/2e-magnitudes/` (commit 03b69c3d): 3 ejercicios (el término que falta, ¿qué relación es?, completa la tabla); npm test 4213/4213; Chrome sin comprobar (ENTREGA.md)
- 22 · s-20270101T042634-d39e3779 · 2027-01-01T04:42:48Z · 90 min · `practicas/2e-proporcionalidad/` (commit 2dc9697c): 4 ejercicios (directa, inversa, compuesta con tabla, ¿qué método?); npm test 4230/4230; Chrome sin hacer (ENTREGA.md)
- 24 · s-20270101T050633-e51907a8 · 2027-01-01T05:18:02Z · 30 min · `practicas/2e-variaciones/` (commit 0bd0c174): 4 ejercicios (índice o cantidad final, la cantidad inicial, el porcentaje de variación, dos variaciones encadenadas); npm test 4265/4265; Chrome sin hacer (ENTREGA.md)
- 26 · s-20270101T054638-f547728b · 2027-01-01T06:00:55Z · 40 min · `practicas/2e-identidades-notables/` (commit 93e50a94): 3 ejercicios (cuadrado de suma/diferencia, suma por diferencia, al revés con casillas); npm test 4304/4304; Chrome sin hacer (ENTREGA.md)
- 27 · s-20270101T100646-d072be1b · 2027-01-01T10:15:40Z · 14 min (relevo) · `practicas/2e-ecuaciones/` (commit 946768fa): 4 ejercicios (paréntesis, denominadores, ¿una, ninguna o infinitas?, mixtas e identidad notable); npm test 4328/4328; Chrome sin comprobar (ENTREGA.md)
- 28 · s-20270101T100207-08ec8931 · 2027-01-01T10:20:10Z · 60 min · `practicas/2e-problemas-ecuaciones/` (commit 54cc0945): 4 ejercicios (plantea y resuelve, fracciones del total o del resto, ¿vale la solución?, el mismo problema); npm test 4348/4348; Chrome sin comprobar (ENTREGA.md)
- 32 · s-20270101T110429-2386e09a · 2027-01-01T11:38:02Z · 33 min · `practicas/2e-sistema-grafico/` (commit e6833b02): 3 ejercicios (tabla y recta, el punto de corte, ¿cuántas soluciones?), 13 errores con nombre, comprobada en Chrome (375/1200 px, es/en); `npm test` 4442/4442; oculta
- 33 · s-20270101T114432-ca58767f · 2027-01-01T12:05:45Z · 22 min · `practicas/2e-problemas-sistemas/` (commit c09312e5): 3 ejercicios (elegir el sistema, plantear y resolver, interpretar la solución), 11 contextos con cota, 15 errores con nombre, comprobada en Chrome (375/1200 px, es/en); `npm test` 4462/4462; oculta
- 34 · s-20270101T120451-8916f6d5 · 2027-01-01T12:21:43Z · 27 min · `practicas/2e-coordenadas/` (commit 597868b7): 4 ejercicios (puntos tocar/leer, ¿es función? gráfica o tablas, variables y unidades, tabla de valores), 15 errores con nombre, cotas comprobadas; `npm test` 4489/4489; oculta
- 35 · s-20270101T121554-ea15bf89 · 2027-01-01T12:45:45Z · 70 min · `practicas/2e-lee-la-grafica/` (commit 6e9d36a0): 4 ejercicios (leer un valor, dominio y recorrido, ¿continua o discontinua?, cortes con los ejes), 10 errores con nombre, comprobada en Chrome (375/1200 px, es/en); oculta.
- 36 · s-20270101T125527-3d901551 · 2027-01-01T13:14:35Z · 35 min · `practicas/2e-crecimiento/` (commit 0a47f541): 4 ejercicios (tramos que crecen o decrecen, máximo o mínimo, asociar gráfica e historia, conclusiones de una carrera), 15 errores con nombre, comprobada en Chrome (375/1200 px, es/en); `npm test` 4530/4530; oculta (ENTREGA.md)
- 39 · s-20270101T130426-a2320abd · 2027-01-01T13:25:56Z · 21 min · `practicas/2e-pitagoras/` (commit e3938952): 4 ejercicios (¿es rectángulo?, hipotenusa o cateto, Pitágoras en una figura, problemas con contexto), 12 errores con nombre, comprobada en Chrome (375/1200 px, es/en, ej. 1 y 3 jugados); `npm test` 4547/4547; oculta (ENTREGA.md)
- 41 · s-20270101T145833-d33c2370 · 2027-01-01T15:20:58Z · 23 min · `practicas/2e-semejanza/` (commit 9eb3feb1): 5 ejercicios (razón, lado que falta, Tales, sombras/planos/maquetas, perímetros y áreas), 13 errores con nombre, comprobada en Chrome (375/1200 px, es/en, los cinco ejercicios con una respuesta equivocada); `npm test` 4664/4664
- 42 · s-20270101T150416-73d77352 · 2027-01-01T15:28:11Z · 72 min · `practicas/2e-poliedros/` (commit c4359902): 4 ejercicios (caras/aristas/vértices, nombre del cuerpo, Euler, poliedros regulares), 16 errores con nombre, comprobada en Chrome (375/1200 px, es/en, los cuatro ejercicios con un fallo y «No lo sé»); `npm test` 4683/4683
- 44 · s-20270101T154420-c16d78b9 · 2027-01-01T16:03:39Z · ~20 min · `practicas/2e-volumenes/` y sus dos tests (commit 45387c61): 5 ejercicios de volumen (prisma, cilindro, pirámide y cono, esfera, compuesto o hueco); npm test 4729/4729; Chrome solo arranque

- 46 · s-20270101T163415-46c56653 · 2027-01-01T16:44:21Z · 50 min · `practicas/2e-poblacion-y-variables/` (commit 143535a6): 3 ejercicios (población/muestra/individuo/variable, tipo de variable, recogida y sesgo); npm test 4773/4773; Chrome a 375 y 1200 px
- 47 · s-20270101T165521-25ba9a5a · 2027-01-01T17:10:08Z · 70 min · `practicas/2e-frecuencias/` (commit f9df7d61): 4 ejercicios (recuento, acumuladas, intervalos y marca de clase, tabla con huecos), 26 errores con nombre; `npm test` 4797/4797; Chrome sin hacer (ENTREGA.md)
- 61 · s-20270101T202428-8228f6fc · 2027-01-01T20:37:53Z · 13 min · `practicas/2e-parabolas/` y sus dos tests (commit b608082c): 4 ejercicios (tabla y gráfica, vértice y eje, tipo de función, lineal o cuadrática); npm test 5064/5064
- 62 · s-20270101T204427-3bcda698 · 2027-01-01T20:54:50Z · 25 min · `practicas/2e-angulos-y-triangulos/` y sus dos tests (commit d57e8b7c): 3 ejercicios (suma de ángulos, ¿forman triángulo?, qué determina un triángulo), tiras 2-25 cm, oculta; `npm test` 5079/5079
- 64 · s-20270101T210427-f16024cd · 2027-01-01T21:19:45Z · 17 min · `practicas/2e-movimientos/` y sus dos tests (commit f7a53374): 5 ejercicios (traslación, simetría, giro, qué movimiento, ejes y orden de giro), oculta, comprobada en Chrome (375/1200 px, es/en); `npm test` 5125/5125
- 65 · s-20270101T212431-1d5778ac · 2027-01-01T21:44:32Z · 32 min · `practicas/2e-desarrollos-y-vistas/` y sus dos tests (commit c7d2d0df): 3 ejercicios (cuerpos de revolución, ¿cierra el desarrollo?, vistas), oculta; `npm test` 5140/5140
- 78 · s-20270102T004556-98893a1a · 2027-01-02T01:52:49Z · 67 min · revisión de las 11 prácticas de ALG (`salidas/78-revision-alg/ENTREGA.md`): **las 11 APROBADAS**, ninguna reabierta; barridos de 20 000 ítems × 43 ejercicios con evaluador propio (0 fallos tras los arreglos), lectura a mano, Chrome 172/172 combinaciones; 17 commits de arreglos pequeños con su test (signos, «1x», «a el», un distractor con la misma solución, «0 + 9» de la pieza filtrado, «5 ≤ 7 → no»…) y reserva de la hoja «Before we start» de ALG; npm test 5505/5505
- 81 · s-20270102T014630-0309ed5b · 2027-01-02T03:03:53Z · 77 min · `salidas/81-revision-geo/ENTREGA.md`: las ocho de GEO APROBADAS (143-145, 166-168, 182, 183), ninguna reabierta; 9 arreglos con su test (regla de oro en Medir ej. 2: compás y escalera de tijera eran también longitudes; el «No lo sé» de la diagonal del rombo; realismo del marco de fotos; notación ap y π ≈ 3,14; casos de la hoja «Before we start» reservados); barrido de 680 000 ítems y Chrome 136/136 sin fallos; dos decisiones para Juan Luis ya preguntadas por SEG (sector/corona/arco y Tales en general)
- 68 · s-20270102T033420-ee7889e2 · 2027-01-02T03:44:44Z · 25 min (relevo) · `practicas/2e-leelo-pro/` y `practicas/2e-errores-pro/` (commit 56e08cdd): 4 ejercicios cada una, 257 tests propios y comunes en verde, rotos a propósito y detectados; npm test con 12 fallos ajenos (_comun/estilos.css e inventarios); Chrome sin comprobar (ENTREGA.md)
- 76 · s-20270102T035736-1754f08f · 2027-01-02T04:28:02Z · 35 min + 31 min de relevo · `salidas/76-revision-frd/ENTREGA.md`: **las 9 de FRD APROBADAS** (120-124, 157, 158, 172, 173), ninguna reabierta; barrido de 720 000 ítems con 0 fallos, a mano, reservas de la hoja «Before we start»; 13 arreglos con su test, dos del relevo: en `2e-decimales` ej. 2 elegir un valor falso en un paso contaba como acierto (visto en Chrome) y los botones de operación de `2e-combinadas-fracciones` medían 43,5 px; Chrome 140/140; npm test 5528/5528
- 75 · s-20270102T040711-5ba8c71f · 2027-01-02T04:46:11Z · 40 min · `salidas/75-revision-ent/ENTREGA.md`: las siete de ENT APROBADAS (117-119, 155, 156, 170, 171), ninguna reabierta; 13 arreglos con su test (feedback ligado al error en potencias, raíces, exponente negativo y notación; «600.000» rechazado en notación; «05 es 5»; igualdad encadenada falsa en el cálculo mental; temperatura de −40 a 50 °C acotada; casos de la hoja «Before we start» reservados; selector CSS roto en Léelo; «exponent» → «index»); barrido de 580 000 ítems y Chrome 116/116 sin fallos; npm test 5541/5541; una decisión para Juan Luis (exponent o index)
- 80 · s-20270102T050624-713556e7 (relevo de s-20270102T005619-ca3bd92f) · 2027-01-02T05:39:23Z · ~49 min + 32 min de relevo · `salidas/80-revision-fun/ENTREGA.md`: **las ocho de FUN APROBADAS** (138-142, 165, 180, 181), ninguna reabierta; barrido 20 000 × 31 con 0 fallos (repetido en HEAD), a mano 930 enunciados, sin hojas de papel del tema (reserva vacía); 13 arreglos con su test, dos del relevo vistos en Chrome (la instrucción fija de tocar la gráfica salía en el rojo de los avisos todo el ítem; « ; » en «Has marcado»); Chrome 124/124 en copia de HEAD; npm test 5575/5575; dos decisiones para Juan Luis (el vértice con −b : 2a o con la tabla; *linear* o *affine*)
- 77 · s-20270102T081642-29030d3c (relevo de s-20270102T043635-87aa2c08) · 2027-01-02T08:45:47Z · ~135 min en dos sesiones · revisión del tema PRO: las ocho APROBADAS, 18 arreglos (12 + 6 del relevo), ENTREGA d9983242; npm test 5586/5586; Chrome 124/124; barrido 620 000 sin fallos
- 83 · s-20270102T144549-03e692ca (relevo de s-20270102T045659-60c51656, que relevaba a s-20270102T001637-9596a6d7) · 2027-01-02T15:21:00Z · ~57 min en tres sesiones · `salidas/83-revision-est/ENTREGA.md`: las siete de EST APROBADAS (150-154, 186, 187), ninguna reabierta; 12 arreglos con su test (una pregunta con tres buenas en población ej. 3; `generar` que lanzaba en frecuencias ej. 3; atípico dudoso en analiza ej. 2; muestra del colegio en inglés; puntuación de «Has elegido …» y de las conclusiones; «de el equipo»); barrido 560 000 y Chrome 112 combinaciones sin fallos; npm test 5594/5594. Con la 83, las 75-83 están LISTAS: la 84 ya puede abrirse
- 84 · s-20270102T152553-8c5607fb · 2027-01-02T15:46:56Z · 22 min · las 71 prácticas de 2.º publicadas en el catálogo (commit 9990c4cf), con 2.º apagado; filtro en el panel para que sin vistas no salgan; 137 copias « 2» en `practicas/2e-*` sin borrar (fuera de la ficha); `salidas/84-publicar-catalogo-2eso/ENTREGA.md`

## Incidencias de coordinación

(ninguna)
