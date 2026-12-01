# ENTREGA · Tarea 249 · Bloque «Gramática: así se dice» (`gramatica-usos`, id 102, 4 ejercicios)

Sesión: `s-20261201T180033-f3a0aac2`. Fecha: 2026-12-01. Commits del código: **`8e56dd3`** (la práctica y su test)
y **`5c613b8`** (de 3 a 4 ejercicios en las cinco líneas que la base dejó fijadas).

## Ficheros

- `practicas/gramatica-usos/logica.js`: los cuatro bancos (`COMO`, `SI`, `DEQUE`, `PREP`), sus generadores,
  explicaciones, `idError` y ayudas; `USOS` (regla y entrada del DPD de cada error), `LISTA_NEGRA_GRAMATICA`
  (la de la 248 y 15 patrones nuevos) y `MARCAS_SUPOSICION`.
- `practicas/gramatica-usos/practica.js` y `textos.js`: los cuatro ejercicios con `montarHueco` y su «No lo sé»,
  introducciones, y el `nombre` y el `detalle` del cuarto en `{ es, en }`.
- `tests/practicas-gramatica-usos.test.js` (nuevo, 9 tests).
- **Paso 4**, una línea en cada uno: `practicas/_comun/catalogo.js` (`nEjercicios: 4` en la 102),
  `tests/practicas-comun.test.js` y `tests/practicas-ortografia-comun.test.js` (`[102, 'gramatica-usos', 4]`),
  `README.md` y `docs/practicas-ortografia.md` (fila 102). Cuando lo hice no había ningún reclamo vivo de la 250, la 251 ni la 253.

URL local: http://localhost:8080/practicas/gramatica-usos/ (`npm run servir`; «Probar sin código»; `?nivel=N`).
Sigue con `disponible: false`: la publica la 251.

## Qué hay en cada ejercicio (220 ítems; desde la reabierta del 1-12, 217)

Los cuatro son frases con hueco y dos botones, que se barajan. **Las filas 3 y 4 de esta tabla son de la primera
entrega**: lo que hay hoy está en «Reabierta del 1-12», al final.

| Ejercicio | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| 1 ¿Cómo se dice? (57) | 21: me se / se me 7, más mejor 5, -stes 6, habemos 3 | 19: contra más 5, «ves» por «ve» 5, laísmo 7, -stes 2 | 17: subjuntivo mal formado (dijiera, trajiera, conduciera, sabiera, poniera, preveyera, deshacieras, veniera) |
| 2 Si tuviera… (56) | 18: condicional tras «si» (9 con la buena en -ra, 9 con la buena en presente: «Si tienes hambre…») | 18: «si habría sabido» 9, futuro tras «si» 9 | 20: como si 6, ojalá 6, futuro tras «si» 5, condicional tras «si» 3 (tres de Matemáticas) |
| 3 ¿Que o de que? (55) | 18: «que» 14, «de que» 4 | 18: «de que» 9, «que» 9 | 19: «que» 11 (tres relativos: «la noticia que me contaste»), «de que» 8 |
| 4 ¿Con preposición o sin ella? (52) | 18: al / del 9, «deber de» 5, «me recuerdo de» 4 | 18: «deber de» 7, «me recuerdo de» 2, «fijarse / insistir / quedar / estar de acuerdo en que» 6, «más de» + cantidad 3 | 16: consistir en 4, «más de» + cantidad 4, grosso modo 3, «se recuerda de» 2, «deber de» 3 |

Equilibrio: en el 2, la buena en subjuntivo o en indicativo; en el 3, «que» o «de que» (entre el 40 y el 60 % en
los niveles 2 y 3; en el 1, al menos tres «de que»); en el 4, contraída, sin preposición o con ella. Ninguna pasa
del 60 % en su nivel. En el 1, cada ítem lleva su propia pareja de botones: lo que se equilibra es el orden.
Además, ningún error pasa del 60 % de un nivel salvo cuando el nivel solo enseña uno (el 3 del ejercicio 1 y el 1 del 2).

