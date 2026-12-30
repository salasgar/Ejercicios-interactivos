#!/usr/bin/env python3
"""Plan de las prácticas de 2.º (tarea 05 del reparto P2E): una sola fuente para tres salidas.

    python3 reparto-app-2eso/salidas/05-plan-practicas/plan.py            comprueba la cobertura contra el TSV
    python3 reparto-app-2eso/salidas/05-plan-practicas/plan.py --escribir  y además escribe las tablas de
                                                                          docs/practicas-2eso.md y las fichas 06-86

Las tablas del .md van entre las marcas <!-- PLAN:… --> y se rehacen enteras; el resto del .md es a mano.
Las fichas se escriben solo si no existen (una ficha ya reclamada no se pisa). Desde la raíz del repositorio.
"""
import csv
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[3]
R = RAIZ / "reparto-app-2eso"
TSV = RAIZ / "docs/inventario-2eso.tsv"
MD = RAIZ / "docs/practicas-2eso.md"
FECHA = "2026-12-30"
ALTA = "s-20261230T210837-4a57a89e"

TEMAS = {  # código: (unidad n, nombre es, nombre en)
    "ENT": (21, "Enteros, potencias y raíces", "Integers, powers and roots"),
    "FRD": (22, "Fracciones y decimales", "Fractions and decimals"),
    "PRO": (23, "Proporcionalidad y porcentajes", "Proportionality and percentages"),
    "ALG": (24, "Álgebra y ecuaciones", "Algebra and equations"),
    "SIS": (25, "Sistemas de ecuaciones", "Systems of equations"),
    "FUN": (26, "Funciones", "Functions"),
    "GEO": (27, "Geometría plana", "Plane geometry"),
    "CUE": (28, "Cuerpos geométricos", "Solid shapes"),
    "EST": (29, "Estadística", "Statistics"),
}

# Ids que ya practica tal cual una práctica de 1.º (repasos de 1.º del inventario): no llevan práctica de 2.º.
REPASO_1O = {
    "2E-ENT-01": "jerarquia, parentesis",
    "2E-ENT-02": "venn, factorizaciones",
    "2E-ENT-03": "clasificador, reloj, baldosas",
    "2E-ENT-05": "dos-signos, signos-producto",
    "2E-FRD-01": "simplifica, equivalentes",
    "2E-FRD-11": "suma-resta-decimales, multiplica-divide-decimales",
    "2E-FRD-16": "fraccion-decimal",
    "2E-PRO-01": "razones",
    "2E-ALG-16": "es-solucion",
    "2E-ALG-17": "resuelve, transposicion",
    "2E-GEO-01": "clasifica-angulo",
    "2E-GEO-02": "angulo-que-falta",
    "2E-GEO-04": "nombre-mas-preciso, nombra-poligono",
}

# Piezas comunes nuevas (una ficha cada una). La ficha 07 es la base (catálogo, portada, registro, esqueletos).
PIEZAS = {
    "08": ("polinomios.js", "monomios, polinomios y ecuaciones exactas", "ALG y SIS"),
    "09": ("graficas.js", "el plano cartesiano y las gráficas en SVG", "FUN, el método gráfico de SIS y los movimientos de GEO"),
    "10": ("geometria2.js", "la geometría plana de 2.º sobre geometria.js de 1.º", "GEO"),
    "11": ("cuerpos.js", "los cuerpos geométricos en SVG, sus desarrollos, vistas, áreas y volúmenes", "CUE"),
    "12": ("estadistica.js", "datos con contexto, tablas de frecuencias, gráficos y medidas", "EST"),
}


def E(titulo_es, titulo_en, ids, como):
    return {"es": titulo_es, "en": titulo_en, "ids": ids.split(), "como": como}


# Prácticas de contenido. ficha, slug, tema, nombre es, nombre en, piezas (fichas), reutiliza, ejercicios, trampas, duración.
P = []


def practica(ficha, slug, tema, es, en, piezas, reutiliza, ejercicios, trampas="", dur=60):
    assert slug.startswith("2e-") and len(slug) <= 30, slug
    P.append(dict(ficha=ficha, slug=slug, tema=tema, es=es, en=en, piezas=piezas, reutiliza=reutiliza,
                  ejercicios=ejercicios, trampas=trampas, dur=dur))


# ── Con contenidos esenciales (13-50), por tema ───────────────────────────────────────────────────
practica("13", "2e-combinadas-enteros", "ENT", "Combinadas con enteros", "Mixed calculations with integers", [],
         "`jerarquia-enteros`, `parentesis-enteros` y `coloca-enteros` de 1.º; `_comun/parentesis-motor.js` y `parentesis-pantalla.js` (el paso a paso, con sus reglas: un paso independiente no es fallo); `_comun/enteros.js`; `mental` de 1.º",
         [E("Corchetes, de dentro afuera", "Brackets, from the inside out", "2E-ENT-04", "paso a paso con el motor de paréntesis: el alumno toca la operación que va primero y escribe su resultado, línea a línea (la destreza es el procedimiento: va a la lista de varios pasos)"),
          E("Con potencias y raíces", "With powers and square roots", "2E-ENT-21", "el mismo paso a paso, con `(−2)³`, `−2²` y `√49` dentro; una cuenta por línea"),
          E("Problemas con signo", "Problems with signs", "2E-ENT-25", "un campo con el número y su unidad; el signo es parte de la respuesta («−3 °C»). Contextos con cota: temperaturas de −40 a 50 °C, altitudes de −430 a 8849 m, saldos de −2000 a 5000 €"),
          E("Cálculo mental", "Mental maths", "2E-ENT-23", "un campo; el feedback enseña la estrategia (descomponer, compensar, potencias de 10) con los números del ítem. Sin cronómetro (decisión de Juan Luis: el tiempo no penaliza)")],
         "Una combinada larga no cabe a 375 px si no se parte: líneas cortas, como en `jerarquia-enteros`.")
practica("14", "2e-potencias", "ENT", "Potencias y sus propiedades", "Powers and their laws", [],
         "`propiedades`, `potencias-enteros` y `exponente` de 1.º; el generador `potencias` de `src/ejercicios/` **solo leyendo** (formas producto, cociente y potencia de potencia)",
         [E("(−a)ⁿ y −aⁿ", "(−a)ⁿ and −aⁿ", "2E-ENT-06", "un campo con el valor; resultados de 4 cifras como mucho (revisión de la 04)"),
          E("Producto y cociente de la misma base", "Multiplying and dividing powers", "2E-ENT-07", "construir la potencia: dos casillas, base y exponente"),
          E("Potencia de potencia y mismo exponente", "Power of a power and same index", "2E-ENT-08", "las dos casillas de la potencia"),
          E("A una sola potencia", "As a single power", "2E-ENT-09", "las dos casillas; con bases que son potencia de otra (4 = 2², 8 = 2³, 9 = 3²)")],
         "**El fallo de la 04**: en `(2ⁿ)²` el distractor «exponente a la base» da `4ⁿ`, que vale lo mismo que `2²ⁿ`. Con casillas la respuesta se compara **por valor** (`4ⁿ` y `2²ⁿ` son la misma: las dos se dan por buenas o se pide «base 2» en el enunciado); si hay opciones, ninguna con el mismo valor que la correcta. El generador de `src/` lo usa 1.º: no se toca (aviso en `reparto-practicas-u2/hechos/notas/`).")
