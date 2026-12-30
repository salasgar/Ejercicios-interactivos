"""Escribe las fichas 06-86 y las tablas de docs/practicas-2eso.md a partir de plan.py (tarea 05 del reparto P2E).

Las fichas son texto: después de escritas se pueden retocar a mano (este script no pisa una que exista).
"""
import re

DOC = "docs/practicas-2eso.md"

REGLAS = """## Reglas de contenido de las prácticas de 2.º (copia de `docs/practicas-2eso.md`, §3; lo común no se lee, por eso va aquí)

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
"""

TESTS_PRACTICA = """## Tests
- `tests/practicas-{slug}.test.js`, por fuerza bruta (3000 ítems por ejercicio, semillas fijas): la solución recalculada
  por un segundo camino; todo distractor distinto de la correcta y de los demás por valor (y dimensión); cada error con
  nombre da otro valor o `null`; las cotas de cada contexto; variedad (10 %) y no repetir el anterior; ningún texto de
  alumno, en los dos idiomas, con `×`, `NaN`, `undefined` o `[object`; los casos reservados no salen; las figuras salen
  de la pieza común con los datos del ítem y su texto alternativo no contiene la solución.
- `tests/practicas-ayuda-{slug}.test.js`: 1000 ítems por ejercicio en los dos idiomas; la explicación contiene la
  solución que el ejercicio da por buena, calculada con `logica.js`, no copiada de la explicación.
- `tests/practicas-no-lo-se.test.js` y `tests/practicas-cursos.test.js` (comunes; no se editan) siguen en verde.
  **Rompe cada test una vez** a propósito (un distractor igual a la correcta, una cota fuera) y comprueba que falla.

## Chrome
`npm run servir` (u otro puerto si el 8080 está cogido) y `http://localhost:8080/practicas/{slug}/` con «Probar sin
código» (nunca el código de un alumno), **a 375 px y a 1200 px, en español y en inglés**: en cada ejercicio, un ítem
acertado, uno fallado y una vez «No lo sé», mirando figura, feedback y explicación. Chrome sin pantalla con perfil propio,
`try/finally` y `kill` al acabar (como la 03). La práctica no sale en la portada: se entra por la URL. Si el permiso
automático deniega el navegador, dilo en «No comprobado» de la ENTREGA: lo mira la revisión del tema.
"""


def antes(nn, dur):
    cad = max(2 * dur, 90)
    return f"""## Antes de empezar
Desde la raíz del repositorio, `R=reparto-app-2eso`. Lee `CLAUDE.md`, `$R/proyecto.md` (también la sección «Alta del
2026-12-30: tareas 06-86») y `$R/_ESTADO.md`, y lista `$R/hechos/`. `git fetch origin && git status -sb`; `date -u`.
Comprueba en el disco que hay una terminada de cada tarea de «Espera:» y que ninguna está reabierta; si falta alguna, para
sin reclamar. **Si lo que vas a tocar tiene cambios sin comitear, es de otra sesión: no reclames y dilo.** Reclama,
comitea el reclamo y vuelve a mirar en la misma orden:
```bash
R=reparto-app-2eso; sid="s-$(date -u +%Y%m%dT%H%M%S)-$(head -c4 /dev/urandom | od -An -tx1 | tr -d ' \\n')"
printf 'sesión: %s\\ntarea: {nn}\\nabierto: %s\\ncaduca: %s\\nlatidos:\\n' "$sid" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$(date -u -v+{cad}M +%Y-%m-%dT%H:%M:%SZ)" > $R/hechos/reclamos/{nn}--$sid.md && git add $R/hechos/reclamos/{nn}--$sid.md && git commit -m "P2E {nn}: reclamo" -- $R/hechos/reclamos/{nn}--$sid.md; echo $sid; sleep 30; ls $R/hechos/reclamos/ | grep '^{nn}--'
```
Con un reclamo vivo más antiguo de la {nn}, `CEDIDA` en el tuyo y para. Si hay uno caducado, `releva a: <sid>` en el tuyo
y mira qué dejó. Si ganas, `git push origin main`, **regenera `_ESTADO.md`** (si hay otras sesiones del reparto en curso,
solo tu fila y la hora), comitéalo y sigue hasta cerrar o soltar sin terminar el turno para pedir confirmación. Un latido
(`printf -- '- %s latido: <qué>\\n' "$(date -u +%H:%M:%SZ)" >> $R/hechos/reclamos/{nn}--$sid.md`) al acabar cada paso grande.
"""


def al_terminar(nn, codigo=True):
    test = "`npm test` en verde (**mira su código de salida**); " if codigo else ""
    return f"""## Al terminar
{test}`$R/salidas/{{carpeta}}/ENTREGA.md` y su marcador `ENTREGA.md.ok-<sid>`; `hechos/terminadas/{nn}--<sid>.md` con la
duración real y el hash del commit, y su marcador; `CERRADA` en tu reclamo; tablón regenerado; commits con rutas
explícitas y `git push origin main` (si se rechaza, `git pull --rebase origin main`, nunca `--autostash`). Si paras:
`hechos/fallos/{nn}--<sid>.md` con `parada por: sesión agotada|avería|mal cortada` y `ABANDONADA`; antes de una espera
larga, una línea `caduca:` más lejana en tu reclamo (solo `>>`).
"""


PROHIBIDO_COMUN = """- Nombres de alumnos en ningún sitio. `git add .`, `-A`, `commit -a`, `stash`, `--autostash`, `reset --hard`.
- Cambiar nada que vean o tengan guardado los alumnos de 1.º (ids, slugs, puntos, progreso, códigos, `disponible`).
- Publicar reglas de Firestore, escribir en Firestore de producción o leerlo en bucle (cuota).
- Más de 2 subagentes a la vez, y solo con `model: "sonnet"`.
"""


