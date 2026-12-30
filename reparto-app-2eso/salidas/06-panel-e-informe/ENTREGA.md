# Entrega de la tarea 06 del reparto P2E: el bloque B del curso (panel e informe por vista)

Sesión s-20261230T212914-36d47589 («P2E T06 (ALTO)»), 2026-12-30. Aplica `docs/diseno-curso-2eso.md`, §9 y §10,
**bloque B**, con las funciones de `practicas/_comun/cursos.js` que dejó la 03 (`VISTAS`, `vistaPorId`, `alumnoEnVista`,
`unidadesDeVista`, `tareaEnVista`, `practicasDeVista`, `marcaDelCodigo`): se usan y no se duplican. Código en el commit
`4ab35037`.

**Con 2.º apagado y sin `?previa=2`, el panel es exactamente el de hoy**: no hay vista (es `null`) y no se filtra nada.
Un código con `curso: 2` escrito antes de tiempo sigue en su sitio. Comprobado en Chrome (abajo).

## Qué se ha hecho

| Fichero | Qué |
|---|---|
| `src/firebase.js` | `crearCodigos(lista, { curso })`: con 1 (o sin él), el documento de siempre; con 2, el campo. `cambiarMarcaCurso(codigo, { curso, pendientes })`: volver a 1.º o quitar los pendientes borra el campo (`deleteField`). Curso fuera de 1-4, error |
| `practicas/profesor-vista.js` (nuevo, puro) | La vista del panel: `hayVistas` (2.º encendido o `?previa=2`), `vistaElegida` (null sin vistas), y los filtros que aplica el panel por encima de `cursos.js`: alumnos por número de lista, nombres, datos leídos, tareas y prácticas; columnas Curso y Pendiente, marca nueva, cambio en bloque, «(pendiente de 1.º)» y la frase del «permiso denegado» |
| `practicas/profesor.html`, `practicas/profesor.js` | Selector de vista arriba (oculto sin vistas), recordado en el navegador, con el aviso «2.º en preparación: los alumnos no lo ven» en la vista previa. «Mis alumnos»: una sola lista, con columnas Curso y Pendiente de 1.º (se guardan al cambiarlas), curso de los alumnos nuevos al generar y «Poner en 2.º a los alumnos del n.º __ al __»; el CSV lleva dos columnas más al final. Resultados (todas las vistas de «Ver:»), retrasos, «Qué falla más», «Asignar tareas», fallos uno a uno, tabla de tareas con enlace y sus CSV, filtrados por la vista. Las búsquedas internas (una tarea por su id, leer códigos de resultado) siguen con todo |
| `practicas/profesor-tareas.js` | `tareasPorUnidad(config, vista)` (sin vista, como hoy); fechas de unidad por curso (la 20 no lleva); ejercicios por curso (`practicasDeUnidad` y `retosDeOtraUnidad`: los de su curso o anteriores); la 20 sin ejercicios propios: se añaden de 1.º con «Añadir (★ obligatorio)»; plantilla solo en 1.º (en 2.º y en pendientes, el botón desactivado con su porqué); nombres de unidad de 2.º («2.º · Unidad 1 · …») para no confundirlas con las de 1.º |
| `practicas/profesor-hoy.js` | `calcularHoy({ …, vista, codigos })`: las tareas y los alumnos de la vista, y la vigente, la de sus tareas |
| `herramientas/informe-actividad.mjs` | `--vista 1\|2\|p1`, por defecto 1 (hoy, todo): la vigente se elige entre las tareas de la vista. Con `--codigos` y un CSV de «Mis alumnos» que traiga la columna «Curso», solo los alumnos de la vista; sin la columna, todos. `--tarea N` no se filtra |

## Tests

- `tests/practicas-panel-vistas.test.js` (nuevo, 16): sin vistas no se filtra nada; un código con `curso: 2` no
  desaparece con 2.º apagado; alumnos por vista (un pendiente sale en `2` y en `p1`, nunca en `1`; sin código, 1.º);
  tareas, filas y columnas por vista (con `juntarTareas`); prácticas por vista; columnas, marca nueva, cambio en bloque,
  frase del «permiso denegado»; `crearCodigos` y `cambiarMarcaCurso` con un Firestore de mentira; `--vista`, la vigente
  por vista y el CSV con columna Curso.
- `tests/practicas-editor.test.js` (+2): `tareasPorUnidad(config)` sin vista igual que hoy; con `2`, las nueve de 2.º en
  orden de `numero`; con `p1`, la 20; ejercicios por curso (las unidades de 1.º, como antes del cambio); plantilla por vista.