practica("15", "2e-raices", "ENT", "Raíces cuadradas", "Square roots", [],
         "`raiz` de 1.º; `_comun/recta-enteros.js`; `raizExacta` de `_comun/geometria.js`",
         [E("Raíz exacta y x² = a", "Exact roots and x² = a", "2E-ENT-17", "un campo para la raíz; para `x² = a`, dos casillas («x = □ o x = □»), en cualquier orden"),
          E("Operaciones inversas", "Inverse operations", "2E-ENT-18", "elegir entre cuatro, con «no existe» como opción cuando toca (y solo entonces correcta)"),
          E("Entre dos enteros", "Between two whole numbers", "2E-ENT-19", "cada ítem pide una cosa: arrastrar √n a su sitio en la recta entre dos enteros, o escribir su aproximación a las décimas"),
          E("Raíz de un producto", "Root of a product", "2E-ENT-20", "un campo; números factorizados con exponentes pares (`√(2⁴ · 3²)`)"),
          E("La raíz en un contexto", "Roots in context", "2E-ENT-24", "un campo con unidad. Contextos con cota: el lado de un huerto cuadrado de 4 a 900 m², de una baldosa de 100 a 3600 cm², de una plaza de 400 a 10 000 m²")],
         "Las dos soluciones de `x² = a` en cualquier orden son la misma respuesta. «Aproximar a las décimas» es redondear, no truncar: dilo en el enunciado.", dur=90)
practica("16", "2e-fracciones-signo", "FRD", "Operaciones con fracciones", "Operations with fractions", [],
         "`suma-resta` y `multiplica-divide` de 1.º; `_comun/fracciones.js` y `_comun/dibujo-fracciones.js`",
         [E("Sumar y restar", "Adding and subtracting", "2E-FRD-05", "construir la fracción (numerador y denominador); también con enteros y fracciones negativas. Se pide irreducible, como en 1.º"),
          E("Multiplicar y dividir", "Multiplying and dividing", "2E-FRD-06", "la fracción resultado; el feedback enseña la simplificación antes de operar"),
          E("Calcula mejor", "Work it out the smart way", "2E-FRD-30", "un hueco en la forma eficiente (`3/4 · 5/7 + 3/4 · 2/7 = 3/4 · □`) o el resultado; un hueco por ítem"),
          E("El número que falta", "The missing number", "2E-FRD-26", "la fracción del hueco: `□ · 3/4 = 9/8`")],
         "Una fracción negativa admite tres escrituras (`−2/3`, `−2/−3` no, `2/−3`): el lector acepta las equivalentes por valor y el feedback dice cuál es la habitual.")
practica("17", "2e-combinadas-fracciones", "FRD", "Combinadas y potencias de fracciones", "Mixed calculations and powers of fractions", [],
         "`combinadas-fracciones` y `coloca-fracciones` de 1.º; `_comun/parentesis-motor.js` con fracciones; `_comun/fracciones.js`",
         [E("Potencia de una fracción", "Power of a fraction", "2E-FRD-07", "la fracción resultado; también base negativa y exponente negativo, `(a/b)⁻ⁿ = (b/a)ⁿ`"),
          E("Propiedades con fracciones", "Laws of indices with fractions", "2E-FRD-08", "construir la potencia (base fraccionaria y exponente)"),
          E("Combinada con un paréntesis", "Mixed calculation with brackets", "2E-FRD-09", "paso a paso con el motor de paréntesis (varios pasos)"),
          E("Combinada larga", "Long mixed calculation", "2E-FRD-10", "paso a paso, con potencias y corchetes (varios pasos)")],
         "Los números intermedios crecen deprisa: cota para numeradores y denominadores intermedios (≤ 200) y resultado final irreducible de dos cifras como mucho.", dur=90)
practica("18", "2e-decimales", "FRD", "Operaciones con decimales", "Operations with decimals", [],
         "`coloca-decimales` y `multiplica-divide-decimales` de 1.º; `_comun/decimales.js` (aritmética exacta) y el motor de paréntesis",
         [E("Dividir entre un decimal", "Dividing by a decimal", "2E-FRD-12", "un campo con el cociente; el feedback multiplica dividendo y divisor por la misma potencia de 10"),
          E("Combinada con decimales", "Mixed calculation with decimals", "2E-FRD-13", "paso a paso con el motor de paréntesis (varios pasos)"),
          E("¿Más o menos?", "Bigger or smaller?", "2E-FRD-24", "sin calcular: dos botones, «mayor que N» o «menor que N», tras multiplicar o dividir por un número entre 0 y 1 o mayor que 1 (nunca igual: ni 1 ni 0)"),
          E("Cálculo mental", "Mental maths", "2E-FRD-25", "un campo; equivalencias sabidas (0,5 = 1/2, 0,25 = 1/4, 0,2 = 1/5, 0,75 = 3/4)")],
         "Coma decimal en español y punto en inglés en los textos; el lector acepta las dos.")
practica("19", "2e-recta-y-orden", "FRD", "Ordenar y situar en la recta", "Ordering and the number line", [],
         "`compara` y `compara-decimales` de 1.º; `_comun/recta-decimales.js` y `_comun/recta-enteros.js`",
         [E("Compara fracciones", "Compare fractions", "2E-FRD-02", "tocar `<`, `=` o `>` entre dos fracciones, también negativas"),
          E("En la recta", "On the number line", "2E-FRD-03", "arrastrar el punto a su sitio, o leer el número que marca un punto (cada ítem, una de las dos); con teclado y zona de toque de 44 px"),
          E("Ordena e intercala decimales", "Order and insert decimals", "2E-FRD-04", "escribir un decimal entre otros dos (vale cualquiera del intervalo abierto: se comprueba por rango, no contra una lista)"),
          E("Fracciones, decimales y porcentajes", "Fractions, decimals and percentages", "2E-FRD-18", "arrastrar cuatro tarjetas a su orden; nunca dos tarjetas del mismo valor")],
         "En «ordena», dos tarjetas iguales en valor darían dos órdenes correctos: el generador lo impide y el test lo comprueba.")
practica("20", "2e-problemas-fracciones", "FRD", "Problemas con fracciones y decimales", "Problems with fractions and decimals", [],
         "`fraccion-de` de 1.º; `_comun/dibujo-fracciones.js` (la barra que se reparte), `_comun/decimales.js`",
         [E("Fracción de, de una fracción y del resto", "Fraction of, of a fraction and of the rest", "2E-FRD-27", "un campo con unidad; la barra del reparto en el feedback"),
          E("El total a partir de una parte", "The whole from a part", "2E-FRD-28", "un campo con unidad"),
          E("Varios pasos con decimales", "Multi-step problems with decimals", "2E-FRD-29", "un campo; la respuesta redondeada con sentido (céntimos en el dinero)")],
         "Repaso de realismo en cada contexto: sueldos, depósitos, recorridos y precios con su cota y resultados enteros donde se cuentan cosas (personas, libros).")
