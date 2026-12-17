# Traspaso — Revisión de «Caza el error»

Actualizado: 2026-12-17 · Sesiones previas: 4 (la 4.ª: vistos buenos de los tipo test, árboles dibujados, rojo en las columnas)

## Objetivo
Juan Luis revisa uno a uno, en la web publicada, los 25 ejercicios de las ocho prácticas «Caza el error» de la app
(U1 `errores1`, U2 `errores`, U3-U8 `errores3`…`errores8`). Él los prueba; la sesión le da el enlace de cada uno,
aplica lo que pida, lo sube y le pasa el siguiente. Estaba pendiente desde el 10-12-2026 («algunos puede que no me
gusten»).

## Estado actual
Vistos 13 de los 25 originales; el 16-12 dijo «sí» a pasar también U5-U8 a tipo test (hecho el 17-12):

| Ejercicio | Qué dijo | Hecho |
|---|---|---|
| U1 ej. 1 «¿Hay un error?» | Le gusta. El exponente salía suelto («9 · 7 2») | Arreglado en las ocho prácticas (CSS `display: block`). **Visto bueno** |
| U1 ej. 2 (columnas) | Basta con marcar qué está mal; sin preguntar después qué error es | Quitada la pregunta. **Visto bueno** tras probarlo |
| U1 ej. 3 «Nombra el error» | Quitarlo de las tareas o que salga siempre en castellano | Siempre en castellano (`idioma: 'es'` en el ejercicio; la base lo admite desde el 16-12). Sin visto bueno aún |
| U1 ej. 4 «¿Paso a paso?» | Preguntar «¿está hecho paso a paso?»: «sí» = bien resuelto, «no» = se salta un paso | Invertido (antes «¿Se ha saltado algún paso?»). Falta que lo vuelva a probar |
| U2 ej. 1 «¿Hay un error?» | Le salió dos veces la factorización de 242 | La base ya no repite ningún ítem de los 12 anteriores (antes solo el inmediato), para todas las prácticas; en `errores` la clave son solo los números. Sin visto bueno aún |
| U2 ej. 2 (columnas) | Muy tedioso, demasiado que leer: fuera de las tareas **del curso que viene** | Este curso no se toca. Apuntado en `REGISTRO-DE-MEJORAS.md` (reforma de julio, punto 8) y junto a la tarea 4 de `practicas/_comun/tareas.js` |
| U2 ej. 3 «Nombra el error» | «No me gusta. Elimínalo» | Retirado: `ocultos: [3]` en el catálogo (commit `ccd10a5e`). Ni menú ni editor de tareas; sigue en el código para la tarea 4. Punto 8 de la reforma |
| U3 ej. 1 (columnas) | Quitar la pregunta posterior de qué error es | Quitada, como en la U1, y fuera de `VARIOS_PASOS` (commit `2cf92878`). Sin visto bueno aún |
| U3 ej. 2 «¿Qué error es?» | «Elimínalo» | Oculto (`ocultos: [2]`): lo lleva como ★ la tarea 19 del panel (U3 S4). Punto 8 de la reforma |
| U1 ej. 1, U2 ej. 1, U4 ej. 1 | «Sí» a llevarles el rojo del U3 ej. 3 | `trozosMalos` y `htmlTrozos` comunes en `_comun/procedimiento.js` (pieza a pieza; entera si están mal todos los números); la U2, frases, con `malo` por plantilla (commit `578cc60c`) |
| U4 ej. 1, 2 y 3 | «Elimínalo» los tres: mejor un tipo test con los errores típicos de distractores, preguntando directamente las operaciones | Ocultos (`ocultos: [1, 2, 3]`) y **ej. 4 nuevo, «Elige el resultado»** (`generarElige` en `errores4/logica.js`; commit `b03eda86`). Tarea 22 del panel cambiada por Chrome (elegir 1-3 → 4; 3 de 4). Sin visto bueno aún |
| U3 ej. 3 «¿Error o no?» | En el feedback, solo lo que está mal de la línea mala, con las letras en rojo | `trozosMalos` en `errores3/textos.js`: compara pieza a pieza con la corregida; si la línea entera está mal, entera. En el cálculo y en la explicación, también en el «No lo sé» (commit `1748ea8d`). Sin visto bueno aún |
| U5-U8, todos («sí», 16-12) | Un tipo test como el de la U4 en lugar de sus ejercicios | Ej. 1-3 ocultos y ej. 4 nuevo en cada una (17-12, commits hasta `37e2c282`). U5 «Elige el resultado» (decimales); U6 «Elige la solución» (ecuaciones; cada error aplicado en la línea en que se cometería: `solucionElige`); U7 con las familias del ej. 1; U8 por tipos y paquetes, con la figura. Sin visto bueno aún. Tareas 24, 28 y 33 del panel cambiadas por Chrome el 17-12 (24: el 4 a elegir; 28 y 33: el 4 como ★) |