def cabecera(nn, titulo, precond, disparo, espera, dur, banda, carpeta, ficheros):
    return f"""# Tarea {nn} · {titulo}

Actualizado: 2026-12-30 (alta de la tarea 05, sesión s-20261230T210837-4a57a89e)
Precondición: {precond} · Disparo: {disparo}
Espera: {espera}
Duración esperada: {dur} min (tiempo de sesión) · Banda de modelo: {banda} · Encadenable con: —
Carpeta de salida (dueña exclusiva): `reparto-app-2eso/salidas/{carpeta}/`
Ficheros que toca: {ficheros}

"""


AUTO = "automático (el lanzador puede abrirla sola)"


def ficha_practica(p, filas_tsv, temas, piezas, ncat):
    nn, slug = p["ficha"], p["slug"]
    u = temas[p["tema"]][0]
    ids = [d for e in p["ejercicios"] for d in e["ids"]]
    por_id = {r["id"]: r for r in filas_tsv}
    espera = ", ".join(["07"] + p["piezas"])
    pre = "07 LISTA" + "".join(f", {x} LISTA" for x in p["piezas"])
    carpeta = f"{nn}-{slug}"
    ficheros = (f"`practicas/{slug}/*` (sustituye el esqueleto de la 07; desde que la 07 está LISTA, la carpeta es de esta tarea), "
                f"`tests/practicas-{slug}.test.js` y `tests/practicas-ayuda-{slug}.test.js` (nuevos)")
    s = cabecera(nn, f"Práctica de 2.º «{p['es']}» (`{slug}`)", pre, AUTO, espera, p["dur"], "MEDIO", carpeta, ficheros)
    s += antes(nn, p["dur"])
    s += f"""
## Objetivo
Práctica **«{p['es']}» / «{p['en']}»** (`{slug}`, id {ncat} del catálogo, unidad {u} = tema `{p['tema']}`,
{temas[p['tema']][1]}), con {len(p['ejercicios'])} ejercicios. Es una de las 71 prácticas de 2.º del plan
(`docs/practicas-2eso.md`); el plan manda sobre esta ficha y, si algo de ella no se sostiene (dos respuestas correctas
inevitables, algo que exige un requisito de más adelante, una figura que no se lee a 375 px), no lo cambies por tu
cuenta: hazlo lo más cerca posible y déjalo como propuesta en la ENTREGA.

| Ej. | Título (es / en) | Destreza | Interacción |
|---|---|---|---|
"""
    for i, e in enumerate(p["ejercicios"], 1):
        s += f"| {i} | {e['es']} / {e['en']} | {' '.join(f'`{d}`' for d in e['ids'])} | {e['como']} |\n"
    s += "\nLas destrezas, literales del inventario (`docs/inventario-2eso.tsv`; léelas enteras, con `requiere`, `repasa_1o` y `notas`):\n\n"
    for d in ids:
        r = por_id[d]
        nota = f" *Nota:* {r['notas']}" if r["notas"] else ""
        s += f"- `{d}` ({'esencial' if r['esencial'] == 'sí' else 'no esencial'}, dificultad {r['dificultad']}): {r['descripcion_es']}.{nota}\n"
    piezas_txt = "".join(f"`practicas/_comun/{piezas[x][0]}` (ficha {x}: léete su ENTREGA, que da la API de verdad), " for x in p["piezas"])
    s += f"""
Reutiliza: {p['reutiliza']}. {'Usa ' + piezas_txt + 'sin reescribirla: si le falta algo, cópialo en tu `logica.js` y propónlo en la ENTREGA.' if p['piezas'] else 'No hay pieza común nueva para este tema: lo que haga falta va en tu `logica.js`.'}

## Qué hay que hacer
1. Lee `reparto-practicas-u2/tareas/tarea-01-base-comun.md` (§3, el contrato de `arrancar(practica)` y la `api` de `montar`), `practicas/plantilla/` entero,
   `docs/no-lo-se.md` y una práctica de 1.º de las que cita «Reutiliza». `ls practicas/{slug}/`: la 07 dejó un esqueleto
   que carga y declara tus ejercicios con sus títulos.
2. `logica.js` (pura, sin DOM ni red) y su test, en verde; después `practica.js` (`montar`) y `textos.js`. Cada ejercicio
   con su generador, su `clave`, sus errores con nombre y su `explicacion`.
3. La introducción de la práctica, con un ejemplo resuelto en los dos idiomas.
4. Los tests y Chrome (abajo). La ENTREGA: hash, ficheros, ejercicios con sus ids, cotas de realismo, casos reservados,
   ejercicios de varios pasos (si hay), lo que no se pudo comprobar y cómo probarla en un minuto.

## Trampas conocidas
"""
    if p["trampas"]:
        s += f"- {p['trampas']}\n"
    s += """- `−` y `-`, `·` y `*`, `,` y `.` se parecen: en los tests busca por código; el lector de la base normaliza lo tecleado.
- Puede haber otra sesión en este árbol (otra práctica de 2.º, o PU2): no metas en tu commit nada que no sea tuyo.
- Si un generador de `src/ejercicios/` se usa «solo leyendo», se importa, no se edita: lo usa la app de 1.º o la
  principal. Lo que haya que arreglar se filtra o se corrige en tu `logica.js`.

"""
    s += REGLAS + "\n" + TESTS_PRACTICA.format(slug=slug)
    s += f"""
## Datos de entrada (solo lectura)
`docs/inventario-2eso.tsv` y `.md`, `docs/practicas-2eso.md`, `docs/revision-tipos-2eso.md`, `docs/diseno-curso-2eso.md`,
`practicas/_comun/*`, `practicas/plantilla/*`, las prácticas de 1.º que cita «Reutiliza», `src/ejercicios/*`. Material de
2.º (`<2º>` en `proyecto.md`; comillas, tiene espacios): las hojas del reparto SEG si existen, y el de otros cursos por
contextos y formas, **con números nuevos**.

## Cómo saber que ha terminado
`node --test tests/practicas-{slug}.test.js tests/practicas-ayuda-{slug}.test.js tests/practicas-no-lo-se.test.js` en verde,
`npm test` sin fallos en tus ficheros, Chrome mirado (o dicho por qué no) y la ENTREGA.

""" + al_terminar(nn).replace("{carpeta}", carpeta) + f"""
## Prohibido
- Tocar otras prácticas, `practicas/_comun/` (también `catalogo.js`, `registro.js`, `tareas.js`, `cursos.js`),
  `practicas/portada.js`, `src/`, los tests comunes o los docs: lo que haga falta ahí es propuesta en la ENTREGA.
- Poner `disponible: true` o meter la práctica en una tarea. Un SVG escrito a mano o una figura fija.
{PROHIBIDO_COMUN}"""
    return s