practica("21", "2e-magnitudes", "PRO", "¿Directa, inversa o ninguna?", "Direct, inverse or neither?", [],
         "`directa-o-inversa`, `tabla-proporcional` y `razones` de 1.º; `_comun/proporcion.js`",
         [E("El término que falta", "The missing term", "2E-PRO-02", "un campo en la proporción"),
          E("¿Qué relación es?", "What kind of relationship?", "2E-PRO-03", "una situación por ítem y tres botones: directa, inversa, ninguna"),
          E("Completa la tabla", "Complete the table", "2E-PRO-04", "casillas de la tabla; un hueco por ítem o la constante")],
         "«Ninguna» solo con situaciones que claramente no lo son (la edad y la estatura, el número de calzado y la nota); nada discutible (el precio con descuento por cantidad).")
practica("22", "2e-proporcionalidad", "PRO", "Problemas de proporcionalidad", "Proportion problems", [],
         "`regla-de-tres`, `inversa` y `problemas-proporcion` de 1.º; `_comun/proporcion.js`; el generador `proporcionalidad` de `src/ejercicios/` tal cual para la directa y la inversa (revisión de la 04)",
         [E("Directa", "Direct proportion", "2E-PRO-05", "un campo con unidad"),
          E("Inversa", "Inverse proportion", "2E-PRO-06", "un campo con unidad"),
          E("Compuesta", "Compound proportion", "2E-PRO-07", "un campo con unidad; el feedback con la tabla de magnitudes y si cada una es directa o inversa"),
          E("¿Qué método?", "Which method?", "2E-PRO-24", "elegir el método entre directa, inversa, compuesta, porcentaje, reparto y escala (cuatro opciones por ítem)")],
         "En «¿qué método?» un reparto proporcional también es «directa»: los enunciados se escriben para que solo un método sea el nombre correcto, y el reparto y la escala no se ofrecen a la vez que «directa» si los dos describirían el problema.")
practica("23", "2e-porcentajes", "PRO", "Porcentajes", "Percentages", [],
         "`tres-escrituras`, `tanto-por-ciento` y `que-porcentaje` de 1.º; el generador `porcentajes` de `src/ejercicios/` tal cual para PRO-15 y 16",
         [E("Porcentaje, fracción y decimal", "Percentage, fraction and decimal", "2E-PRO-13", "un campo; también 150 % = 1,5 y 0,5 % = 0,005"),
          E("Más de 100, menos de 1", "Over 100, under 1", "2E-PRO-14", "elegir la interpretación entre cuatro"),
          E("El tanto por ciento de una cantidad", "Percentage of an amount", "2E-PRO-15", "un campo con unidad"),
          E("¿Qué porcentaje? ¿Cuál es el total?", "What percentage? What is the whole?", "2E-PRO-16", "un campo")],
         "`3/4`, `0,75` y `75 %` son la misma cantidad: nunca opciones a la vez.")
practica("24", "2e-variaciones", "PRO", "Aumentos y disminuciones", "Percentage increase and decrease", [],
         "`descuentos` de 1.º; el generador `porcentajes` de `src/ejercicios/` tal cual para PRO-17 y 18",
         [E("En un paso, con el índice", "In one step, with the multiplier", "2E-PRO-17", "un campo: el índice (`× 1,15`) o la cantidad final, uno por ítem"),
          E("La cantidad inicial", "The original amount", "2E-PRO-18", "un campo con unidad; el error típico (aplicar el porcentaje a la final) con nombre"),
          E("El porcentaje de variación", "The percentage change", "2E-PRO-19", "un campo con `%`"),
          E("Encadenados", "Successive changes", "2E-PRO-20", "un campo: el índice total o la variación total")],
         "Precios, sueldos, poblaciones y facturas con cota (la de `porcentajes`, tarea 233 de PU2); céntimos enteros.")
practica("25", "2e-lenguaje-algebraico", "ALG", "Lenguaje algebraico", "Algebraic language", ["08"],
         "`traduce` y `constructor` de 1.º; `_comun/algebra.js`; `_comun/polinomios.js` (ficha 08)",
         [E("Traduce", "Translate", "2E-ALG-01", "construir la expresión con fichas o teclearla (lector de `polinomios.js`); se compara por igualdad de polinomios, no por texto"),
          E("Expresa con letras", "Write it with letters", "2E-ALG-02", "lo mismo, con contextos: edades dentro de n años, precios, perímetros, consecutivos"),
          E("¿Para qué es la letra?", "What is the letter for?", "2E-ALG-03", "tres botones: incógnita, variable de una fórmula, número cualquiera"),
          E("La fórmula de la relación", "The formula", "2E-ALG-32", "teclear la fórmula (área de un cuadrado de lado x, tarifa con parte fija)")],
         "`2(x + 3)` y `2x + 6` son la misma expresión: se aceptan las dos. En «Traduce», el doble de la suma y la suma del doble no son lo mismo: ese es el error con nombre.")
practica("26", "2e-identidades-notables", "ALG", "Identidades notables", "Special products", ["08"],
         "`_comun/polinomios.js` (ficha 08)",
         [E("Cuadrado de una suma o de una diferencia", "Square of a sum or a difference", "2E-ALG-13", "completar `□x² + □x + □` o teclear el desarrollo; el cuadrado partido en cuatro (áreas) en la introducción y en el feedback"),
          E("Suma por diferencia", "Difference of two squares", "2E-ALG-14", "lo mismo"),
          E("Al revés", "The other way round", "2E-ALG-15", "escribir como cuadrado o como producto: dos casillas `(□ + □)²`")],
         "`(x − 3)²` y `(3 − x)²` son iguales: las dos valen. `(a + b)² = a² + b²` es el error con nombre, nunca una opción correcta.")
practica("27", "2e-ecuaciones", "ALG", "Ecuaciones de primer grado", "Linear equations", ["08"],
         "`resuelve`, `transposicion`, `parentesis-algebra` y `denominadores` de 1.º; el generador `ecuaciones_primer_grado` de `src/ejercicios/` tal cual para ALG-18 y 19; `_comun/polinomios.js`",
         [E("Con paréntesis", "With brackets", "2E-ALG-18", "un campo con la solución (entera o fracción)"),
          E("Con denominadores", "With fractions", "2E-ALG-19", "un campo"),
          E("¿Sin solución o infinitas?", "No solution or infinitely many?", "2E-ALG-20", "tres botones: una solución, ninguna, infinitas"),
          E("Paréntesis y denominadores", "Brackets and fractions together", "2E-ALG-21", "un campo")])
practica("28", "2e-problemas-ecuaciones", "ALG", "Problemas con ecuaciones", "Problems with equations", ["08"],
         "`problemas-ecuaciones` de 1.º; `_comun/polinomios.js`",
         [E("Plantea y resuelve", "Set up and solve", "2E-ALG-22", "un campo con la respuesta, o elegir la ecuación del problema entre cuatro (uno de los dos por ítem)"),
          E("Fracciones del total o del resto", "Fractions of the whole or of the rest", "2E-ALG-23", "un campo con la respuesta"),
          E("¿Vale la solución?", "Does the solution make sense?", "2E-ALG-24", "elegir por qué vale o no vale una solución dada (entera, positiva, creíble)"),
          E("El mismo problema", "The same problem", "2E-ALG-36", "elegir, entre cuatro problemas, el que se resuelve con la misma ecuación")],
         "Al elegir la ecuación, dos ecuaciones equivalentes (`x + 2x = 30` y `3x = 30`) son dos respuestas correctas: los distractores salen de errores de planteamiento, nunca de reordenar la correcta.")