Todo está comiteado y subido (último commit de la app: `37e2c282`; la publicación del 17-12 salió bien). Si
una publicación falla con «No artifacts named "github-pages"», es de GitHub: `gh run rerun <id>`.

### Sesión 4 (17-12)
**Visto bueno** a U1 ej. 2 y 4, U3 ej. 3 y los cinco tipo test (U4-U8 ej. 4). Lo que pidió, hecho y subido
(commits `518459e2` y `10e5d984`):
- U1 ej. 3 («Nombra el error», en castellano): «no me gusta, quítalo». Oculto (`ocultos: [3]`); la tarea 14 lo lleva,
  ya mandada; apuntado en la reforma (punto 8).
- U2 ej. 1: le gusta, pero «dibujar los árboles de verdad». Dibujados en SVG los de b-dos-arboles, b-factores-11-13 y
  e-sin-terminar (`arbolDe`, `arbolSvg`, `lineaHtml` en `errores/textos.js`); en las columnas del ej. 2, texto.
- U3 ej. 1: «con "No lo sé", los errores en rojo; mira si vale para otros». Hecho en las tres prácticas con columnas
  visibles (U3 ej. 1, U1 ej. 2, U2 ej. 2), en el feedback y en el «No lo sé». Los tipo test no citan línea mala.

## Siguiente paso
Pasarle a probar lo cambiado (comprobar antes que la publicación de `10e5d984` está en `success`):
- U2 ej. 1, los árboles: https://salasgar.github.io/Ejercicios-interactivos/practicas/errores/?probar=1&ejercicio=1
  (salen al azar: dos árboles de 36/48/60/72/90, 242 → 2 · 121 → 11 · 11, o «60 = 6 · 10. Ya no puedo seguir»).
- U3 ej. 1 con «No lo sé»: https://salasgar.github.io/Ejercicios-interactivos/practicas/errores3/?probar=1&ejercicio=1
- U1 ej. 2 y U2 ej. 2, el mismo rojo (`errores1/?probar=1&ejercicio=2`, `errores/?probar=1&ejercicio=2`).

Sin visto bueno todavía: U2 ej. 1 (además de los árboles, lo de no repetir) y U3 ej. 1. Con eso la revisión acaba. Si un cambio afecta a una tarea del panel que aún no ha empezado
(22, 24, 28, 33…), se cambia por Claude in Chrome (botón «Editar» de la tarea, `select` de cada fila, «Guardar», y
recargar para comprobarlo).

Probar en local sin la extensión: Chrome headless por el protocolo de depuración (script `cdp.mjs`, que se borró con el
scratchpad: Node 26 trae `WebSocket`; abrir con `--remote-debugging-port`, esperar a que haya `.eleccion` hasta 20 s,
hacer clic por `Runtime.evaluate` y capturar con `Page.captureScreenshot`). `--dump-dom` no sirve: no espera a la red.
`python3 -m http.server` corta conexiones de vez en cuando: si sale ERR_CONNECTION_RESET, reiniciarlo en otro puerto.

Banda de modelo para retomar: ALTO (Opus 5.5, esfuerzo Alto). Cada petición suya hay que interpretarla y decidir cómo
hacerla, y a veces toca la base común de todas las prácticas.

