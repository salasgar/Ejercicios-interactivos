# Tarea 69 · «Léelo en inglés» y «Caza el error» de 2.º, tema ALG (Álgebra y ecuaciones)

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: las prácticas de contenido del tema LISTAS (25, 26, 27, 28, 29, 57, 58, 59, 60) · Disparo: automático (el lanzador puede abrirla sola)
Espera: 25, 26, 27, 28, 29, 57, 58, 59, 60
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/69-leelo-errores-alg/`
Ficheros que toca: `practicas/2e-leelo-alg/*` y `practicas/2e-errores-alg/*` (sustituyen los esqueletos de la 07), `tests/practicas-2e-leelo-alg.test.js`, `tests/practicas-2e-errores-alg.test.js` y sus `tests/practicas-ayuda-…` (nuevos)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 69\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/69--$sid.md && git add $R/hechos/reclamos/69--$sid.md && git commit -m "P2E 69: reclamo" -- $R/hechos/reclamos/69--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^69--'
```
Con un reclamo vivo más antiguo de la 69, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/69--$sid.md`) al acabar cada paso grande.

## Objetivo
Las dos prácticas cortas que cierran el tema `ALG` (Álgebra y ecuaciones / Algebra and equations, unidad 24), como las de cada unidad de 1.º:

| Práctica | id | Destreza | Modelo de 1.º |
|---|---|---|---|
| `2e-leelo-alg` «Léelo en inglés» / «Say it in English», 4 ejercicios | 176 | `2E-ALG-38`: Usar en inglés el vocabulario del tema: term, coefficient, degree, like terms, expand, factorise, common factor, solve, both sides, linear, quadratic | `leelo8` (el más reciente; también `leelo3`-`leelo7`) |
| `2e-errores-alg` «Caza el error» / «Spot the mistake», 4 ejercicios | 177 | `2E-ALG-39`: Reconocer y nombrar el error en un procedimiento del tema (errores típicos de polinomios y ecuaciones) | `errores8` y el ejercicio 4 de `errores4` |

**Formato de «Caza el error»** (decisiones de Juan Luis del 10-12 y el 16-12-2026, comentario de `catalogo.js`): tipo
test con los **errores típicos como distractores**. Nada de «nombra el error» ni de «¿quién acierta y qué error cometió
cada uno?». Los errores salen de los errores con nombre de las prácticas del tema (léelas: `2e-lenguaje-algebraico`, `2e-identidades-notables`, `2e-ecuaciones`, `2e-problemas-ecuaciones`, `2e-segundo-grado`, `2e-monomios`, `2e-polinomios`, `2e-segundo-grado-problemas`, `2e-algoritmos-y-patrones`),
uno por destreza del tema, con los números del ítem. Los cuatro ejercicios de cada práctica, a tu criterio con el modelo
de 1.º delante; si te sobra o te falta un ejercicio, dilo en la ENTREGA: el número del catálogo (4, de la 07) lo cambia la 84.

**«Léelo en inglés»**: el vocabulario de la fila `2E-ALG-38` (literal en el TSV) y el de los títulos en inglés de las
prácticas del tema. La notación del tema leída en voz alta (potencias, raíces, fracciones, ecuaciones…) con todas las
lecturas válidas aceptadas: dos lecturas correctas **nunca** son opción buena y distractor (regla de oro; `CLAUDE.md`).

## Reglas de contenido de las prácticas de 2.º (copia de `docs/practicas-2eso.md`, §3; lo común no se lee, por eso va aquí)

Valen además las de `CLAUDE.md` (regla de oro, realismo, git, nombres) y las diez de `reparto-practicas-u2/proyecto.md`
(«Reglas de contenido comunes a todas las prácticas»), con estas precisiones para 2.º. **Si esta copia y el §3 discrepan,
manda el §3.**

1. **Regla de oro.** Todo distractor es inequívocamente falso. Se compara **por valor** (fracciones, decimales,
   porcentajes, potencias, polinomios), **por conjunto** (las soluciones de una ecuación: `−2, 1` y `1, −2` son la misma)
   y **por valor y dimensión** en las medidas (`12 cm` y `12 cm²` son distintas; `3 m²` y `300 dm²`, la misma). Lo que
   teclea el alumno se lee sin `eval` y se compara igual: toda forma equivalente de la respuesta correcta se da por buena.
2. **Signos.** Producto con `·`, nunca `×`; división con `:` en español y `÷` o `:` en inglés; coma decimal en español y
   punto en inglés en los textos, y el lector acepta las dos.
3. **Inglés sencillo**, textos `{ es, en }` en `textos.js`; el ítem en el idioma que sortea la base.
4. **Feedback ligado al error**, con los números del ítem, y cada fallo pasado a `api.responder` con su `error` (nombre
   del error típico) y la `respuesta` del alumno.
5. **Realismo** (regla de Juan Luis del 16-10): la situación es posible y **todos** los números que puede sacar el
   generador son creíbles en su contexto; cada contexto con su cota, y un test que la comprueba.
6. **Una sola pregunta por respuesta** (11-12): un ítem pide una cosa. Varios pasos solo cuando la destreza **es** el
   procedimiento (combinadas paso a paso) y la ficha lo dice; esos ejercicios se listan en la ENTREGA.
7. **«No lo sé»** (`docs/no-lo-se.md`): `explicacion(item, { idioma, t, tt, esc })`, pura, que resuelve **ese** ítem paso a
   paso y acaba con la solución; el feedback del fallo la reutiliza. `noLoSe: { es: 'No sé hacerlo', en: 'I don’t know how' }`.
8. **Variedad**: ningún ítem (por `clave`) en más del 10 % de los 3000 de su ejercicio, y nunca el mismo dos veces seguidas.
9. **Sin fechas**: 2.º no tiene temporización. Nada de `PAQUETES_DESDE` ni filtros por sesión. Cada ejercicio usa solo lo
   de sus ids y de sus requisitos (`requiere` y `repasa_1o` del TSV); los ejercicios, en el orden de los requisitos.
10. **Casos reservados**: `CASOS_HOJA`, `HUELLAS_EXAMEN` y `esReservado` existen desde el principio y los consultan todos
    los generadores, aunque estén vacíos. Si ya hay hojas de 2.º del reparto SEG
    (`mat/2º ESO/apuntes-2eso-bilingue/`), sus casos se excluyen; las huellas de examen, nunca en claro en el repositorio.
11. **Pantalla y accesibilidad**: se lee a 375 px sin desbordar; zonas de toque de 44 px o más; lo que se toca o se
    arrastra, también con el teclado; toda figura es un SVG generado desde los datos del ítem (`viewBox`, rótulos de
    12 px o más) con un texto alternativo que describe lo que se ve **sin dar la respuesta**.
12. **No solo tipo test**: tocar, arrastrar, construir y escribir donde la destreza es hacer; elegir entre opciones solo
    donde la destreza es reconocer o decidir.
13. **Oculta**: la fila del catálogo la pone la 07 con `disponible: false` y la cambia la 84. Lo de 2.º no sale en
    ninguna portada mientras `CURSOS[1].activo` sea `false` (diseño, §6).
14. **Nombres**: solo inventados. El repositorio es público.

## Tests
- `tests/practicas-2e-leelo-alg.test.js`, por fuerza bruta (3000 ítems por ejercicio, semillas fijas): la solución recalculada
  por un segundo camino; todo distractor distinto de la correcta y de los demás por valor (y dimensión); cada error con
  nombre da otro valor o `null`; las cotas de cada contexto; variedad (10 %) y no repetir el anterior; ningún texto de
  alumno, en los dos idiomas, con `×`, `NaN`, `undefined` o `[object`; los casos reservados no salen; las figuras salen
  de la pieza común con los datos del ítem y su texto alternativo no contiene la solución.
- `tests/practicas-ayuda-2e-leelo-alg.test.js`: 1000 ítems por ejercicio en los dos idiomas; la explicación contiene la
  solución que el ejercicio da por buena, calculada con `logica.js`, no copiada de la explicación.
- `tests/practicas-no-lo-se.test.js` y `tests/practicas-cursos.test.js` (comunes; no se editan) siguen en verde.
  **Rompe cada test una vez** a propósito (un distractor igual a la correcta, una cota fuera) y comprueba que falla.

## Chrome
`npm run servir` (u otro puerto si el 8080 está cogido) y `http://localhost:8080/practicas/2e-leelo-alg/` con «Probar sin
código» (nunca el código de un alumno), **a 375 px y a 1200 px, en español y en inglés**: en cada ejercicio, un ítem
acertado, uno fallado y una vez «No lo sé», mirando figura, feedback y explicación. Chrome sin pantalla con perfil propio,
`try/finally` y `kill` al acabar (como la 03). La práctica no sale en la portada: se entra por la URL. Si el permiso
automático deniega el navegador, dilo en «No comprobado» de la ENTREGA: lo mira la revisión del tema.

Lo mismo para `2e-errores-alg`: `tests/practicas-2e-errores-alg.test.js`, `tests/practicas-ayuda-2e-errores-alg.test.js` y `http://localhost:8080/practicas/2e-errores-alg/`.

## Cómo saber que ha terminado
Los tests de las dos prácticas y `tests/practicas-no-lo-se.test.js` en verde, `npm test` sin fallos en tus ficheros,
Chrome mirado y la ENTREGA.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/69-leelo-errores-alg/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/69--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/69--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Tocar las prácticas de contenido del tema (si ves un error suyo, anótalo en la ENTREGA para la revisión), `_comun/`,
  `catalogo.js`, `portada.js`, `src/` o los docs.
- Un «Caza el error» de explicar o nombrar el error.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