def ficha_leelo(tema, l, ids, temas, practicas_tema, ncat_l, ncat_e, por_id):
    nn = l["ficha"]
    u, nes, nen = temas[tema]
    voc, err = ids
    t = tema.lower()
    espera = ", ".join(p["ficha"] for p in practicas_tema)
    carpeta = f"{nn}-leelo-errores-{t}"
    ficheros = (f"`practicas/2e-leelo-{t}/*` y `practicas/2e-errores-{t}/*` (sustituyen los esqueletos de la 07), "
                f"`tests/practicas-2e-leelo-{t}.test.js`, `tests/practicas-2e-errores-{t}.test.js` y sus `tests/practicas-ayuda-…` (nuevos)")
    s = cabecera(nn, f"«Léelo en inglés» y «Caza el error» de 2.º, tema {tema} ({nes})",
                 f"las prácticas de contenido del tema LISTAS ({espera})", AUTO, espera, 90, "MEDIO", carpeta, ficheros)
    s += antes(nn, 90)
    s += f"""
## Objetivo
Las dos prácticas cortas que cierran el tema `{tema}` ({nes} / {nen}, unidad {u}), como las de cada unidad de 1.º:

| Práctica | id | Destreza | Modelo de 1.º |
|---|---|---|---|
| `2e-leelo-{t}` «Léelo en inglés» / «Say it in English», 4 ejercicios | {ncat_l} | `{voc}`: {por_id[voc]['descripcion_es']} | `leelo8` (el más reciente; también `leelo3`-`leelo7`) |
| `2e-errores-{t}` «Caza el error» / «Spot the mistake», 4 ejercicios | {ncat_e} | `{err}`: {por_id[err]['descripcion_es']} | `errores8` y el ejercicio 4 de `errores4` |

**Formato de «Caza el error»** (decisiones de Juan Luis del 10-12 y el 16-12-2026, comentario de `catalogo.js`): tipo
test con los **errores típicos como distractores**. Nada de «nombra el error» ni de «¿quién acierta y qué error cometió
cada uno?». Los errores salen de los errores con nombre de las prácticas del tema (léelas: {', '.join('`' + p['slug'] + '`' for p in practicas_tema)}),
uno por destreza del tema, con los números del ítem. Los cuatro ejercicios de cada práctica, a tu criterio con el modelo
de 1.º delante; si te sobra o te falta un ejercicio, dilo en la ENTREGA: el número del catálogo (4, de la 07) lo cambia la 84.

**«Léelo en inglés»**: el vocabulario de la fila `{voc}` (literal en el TSV) y el de los títulos en inglés de las
prácticas del tema. La notación del tema leída en voz alta (potencias, raíces, fracciones, ecuaciones…) con todas las
lecturas válidas aceptadas: dos lecturas correctas **nunca** son opción buena y distractor (regla de oro; `CLAUDE.md`).

"""
    s += REGLAS + "\n" + TESTS_PRACTICA.format(slug=f"2e-leelo-{t}") + f"\nLo mismo para `2e-errores-{t}`: `tests/practicas-2e-errores-{t}.test.js`, `tests/practicas-ayuda-2e-errores-{t}.test.js` y `http://localhost:8080/practicas/2e-errores-{t}/`.\n"
    s += f"""
## Cómo saber que ha terminado
Los tests de las dos prácticas y `tests/practicas-no-lo-se.test.js` en verde, `npm test` sin fallos en tus ficheros,
Chrome mirado y la ENTREGA.

""" + al_terminar(nn).replace("{carpeta}", carpeta) + f"""
## Prohibido
- Tocar las prácticas de contenido del tema (si ves un error suyo, anótalo en la ENTREGA para la revisión), `_comun/`,
  `catalogo.js`, `portada.js`, `src/` o los docs.
- Un «Caza el error» de explicar o nombrar el error.
{PROHIBIDO_COMUN}"""
    return s


