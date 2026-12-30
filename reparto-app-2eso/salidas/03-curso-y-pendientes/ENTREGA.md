# Entrega de la tarea 03 del reparto P2E: el curso en la app y los pendientes de 1.º (bloque A)

Sesión s-20261230T173524-879d8786 («P2E T03 (ALTO)»), 2026-12-30. Aplica `docs/diseno-curso-2eso.md`, **bloque A entero**
(datos, alumno y reglas). El **bloque B** (panel e informe) se deja como tarea propia, como prevé el diseño (§10): no
depende de nada más, toca el panel de 1300 líneas que Juan Luis usa cada día y sus clics necesitan entrar con las cuentas de
prueba. Mejor en una sesión entera que al final de esta. Queda anotado en `hechos/notas/s-20261230T173524-879d8786.md`
para que la 05 lo dé de alta.
En `main` no queda nada a medias: el bloque A funciona solo y, con 2.º apagado, no cambia nada de lo que ven los alumnos.

## Qué se ha hecho

| Fichero | Qué |
|---|---|
| `practicas/_comun/catalogo.js` | `CURSOS` (2.º con `activo: false`), `UNIDAD_PENDIENTES_1` (la 20), `UNIDADES_2` (21-29, una por tema, `numero` 1-9 y `desde: null`), `TODAS_LAS_UNIDADES`, `unidadPorN`, `cursoDeUnidad`, `unidadesDe`, `cursoDePractica`, `cursoActivo`; `cursos` en `SECCIONES` (Ortografía `[1, 2]`, Repaso de todo `[1]`); `unidadesCon(fechas, curso = 1)`. **Ninguna fila de `CATALOGO` ni de `UNIDADES` cambia** |
| `practicas/_comun/cursos.js` (nuevo, puro) | `marcaDelCodigo` (lo que dice el código), `marcaDelAlumno` (lo mismo, pero 1.º si su curso está apagado), `bloquePrimero` (el bloque de 1.º de la portada de 2.º), `seccionesDelCurso`; y, para el bloque B, `VISTAS`, `alumnoEnVista`, `unidadesDeVista`, `tareaEnVista`, `practicasDeVista` (probadas, sin usar aún) |
| `practicas/_comun/tareas.js` | `erroresTareas`: unidad dentro de `TODAS_LAS_UNIDADES`; una tarea lleva prácticas de su curso o de uno anterior (la de la 20, solo de 1.º). `erroresConfig`: fechas de cualquier unidad salvo la 20. `buscarPractica` inyectable (para probar sin prácticas de 2.º en el catálogo) |
| `practicas/_comun/nube.js` | `leerBusquedaRest` devuelve también `curso` y `pendientes` si están y valen; si no, como si no estuvieran |
| `practicas/_comun/espacio.js` | La copia del navegador guarda y devuelve la marca (`marcaGuardable`); `resolverCodigo` la pasa; la de la nube manda sobre la de la copia |
| `practicas/vista-tareas.js` | El contexto lleva `marca` y las unidades de su curso; `seccionesPorUnidad` ordena por `numero ?? n`, no saca unidades sin fecha salvo con `previa`; `seccionesPropias({ curso })`; `numeroDeUnidad`; `esDeOtroCurso` |
| `practicas/portada.js` | Pinta según la marca: unidades de su curso (con su `numero`), Ortografía, **bloque de 1.º** plegado (tareas de la 20 si es pendiente, abierto mientras le quede alguna sin cumplir; prácticas de 1.º por unidad, cada una plegada; «Repaso de todo» dentro) y `?curso=2` sin código (vista previa con aviso) |
| `practicas/semana.js`, `practicas/_comun/textos.js` | Etiqueta «· de 1.º» / «· from 1.º ESO» para un ejercicio de otro curso (nunca en la ortografía); aviso de la vista previa |
| `firestore.rules` | `marcaCursoValida` y `curso`/`pendientes` en el `create` y el `update` de `practicas-alumnos`, el texto del §8. **Sin publicar** |
| `herramientas/probar-reglas.mjs` | Las comprobaciones del §8 (crear y cambiar con `curso: 2, pendientes: [1]` → 200; `curso: 9` → 403; `pendientes: [7]` → 403; otro profesor → 403; volver a 1.º → 200). **Fallan hasta que se publiquen las reglas** |