## El DPD: no se ha podido leer

**En esta sesión no había Claude in Chrome**, y el `curl` a `rae.es/dpd/` lo denegó el clasificador de permisos.
Por esa denegación no he buscado otra vía. El cotejo es **de memoria** (DPD y *Nueva gramática*), como hizo la 248
el mismo día. Por eso he dejado fuera todo lo que tenía la menor duda, y las entradas marcadas con ⚑ **las tiene que
cotejar la 251 desde Chrome antes de publicar** (en `USOS`, el campo `fuente` lleva también el ⚑).

| Construcción | Veredicto (de memoria) | Entrada | En el bloque |
|---|---|---|---|
| me se, te se (por se me, se te) | incorrecto (vulgar) | «se», «pronombres personales átonos» | sí, ej. 1 |
| más mejor, más peor | incorrecto | «mejor», «peor» | sí, ej. 1 |
| -stes con «tú» (llegastes) | incorrecto, «con valoración negativa» | «voseo» (lo cotejó la 139) | sí, ej. 1 (verbos que no están en la ampliación ni en la 246) |
| habemos (por hemos) | incorrecto ⚑ | «haber» | sí, ej. 1 |
| contra más (por cuanto más) | vulgar ⚑ | «contra» | sí, ej. 1 |
| ves (imperativo de ir, por ve) | incorrecto ⚑ | «ir» | sí, ej. 1 |
| laísmo (la dije, la duele) | incorrecto | «laísmo» | sí, ej. 1 |
| dijiera, trajiera, conduciera, sabiera, poniera, preveyera, deshaciera, veniera | incorrectos ⚑ | «decir», «traer», «conducir», «prever»… | sí, ej. 1 |
| condicional o futuro tras «si» (si tendría, si lloverá) | incorrecto ⚑ | «si» | sí, ej. 2 |
| condicional tras «como si» y «ojalá» | incorrecto | «ojalá», «como» ⚑ | sí, ej. 2 |
| dequeísmo (pienso de que) y queísmo (me acuerdo que) | incorrectos | «dequeísmo», «queísmo» | sí, ej. 3 |
| a el, de el (por al, del) | incorrecto en la escritura, salvo nombres propios con «El» | «el»; *Ortografía* (2010) | sí, ej. 4 (nunca delante de mayúscula) |
| **deber de + infinitivo de obligación** | la norma lo rechaza ⚑ | «deber», 2a | sí, ej. 4, solo frases de obligación indudable |
| **deber (sin «de») de suposición** («Debe ser tarde») | **admitido** ⚑ | «deber», 2b | nunca como mala (lista negra y test) |
| recordarse de (me recuerdo de) | incorrecto, cruce con «acordarse de» ⚑ | «recordar» | sí, ej. 4 |
| fijarse que, insistir que, quedar que, estar de acuerdo que | queísmo ⚑ | «queísmo», «quedar», «acuerdo» | sí, ej. 4 |
| consistir de | incorrecto, calco del inglés ⚑ | «consistir» | sí, ej. 4 |
| a grosso modo | incorrecto ⚑ | «grosso modo» | sí, ej. 4 |
| más que + cantidad (más que veinte) | incorrecto en afirmativa ⚑ | «más» | sí, ej. 4 (sin «no»: «no hay más que veinte» vale) |

**Lo descartado**, con el motivo (todo está en la lista negra de `logica.js`, salvo lo que no tiene forma de patrón):

- **«delante mío», «detrás tuyo», «cerca mío»** (ej. 1 y 4): la ficha los pedía solo si el DPD los sigue dando por
  incorrectos. La *Nueva gramática* los describe como muy extendidos y no recomendados. Sin poder leer la 2.ª ed., fuera.
- **«mayor a», «menor a», «superior que»** (ej. 4): no recuerdo si el DPD dice «incorrecto» o «debe evitarse». La ficha
  manda dejarlos fuera en el segundo caso. En su lugar va «más de» + cantidad, que también es de Matemáticas. El `idError`
  `mayor-a` de la ficha no se usa, y en su lugar está `que-por-de-con-cantidad`.
