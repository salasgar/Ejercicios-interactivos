# Tarea 13 · Práctica de 2.º «Combinadas con enteros» (`2e-combinadas-enteros`)

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 07 LISTA · Disparo: automático (el lanzador puede abrirla sola)
Espera: 07
Duración esperada: 60 min (tiempo de sesión) · Banda de modelo: MEDIO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/13-2e-combinadas-enteros/`
Ficheros que toca: `practicas/2e-combinadas-enteros/*` (sustituye el esqueleto de la 07; desde que la 07 está LISTA, la carpeta es de esta tarea), `tests/practicas-2e-combinadas-enteros.test.js` y `tests/practicas-ayuda-2e-combinadas-enteros.test.js` (nuevos)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 13\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+120M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/13--$sid.md && git add $R/hechos/reclamos/13--$sid.md && git commit -m "P2E 13: reclamo" -- $R/hechos/reclamos/13--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^13--'
```
Con un reclamo vivo más antiguo de la 13, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/13--$sid.md`) al acabar cada paso grande.

## Objetivo
Práctica **«Combinadas con enteros» / «Mixed calculations with integers»** (`2e-combinadas-enteros`, id 117 del catálogo, unidad 21 = tema `ENT`,
Enteros, potencias y raíces), con 4 ejercicios. Es una de las 71 prácticas de 2.º del plan
(`docs/practicas-2eso.md`); el plan manda sobre esta ficha y, si algo de ella no se sostiene (dos respuestas correctas
inevitables, algo que exige un requisito de más adelante, una figura que no se lee a 375 px), no lo cambies por tu
cuenta: hazlo lo más cerca posible y déjalo como propuesta en la ENTREGA.

| Ej. | Título (es / en) | Destreza | Interacción |
|---|---|---|---|
| 1 | Corchetes, de dentro afuera / Brackets, from the inside out | `2E-ENT-04` | paso a paso con el motor de paréntesis: el alumno toca la operación que va primero y escribe su resultado, línea a línea (la destreza es el procedimiento: va a la lista de varios pasos) |
| 2 | Con potencias y raíces / With powers and square roots | `2E-ENT-21` | el mismo paso a paso, con `(−2)³`, `−2²` y `√49` dentro; una cuenta por línea |
| 3 | Problemas con signo / Problems with signs | `2E-ENT-25` | un campo con el número y su unidad; el signo es parte de la respuesta («−3 °C»). Contextos con cota: temperaturas de −40 a 50 °C, altitudes de −430 a 8849 m, saldos de −2000 a 5000 € |
| 4 | Cálculo mental / Mental maths | `2E-ENT-23` | un campo; el feedback enseña la estrategia (descomponer, compensar, potencias de 10) con los números del ítem. Sin cronómetro (decisión de Juan Luis: el tiempo no penaliza) |

Las destrezas, literales del inventario (`docs/inventario-2eso.tsv`; léelas enteras, con `requiere`, `repasa_1o` y `notas`):

- `2E-ENT-04` (esencial, dificultad 2): Calcular una combinada con enteros con paréntesis y corchetes, de dentro afuera.
- `2E-ENT-21` (esencial, dificultad 2): Calcular una combinada con enteros que lleva potencias y raíces cuadradas.
- `2E-ENT-25` (esencial, dificultad 2): Resolver un problema con enteros de varias operaciones (temperaturas, altitudes, saldos) e interpretar el signo del resultado.
- `2E-ENT-23` (no esencial, dificultad 1): Calcular mentalmente con enteros y potencias usando estrategias: descomponer, compensar, potencias de 10.

Reutiliza: `jerarquia-enteros`, `parentesis-enteros` y `coloca-enteros` de 1.º; `_comun/parentesis-motor.js` y `parentesis-pantalla.js` (el paso a paso, con sus reglas: un paso independiente no es fallo); `_comun/enteros.js`; `mental` de 1.º. No hay pieza común nueva para este tema: lo que haga falta va en tu `logica.js`.

## Qué hay que hacer
1. Lee `reparto-practicas-u2/tareas/tarea-01-base-comun.md` (§3, el contrato de `arrancar(practica)` y la `api` de `montar`), `practicas/plantilla/` entero,
   `docs/no-lo-se.md` y una práctica de 1.º de las que cita «Reutiliza». `ls practicas/2e-combinadas-enteros/`: la 07 dejó un esqueleto
   que carga y declara tus ejercicios con sus títulos.
2. `logica.js` (pura, sin DOM ni red) y su test, en verde; después `practica.js` (`montar`) y `textos.js`. Cada ejercicio
   con su generador, su `clave`, sus errores con nombre y su `explicacion`.
3. La introducción de la práctica, con un ejemplo resuelto en los dos idiomas.
4. Los tests y Chrome (abajo). La ENTREGA: hash, ficheros, ejercicios con sus ids, cotas de realismo, casos reservados,
   ejercicios de varios pasos (si hay), lo que no se pudo comprobar y cómo probarla en un minuto.

## Trampas conocidas
- Una combinada larga no cabe a 375 px si no se parte: líneas cortas, como en `jerarquia-enteros`.
- `−` y `-`, `·` y `*`, `,` y `.` se parecen: en los tests busca por código; el lector de la base normaliza lo tecleado.
- Puede haber otra sesión en este árbol (otra práctica de 2.º, o PU2): no metas en tu commit nada que no sea tuyo.
- Si un generador de `src/ejercicios/` se usa «solo leyendo», se importa, no se edita: lo usa la app de 1.º o la
  principal. Lo que haya que arreglar se filtra o se corrige en tu `logica.js`.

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
- `tests/practicas-2e-combinadas-enteros.test.js`, por fuerza bruta (3000 ítems por ejercicio, semillas fijas): la solución recalculada
  por un segundo camino; todo distractor distinto de la correcta y de los demás por valor (y dimensión); cada error con
  nombre da otro valor o `null`; las cotas de cada contexto; variedad (10 %) y no repetir el anterior; ningún texto de
  alumno, en los dos idiomas, con `×`, `NaN`, `undefined` o `[object`; los casos reservados no salen; las figuras salen
  de la pieza común con los datos del ítem y su texto alternativo no contiene la solución.
- `tests/practicas-ayuda-2e-combinadas-enteros.test.js`: 1000 ítems por ejercicio en los dos idiomas; la explicación contiene la
  solución que el ejercicio da por buena, calculada con `logica.js`, no copiada de la explicación.
- `tests/practicas-no-lo-se.test.js` y `tests/practicas-cursos.test.js` (comunes; no se editan) siguen en verde.
  **Rompe cada test una vez** a propósito (un distractor igual a la correcta, una cota fuera) y comprueba que falla.

## Chrome
`npm run servir` (u otro puerto si el 8080 está cogido) y `http://localhost:8080/practicas/2e-combinadas-enteros/` con «Probar sin
código» (nunca el código de un alumno), **a 375 px y a 1200 px, en español y en inglés**: en cada ejercicio, un ítem
acertado, uno fallado y una vez «No lo sé», mirando figura, feedback y explicación. Chrome sin pantalla con perfil propio,
`try/finally` y `kill` al acabar (como la 03). La práctica no sale en la portada: se entra por la URL. Si el permiso
automático deniega el navegador, dilo en «No comprobado» de la ENTREGA: lo mira la revisión del tema.

## Datos de entrada (solo lectura)
`docs/inventario-2eso.tsv` y `.md`, `docs/practicas-2eso.md`, `docs/revision-tipos-2eso.md`, `docs/diseno-curso-2eso.md`,
`practicas/_comun/*`, `practicas/plantilla/*`, las prácticas de 1.º que cita «Reutiliza», `src/ejercicios/*`. Material de
2.º (`<2º>` en `proyecto.md`; comillas, tiene espacios): las hojas del reparto SEG si existen, y el de otros cursos por
contextos y formas, **con números nuevos**.

## Cómo saber que ha terminado
`node --test tests/practicas-2e-combinadas-enteros.test.js tests/practicas-ayuda-2e-combinadas-enteros.test.js tests/practicas-no-lo-se.test.js` en verde,
`npm test` sin fallos en tus ficheros, Chrome mirado (o dicho por qué no) y la ENTREGA.

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/13-2e-combinadas-enteros/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/13--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/13--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Tocar otras prácticas, `practicas/_comun/` (también `catalogo.js`, `registro.js`, `tareas.js`, `cursos.js`),
  `practicas/portada.js`, `src/`, los tests comunes o los docs: lo que haga falta ahí es propuesta en la ENTREGA.
- Poner `disponible: true` o meter la práctica en una tarea. Un SVG escrito a mano o una figura fija.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