practica("29", "2e-segundo-grado", "ALG", "Ecuaciones de segundo grado", "Quadratic equations", ["08"],
         "el generador `ecuaciones_segundo_grado` de `src/ejercicios/` solo leyendo, con la clave de las soluciones **ordenada** (fallo de la 04); `_comun/polinomios.js`",
         [E("a, b y c", "a, b and c", "2E-ALG-25", "tres casillas, tras pasar a `ax² + bx + c = 0`"),
          E("ax² + c = 0", "ax² + c = 0", "2E-ALG-26", "dos casillas o «no tiene solución»"),
          E("ax² + bx = 0", "ax² + bx = 0", "2E-ALG-27", "dos casillas (una es 0)"),
          E("Con la fórmula", "Using the formula", "2E-ALG-28", "dos casillas; discriminante cuadrado perfecto, soluciones enteras o fracciones sencillas")],
         "Las soluciones son un conjunto: `−2, 1` y `1, −2` son la misma respuesta (el fallo de la 04: 75 de 20 000). La variedad de `ax² + c = 0` es corta (45 enunciados): se amplía con `a ≠ 1`.")
practica("30", "2e-dos-incognitas", "SIS", "Ecuaciones con dos incógnitas", "Equations in two unknowns", ["08"],
         "`_comun/polinomios.js` (ficha 08)",
         [E("Soluciones de una ecuación", "Solutions of an equation", "2E-SIS-01", "un campo: la `y` que acompaña a una `x` dada"),
          E("¿Cuál es solución del sistema?", "Which pair solves the system?", "2E-SIS-02", "elegir un par entre cuatro (solo uno cumple las dos ecuaciones)"),
          E("Despeja", "Make y the subject", "2E-SIS-03", "teclear la expresión despejada; se compara por igualdad, no por texto")])
practica("31", "2e-metodos-sistemas", "SIS", "Métodos de resolución", "Solving methods", ["08"],
         "el generador `sistemas_ecuaciones` de `src/ejercicios/` (soluciones enteras) solo leyendo, con errores de procedimiento nuevos (revisión de la 04); `_comun/polinomios.js`",
         [E("Sustitución", "Substitution", "2E-SIS-04", "dos casillas, x e y"),
          E("Igualación", "Equating", "2E-SIS-05", "dos casillas"),
          E("Reducción", "Elimination", "2E-SIS-06", "dos casillas"),
          E("¿Qué método?", "Which method?", "2E-SIS-07", "elegir el más cómodo: solo sistemas en los que uno lo es claramente (una ecuación despejada, las dos despejadas, coeficientes opuestos)"),
          E("Prepara antes", "Tidy it up first", "2E-SIS-08", "dos casillas; con paréntesis o denominadores")],
         "Los errores con nombre son de procedimiento (el paréntesis sin multiplicar, el signo al despejar, sumar en lugar de restar al reducir), calculados con los números del ítem; nunca los posicionales de septiembre (intercambiar x e y).", dur=90)
practica("32", "2e-sistema-grafico", "SIS", "Sistemas gráficos", "Solving systems graphically", ["08", "09"],
         "`_comun/graficas.js` (ficha 09) y `_comun/polinomios.js` (ficha 08)",
         [E("Tabla y recta", "Table and line", "2E-SIS-09", "tocar dos puntos de la recta en la cuadrícula (o completar la tabla), uno de los dos por ítem"),
          E("El punto de corte", "The intersection", "2E-SIS-10", "tocar el punto de corte; coordenadas enteras"),
          E("¿Cuántas soluciones?", "How many solutions?", "2E-SIS-11", "tres botones: una, ninguna, infinitas; por la gráfica o por el `0 = 5` / `0 = 0` de la resolución")],
         "Requiere FUN-01 (coordenadas), de otra unidad: la introducción lo recuerda en una línea.")
practica("33", "2e-problemas-sistemas", "SIS", "Problemas con sistemas", "Problems with systems", ["08"],
         "`_comun/polinomios.js`",
         [E("Plantea el sistema", "Set up the system", "2E-SIS-12", "elegir el sistema entre cuatro; los distractores, errores de planteamiento (nunca la correcta reordenada o multiplicada)"),
          E("Resuelve el problema", "Solve the problem", "2E-SIS-13", "dos campos con unidad; números, edades, monedas y billetes, mezclas, dos artículos"),
          E("¿Qué dice la solución?", "What does the solution mean?", "2E-SIS-14", "elegir la interpretación (no entera, sin solución)")],
         "Realismo: precios, edades y mezclas con cota por contexto y soluciones enteras donde se cuentan cosas.")
practica("34", "2e-coordenadas", "FUN", "Coordenadas y funciones", "Coordinates and functions", ["08", "09"],
         "`_comun/graficas.js` (ficha 09); `_comun/polinomios.js` para la tabla de valores",
         [E("Puntos en los cuatro cuadrantes", "Points in the four quadrants", "2E-FUN-01", "tocar el punto en la cuadrícula, o escribir las coordenadas de uno marcado (una de las dos por ítem)"),
          E("¿Es una función?", "Is it a function?", "2E-FUN-02", "elegir, entre cuatro gráficas o tablas, la única que es (o la única que no es) función"),
          E("Variables y unidades", "Variables and units", "2E-FUN-03", "elegir la variable independiente o la dependiente"),
          E("Tabla de valores", "Table of values", "2E-FUN-12", "casillas de la tabla")])
practica("35", "2e-lee-la-grafica", "FUN", "Lee la gráfica", "Read the graph", ["09"],
         "`_comun/graficas.js` (ficha 09)",
         [E("Valores", "Values", "2E-FUN-04", "un campo; valores que se leen sin dudar (en la cuadrícula o en una marca)"),
          E("Dominio y recorrido", "Domain and range", "2E-FUN-05", "dos casillas del intervalo"),
          E("¿Continua o discontinua?", "Continuous or not?", "2E-FUN-06", "dos botones, con su contexto (aparcamiento por horas frente a temperatura)"),
          E("Cortes con los ejes", "Where it crosses the axes", "2E-FUN-09", "tocar los puntos de corte")])
practica("36", "2e-crecimiento", "FUN", "Crecimiento, máximos y mínimos", "Increasing, maximum and minimum", ["09"],
         "`_comun/graficas.js` (ficha 09)",
         [E("Crece y decrece", "Increasing and decreasing", "2E-FUN-07", "tocar en el eje los tramos en que crece (o decrece)"),
          E("Máximos y mínimos", "Maximum and minimum", "2E-FUN-08", "tocar el punto"),
          E("¿Qué gráfica es?", "Which graph?", "2E-FUN-10", "elegir entre cuatro gráficas la de una situación, o al revés"),
          E("Conclusiones", "Conclusions", "2E-FUN-11", "un campo o elegir (cuándo llegó, cuánto tardó, quién fue más rápido)")],
         "Gráficas de contexto creíbles: velocidades de un paseo (3-6 km/h), de una bici (10-30 km/h), temperaturas de un día.")
practica("37", "2e-funcion-lineal", "FUN", "Función lineal y afín", "Linear functions", ["08", "09"],
         "`_comun/graficas.js`; `tabla-proporcional` de 1.º",
         [E("Proporcionalidad directa", "Direct proportion", "2E-FUN-13", "elegir la gráfica o la tabla de y = mx entre cuatro"),
          E("La pendiente", "The gradient", "2E-FUN-14", "un campo (entero o fracción), desde la gráfica, la expresión o dos puntos"),
          E("Ordenada en el origen", "The y-intercept", "2E-FUN-15", "dibujar la recta tocando dos puntos, o un campo con n"),
          E("Constante, directa o afín", "Constant, direct or linear", "2E-FUN-17", "tres botones")],
         "Pendientes que se leen en la cuadrícula sin dudar (sube 2 cuando avanza 3).")
