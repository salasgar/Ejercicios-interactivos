import json, re, os
P = json.load(open('reparto-app-2eso/salidas/07-base-catalogo-2eso/plan.json', encoding='utf-8'))
cat, ejs, des, repaso = P['cat'], P['ejs'], P['des'], P['repaso']
q = lambda s: "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"
js = lambda s: s.replace("\\", "\\\\").replace("`", "\\`")

# 1. catálogo
filas = ["  // Prácticas de 2.º (reparto P2E, ficha 07; plan en docs/practicas-2eso.md §4). Todas ocultas hasta la ficha 84; la unidad es la 21-29 de UNIDADES_2.\n"]
for c in cat:
    filas.append(f"  {{ id: {c['id']}, slug: {q(c['slug'])}, ruta: {q(c['slug']+'/')}, unidad: {c['unidad']}, nombre: {{ es: {q(c['es'])}, en: {q(c['en'])} }}, nEjercicios: {c['n']}, disponible: false }},\n")
f = 'practicas/_comun/catalogo.js'
s = open(f, encoding='utf-8').read()
marca = "  // La plantilla es el ejemplo del contrato"
assert s.count(marca) == 1 and "2e-potencias" not in s
s = s.replace(marca, ''.join(filas) + marca)
open(f, 'w', encoding='utf-8').write(s)

# 2. destrezas
f = 'practicas/_comun/registro.js'
s = open(f, encoding='utf-8').read()
fin = "  'unidades-superficie': ['U8-2C-02', 'U8-2C-03'],\n};"
assert s.count(fin) == 1
bloque = "  'unidades-superficie': ['U8-2C-02', 'U8-2C-03'],\n  // Prácticas de 2.º (reparto P2E, ficha 07), como en el §4 de docs/practicas-2eso.md; las que practica una de 1.º tal cual, en destrezas-2eso.js\n"
for c in cat:
    bloque += f"  {q(c['slug'])}: [{', '.join(q(d) for d in des[c['slug']])}],\n"
s = s.replace(fin, bloque + "};")
open(f, 'w', encoding='utf-8').write(s)

# 3. destrezas-2eso.js
out = "// Reparto P2E, ficha 07. Las destrezas de 2.º que no tienen práctica propia: las practica tal cual una de 1.º (docs/practicas-2eso.md §5, filas «1.º:»).\n// `EJERCICIOS_2O` dice, por práctica de 2.º, la destreza de cada ejercicio (en orden).\n\nexport const REPASO_1O = {\n"
for i, sl in repaso:
    out += f"  {q(i)}: [{', '.join(q(x) for x in sl)}],\n"
out += "};\n\nexport const EJERCICIOS_2O = {\n"
for c in cat:
    out += f"  {q(c['slug'])}: [{', '.join(q(e[3]) for e in ejs[c['slug']])}],\n"
out += "};\n"
open('practicas/_comun/destrezas-2eso.js', 'w', encoding='utf-8').write(out)

# 4. portada
f = 'practicas/portada.js'
s = open(f, encoding='utf-8').read()
fin = "  'ortografia-ampliacion':"
i = s.index(fin); j = s.index("\n};", i)
bloque = "\n  // Prácticas de 2.º (reparto P2E, ficha 07): de momento, los títulos de sus ejercicios; la ficha de cada práctica pone la suya.\n"
for c in cat:
    es = ', '.join(e[1] for e in ejs[c['slug']]); en = ', '.join(e[2] for e in ejs[c['slug']])
    if c['slug'].startswith(('2e-leelo', '2e-errores')):
        es, en = c['es'] + ' (2.º ESO).', c['en'] + ' (year 8).'
    else:
        es += '.'; en += '.'
    bloque += f"  {q(c['slug'])}: {{ es: {q(es)}, en: {q(en)} }},\n"
s = s[:j+1] + bloque.rstrip('\n') + s[j:]
open(f, 'w', encoding='utf-8').write(s)

# 5. esqueletos
html = open('practicas/elementos-circunferencia/index.html', encoding='utf-8').read()
for c in cat:
    d = f"practicas/{c['slug']}"; os.makedirs(d, exist_ok=False)
    h = re.sub(r'<title>.*?</title>', f"<title>{c['es']}</title>", html)
    h = re.sub(r'(id="cabecera-titulo">)[^<]*', lambda m: m[1] + c['es'], h)
    h = h.replace('href="./estilos.css"', 'href="estilos.css"')
    open(f"{d}/index.html", 'w', encoding='utf-8').write(h)
    open(f"{d}/estilos.css", 'w', encoding='utf-8').write("/* Esqueleto de la ficha 07: la ficha de la práctica pone aquí lo que no esté en ../_comun/estilos.css. */\n")
    t = "// Esqueleto (ficha 07). La ficha de la práctica sustituye estos textos por los suyos.\n\nexport const TX = {\n  enPreparacion: { es: 'En preparación', en: 'Coming soon' },\n  ejercicios: [\n"
    for e in ejs[c['slug']]:
        t += f"    {{ nombre: {{ es: {q(e[1])}, en: {q(e[2])} }} }},\n"
    t += "  ],\n};\n"
    open(f"{d}/textos.js", 'w', encoding='utf-8').write(t)
    pr = f"""// Esqueleto de la ficha 07 (reparto P2E): carga, declara sus ejercicios y enseña «En preparación».
// La ficha {c['ficha']} lo sustituye por la práctica de verdad.

import {{ arrancar }} from '../_comun/base.js';
import {{ TX }} from './textos.js';

const enPreparacion = (contenedor, _item, api) => {{
  contenedor.innerHTML = `<p class="instruccion">${{api.tt(TX.enPreparacion)}}</p>`;
}};

arrancar({{
  slug: {q(c['slug'])},
  ejercicios: TX.ejercicios.map(e => ({{
    nombre: e.nombre,
    detalle: TX.enPreparacion,
    generar: () => ({{}}),
    montar: enPreparacion,
    sinAyuda: {{ es: 'Esqueleto: todavía no hay ejercicio.', en: 'Skeleton: there is no exercise yet.' }},
  }})),
}});
"""
    open(f"{d}/practica.js", 'w', encoding='utf-8').write(pr)
print('ok')