def escribir(P, filas_tsv, numeracion, ids_leelo, TEMAS, PIEZAS, LEELO, REVISION, REPASO_1O, MD, R, FECHA, ALTA):
    por_id = {r["id"]: r for r in filas_tsv}
    ncat = {slug: n for n, slug, *_ in numeracion}
    tareas = R / "tareas"
    nuevas = {}

    def guarda(nn, nombre, texto):
        f = tareas / f"tarea-{nn}-{nombre}.md"
        nuevas[nn] = f
        if not f.exists():
            f.write_text(texto, encoding="utf-8")

    # Prácticas de contenido
    for p in P:
        guarda(p["ficha"], p["slug"].removeprefix("2e-"), ficha_practica(p, filas_tsv, TEMAS, PIEZAS, ncat[p["slug"]]))
    # Léelo y Caza el error
    for tema, l in LEELO.items():
        pt = [p for p in P if p["tema"] == tema]
        t = tema.lower()
        guarda(l["ficha"], f"leelo-errores-{t}", ficha_leelo(tema, l, ids_leelo[tema], TEMAS, pt,
                                                               ncat[f"2e-leelo-{t}"], ncat[f"2e-errores-{t}"], por_id))
    # Revisiones
    for tema, nn in REVISION.items():
        guarda(nn, f"revision-{tema.lower()}", ficha_revision(tema, nn, TEMAS, P, LEELO, ncat))
    # Las especiales (06, 07, 08-12, 84, 85, 86)
    guarda("06", "panel-e-informe", ficha_06())
    guarda("07", "base-catalogo-2eso", ficha_07(numeracion, REPASO_1O))
    for nn, (fich, que, para) in PIEZAS.items():
        guarda(nn, "pieza-" + fich.removesuffix(".js"), ficha_pieza(nn, fich, que, para, P))
    guarda("84", "publicar-catalogo-2eso", ficha_84(REVISION))
    guarda("85", "activar-2eso", ficha_85())
    guarda("86", "temporizacion-2eso", ficha_86())
    # Tablas del .md
    md = MD.read_text(encoding="utf-8")
    md = reemplaza(md, "REGLAS", re.sub(r" \*\*Si esta copia.*?\*\*", "", REGLAS.split("\n", 2)[2], flags=re.S).strip())
    md = reemplaza(md, "CATALOGO", tabla_catalogo(numeracion, P, TEMAS))
    md = reemplaza(md, "EJERCICIOS", tabla_ejercicios(P, TEMAS, ncat, ids_leelo))
    md = reemplaza(md, "COBERTURA", tabla_cobertura(filas_tsv, P, ids_leelo, REPASO_1O))
    MD.write_text(md, encoding="utf-8")
    print(f"fichas: {len(nuevas)} ({min(nuevas)}-{max(nuevas)}); .md con tablas rehechas")


def reemplaza(md, marca, cuerpo):
    a, b = f"<!-- PLAN:{marca} -->", f"<!-- /PLAN:{marca} -->"
    patron = re.compile(re.escape(a) + r".*?" + re.escape(b), re.S)
    assert patron.search(md), marca
    return patron.sub(lambda _: f"{a}\n{cuerpo}\n{b}", md)


def tabla_catalogo(numeracion, P, TEMAS):
    piezas = {p["slug"]: p["piezas"] for p in P}
    s = "| id | slug | unidad | nombre (es / en) | nEj. | ficha | piezas |\n|---|---|---|---|---|---|---|\n"
    for n, slug, u, es, en, nej, ficha in numeracion:
        pz = ", ".join(piezas.get(slug, [])) or "—"
        s += f"| {n} | `{slug}` | {u} | {es} / {en} | {nej} | {ficha} | {pz} |\n"
    return s.rstrip()


def tabla_ejercicios(P, TEMAS, ncat, ids_leelo):
    s = ""
    for tema, (u, es, en) in TEMAS.items():
        s += f"\n### {tema} · {es} / {en} (unidad {u})\n\n"
        for p in sorted([p for p in P if p["tema"] == tema], key=lambda p: p["ficha"]):
            s += f"**`{p['slug']}`** «{p['es']}» / «{p['en']}» · id {ncat[p['slug']]} · ficha {p['ficha']}"
            s += (" · piezas " + ", ".join(p["piezas"])) if p["piezas"] else ""
            s += "\n\n| Ej. | Título | Destreza | Interacción |\n|---|---|---|---|\n"
            for i, e in enumerate(p["ejercicios"], 1):
                s += f"| {i} | {e['es']} / {e['en']} | {' '.join(e['ids'])} | {e['como']} |\n"
            s += f"\nReutiliza: {p['reutiliza']}.\n\n"
        voc, err = ids_leelo[tema]
        t = tema.lower()
        s += f"**`2e-leelo-{t}`** «Léelo en inglés» ({voc}) y **`2e-errores-{t}`** «Caza el error» ({err}) · ids {ncat['2e-leelo-' + t]} y {ncat['2e-errores-' + t]} · una ficha para las dos.\n"
    return s.strip()


def tabla_cobertura(filas_tsv, P, ids_leelo, REPASO_1O):
    donde = {}
    for p in P:
        for i, e in enumerate(p["ejercicios"], 1):
            for d in e["ids"]:
                donde[d] = f"`{p['slug']}` ej. {i}"
    for tema, (voc, err) in ids_leelo.items():
        donde[voc] = f"`2e-leelo-{tema.lower()}`"
        donde[err] = f"`2e-errores-{tema.lower()}`"
    for d, s in REPASO_1O.items():
        donde[d] = "1.º: " + ", ".join(f"`{x.strip()}`" for x in s.split(","))
    s = "| id | E | Dónde se practica |\n|---|---|---|\n"
    for r in filas_tsv:
        s += f"| {r['id']} | {'sí' if r['esencial'] == 'sí' else ''} | {donde[r['id']]} |\n"
    return s.rstrip()