practica("38", "2e-rectas-y-modelos", "FUN", "Rectas y modelos", "Lines and models", ["08", "09"],
         "`_comun/graficas.js` y `_comun/polinomios.js`",
         [E("La expresión de la recta", "The equation of a line", "2E-FUN-16", "dos casillas, m y n"),
          E("Modeliza y predice", "Model and predict", "2E-FUN-18", "un campo con unidad; tarifas con parte fija, depósitos que se vacían"),
          E("¿La misma función?", "The same function?", "2E-FUN-23", "elegir, entre cuatro representaciones, la que es de la misma función")],
         "Tarifas, caudales y velocidades con cota (un taxi, 2-4 € de bajada de bandera y 1-2 €/km; un depósito de 50-5000 L).")
practica("39", "2e-pitagoras", "GEO", "Teorema de Pitágoras", "Pythagoras' theorem", ["10"],
         "`hipotenusa-o-cateto` y `pitagoras-figura` de 1.º; `_comun/geometria.js` (figuras y `TERNAS`) y `_comun/geometria2.js`; el generador `teorema_pitagoras` de `src/ejercicios/` tal cual para los casos exactos",
         [E("¿Es rectángulo?", "Is it right-angled?", "2E-GEO-07", "elegir, entre cuatro triángulos dados por sus lados, el rectángulo"),
          E("Hipotenusa o cateto", "Hypotenuse or leg", "2E-GEO-08", "un campo con unidad; **también con resultado no exacto, a las décimas** (lo nuevo de 2.º, ENT-19)"),
          E("Dentro de la figura", "Inside a shape", "2E-GEO-09", "un campo; diagonal, altura de un isósceles, lado de un rombo, apotema"),
          E("En un contexto", "In context", "2E-GEO-10", "un campo; escalera, rampa, pantalla, cometa")],
         "En 1.º solo ternas; en 2.º también raíces no exactas, aproximadas a las décimas (redondeo). Contextos con la cota de 1.º (escaleras de 2-10 m, pantallas por su diagonal).", dur=90)
practica("40", "2e-areas", "GEO", "Áreas y perímetros", "Area and perimeter", ["10"],
         "`perimetro-o-area` y `elementos-circunferencia` de 1.º; `_comun/geometria.js` y `_comun/geometria2.js`",
         [E("Triángulos y cuadriláteros", "Triangles and quadrilaterals", "2E-GEO-11", "un campo con unidad"),
          E("Polígono regular", "Regular polygon", "2E-GEO-12", "un campo; la apotema dada o hallada con Pitágoras"),
          E("Círculo, arco, sector y corona", "Circle, arc, sector and annulus", "2E-GEO-13", "un campo; π como en 1.º salvo que las hojas de 2.º digan otra cosa"),
          E("Figura compuesta", "Compound shape", "2E-GEO-14", "un campo; la figura, de `geometria2.js`, descompuesta en el feedback")],
         "Por valor y por dimensión: `12 cm` y `12 cm²` son distintas (`mismoValor` de `proporcion.js`).", dur=90)
practica("41", "2e-semejanza", "GEO", "Semejanza y Tales", "Similarity and Thales", ["10"],
         "`_comun/geometria2.js` (ficha 10); `_comun/proporcion.js`",
         [E("¿Semejantes? La razón", "Similar? The scale factor", "2E-GEO-19", "un campo con la razón (entera, decimal o fracción)"),
          E("El lado que falta", "The missing side", "2E-GEO-20", "un campo con unidad"),
          E("Tales", "Thales", "2E-GEO-21", "un campo con unidad; rectas cortadas por paralelas y triángulos en posición de Tales"),
          E("Sombras, planos y maquetas", "Shadows, plans and models", "2E-GEO-22", "un campo con unidad; contextos con cota"),
          E("Perímetros y áreas", "Perimeters and areas", "2E-GEO-23", "un campo: razón k para perímetros, k² para áreas")],
         "La razón de A a B y la de B a A son inversas: el enunciado dice cuál se pide. Sombras: árboles de 2-30 m, edificios de 3-100 m, sombras proporcionadas a la hora.", dur=90)
practica("42", "2e-poliedros", "CUE", "Poliedros y cuerpos", "Polyhedra and solids", ["11"],
         "`_comun/cuerpos.js` (ficha 11)",
         [E("Caras, aristas y vértices", "Faces, edges and vertices", "2E-CUE-01", "un campo con el número que se pide, sobre el dibujo del cuerpo"),
          E("Clasifica el cuerpo", "Classify the solid", "2E-CUE-02", "elegir entre cuatro; la clasificación es inclusiva (un cubo es un prisma): nunca dos opciones verdaderas"),
          E("Euler", "Euler's formula", "2E-CUE-03", "un campo con el dato que falta"),
          E("Poliedros regulares", "Regular polyhedra", "2E-CUE-04", "elegir entre cuatro")])
practica("43", "2e-areas-cuerpos", "CUE", "Áreas de cuerpos", "Surface area", ["11"],
         "`_comun/cuerpos.js` y `_comun/geometria2.js` (Pitágoras)",
         [E("Prisma recto", "Right prism", "2E-CUE-08", "un campo con unidad; el desarrollo en el feedback"),
          E("Cilindro", "Cylinder", "2E-CUE-09", "un campo"),
          E("Pirámide", "Pyramid", "2E-CUE-10", "un campo; la apotema con Pitágoras si hace falta"),
          E("Cono y esfera", "Cone and sphere", "2E-CUE-11", "un campo"),
          E("Pitágoras en el espacio", "Pythagoras in 3D", "2E-CUE-12", "un campo; diagonal de un ortoedro, altura de una pirámide o de un cono")],
         "Área lateral y área total son dos preguntas distintas: el enunciado dice cuál; la otra es el error con nombre.", dur=90)
practica("44", "2e-volumenes", "CUE", "Volúmenes", "Volume", ["11"],
         "`_comun/cuerpos.js` (ficha 11)",
         [E("Prisma", "Prism", "2E-CUE-14", "un campo con unidad cúbica"),
          E("Cilindro", "Cylinder", "2E-CUE-15", "un campo"),
          E("Pirámide y cono", "Pyramid and cone", "2E-CUE-16", "un campo; la tercera parte del prisma o del cilindro"),
          E("Esfera", "Sphere", "2E-CUE-17", "un campo"),
          E("Compuesto o hueco", "Compound or hollow", "2E-CUE-18", "un campo; sumar o restar volúmenes")], dur=90)
practica("45", "2e-capacidad", "CUE", "Volumen y capacidad", "Volume and capacity", ["11"],
         "`unidades` de 1.º; `_comun/cuerpos.js`",
         [E("Unidades", "Units", "2E-CUE-13", "un campo; m³, dm³, cm³, L y mL"),
          E("Problemas de capacidad", "Capacity problems", "2E-CUE-19", "un campo con unidad; cuántos litros caben, cuánto tarda en llenarse"),
          E("¿Qué se mide?", "What is being measured?", "2E-CUE-20", "elegir la magnitud y su unidad"),
          E("¿Es creíble?", "Is it realistic?", "2E-CUE-21", "elegir la estimación creíble entre cuatro órdenes de magnitud distintos")],
         "Caudales y tamaños con cota: un grifo da 6-12 L/min, una piscina municipal tiene 300-2500 m³, un vaso 200-300 mL.")