- **«subjuntivo en la consecuencia»** (`subjuntivo-en-la-consecuencia`, ej. 2: «Si pudiera, _ contigo»: iría / fuera):
  la -ra en la consecuencia es arcaica o regional, no incorrecta. Con «poder», «deber», «querer» y «haber» (hubiera
  venido) es general. Fuera. Por eso el test exige que el hueco del ej. 2 vaya siempre detrás de «si», «como si» u «ojalá»,
  y que la mala nunca acabe en -ra.
- **«de gratis»**: coloquial y muy extendido; el DPD lo censura, pero no recuerdo con qué palabra. Fuera.
- **Quesuismo** («el chico que su padre»), **«se los dije»** (a ellos),
  **infinitivo por imperativo** («¡callar!»): matizados o regionales. Fuera.
- **«dudar (de) que», «avisar / advertir / informar (de) que», «antes (de) que», «con tal (de) que», «olvidar(se) (de)
  que», «tener miedo (de) que», «no cabe duda (de) que»**: doble régimen o dudosos. Fuera del ej. 3.
- **«andara», «cupiera / cabiera»** (ficha, ej. 1, nivel 3): ya están en `ERRORES` de la ampliación. **«vinistes»,
  «fuistes», «comistes»** (ficha, ej. 1, nivel 1): también. Y la 246 tiene las -stes de coger, hacer, estar, elegir,
  recoger, tener, venir, decir, traer, hablar, escribir, resolver, recibir, saber, poner… Aquí van llegaste, viste,
  saliste, jugaste, metiste, compraste, perdiste y bebiste.
- **«me acuerdo de ti» / «confío en ti» / «sueño con ser…» con la opción «(nada)»** (ficha, ej. 4, nivel 1): nadie dice
  «me acuerdo ti», así que no son errores reales. En el nivel 1 del ej. 4 van las contracciones, «deber» y «recordar».

## Decisiones

- **«Deber»**: 15 ítems, todos de obligación indudable («Para aprobar…», «Según las normas…», «Por ley…», «Antes de
  salir…»), con la buena siempre sin «de». El test rechaza las marcas de suposición y exige una de esas marcas de norma.
  La lista negra rechaza «deber (de)» + ser / estar / haber / tener en cualquier frase de cualquier ejercicio. La
  explicación dice que «deber de» sirve para suponer, pero **no** dice que la suposición exija «de», porque «Debe ser
  tarde» también vale.
- **El truco de «eso»** (ej. 3) solo afirma la forma buena («se dice "me acuerdo de eso", con "de"»). No dice que la
  otra no exista: «sé de eso» u «oí de eso» se dicen, con otro sentido.
- **Los relativos** («La noticia _ me contaste»: que) llevan su propia explicación, porque el truco de «eso» no les sirve.
  Van emparejados con «La noticia _ cierran el cine» (de que).
- **Cada mala, un solo error**: el test rechaza «de el» o «de a» en la mala fuera de los ítems de la contracción. Así
  cayeron dos frases de «recordar» («me recuerdo de el nombre»).
- **La lista negra de la 248, corregida en mi copia**: `\b` no ve la tilde como letra, y por eso «viajaría por» caía
  en «a por» e «informé que» no caía en «inform…». En la 248 no está corregido: no es mi fichero (ver «Propuestas»).

## Cómo se ha probado

- `node --test tests/practicas-gramatica-usos.test.js`: **9/9**. Con `practicas-comun`, `practicas-ortografia-comun` y
  `practicas-no-lo-se`: 186/186. `npm test`: **2944/2944**.