Tests: `tests/practicas-cursos.test.js` (nuevo, 21 pruebas: 1.º intacto, tablas, interruptor, portada de 1.º, de 2.º y de un
pendiente, tareas, configuración, vistas, slugs de 2.º, secciones y reglas) y tres pruebas más en `tests/practicas-espacio.test.js`
(lectura de la marca con valores buenos y malos, copia del navegador de ida y vuelta, un código de hoy igual que siempre).
`npm test`: 3859 en verde y código de salida 0, también después del último retoque. Código en el commit `0388743f`.

Un test de siempre se ha tocado, solo en la forma: `tests/practicas-semana.test.js` comprueba con una expresión regular el
**texto** de la llamada `seccionesPorUnidad(fechaISO(new Date()), { tareas, unidades })` de la portada. Ahora admite también
`, previa`. No es un test de comportamiento de 1.º: esos no han cambiado.

## Comprobación en Chrome sin pantalla

Perfil y puertos propios, `try/finally` y `kill` (también de los procesos auxiliares, por su perfil; al terminar no quedaba
ninguno). Se compara la versión de antes (`git archive HEAD`) con la de ahora, a 375 y 1280 px, en español y en inglés:

| Caso | Resultado |
|---|---|
| Portada sin código | **Igual** que antes (texto y secciones) |
| Portada con un código de prueba de 1.º (XY4Z, profesor de prueba A) | **Igual** |
| `?curso=2` con ese código | **Igual** (con código, el parámetro no hace nada) |
| Página de la tarea 1 con ese código | **Igual** |
| Panel (`profesor.html`) | **Igual** |
| `?curso=2` sin código | Aviso «Vista previa de 2.º: los alumnos aún no la ven», Ortografía y «Repaso de 1.º». Abierto con clics: las 8 unidades de 1.º con sus prácticas y enlaces de siempre, y «Repaso de todo». Sin desbordar a 375 |

## Cómo se activa lo de 2.º (no ahora)

Es la tarea de activación que dará de alta la 05, con firma en `autorizaciones.md`. Hace falta: reglas publicadas (abajo),
el bloque B hecho, `CURSOS[1].activo = true` y el test del interruptor cambiado en el mismo commit, la guía del profesor con
un apartado de cursos y pendientes, y los alumnos marcados. Antes, para mirar cómo queda: `practicas/?curso=2` sin código.

## Para Juan Luis: publicar las reglas (cuando quiera; no cambia nada para 1.º)

Solo cambia el bloque `practicas-alumnos` (dos campos opcionales más, con su tipo comprobado). Publicarlas no tiene riesgo
y no espera a la activación. Se pegan en la consola de Firebase, pestaña Reglas de Firestore, desde
`/Users/salasgar/Documents/git/Ejercicios-interactivos/firestore.rules`. Después, `node herramientas/probar-reglas.mjs`
(con sus variables de siempre) debe dar en verde las siete comprobaciones nuevas de «Códigos de los alumnos».

## Lo que queda

- **Bloque B** (panel e informe): nota en `hechos/notas/s-20261230T173524-879d8786.md`, para que la 05 lo dé de alta.
- La pregunta de fondo de la 02 (¿cuentan las tareas de pendientes para aprobar 1.º, y cómo?) sigue abierta; no bloquea nada.

## Decisiones de detalle tomadas al escribir el código

- En la portada de 2.º, el bloque de 1.º va **detrás de las secciones propias y delante de las unidades anteriores de 2.º**,
  como las secciones propias en 1.º. El diseño lo listaba al final del todo. Así, un pendiente con tareas lo ve sin bajar
  por todas las unidades de 2.º. Se cambia moviendo `primero` en la lista `secciones` de `pintar()`.
- En la vista previa (`?curso=2` sin código), las unidades de 2.º sin fecha se dan por llegadas. La unidad actual es la de
  `numero` más alto que tenga algo publicado (hoy no hay ninguna).
- Los nombres del panel en `cursos.js` son por elemento (`alumnoEnVista`, `tareaEnVista`), no por lista: el filtro se
  escribe con `filter` donde haga falta.
- La 20 tiene `curso: 1` (`Math.ceil(20 / 20)`): una tarea de la 20 es de 1.º y no lleva la etiqueta «· de 1.º».