practica("46", "2e-poblacion-y-variables", "EST", "Población, muestra y variables", "Population, sample and variables", ["12"],
         "`_comun/estadistica.js` (ficha 12); el generador `estadistica` de `src/ejercicios/` solo leyendo (variables)",
         [E("Población, muestra, individuo y variable", "Population, sample, individual and variable", "2E-EST-01", "elegir entre cuatro"),
          E("¿Qué tipo de variable?", "What type of variable?", "2E-EST-02", "tres botones: cualitativa, cuantitativa discreta, cuantitativa continua"),
          E("Recogida y sesgo", "Collecting data and bias", "2E-EST-03", "elegir el método o la muestra que no sesga")],
         "Nada discutible en el tipo de variable: «estatura en cm» es continua aunque se redondee (la 04 lo marcó); fuera los casos dudosos (número de hermanos es discreta; nota de 0 a 10 con decimales, no se usa).")
practica("47", "2e-frecuencias", "EST", "Tablas de frecuencias", "Frequency tables", ["12"],
         "`_comun/estadistica.js` (ficha 12)",
         [E("Recuento", "Tally", "2E-EST-04", "casillas de la tabla (absoluta, relativa o porcentaje), un hueco por ítem"),
          E("Acumuladas", "Cumulative frequency", "2E-EST-05", "un campo; «cuántos sacaron menos de un 7»"),
          E("Intervalos y marca de clase", "Class intervals and midpoint", "2E-EST-06", "un campo"),
          E("La tabla con huecos", "Fill the gaps", "2E-EST-07", "un hueco por ítem, deducido de las relaciones entre columnas")],
         "La frecuencia relativa por valor: `5/25`, `1/5`, `0,2` y `20 %` son la misma (la 04 encontró dos distractores iguales entre sí).")
practica("48", "2e-graficos", "EST", "Gráficos estadísticos", "Statistical charts", ["12"],
         "`_comun/estadistica.js` (ficha 12)",
         [E("Barras, polígono y sectores", "Bar charts, line graphs and pie charts", "2E-EST-08", "un campo con el dato leído"),
          E("El ángulo del sector", "The angle of a sector", "2E-EST-09", "un campo en grados"),
          E("Histograma", "Histogram", "2E-EST-10", "un campo"),
          E("¿Qué gráfico?", "Which chart?", "2E-EST-11", "elegir el adecuado; solo casos con una única elección defendible"),
          E("Gráfico engañoso", "Misleading chart", "2E-EST-12", "elegir qué lo hace engañoso")], dur=90)
practica("49", "2e-centralizacion", "EST", "Media, mediana y moda", "Mean, median and mode", ["12"],
         "`_comun/estadistica.js`; el generador `estadistica` de `src/ejercicios/` solo leyendo, ampliado (mediana con número par de datos: la 04)",
         [E("Media", "Mean", "2E-EST-13", "un campo; datos sueltos o tabla"),
          E("Moda y mediana", "Mode and median", "2E-EST-14", "un campo; número par e impar de datos"),
          E("En una tabla", "From a table", "2E-EST-15", "un campo, con las acumuladas"),
          E("Cuartiles", "Quartiles", "2E-EST-16", "un campo; el criterio de cálculo, el de las hojas de 2.º (si no hay, el de la ficha 12)")],
         "**Pregunta abierta de la 01**: si el departamento no da cuartiles, el ejercicio 4 se oculta (`ocultos`), no se borra. Moda con dos valores: o no se pregunta o se aceptan las dos.")
practica("50", "2e-analiza-los-datos", "EST", "Analiza los datos", "Analyse the data", ["12"],
         "`_comun/estadistica.js` (ficha 12)",
         [E("El dato que falta", "The missing value", "2E-EST-17", "un campo; o cómo cambia la media al añadir o quitar un dato"),
          E("¿Qué medida representa mejor?", "Which average is best?", "2E-EST-18", "elegir; con un dato atípico claro"),
          E("Con hoja de cálculo", "With a spreadsheet", "2E-EST-19", "elegir la función (PROMEDIO, MEDIANA, MODA, CONTAR.SI) para una pregunta; el ítem enseña la hoja"),
          E("Conclusiones", "Conclusions", "2E-EST-20", "elegir la conclusión que se sigue de la tabla o del gráfico, también comparando dos grupos")],
         "En «conclusiones», una sola conclusión se sigue de los datos; las demás, falsas con esos datos (no «no se puede saber» si sí se puede).")
# ── Sin contenidos esenciales (51-65) ────────────────────────────────────────────────────────────
practica("51", "2e-exponente-negativo", "ENT", "Exponente cero y negativo", "Zero and negative indices", [],
         "`especiales` de 1.º; el generador `potencias` de `src/ejercicios/` solo leyendo (a⁰ y exponente negativo)",
         [E("a⁰ = 1", "a⁰ = 1", "2E-ENT-10", "un campo, o elegir la justificación por el cociente de dos potencias iguales"),
          E("a⁻ⁿ = 1/aⁿ", "a⁻ⁿ = 1/aⁿ", "2E-ENT-11", "un campo con la fracción"),
          E("Propiedades con negativos", "Laws with negative indices", "2E-ENT-12", "construir la potencia con exponente positivo")],
         "`2⁻³`, `1/2³` y `1/8` son el mismo número: nunca a la vez como opciones.")
practica("52", "2e-notacion-cientifica", "ENT", "Notación científica", "Standard form", [],
         "`potencias10` de 1.º; `_comun/decimales.js` (exacto)",
         [E("Números grandes", "Large numbers", "2E-ENT-13", "dos casillas, mantisa y exponente; o el número en decimal"),
          E("Números pequeños", "Small numbers", "2E-ENT-14", "lo mismo, con exponente negativo"),
          E("Ordena", "Put them in order", "2E-ENT-15", "arrastrar cuatro tarjetas; ninguna del mismo valor"),
          E("Multiplica y divide", "Multiply and divide", "2E-ENT-16", "mantisa y exponente; la mantisa entre 1 y 10"),
          E("La pantalla de la calculadora", "The calculator display", "2E-ENT-22", "leer `3.2E-05` y escribirlo en notación científica")],
         "Contextos con cota (distancias en el sistema solar, tamaños de células y virus, población mundial): nada de «la Tierra mide 10⁴⁰ m».", dur=90)
practica("53", "2e-decimales-periodicos", "FRD", "Decimales periódicos", "Recurring decimals", [],
         "`fraccion-decimal` de 1.º; el generador `operaciones_racionales` de `src/ejercicios/` solo leyendo; `_comun/fracciones.js`",
         [E("¿Exacto o periódico?", "Terminating or recurring?", "2E-FRD-14", "tres botones: exacto, periódico puro, periódico mixto (por los factores del denominador de la irreducible)"),
          E("Notación y partes", "Notation and parts", "2E-FRD-15", "un campo: la parte entera, el anteperiodo o el periodo"),
          E("Fracción generatriz", "Fraction from a recurring decimal", "2E-FRD-17", "la fracción irreducible"),
          E("¿Qué forma conviene?", "Which form is best?", "2E-FRD-19", "elegir fracción, decimal o porcentaje para una situación")],
         "**Pregunta abierta de la 01**: si el departamento no da la generatriz, el ejercicio 3 se oculta (`ocultos`). Una fracción no irreducible (`6/15`) se clasifica por la irreducible.")