- El test comprueba la forma; ≥ 16 ítems por nivel y ejercicio; el equilibrio; el orden barajado (3000 ítems); que el
  generador nunca sube de nivel (3000 por sesión simulada, cinco sesiones); las dos listas negras (la de la ortografía y
  la de la gramática, que además se prueba a sí misma con 31 ejemplos que caza y 10 que deja pasar); que no hay -ra frente
  a -se ni -ra como mala en el ej. 2; los `idError` y `USOS` completo; las explicaciones y ayudas (la buena en `<b>`, sin
  minúscula tras punto); lo propio de «deber» y de las contracciones; y que ninguna frase está en otro bloque ni ninguna
  pareja en `ERRORES` de la ampliación.
- He leído a mano los 220 ítems con las dos opciones puestas y su explicación (volcado fuera del repo). De ahí salieron
  la explicación del truco de «eso», las dos frases de «recordar» con dos errores y «nevó en enero» (en Murcia, raro).
- **Clics en el navegador: no hechos.** El clasificador de permisos denegó levantar el servidor y el Chrome sin ventana
  (el script de la 248, adaptado). Por esa denegación no lo he intentado por otro lado. **Lo hace la 251**, que revisa con
  clics: a 375 y 1100 px, los cuatro ejercicios en los tres niveles, acierto, fallo y «No lo sé». Riesgo concreto que mirar:
  los botones del ej. 4 con frase larga («insistió en que», «se recuerda de»), que van en la fila `si-no` de dos botones.

## Cómo probarlo en 1 minuto

`npm run servir` → http://localhost:8080/practicas/gramatica-usos/?nivel=3 → «Probar sin código» → los cuatro ejercicios.
En el 4, nivel 1: «Esta tarde voy _ parque…» (al / a el); nivel 2: «Después del recreo volvemos _ aula de música.»
(al / a el); nivel 3: «Dibuja _ el plano de tu habitación.» (grosso modo / a grosso modo).

## Propuestas

1. **Para la 251**: cotejar en el DPD (Chrome) las entradas ⚑ de la tabla y quitar los ítems de lo que matice (todos los
   niveles tienen margen sobre 16, salvo el nivel 3 del ej. 4, que tiene 16 justos: si cae algo ahí, «más de» o
   «consistir» admiten más frases). Si el DPD da por incorrectos «delante mío» o «mayor a», se pueden añadir.
2. **Para la 251**: los clics que esta sesión no pudo hacer (arriba).
3. **Para la coordinadora**: en `practicas/gramatica-concordancia/logica.js`, la lista negra tiene el mismo fallo de `\b`
   con la tilde («a por» caza «viajaría por»; `\bmedi[ao]` no tiene problema). Hoy no rompe nada (solo descarta de más),
   pero quien amplíe la 248 puede llevarse una sorpresa.
4. **Descripción de la portada** (la propuesta de la 245, actualizada con el cuarto ejercicio): `gramatica-usos`: «Cómo se
   dice: se me ha caído; si tuviera; que o de que; y con preposición o sin ella.» / «Say it right: se me ha caído; si
   tuviera; que or de que; and with or without the preposition.»

## Reabierta del 1-12 (sesión `s-20261201T192134-1831d934`, commit `8e10cc3`)

Arregla `hechos/reabiertas/249--s-20261201T190112-c727461b.md` (la 251 leyó el DPD con Chrome y no publicó). Esta sesión
**no tenía Chrome** y el `curl` a rae.es lo denegó el clasificador de permisos: no ha leído el DPD. Solo ha usado lo que la
251 dejó cotejado; lo que sigue sin cotejar lleva ⚑ en `USOS` y en la tabla de abajo.

**Quitado (34 ítems)**: los 15 de «deber de» de obligación y los 8 de «recordarse de» (el DPD los admite), «Me da miedo _ se
rompa la cuerda» (que / de que, las dos valen), y los dudosos: los 7 de «más / menos que» + cantidad, los 2 «Me acuerdo _…» del
ej. 3 y «Estoy de acuerdo _…». Todos van ahora a `LISTA_NEGRA_GRAMATICA` (seis patrones nuevos, con sus casos en el test), y
un test nuevo rechaza cualquier opción con «deber» o «recordar» en cualquier ejercicio. Fuera también `MARCAS_SUPOSICION` y
los idError `deber-de-obligacion` y `que-por-de-con-cantidad`.