def ficha_revision(tema, nn, TEMAS, P, LEELO, ncat):
    u, es, en = TEMAS[tema]
    t = tema.lower()
    pt = sorted([p for p in P if p["tema"] == tema], key=lambda p: p["ficha"])
    slugs = [p["slug"] for p in pt] + [f"2e-leelo-{t}", f"2e-errores-{t}"]
    carpeta = f"{nn}-revision-{t}"
    ficheros = ("`practicas/<slug>/*` y sus tests, **solo** de las prácticas del tema y solo para arreglos pequeños "
                f"({', '.join('`' + x + '`' for x in slugs)}); `reparto-app-2eso/hechos/reabiertas/` (las que se reabran)")
    s = cabecera(nn, f"Revisar las prácticas de 2.º del tema {tema} ({es})", f"{LEELO[tema]['ficha']} LISTA (y con ella, todas las del tema)",
                 AUTO, LEELO[tema]["ficha"], 90, "ALTO", carpeta, ficheros)
    s += antes(nn, 90)
    s += f"""
## Objetivo
Revisar enteras las {len(slugs)} prácticas del tema `{tema}` ({es} / {en}, unidad {u}) antes de publicarlas, como las
tareas 271-276 y 295 de PU2 hicieron con la unidad 8 de 1.º (léete la ENTREGA de la 295,
`reparto-practicas-u2/salidas/295-publicar-u8-paquetes-1-2/ENTREGA.md`, que es el molde). Esta tarea **no** pone
`disponible: true` (lo hace la 84 para todas a la vez, porque `catalogo.js` es un fichero común y las nueve revisiones
pueden ir en paralelo): deja dicho en la ENTREGA cuáles aprueba.

Prácticas: {', '.join('`' + x + '`' for x in slugs)}.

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

{REGLAS}
""" + al_terminar(nn).replace("{carpeta}", carpeta) + f"""
## Prohibido
- Tocar `catalogo.js` (lo hace la 84), `_comun/`, `portada.js`, `src/`, prácticas de otros temas o de 1.º.
- Reescribir una práctica entera: eso es reabrirla.
{PROHIBIDO_COMUN}"""
    return s


def ficha_06():
    nn = "06"
    ficheros = ("`src/firebase.js`, `practicas/profesor.html`, `practicas/profesor.js`, `practicas/profesor-tareas.js`, "
                "`practicas/profesor-hoy.js`, `herramientas/informe-actividad.mjs` y sus tests (`tests/practicas-editor.test.js`, "
                "`tests/practicas-resultados.test.js` o `tests/practicas-hoy-tiempos.test.js`, ampliados)")
    s = cabecera(nn, "Bloque B del curso: el panel y el informe por vista", "03 LISTA", AUTO, "03", 120, "ALTO",
                 "06-panel-e-informe", ficheros)
    s += antes(nn, 120)
    s += """
## Objetivo
El **bloque B** de `docs/diseno-curso-2eso.md` (§9 y §10, «Bloque B: panel e informe»), que la 03 dejó para una tarea
propia (`hechos/notas/s-20261230T173524-879d8786.md`: léela entera, trae la ficha propuesta y las trampas). El panel
lo usa Juan Luis cada día con 1.º: **sin `?previa=2` y con 2.º apagado tiene que ser exactamente el de hoy.**

## Qué hay que hacer
Lo del §10, bloque B, con las funciones ya hechas y probadas de `practicas/_comun/cursos.js` (`VISTAS`, `vistaPorId`,
`alumnoEnVista`, `unidadesDeVista`, `tareaEnVista`, `practicasDeVista`, `marcaDelCodigo`): usarlas, no duplicarlas.
- `src/firebase.js`: `crearCodigos(lista, { curso })` (sin el campo si es 1) y `cambiarMarcaCurso(codigo, { curso, pendientes })`.
- Panel: selector de vista (1.º, 2.º, Pendientes de 1.º) solo con 2.º activo o `?previa=2` (con el aviso «2.º en
  preparación: los alumnos no lo ven»); en «Mis alumnos», columnas Curso y Pendiente de 1.º, curso al generar y cambio en
  bloque; resultados, retrasos, «Qué falla más», «Asignar tareas», «Hoy» y CSV filtrados por la vista;
  `tareasPorUnidad(config, vista)`, ejercicios ofrecidos por curso y plantilla por curso (en 2.º, desactivada).
- `herramientas/informe-actividad.mjs --vista 1|2|p1` (por defecto 1: lo de hoy).
- Las escrituras de curso fallan con «permiso denegado» hasta que Juan Luis publique las reglas: frase clara (§8).

## Tests y Chrome
Los del §10 («Tests que escribe», filas del bloque B): `tareasPorUnidad(config)` sin vista igual que hoy; vista `2` con
las nueve de 2.º; `p1` con la 20; filas y columnas por vista; un pendiente sale en `2` y en `p1`, nunca en `1`;
`tareaVigente` por vista. **Antes y después en Chrome** (como la 03): el panel con las cuentas de prueba A y B
(memoria: «Cuentas de prueba A y B»), sin `?previa=2` **igual** que antes del cambio (texto y secciones, 375 y 1280 px);
con `?previa=2`, el selector y las vistas. Un código con `curso: 2` escrito antes de tiempo **no desaparece** de la vista
de 1.º mientras 2.º esté apagado.

""" + al_terminar(nn).replace("{carpeta}", "06-panel-e-informe") + """
## Prohibido
- Cambiar lo que ve Juan Luis en el panel sin `?previa=2`. Publicar las reglas. Tocar `catalogo.js`, `cursos.js` o las prácticas.
""" + PROHIBIDO_COMUN
    return s