practica("54", "2e-aproximacion", "FRD", "Redondeo y error", "Rounding and error", [],
         "`redondeo` de 1.º; `_comun/decimales.js`",
         [E("Redondea y trunca", "Round and truncate", "2E-FRD-20", "un campo"),
          E("Error absoluto y relativo", "Absolute and relative error", "2E-FRD-21", "un campo"),
          E("¿Con qué precisión?", "How precise?", "2E-FRD-22", "elegir la precisión según el contexto (céntimos, metros, personas)"),
          E("Estima", "Estimate", "2E-FRD-23", "elegir la estimación más próxima entre cuatro alejadas entre sí")])
practica("55", "2e-repartos-y-escalas", "PRO", "Repartos, escalas y velocidad", "Sharing, scales and speed", [],
         "`repartos` y `escalas` de 1.º; el generador `proporcionalidad` de `src/ejercicios/` tal cual para PRO-08 y 10; `_comun/proporcion.js`",
         [E("Reparto directo", "Sharing in a ratio", "2E-PRO-08", "casillas de las partes, una por ítem"),
          E("Reparto inverso", "Inverse sharing", "2E-PRO-09", "una casilla"),
          E("Escalas", "Scales", "2E-PRO-10", "un campo con unidad; del plano a la realidad y al revés"),
          E("Velocidad, distancia y tiempo", "Speed, distance and time", "2E-PRO-12", "un campo con unidad; horas y minutos")],
         "Velocidades creíbles: a pie 3-6 km/h, bici 10-30 km/h, coche 40-120 km/h, tren 80-300 km/h.")
practica("56", "2e-compras-y-facturas", "PRO", "Compras, divisas y facturas", "Shopping, currency and bills", [],
         "`problemas-proporcion` de 1.º; el generador `porcentajes` de `src/ejercicios/` tal cual para el IVA",
         [E("Cambio de moneda", "Currency exchange", "2E-PRO-11", "un campo con unidad; tipos de cambio creíbles"),
          E("IVA", "VAT", "2E-PRO-21", "un campo: el precio con o sin IVA (21 %, 10 % y 4 %)"),
          E("La factura", "The bill", "2E-PRO-22", "un campo: el total o una línea, en una factura dibujada"),
          E("¿Qué oferta sale mejor?", "Which is the best deal?", "2E-PRO-23", "elegir entre tres o cuatro ofertas; nunca dos con el mismo precio por unidad")],
         "Facturas de luz, agua y móvil con importes y consumos creíbles; tipos de cambio cerca de los reales (1 € ≈ 1,05-1,20 $, 0,83-0,90 £).")
practica("57", "2e-monomios", "ALG", "Valor numérico y monomios", "Substitution and monomials", ["08"],
         "`valor-numerico` y `terminos-semejantes` de 1.º; el generador `polinomios` de `src/ejercicios/` solo leyendo; `_comun/polinomios.js`",
         [E("Valor numérico", "Substitution", "2E-ALG-04", "un campo; también con negativos y fracciones"),
          E("Coeficiente, parte literal y grado", "Coefficient, letters and degree", "2E-ALG-05", "un campo con lo que se pide, o elegir el monomio semejante"),
          E("Suma monomios semejantes", "Add like terms", "2E-ALG-06", "teclear el resultado; o «no se puede reducir»"),
          E("Multiplica y divide monomios", "Multiply and divide monomials", "2E-ALG-07", "teclear el resultado")])
practica("58", "2e-polinomios", "ALG", "Polinomios", "Polynomials", ["08"],
         "el generador `polinomios` de `src/ejercicios/` solo leyendo (con tercer distractor propio: la revisión de la 04); `_comun/polinomios.js`",
         [E("Reconoce y ordena", "Recognise and order", "2E-ALG-08", "un campo: grado o término independiente; o teclear el polinomio ordenado"),
          E("Suma y resta", "Add and subtract", "2E-ALG-09", "teclear el resultado"),
          E("Monomio por polinomio", "Monomial times polynomial", "2E-ALG-10", "teclear"),
          E("Polinomio por polinomio", "Polynomial times polynomial", "2E-ALG-11", "una tabla de productos (fila por columna) que el alumno rellena, y el resultado reducido; un hueco por ítem"),
          E("Saca factor común", "Take out a common factor", "2E-ALG-12", "teclear el factor común y el paréntesis")],
         "El 42 % de los ítems de `polinomios` llevaban un distractor genérico (la 04): aquí los errores salen de la tabla, con los números del ítem.", dur=90)
practica("59", "2e-segundo-grado-problemas", "ALG", "Más segundo grado", "More quadratics", ["08"],
         "`_comun/polinomios.js`; la práctica `2e-segundo-grado` (ficha 29) como modelo",
         [E("¿Cuántas soluciones?", "How many solutions?", "2E-ALG-29", "tres botones, por el discriminante"),
          E("Prepara antes", "Tidy it up first", "2E-ALG-30", "dos casillas; paréntesis, identidades notables, denominadores"),
          E("Problemas", "Problems", "2E-ALG-31", "un campo con la solución que vale; la otra, descartada en el feedback")],
         "Contextos de segundo grado creíbles (áreas de huertos y marcos, números); la solución negativa se descarta por el contexto, no por el enunciado.")
practica("60", "2e-algoritmos-y-patrones", "ALG", "Patrones y algoritmos", "Patterns and algorithms", ["08"],
         "`_comun/polinomios.js` (término general)",
         [E("El término general", "The nth term", "2E-ALG-33", "teclear el término general o el término de una posición; patrones de figuras en SVG"),
          E("Sigue el algoritmo", "Follow the algorithm", "2E-ALG-34", "un campo con lo que da el algoritmo; diagrama de flujo en SVG"),
          E("Cámbialo", "Change it", "2E-ALG-35", "elegir qué paso cambiar para que haga otra cosa"),
          E("Por tanteo", "Trial and improvement", "2E-ALG-37", "un campo con la aproximación, leyendo una tabla de valores tipo hoja de cálculo")],
         "Un patrón de figuras con pocos términos admite más de una regla: se dan al menos cuatro términos y la regla es lineal.", dur=90)
practica("61", "2e-parabolas", "FUN", "Parábolas", "Parabolas", ["08", "09"],
         "`_comun/graficas.js` y `_comun/polinomios.js`",
         [E("Tabla y gráfica", "Table and graph", "2E-FUN-19", "casillas de la tabla, o tocar puntos"),
          E("Vértice y eje", "Vertex and axis", "2E-FUN-20", "dos casillas (vértice) o un campo (eje); máximo o mínimo"),
          E("¿Qué tipo de función?", "What kind of function?", "2E-FUN-21", "elegir: lineal, afín, cuadrática o de proporcionalidad inversa"),
          E("¿Lineal o cuadrática?", "Linear or quadratic?", "2E-FUN-22", "elegir el modelo de una situación")])