**Regla falsa del ej. 2**: «Detrás de «si» nunca va el condicional» pasa a «Aquí «si» pone una condición, y en la condición
no va…» en las explicaciones, y a «Cuando «si» pone una condición…» en la introducción y la ayuda, que añaden el aviso «en
*No sé si vendrá* o *Me preguntó si vendría*, «si» no pone ninguna condición, y ahí sí valen». Los ítems no cambian (todos
son condiciones).

**El truco de «eso» y la introducción del ej. 3** usan ahora *alegrarse de* («me alegro de eso») en vez de *acordarse de*; el
`detalle` del ej. 3 dice «me alegro de que venga». El `detalle`, la introducción y la ayuda del ej. 4 ya no hablan de «deber»
ni de «recordar».

**Añadido (31 ítems)**, solo con lo cotejado por la 251 y con la contracción, que es norma ortográfica y no una duda:

| Ejercicio | Nivel 1 | Nivel 2 | Nivel 3 |
|---|---|---|---|
| 3 ¿Que o de que? (55) | 18: «que» 14, «de que» 4 (+ *Mi abuela se alegra de que…*) | 18 (sin cambios) | 19: «que» 11 (3 relativos), «de que» 8 (+ la pareja *Me apetece que* / *Tengo ganas de que*) |
| 4 ¿Con preposición o sin ella? (49) | 17: al / del 10, *quedar en que* 3, *fijarse en que* 2, *insistir en que* 2 | 16: *confiar en que* 4, *fijarse / insistir / quedar en que* 5, al / del con nombre femenino de a tónica 7 (*al aula*, *del agua*, *del águila*, *del área*) | 16: *consistir en* 6, *grosso modo* 6, *al que* / *del que* 4 |

Equilibrio (≤ 60 % por botón y por error en cada nivel) y variedad (el ítem más frecuente, 6,1 % de los de su ejercicio) en
verde. **Mínimos del ej. 4 alcanzados sin cambiar el catálogo** (sigue con 4 ejercicios), aunque el nivel 3 descansa en dos
construcciones (*consistir en* y *grosso modo*, seis frases cada una) más la contracción con «que». Si la publicación lo ve
repetitivo, la salida no es forzar más frases: es que la coordinadora decida.

### Lo consultado en el DPD (lo leyó la 251 el 1-12; esta sesión no)

| Construcción | Veredicto | Entrada | Qué se ha hecho |
|---|---|---|---|
| «deber de» + infinitivo de obligación | admitido («también se usa en la lengua culta», sin ⊗) | «deber», 2b | fuera; lista negra |
| «recordarse de algo» | variante regional (sobre todo Centroamérica) | «recordar» | fuera; lista negra |
| «me da miedo / pena / vergüenza (de) que» | las dos valen | «dar(se)», 5 | fuera; lista negra |
| «más / menos que» + cantidad | «también se usa *de*»; sin ⊗ en lo leído | «más», 1, y «menos» | dudoso: fuera; lista negra |
| «me acuerdo (de) que» | omitir *de* «es frecuente»; *de* «se recomienda» en lo escrito | «acordar» frente a «queísmo», 1a | dudoso: fuera; lista negra |
| «estar de acuerdo (en) que» | sin cotejar | «acuerdo» (no sale) | fuera; lista negra |
| «si» + condicional / futuro | incorrecto solo en la condición | «si», 1 | regla de la explicación corregida |
| «insistir / fijarse / quedar en que» | ⊗ sin la preposición | «queísmo», 1; «quedar», 1c; «insistir»; «fijar» | se queda; más frases |
| «confiar en que» | ⊗ sin la preposición (según la nota de la 251) | «queísmo», 1b | **nuevo**, 4 ítems en el nivel 2 |
| «consistir de» | ⊗ | «consistir» | se queda; 2 frases más |
| «a grosso modo» | ⊗ | «grosso modo» | se queda; 3 frases más |
| «Me alegro que», «Tengo ganas que» | ⊗ | «queísmo», 1 | 2 ítems nuevos en el ej. 3 |
| «habemos», «contra más», «ves», laísmo, «ojalá», «preveyera» | ⊗ / vulgar / incorrecto | «haber», «contra», «ir», «laísmo», «ojalá», «prever» | ⚑ quitado de `USOS` |
| «me se», «más mejor», «como si» + condicional, los demás subjuntivos, dequeísmo general, contracción | **sin cotejar** | — | siguen con ⚑ |
| «Me apetece de que» (dequeísmo con la oración de sujeto) | sin cotejar; es la regla general del dequeísmo | «dequeísmo» ⚑ | 1 ítem nuevo en el ej. 3 |