def ficha_07(numeracion, REPASO_1O):
    nn = "07"
    ficheros = ("`practicas/_comun/catalogo.js` (71 filas nuevas, ids 117-187, con su comentario), `practicas/_comun/registro.js` "
                "(`DESTREZAS` de las 71), `practicas/portada.js` (sus descripciones, si la portada las lleva por práctica), "
                "`practicas/_comun/destrezas-2eso.js` (nuevo: `REPASO_1O`), los 71 esqueletos `practicas/2e-*/` (nuevos), "
                "`tests/practicas-2eso-cobertura.test.js` (nuevo)")
    s = cabecera(nn, "Base de las prácticas de 2.º: catálogo, destrezas, esqueletos y test de cobertura",
                 "01, 02, 03 y 05 LISTAS", AUTO, "01, 03, 05", 90, "MEDIO", "07-base-catalogo-2eso", ficheros)
    s += antes(nn, 90)
    s += """
## Objetivo
Dejar dadas de alta las 71 prácticas de 2.º del plan (`docs/practicas-2eso.md`, §4, tabla «Catálogo») para que sus 62
fichas (13-74) puedan ir en paralelo sin tocar ningún fichero común (lección del 8-10 en PU2: un fichero común no se
reparte entre sesiones en paralelo). Es lo que la 257 fue para la unidad 8 de 1.º, sin la pieza común (las piezas de 2.º
son las fichas 08-12).

## Qué hay que hacer
1. **Catálogo**: las 71 filas de la tabla del §4, tal cual (id, slug, `ruta: '<slug>/'`, unidad 21-29, nombre es/en,
   `nEjercicios`), todas con `disponible: false`, después de la última de 1.º y antes de la plantilla, con un comentario
   que diga de dónde salen. **Ninguna fila de 1.º cambia.** `cursoDePractica` las da de 2.º por la unidad.
2. **Destrezas**: en `DESTREZAS` de `registro.js`, cada slug con sus ids (§4, tabla «Ejercicios»; Léelo y Caza el error,
   con el id de vocabulario o de errores de su tema), con un comentario como los de cada unidad de 1.º.
3. **`practicas/_comun/destrezas-2eso.js`** (nuevo): `REPASO_1O`, los 13 ids que practican prácticas de 1.º tal cual
   (§5, tabla de cobertura, filas «1.º:»), con sus slugs de 1.º; y, si lo necesitas para el test, la lista de ejercicios
   de cada práctica de 2.º con sus ids.
4. **Esqueletos**: `practicas/<slug>/` para las 71, copiados de la plantilla (o de los esqueletos de la 257), que cargan,
   declaran sus ejercicios con los títulos del §4 en los dos idiomas y enseñan «En preparación». La ficha de cada práctica
   los sustituye.
5. **Portada**: si `portada.js` lleva una descripción por práctica (como en la U8), las de las 71, cortas, en los dos idiomas.
6. **`tests/practicas-2eso-cobertura.test.js`**: todo id practicable de `docs/inventario-2eso.tsv` sale en `DESTREZAS` de
   una práctica de 2.º o en `REPASO_1O` (y los slugs de `REPASO_1O` existen en el catálogo); ningún id de 2.º fuera del
   TSV; cada práctica de 2.º tiene su carpeta y su fila; la tabla de cobertura de `docs/practicas-2eso.md` casa con
   `DESTREZAS` + `REPASO_1O`. Rómpelo tres veces a propósito y comprueba que falla.
7. `tests/practicas-cursos.test.js` (de la 03) en verde: slugs `2e-` de 30 caracteres como mucho, `DESTREZAS` dentro del TSV.

## Chrome
La portada sin código y con un código de prueba de 1.º, **igual** que antes (compara con `git archive HEAD`, como la 03);
`?curso=2` sin código sigue sin enseñar prácticas de 2.º (están `disponible: false`); un esqueleto abierto por su URL carga.

""" + al_terminar(nn).replace("{carpeta}", "07-base-catalogo-2eso") + """
## Prohibido
- Escribir la lógica de ninguna práctica. Cambiar una fila de 1.º, `UNIDADES`, `CURSOS` o la plantilla.
""" + PROHIBIDO_COMUN
    return s