## Decisiones tomadas
| Decisión | Por qué |
|---|---|
| Los fallos de pantalla se arreglan en el momento, sin esperar a acabar la revisión | No cambian el ejercicio, y él quiere verlo bien al probarlo |
| U1 ej. 3 en castellano en vez de quitarlo de las tareas | El ejercicio vale; lo difícil era el inglés. Lo dio por bueno al ofrecer las dos opciones |
| `idioma` por ejercicio en la base (`practicas/_comun/base.js`, `idiomaDelEjercicio`) | Antes solo se podía fijar el idioma de una práctica entera. Manda también sobre `?idioma=` del profesor |
| Sin repetir en los 12 ítems anteriores (`RECIENTES = 12` en base.js) | Simulado: con 8 aún repetía el 15 % de las sesiones de 15 ítems, con 12 el 2-3 %. Si una práctica tiene pocos ítems, al menos no repite el inmediato, como antes |
| En `errores` (U2), `claveItem` = solo los números | El 242 bien factorizado y el 242 «sin terminar» son plantillas distintas, pero él los ve como el mismo ejercicio |
| El U1 ej. 2 sale de `VARIOS_PASOS` en `tareas.js`; el U2 ej. 2 sigue en la lista | La lista recoge los ejercicios con dos preguntas por ítem; la regla es que quien quite la segunda pregunta lo saque |
| Las tareas de este curso no se tocan aunque un ejercicio salga para el curso que viene | Lo pidió así («para el próximo curso»); la tarea 4 de la U2 ya pasó |
| El menú y la cabecera numeran solo los ejercicios visibles (`numeroVisible` en base.js) | Con `ocultos`, el ej. 4 de la U4 salía como «Ejercicio 4» siendo el único. Desde una tarea manda el número de la tarea; un oculto abierto por enlace conserva el suyo |
| Una tarea que aún no ha empezado se cambia en el panel (por Chrome) cuando lleva un ejercicio retirado | La 22 (U4 S3, desde el 11-1). Las ya mandadas (4 y 19) no se tocan |
| «Elimínalo» a mitad de curso = ocultarlo (`ocultos` en `catalogo.js`), no borrarlo | Borrarlo o bajar `nEjercicios` invalida la configuración de tareas guardada en el panel (`erroresConfig`) si una tarea ya mandada lo lleva, y el progreso se guarda por posición. Oculto: no se ofrece, la práctica cuenta completa sin él, y el enlace de la tarea sigue abriéndolo |

## Descartado — no volver a proponer
| Se descartó | Motivo |
|---|---|
| Dejar el U1 ej. 3 en castellano | El 17-12, ya en castellano: «no me gusta, quítalo». Oculto |
| Quitar el U2 ej. 2 de la tarea 4 de este curso en `tareas.js` | Es para el curso que viene; este curso se queda como se mandó |
| Preguntar después de las columnas qué error es (U1 ej. 2) | Él: basta con saber qué está bien y qué está mal |

## Archivos
- Ejercicios: `practicas/errores1/`, `practicas/errores/`, `practicas/errores3/` … `practicas/errores8/` (cada uno con
  `logica.js`, `textos.js`, `practica.js`, `estilos.css`). Tests en `tests/practicas-errores*.test.js` y
  `tests/practicas-ayuda-errores*.test.js` (la ayuda de «No lo sé» tiene sus propios tests: el 16-12 uno se quedó en
  rojo por no mirarlos).
- `practicas/_comun/base.js`: idioma por ejercicio y ventana anti-repetición.
- `practicas/_comun/tareas.js`: plantilla de tareas del curso y lista `VARIOS_PASOS`.
- Registro ejercicio a ejercicio: memoria `pendiente-revisar-caza-el-error.md` (carpeta de memoria del proyecto en
  `~/.claude/projects/…Ejercicios-interactivos/memory/`). Hay que añadirle cada decisión nueva.
- Reforma de julio: `apuntes-1eso-bilingue/comun/REGISTRO-DE-MEJORAS.md`, apartado «Reforma de fin de curso», punto 8.

## Preferencias para este proyecto
- Un enlace cada vez, «N de 25: Unidad, ejercicio N, «nombre»» y la URL con `?probar=1&ejercicio=N`, que no pide código
  ni guarda nada. Si pide el siguiente mientras se arregla algo, se le da en ese momento.
- Subir solo con `npm test` en **fail 0**, comprobándolo de verdad: el 16-12 un `&&` tras un `grep` subió un commit con
  un test en rojo.
- Probar en local con `python3 -m http.server <puerto>` y Claude in Chrome. Si Chrome guarda en caché la versión
  anterior, cambiar de puerto. Cerrar las pestañas propias y matar el servidor al acabar.
- Git, según el `CLAUDE.md` del repo: commit con rutas explícitas y push desde esta carpeta. Otras sesiones comparten
  el árbol.

## Contexto que no está en los archivos
- Las columnas de las otras «Caza el error» (U3 ej. 1, U4 ej. 2, U5, U7, U8…) también preguntan después qué error es.
  Al llegar a cada una, preguntarle si se quita igual que en la U1.
- Cada «¿Qué error es?» de otras unidades puede tener el mismo problema que el U1 ej. 3 (difícil en inglés).
  Preguntarle si va en castellano.
- Línea F de la mejora de fin de semana (encargo del 16-12): las sesiones del lanzador revisan los fines de semana todos
  los ejercicios de la app, por este orden: U4, U3, U2, U1, U5-U8. Las «Caza el error» solo las anotan; no las tocan
  mientras dure esta revisión. Ver `apuntes-1eso-bilingue/comun/REVISION-APP.md`. El tope sigue en el 85 % de la
  semanal: él pidió primero el 80 % y luego dijo que se dejara en el 85 %.