### Lo que no se ha podido hacer

- **Clics en el navegador**: sin Chrome (como en la primera entrega). `practica.js` solo cambia en un comentario; cambian las
  introducciones de los ejercicios 2, 3 y 4. Los hace la 251 al volver a reclamarse.
- `npm test`: 2950 de 2951. El que falla es de `ortografia-verbos` («sobrevivir ya está en otro bloque») y lo provoca el trabajo
  sin comitear de la 253 en `ortografia-letras` (reclamo vivo `s-20261201T192150-2f97de83`), no esta práctica.

### Para la coordinadora

1. **Ficha 249**: el «Objetivo» (ej. 4, nivel 2 y nivel 3) y la viñeta de «deber» de «lo que nunca es distractor» siguen
   diciendo que «deber de» de obligación es incorrecto y proponen «recordar / me recuerdo de»: los dos están admitidos. Lo mismo
   en `proyecto.md` («Los bloques y sus ejercicios», fila 102: «debes / debes de», «acordarse de», «mayor que»).
2. **`docs/practicas-ortografia.md`, §6**: añadir a «Gramática: lo que nunca es distractor» los seis casos de la tabla de arriba
   marcados «fuera; lista negra».

## Segunda reabierta (2-12) (sesión `s-20261201T232854-4e1ac4a7`, commit `a3caf9bb`)

Reabierta: `hechos/reabiertas/249--s-20261201T231539-84bb9285.md` (la 251, segunda pasada). Se ha hecho **la opción recomendada**:
fuera «como si». El ítem del ej. 1, N1 («A Lucía _ ve muy contenta…»), lo quitó la 251 y ya está comiteado (`6c44618a`).

### A. Ej. 2, nivel 3: sin «como si»

- **Quitados los 6 ítems de `condicional-tras-como-si`**. También se ha quitado de `USOS`, de `EXPLICA_SI` (con la frase falsa
  «igual que detrás de «si»»), de la ayuda, de la introducción y de los comentarios de `logica.js` y `practica.js`. El idError ya no existe.
- **6 ítems nuevos** con los ⊗ de «si» que ha leído la 251 (DPD «si», § 1.1b: ⊗Si tendría dinero; § 1.1c: ⊗Si lo habría sabido). Son más
  difíciles que los de los niveles 1 y 2: la condición va al final, o en negativa, o con «yo» o «nosotros».

  | Frase | Buena | Mala | idError |
  |---|---|---|---|
  | Iría a tu fiesta si no _ que estudiar. | tuviera | tendría | `condicional-tras-si` |
  | Si yo _ tú, no se lo contaría a nadie. | fuera | sería | `condicional-tras-si` |
  | Llegaríamos antes si _ el atajo del parque. | tomáramos | tomaríamos | `condicional-tras-si` |
  | No me habría enfadado si me lo _ dicho antes. | hubieras | habrías | `habria-tras-si` |
  | Si no nos _ perdido, habríamos llegado a tiempo. | hubiéramos | habríamos | `habria-tras-si` |
  | Te habría llamado si no se me _ acabado la batería. | hubiera | habría | `habria-tras-si` |

  Primero la sexta llevaba «se me hubiera olvidado el móvil». La lista negra la rechazó por «se me olvidó que», que tiene un régimen dudoso,
  y se cambió de frase. Se han leído las seis con cada opción puesta: en todas, «si» pone una condición, y la mala no se puede leer de otra manera.