DETALLE_PIEZA = {
    "polinomios.js": """- Monomios y polinomios en una variable con coeficientes exactos (`Fraccion` de `_comun/fracciones.js`), y
  expresiones en dos variables para los sistemas: crear, sumar, restar, multiplicar, sacar factor común, igualdad por
  valor, forma reducida y ordenada, grado.
- Un **lector** de lo que teclea el alumno (`3x^2 - 2x + 1`, `3x²−2x+1`, `2(x+3)`, `x·x`), sin `eval`, que devuelve el
  polinomio o un error legible; y la **escritura** en texto y en HTML (`3x² − 2x + 1`, sin `1x` ni `+ −`).
- Ecuaciones de primer grado (una solución, ninguna, infinitas) y de segundo (soluciones como **conjunto** exacto, o
  ninguna), sistemas 2×2 con su clasificación; generadores de ecuaciones y sistemas **con solución elegida antes**
  (enteros o fracciones sencillas).
- Errores típicos con nombre que devuelven el resultado erróneo o `null` cuando no sirven: `(a+b)²=a²+b²`, el signo al
  quitar un paréntesis precedido de `−`, multiplicar solo el primer término, sumar exponentes al sumar monomios,
  `x² = 9 → x = 3` solo, el signo al transponer, el denominador que no multiplica a todo el binomio…
- `huellaCaso` (FNV-1a del caso normalizado), como `geometria.js`.""",
    "graficas.js": """- El **plano cartesiano** en SVG desde los datos: ejes con su escala y sus unidades, cuadrícula, los cuatro
  cuadrantes, rótulos de 12 px o más a 375 px, `viewBox` y ancho al 100 %; texto alternativo que describe sin dar la respuesta.
- Puntos, segmentos, **rectas** `y = mx + n`, **parábolas** sencillas, gráficas **a trozos** de contexto (tiempo en el
  eje x) y figuras poligonales en la cuadrícula (para los movimientos de GEO).
- **Interacción**: tocar un punto de la cuadrícula (zona de 44 px, también con el teclado: flechas y Enter), tocar un
  tramo del eje, arrastrar un punto; devuelve coordenadas exactas.
- Lecturas exactas: valor en un punto, cortes, intervalos de crecimiento, máximos y mínimos, dominio y recorrido de una
  gráfica a trozos (con extremos abiertos y cerrados dibujados como tales).
- Un banco de **contextos de gráficas** con su cota (paseos, bicis, temperaturas, depósitos, tarifas) y `huellaCaso`.""",
    "geometria2.js": """- Lo de geometría plana de 2.º que no está en `_comun/geometria.js` de 1.º, **importándolo** (no lo toca:
  lo usan las prácticas de la U8 de 1.º): Pitágoras con **resultado no exacto** (raíz aproximada a las décimas, con el
  redondeo comprobado en exacto), polígonos regulares con su apotema, **figuras compuestas** (descomponer o restar) con
  su área y perímetro exactos, sectores, arcos y coronas, parejas de **figuras semejantes** y triángulos en **posición de
  Tales**, triángulos determinados por tres datos (congruencia).
- Las figuras en SVG desde los datos, a escala, con texto alternativo que no da la respuesta; las comprobaciones exactas
  (`Fraccion`, π como `geometria.js`).
- Errores típicos con nombre (`area-por-perimetro`, `razon-k-en-areas`, `restar-en-vez-de-sumar`…), contextos con cota
  (sombras, escaleras, planos, maquetas, parcelas) y `huellaCaso`.""",
    "cuerpos.js": """- Los cuerpos en **perspectiva** (caballera o isométrica) en SVG desde sus datos: prismas y pirámides de
  base regular (3-8 lados), ortoedros, cilindros, conos, esferas y los cinco poliedros regulares; aristas ocultas
  punteadas; rótulos de las medidas.
- **Desarrollos** planos (y si cierran o no: dos desarrollos iguales girados o reflejados son el mismo), **vistas**
  (planta, alzado, perfil) y cuerpos de **revolución** desde su figura plana.
- Recuentos exactos (caras, aristas, vértices; Euler), áreas lateral y total, volúmenes, unidades de volumen y capacidad,
  todo exacto (`Fraccion`, π como `geometria.js`).
- Errores típicos con nombre (lateral por total, olvidar el tercio, radio por diámetro, `cm²` por `cm³`), contextos con
  cota (depósitos, piscinas, latas, cajas, caudales de 6-12 L/min) y `huellaCaso`.""",
    "estadistica.js": """- **Conjuntos de datos** con contexto y cota (notas, estaturas, tiempos, número de hermanos, deportes), del
  tamaño que se pueda contar a mano (10-40 datos), y su **tabla de frecuencias** exacta (absoluta, relativa como
  `Fraccion`, porcentaje, acumuladas), también agrupada en intervalos con su marca de clase.
- **Gráficos** en SVG desde la tabla: barras, polígono de frecuencias, sectores (ángulos exactos), histograma, y
  versiones **engañosas** controladas (eje que no empieza en 0, sectores que no suman 360°).
- **Medidas**: media, moda (una o varias), mediana (número par e impar de datos), cuartiles con **un criterio fijado y
  escrito** (el de las hojas de 2.º si existen; si no, el más habitual en los libros de 2.º, dicho en la ENTREGA).
- Una **hoja de cálculo** dibujada (celdas, fórmulas `PROMEDIO`, `MEDIANA`, `MODA`, `CONTAR.SI`) para EST-19.
- Errores típicos con nombre (dividir entre n − 1, mediana sin ordenar, media de las frecuencias…), `huellaCaso`.""",
}


def ficha_pieza(nn, fich, que, para, P):
    base = fich.removesuffix(".js")
    usan = [p for p in P if nn in p["piezas"]]
    carpeta = f"{nn}-pieza-{base}"
    ficheros = f"`practicas/_comun/{fich}` (nuevo) y `tests/practicas-{base}.test.js` (nuevo)"
    s = cabecera(nn, f"Pieza común de 2.º: `practicas/_comun/{fich}` ({que})", "05 LISTA (ninguna otra: es un fichero nuevo)",
                 AUTO, "05", 120, "ALTO", carpeta, ficheros)
    s += antes(nn, 120)
    s += f"""
## Objetivo
La pieza común que usan las prácticas de {para}: {', '.join('`' + p['slug'] + '` (' + p['ficha'] + ')' for p in usan)}.
Módulo **puro** (sin DOM ni red salvo el SVG en texto), con la API en la cabecera, como `practicas/_comun/proporcion.js`
(U7) y `practicas/_comun/geometria.js` (U8): léete sus cabeceras y las ENTREGAs de las tareas 211 y 257 de PU2
(`reparto-practicas-u2/salidas/211-base-unidad7/` y `257-base-unidad8/`), que son el molde. Las prácticas que la usan no la pueden
tocar: lo que les falte lo copiarán en su `logica.js`, así que piensa qué van a necesitar leyendo sus fichas y la tabla
de ejercicios de `docs/practicas-2eso.md`.

## Qué tiene que traer
{DETALLE_PIEZA[fich]}

## Tests
`tests/practicas-{base}.test.js`: cada función contra casos a mano y por fuerza bruta (3000 casos con semillas fijas,
recalculando por otro camino); los errores con nombre dan otro valor o `null`; las figuras validan sus datos (lanzan si
lo rotulado no coincide con lo dibujado), caben a 375 px y su texto alternativo no da la respuesta; las cotas de cada
contexto. Rompe cada comprobación una vez y mira que falla.

## Chrome
Una página de prueba **fuera del repositorio** (o en tu carpeta de salida) que pinte una muestra de figuras a 375 y
1200 px, con capturas miradas. Nada nuevo en `practicas/` salvo la pieza.

{REGLAS}
""" + al_terminar(nn).replace("{carpeta}", carpeta) + f"""
## Prohibido
- Tocar `_comun/geometria.js`, `algebra.js`, `fracciones.js` o cualquier otra pieza de 1.º (se importan), `catalogo.js`,
  las prácticas o `src/`.
{PROHIBIDO_COMUN}"""
    return s


