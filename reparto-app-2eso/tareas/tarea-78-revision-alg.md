# Tarea 78 · Revisar las prácticas de 2.º del tema ALG (Álgebra y ecuaciones)

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: 69 LISTA (y con ella, todas las del tema) · Disparo: automático (el lanzador puede abrirla sola)
Espera: 69
Duración esperada: 90 min (tiempo de sesión) · Banda de modelo: ALTO · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/78-revision-alg/`
Ficheros que toca: `practicas/<slug>/*` y sus tests, **solo** de las prácticas del tema y solo para arreglos pequeños (`2e-lenguaje-algebraico`, `2e-identidades-notables`, `2e-ecuaciones`, `2e-problemas-ecuaciones`, `2e-segundo-grado`, `2e-monomios`, `2e-polinomios`, `2e-segundo-grado-problemas`, `2e-algoritmos-y-patrones`, `2e-leelo-alg`, `2e-errores-alg`); `reparto-app-2eso/hechos/reabiertas/` (las que se reabran)

## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \n')"
printf 'sesión: %s\ntarea: 78\nabierto: %s\ncaduca: %s\nlatidos:\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+180M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/78--$sid.md && git add $R/hechos/reclamos/78--$sid.md && git commit -m "P2E 78: reclamo" -- $R/hechos/reclamos/78--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^78--'
```
Con un reclamo vivo más antiguo de la 78, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/78--$sid.md`) al acabar cada paso grande.

## Objetivo
Revisar enteras las 11 prácticas del tema `ALG` (Álgebra y ecuaciones / Algebra and equations, unidad 24) antes de publicarlas, como las
tareas 271-276 y 295 de PU2 hicieron con la unidad 8 de 1.º (léete la ENTREGA de la 295,
`reparto-practicas-u2/salidas/295-publicar-u8-paquetes-1-2/ENTREGA.md`, que es el molde). Esta tarea **no** pone
`disponible: true` (lo hace la 84 para todas a la vez, porque `catalogo.js` es un fichero común y las nueve revisiones
pueden ir en paralelo): deja dicho en la ENTREGA cuáles aprueba.

Prácticas: `2e-lenguaje-algebraico`, `2e-identidades-notables`, `2e-ecuaciones`, `2e-problemas-ecuaciones`, `2e-segundo-grado`, `2e-monomios`, `2e-polinomios`, `2e-segundo-grado-problemas`, `2e-algoritmos-y-patrones`, `2e-leelo-alg`, `2e-errores-alg`.

## Qué hay que hacer
1. **Barridos** de 20 000 ítems por ejercicio (semillas fijas, un script en tu carpeta de salida): regla de oro por
   valor y por conjunto, cotas de realismo, variedad, textos en los dos idiomas.
2. **A mano**: 15 ítems por ejercicio en cada idioma, con sus distractores y su explicación de «No lo sé», cuentas
   comprobadas una a una; que nada use lo que no ha salido aún (requisitos del TSV).
3. **Cobertura**: cada destreza del tema en `docs/practicas-2eso.md` se practica de verdad en su ejercicio.
4. **Papel**: si existen hojas de 2.º del reparto SEG para este tema (`<2º>/apuntes-2eso-bilingue/`), sus casos no salen
   en la app (reserva) y la notación es la misma (π, redondeos, nombres). Si no existen, dilo.
5. **Chrome**: cada práctica a 375 y 1200 px, en los dos idiomas, con clics de verdad (acierto, fallo, «No lo sé»), con
   capturas miradas.
6. **Arreglos pequeños** (un texto, una cota, un distractor) en su propio commit, con su test. **Lo grande, reabrir**:
   `hechos/reabiertas/<NN>--<sid>.md` con qué falla y qué hay que hacer; la ficha de esa práctica vuelve a estar libre.
7. ENTREGA: por práctica, APROBADA (lista para `disponible: true`) o REABIERTA, con lo visto y lo arreglado.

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

## Al terminar
`npm test` en verde (**mira su código de salida**); `$R/salidas/78-revision-alg/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/78--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/78--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).

## Prohibido
- Tocar `catalogo.js` (lo hace la 84), `_comun/`, `portada.js`, `src/`, prácticas de otros temas o de 1.º.
- Reescribir una práctica entera: eso es reabrirla.
- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