- **El nivel 3 sigue con 20 ítems**: ojalá 6, condicional tras «si» 6 (3 nuevos), futuro tras «si» 5, «habría» tras «si» 3 (nuevos).
  La buena va en subjuntivo en 12 de 20 (60 %, el máximo), como antes, y ningún error pasa de 6 de 20. Total del bloque: **216**.
- **Explicación de `habria-tras-si`**: decía siempre «“Habría” va en la otra mitad: “habría venido”». Ahora dice «… en la otra mitad de
  la frase», porque en «Si _ visto la película, sabrías el final» y en los nuevos esa mitad no es «habría venido».
- **Introducción del ej. 2**: «El condicional va en la otra mitad de la frase, aunque esa mitad vaya delante: *Iría contigo si **pudiera***.
  Lo mismo pasa con **ojalá**: …». El ejemplo no coincide con ningún ítem.
- **Test nuevo** (`sin «como si»…`): no puede volver «como si» ni en `USOS`, ni en las frases, ni en la explicación o la ayuda, ni la frase
  «igual que detrás de «si»». Exige además al menos dos ítems del nivel 3 con la condición al final.

### B. Las dos de paso

- Ej. 1, N2, «A mi abuela _ encanta hacer crucigramas»: ahora la nota dice «Lo que encanta es hacer crucigramas».
- Ej. 3: en «Parece _ el autobús viene lleno» y en «Resulta _ el partido se ha suspendido», el truco de «eso» ya no se usa.
  La explicación es la nota del ítem: «¿Qué resulta? Que el partido se ha suspendido: es el sujeto, y el sujeto no lleva «de». Por eso va
  **que**.» Se apoya en el DPD, «dequeísmo», § 1b. `explicacionDeque` usa la nota cuando el ítem la tiene y no es relativo. En los demás
  ítems de «que» con sujeto, «X eso» sí suena bien («Me alegra eso», «Es posible eso»), y no se han tocado.

### Cómo se ha probado

- `node --test tests/practicas-gramatica-usos.test.js`: 10/10 (uno nuevo). `npm test`: **2976/2976**. En el árbol estaba a medias la reabierta
  de la 247 (`ortografia-textos`), que tiene reclamo vivo.
- **Clics**: con Chrome sin ventana, por CDP, servido desde el árbol (`?probar=1&nivel=3`), ej. 2 a 375 y a 1100 px. En cada ancho hay un
  acierto, un fallo y un «No lo sé», y se ha seguido hasta ver los 6 ítems nuevos con un fallo cada uno. **2 de 2 anchos sin problemas**:
  sin excepciones de JavaScript, sin desbordes, la etiqueta «Nivel 3», los botones correctos, ningún «como si» en pantalla ni en la
  introducción, y las 6 explicaciones bien. Se ha mirado la captura de «Te habría llamado…» a 375 px. El guion está en `/tmp/pu2-249-4e1a/clics.mjs`, fuera del repositorio.
- **DPD**: esta sesión no lo ha abierto. Los ítems nuevos son de los dos ⊗ que cotejó la 251 («si», § 1.1b y 1.1c), y la nota del ej. 3 se apoya en
  «dequeísmo», § 1b, que también leyó la 251.

### Para la coordinadora y para la 251

1. `docs/practicas-ortografia.md` (línea 455, más o menos) todavía dice «Los 6 ítems de «como si» se quedan sin la condición…».
   Hay que ponerlo al día cuando se publique: ya no hay «como si». Ese fichero no se ha tocado porque es de la 251.
2. **Ficha 249**, «Objetivo», ej. 2, nivel 3: todavía propone «como si» y el idError `condicional-tras-como-si`. Hay que quitarlos.
3. La 251 puede volver a reclamarse para publicar `gramatica-usos` (102) en cuanto la 247 esté cerrada.