- `tests/practicas-hoy-tiempos.test.js` (+1): `tareaVigente` y alumnos de «Hoy» por vista.

`npm test`: **3889 en verde, código de salida 0**.

## Comprobación en Chrome sin pantalla

Las cuentas de prueba A y B necesitan sus contraseñas, que solo teclea Juan Luis, y esta sesión no tenía a nadie
delante. En su lugar, `comprobar-panel.mjs` (en esta carpeta) sirve dos copias del repositorio, **antes** (`HEAD` sin
el cambio) y **después**, con `firebase-de-prueba.js` en lugar de `src/firebase.js`: un espacio inventado de siete
alumnos (el 4 y el 5 con `curso: 2` escrito antes de tiempo, el 5 pendiente de 1.º, el 7 sin código), tareas de 1.º,
una de 2.º y una de pendientes, progreso, una asignación y dos fallos. Sin cuenta, sin red y sin leer Firestore. Chrome
con perfil propio en `/tmp` y `kill` en `finally`; al terminar no quedaba ninguno.

| Caso | Resultado |
|---|---|
| Sin `?previa=2`, a 375 y a 1280 px | **Igual que antes**: el panel entero y cada una de las 129 piezas (todas las opciones de «Ver:», «Hoy», editor, «Asignar tareas», fallos), una vez quitados el puerto y las horas. El 4 y el 5 siguen en todas las tablas. Ni aviso ni columnas de curso |
| `?previa=2` | Aviso, selector «1.º ESO · 2.º ESO · Pendientes de 1.º», columnas Curso y Pendiente de 1.º |
| Vista 1.º | Filas 1, 2, 3, 6, 7; columnas de las tareas de 1.º; editor con las 8 unidades y la plantilla |
| Vista 2.º | Filas 4 y 5, con «(pendiente de 1.º)» en el 5; la tarea de 2.º; editor con las 9 unidades de 2.º y la plantilla desactivada; «Hoy» con su tarea y sus 2 alumnos; tabla de enlaces solo con la de 2.º; «Mis alumnos» con todos |
| Vista pendientes | Fila 5; la tarea de la 20; editor con la 20; nueva tarea sin filas propias, se añade un ejercicio de 1.º como ★ (ninguno de 2.º en la lista) |
| Curso con las reglas sin publicar | «La nube no deja guardar el curso todavía: faltan por publicar las reglas de Firestore…» |
| Curso con permiso | Se guarda (`cambiarMarcaCurso`), sale la casilla de pendiente; cambio en bloque del 1 al 3: 2 cambios (el 1 ya estaba); generar con 2.º: `crearCodigos` con `{ curso: 2 }` |
| 375 px en la vista previa | El selector y la caja de curso no desbordan |

Para repetirla: `node reparto-app-2eso/salidas/06-panel-e-informe/comprobar-panel.mjs` desde la raíz (sale con 0 si todo va bien).

## Para Juan Luis

- **Nada cambia hoy en su panel ni para los alumnos.** Para ver lo nuevo: `practicas/profesor.html?previa=2`.
- Las escrituras de curso (columnas, cambio en bloque, generar en 2.º) fallan con una frase clara **hasta que publique
  las reglas** que dejó escritas la 03 (`firestore.rules`, bloque `practicas-alumnos`; instrucciones en
  `salidas/03-curso-y-pendientes/ENTREGA.md`). Sigue sin ser urgente: no cambia nada para 1.º.
- El informe diario no cambia: sin `--vista` es la vista 1, que hoy son todas sus tareas.

## Decisiones de detalle

- Los filtros del panel van en un módulo propio, `practicas/profesor-vista.js`, no en `profesor.js` (que no se puede
  importar sin navegador): así se prueban. Es el único fichero nuevo fuera de los que listaba la ficha, y no toca
  `cursos.js` ni `catalogo.js`.
- Con vistas, un alumno **sin código** cuenta como de 1.º (no tiene marca), y un dato de un código que no es del
  profesor, también.
- Las columnas Curso y Pendiente de 1.º **se guardan al cambiarlas**, sin botón «Guardar»: es una escritura por alumno y
  casi nunca cambia. Volver a 1.º quita también el pendiente.
- La tabla de tareas con su enlace común y el desplegable «Enlaces a» enseñan las tareas de la vista.
- En la unidad 20, lo añadido entra como ★ obligatorio (en las demás, como reto, igual que antes); en su fila se cambia.
- Los fallos uno a uno también se filtran por la vista (por el código del alumno), y su desplegable de tareas, igual.
- El informe solo filtra alumnos si el CSV trae la columna «Curso»: la cuenta lectora no puede listar los códigos y no
  sabe el curso de cada uno de otra manera.