practica("62", "2e-angulos-y-triangulos", "GEO", "Ángulos de polígonos y triángulos", "Polygon angles and triangles", ["10"],
         "`angulo-que-falta` de 1.º; `_comun/geometria.js` (`existeTriangulo`) y `_comun/geometria2.js`",
         [E("Ángulos de un polígono", "Angles in a polygon", "2E-GEO-03", "un campo en grados"),
          E("¿Se puede construir?", "Can it be built?", "2E-GEO-05", "elegir, entre cuatro tríos de longitudes, el único que (no) forma triángulo"),
          E("¿Qué datos lo determinan?", "Which data fix the triangle?", "2E-GEO-06", "elegir entre cuatro; también parejas de triángulos iguales")],
         "`a + b = c` no forma triángulo (degenerado): dilo en el feedback; nunca se ofrece como «sí».")
practica("63", "2e-medir-y-localizar", "GEO", "Medir y localizar", "Measure and locate", ["10"],
         "`unidades-superficie` y `unidades` de 1.º; `_comun/geometria2.js`",
         [E("Unidades de longitud y superficie", "Units of length and area", "2E-GEO-15", "un campo; también hectáreas"),
          E("¿Qué se mide y en qué?", "What is measured, and in what?", "2E-GEO-16", "elegir magnitud o unidad y estimación"),
          E("Conjeturas", "Conjectures", "2E-GEO-17", "elegir si es cierto (¿si se duplica el lado, se duplica el área?) con su porqué"),
          E("¿Con qué precisión?", "How precise?", "2E-GEO-18", "elegir la precisión de una medida"),
          E("En el plano o el mapa", "On the plan or map", "2E-GEO-29", "tocar la casilla (B4) o elegir el recorrido")], dur=90)
practica("64", "2e-movimientos", "GEO", "Movimientos en el plano", "Transformations", ["09", "10"],
         "`que-movimiento` y `cuenta-ejes` de 1.º; `_comun/graficas.js` (cuadrícula con coordenadas) y `_comun/geometria.js` (`trasladar`, `girar`, `reflejar`, `ejesDeSimetria`)",
         [E("Traslación", "Translation", "2E-GEO-24", "tocar la imagen de un punto o dos casillas con sus coordenadas"),
          E("Simetría", "Reflection", "2E-GEO-25", "lo mismo, respecto a un eje de coordenadas o al origen"),
          E("Giro", "Rotation", "2E-GEO-26", "lo mismo, 90° o 180° con centro en el origen"),
          E("¿Qué movimiento?", "Which transformation?", "2E-GEO-27", "elegir el movimiento y sus datos (vector, eje, centro y ángulo)"),
          E("Ejes y orden de giro", "Lines of symmetry and order of rotation", "2E-GEO-28", "un campo")],
         "Un giro de 180° con centro en el origen y la simetría respecto al origen dan la misma imagen: son la misma respuesta (se dice en el feedback, nunca son opciones enfrentadas).", dur=90)
practica("65", "2e-desarrollos-y-vistas", "CUE", "Desarrollos y vistas", "Nets and views", ["11"],
         "`_comun/cuerpos.js` (ficha 11)",
         [E("Cuerpos de revolución", "Solids of revolution", "2E-CUE-05", "elegir el cuerpo que engendra la figura al girar"),
          E("¿Cierra el desarrollo?", "Does the net fold up?", "2E-CUE-06", "elegir el desarrollo que cierra (o el que no) entre cuatro"),
          E("Vistas", "Views", "2E-CUE-07", "elegir la planta, el alzado o el perfil")],
         "Dos desarrollos que son el mismo girado o reflejado son el mismo: nunca enfrentados.", dur=90)

# Léelo en inglés y Caza el error de cada tema (66-74): dos prácticas cortas por ficha.
LEELO = {}
n = 66
for tema in TEMAS:
    filas_tema = None  # se rellena al leer el TSV
    LEELO[tema] = dict(ficha=f"{n:02d}", tema=tema)
    n += 1
REVISION = {tema: f"{75 + i:02d}" for i, tema in enumerate(TEMAS)}


def leer_tsv():
    with open(TSV, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def ids_leelo(filas):
    """Por tema: el id de vocabulario («Léelo en inglés») y el de errores («Caza el error»): las dos últimas filas."""
    out = {}
    for tema in TEMAS:
        ft = [r for r in filas if r["id"].startswith(f"2E-{tema}-")]
        voc = [r["id"] for r in ft if "Léelo en inglés" in r["notas"]]
        err = [r["id"] for r in ft if "Caza el error" in r["notas"]]
        assert len(voc) == 1 and len(err) == 1, (tema, voc, err)
        out[tema] = (voc[0], err[0])
    return out


def cobertura(filas):
    vistos = {}
    for p in P:
        for i, e in enumerate(p["ejercicios"], 1):
            for d in e["ids"]:
                vistos.setdefault(d, []).append(f"{p['slug']} {i}")
    for tema, (voc, err) in ids_leelo(filas).items():
        vistos.setdefault(voc, []).append(f"2e-leelo-{tema.lower()}")
        vistos.setdefault(err, []).append(f"2e-errores-{tema.lower()}")
    for d, s in REPASO_1O.items():
        vistos.setdefault(d, []).append(f"1.º: {s}")
    todos = [r["id"] for r in filas]
    falta = [d for d in todos if d not in vistos]
    sobra = [d for d in vistos if d not in todos]
    dobles = {d: v for d, v in vistos.items() if len(v) > 1}
    return vistos, falta, sobra, dobles


def numeracion():
    """Ids del catálogo, en el orden de las fichas: primero las de contenido (13-65), después Léelo y Caza el error."""
    filas, n = [], 117
    for p in sorted(P, key=lambda p: p["ficha"]):
        filas.append((n, p["slug"], TEMAS[p["tema"]][0], p["es"], p["en"], len(p["ejercicios"]), p["ficha"])); n += 1
    for tema in TEMAS:
        u = TEMAS[tema][0]
        filas.append((n, f"2e-leelo-{tema.lower()}", u, "Léelo en inglés", "Say it in English", 4, LEELO[tema]["ficha"])); n += 1
        filas.append((n, f"2e-errores-{tema.lower()}", u, "Caza el error", "Spot the mistake", 4, LEELO[tema]["ficha"])); n += 1
    return filas


if __name__ == "__main__":
    filas = leer_tsv()
    vistos, falta, sobra, dobles = cobertura(filas)
    print(f"{len(filas)} destrezas en el TSV · {len(P)} prácticas de contenido + {2 * len(TEMAS)} de Léelo y Caza el error")
    print(f"cubiertas: {len([d for d in vistos if d not in sobra])} · faltan: {falta or 'ninguna'} · sobran: {sobra or 'ninguna'}")
    print(f"en más de un sitio: {dobles or 'ninguna'}")
    esenciales = {r['id'] for r in filas if r['esencial'] == 'sí'}
    for p in P:
        tiene = any(d in esenciales for e in p['ejercicios'] for d in e['ids'])
        if (int(p['ficha']) <= 50) != tiene:
            print(f"ORDEN: {p['ficha']} {p['slug']} esencial={tiene}")
    if falta or sobra or dobles:
        sys.exit(1)
    if "--escribir" in sys.argv:
        import fichas
        fichas.escribir(P, filas, numeracion(), ids_leelo(filas), TEMAS, PIEZAS, LEELO, REVISION, REPASO_1O, MD, R, FECHA, ALTA)