def ficha_84(REVISION):
    nn = "84"
    espera = ", ".join(REVISION.values())
    s = cabecera(nn, "Publicar en el catálogo las prácticas de 2.º revisadas (`disponible: true`)",
                 f"las nueve revisiones LISTAS ({espera})", AUTO, espera, 45, "MEDIO", "84-publicar-catalogo-2eso",
                 "`practicas/_comun/catalogo.js` (solo el `disponible` de las filas de 2.º)")
    s += antes(nn, 45)
    s += """
## Objetivo
Poner `disponible: true` a las prácticas de 2.º que las revisiones 75-83 dejaron **APROBADAS** en su ENTREGA (y a las
reabiertas que hayan vuelto a cerrar y a pasar su revisión). Con 2.º apagado no lo ve ningún alumno (diseño, §6); sirve
para que Juan Luis las vea en `practicas/?curso=2` y para la activación (85).

## Qué hay que hacer
1. Lee las nueve ENTREGAs de revisión y `hechos/reabiertas/`: la lista de APROBADAS.
2. Cambia solo su `disponible`, en un commit. `npm test` en verde; `tests/practicas-cursos.test.js` sigue diciendo que 2.º
   está apagado.
3. Chrome: la portada sin código y con un código de 1.º, **igual** que antes; `?curso=2` sin código enseña las nueve
   unidades de 2.º con sus prácticas.
4. ENTREGA: cuántas, cuáles no y por qué.

""" + al_terminar(nn).replace("{carpeta}", "84-publicar-catalogo-2eso") + """
## Prohibido
- Encender `CURSOS[1].activo` (eso es la 85, con firma). Tocar filas de 1.º.
""" + PROHIBIDO_COMUN
    return s


def ficha_85():
    nn = "85"
    s = cabecera(nn, "Activar 2.º para los alumnos (septiembre de 2027)",
                 "06 y 84 LISTAS, firma F1 de `autorizaciones.md` y las reglas de Firestore publicadas por Juan Luis",
                 "MANUAL (sesión atendida, con Juan Luis delante)", "06, 84, firma F1, Juan Luis: reglas de Firestore publicadas",
                 120, "ALTO", "85-activar-2eso",
                 "`practicas/_comun/catalogo.js` (`CURSOS[1].activo`), `tests/practicas-cursos.test.js` (el test del interruptor), "
                 "`docs/practicas-guia-profesor.md` (apartado de cursos y pendientes)")
    s += antes(nn, 120)
    s += """
## Objetivo
Lo que el diseño llama «encenderlo» (`docs/diseno-curso-2eso.md`, §6): que los alumnos marcados de 2.º vean lo suyo.
**Necesita la firma F1** de `reparto-app-2eso/autorizaciones.md` y que Juan Luis haya publicado las reglas
(`herramientas/probar-reglas.mjs` en verde con las comprobaciones de «Códigos de los alumnos»).

## Qué hay que hacer
1. Comprobar la firma y las reglas (`node herramientas/probar-reglas.mjs`); si falta algo, parar sin tocar nada.
2. `CURSOS[1].activo = true` y el test del interruptor cambiado **en el mismo commit**.
3. La guía del profesor (`docs/practicas-guia-profesor.md`): cómo se marca el curso y los pendientes, las tres vistas del
   panel, la unidad 20, el bloque de 1.º de la portada.
4. Con Juan Luis: marcar a sus alumnos de 2.º (y los pendientes) desde el panel, generar los códigos que falten, y las
   fechas de las unidades de 2.º en el editor si ya hay temporización (ficha 86).
5. Chrome: un código de prueba de 2.º y uno de 1.º, a 375 y 1200 px; el panel con las tres vistas.

""" + al_terminar(nn).replace("{carpeta}", "85-activar-2eso") + """
## Prohibido
- Activar sin la firma F1 o sin las reglas publicadas. Publicar las reglas (lo hace Juan Luis).
""" + PROHIBIDO_COMUN
    return s


def ficha_86():
    nn = "86"
    s = cabecera(nn, "Temporización de 2.º en la app: semanas, fechas de las unidades y plantilla de tareas",
                 "84 LISTA y la temporización de 2.º decidida por Juan Luis con el departamento", AUTO,
                 "84, Juan Luis: temporización de 2.º decidida", 90, "MEDIO", "86-temporizacion-2eso",
                 "`docs/inventario-2eso.tsv` (columna `semana` nueva, al final), `docs/inventario-2eso.md`, "
                 "`practicas/_comun/catalogo.js` (`numero` y `desde` de `UNIDADES_2`), `practicas/_comun/tareas.js` o "
                 "el fichero de la plantilla (`TAREAS_2`), y sus tests")
    s += antes(nn, 90)
    s += """
## Objetivo
Cuando Juan Luis diga la temporización de 2.º (la consensúa con el departamento; se quita «Juan Luis: …» de la línea
«Espera:» cuando la diga), colocar en semanas lo que hoy no tiene semana: la columna `semana` del inventario (sin
cambiar ningún id), el `numero` y el `desde` de cada unidad de `UNIDADES_2` (diseño, §3.1) y la plantilla de tareas
semanales de 2.º (`TAREAS_2`, diseño §3.3), con las prácticas de `docs/practicas-2eso.md` en la semana de sus destrezas.

## Qué hay que hacer
1. La temporización, donde la haya dejado Juan Luis (pregúntale la ruta si no está en `proyecto.md`).
2. `semana` en el TSV, `numero` y `desde` en `UNIDADES_2`, `TAREAS_2` como `TAREAS` de 1.º (ids libres, sin pisar las de 1.º).
3. Tests: `tests/inventario-2eso.test.js` y `tests/practicas-cursos.test.js` ampliados (semanas dentro del curso, el
   orden de las unidades casa con los requisitos entre temas: FUN-01 antes de SIS-09 y de GEO-24).
4. Chrome: `?curso=2` sin código enseña las unidades en su orden y con sus fechas.

""" + al_terminar(nn).replace("{carpeta}", "86-temporizacion-2eso") + "\n## Prohibido\n- Renumerar un id del inventario. Encender 2.º.\n" + PROHIBIDO_COMUN
    return s
