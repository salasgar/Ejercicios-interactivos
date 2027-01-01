# ENTREGA 31 — «Métodos de resolución» (`2e-metodos-sistemas`)

`npm test`: 4442/4442, código de salida 0. La práctica sigue oculta (`disponible` sin tocar) y no está en ninguna tarea. Commit: el que cierra esta tarea (`git log --grep "P2E 31"`).

## Archivos
`practicas/2e-metodos-sistemas/{logica,reserva,textos,practica}.js`, `estilos.css`, y los tests `tests/practicas-2e-metodos-sistemas.test.js` (17) y `tests/practicas-ayuda-2e-metodos-sistemas.test.js` (13), nuevos.

## Ejercicios
- **2E-SIS-04 Sustitución**: una letra ya despejada; se teclean x e y (dos casillas).
- **2E-SIS-05 Igualación**: la misma letra despejada en las dos ecuaciones; dos casillas.
- **2E-SIS-06 Reducción**: sistemas con coeficientes iguales, contrarios o que piden multiplicar (1.ª, 2.ª o las dos); dos casillas.
- **2E-SIS-07 ¿Qué método?**: tres botones; solo salen sistemas donde un método es claramente el mejor; el generador reparte por igual los tres.
- **2E-SIS-08 Prepara antes**: paréntesis o denominadores; dos casillas.

Cotas (sistemas abstractos, sin contexto): |coeficiente| ≤ 9, |número| ≤ 80, |solución| ≤ 7 y denominadores ≤ 5; los comprueba el test.

## Errores con nombre
Todos con nombre y pista en es/en, todos distintos de la respuesta buena y entre sí (se filtran por ítem). Ej. 1: sin paréntesis, pasar sin cambiar el signo, dividir al revés. Ej. 2: sumar constantes, sumar coeficientes, dividir al revés. Ej. 3: sumar constantes, no multiplicar el término independiente, signo al combinar, signo al volver a sustituir. Ej. 4: seis errores «el mejor es X y elige Y». Ej. 5: cinco de preparación (paréntesis solo el primero, menos delante del paréntesis, m.c.m. solo en el primero, sin multiplicar los enteros, menos delante de fracción) más los dos de signo de la reducción.

## Casos reservados
Vacíos (`CASOS_HOJA = []`, `HUELLAS_EXAMEN = ∅`); el test comprueba que lo reservado no se genera.

## Ejercicios de varios pasos, figuras
Los 1, 2, 3 y 5 se resuelven en varios pasos, pero con una sola pregunta (x e y juntas en la misma comprobación); el error se reconoce sobre el par. Sin figuras ni SVG.

## Decisiones
- El ej. 3 elimina la letra que menos multiplicaciones pide (la y si empatan); la explicación dice a qué ecuación se multiplica.
- El ej. 5 solo ofrece como error con nombre los de preparación que se aplican al sistema concreto (un error sin paréntesis no aparece donde no hay paréntesis).
- Rotura a propósito, una vez cada una, detectada por los tests: `s` fijo en el plan de reducción, `B` mal en la ecuación sustituida, generador del ej. 4 desequilibrado, y `igualar-sumando-constantes → B` (esta no la detectaba nadie: añadí el test de frecuencia de errores del ej. 2).

## No comprobado
- **Chrome** (headless, perfil propio, 375 y 1200 px, es y en, por CDP): comprobado el menú, cada ejercicio, un **fallo** (valores 99/99 o botón de método equivocado) y «No lo sé», sin errores de JavaScript y sin desbordamiento horizontal. **No** se ha pulsado un **acierto** en el navegador (lo cubren los tests de lógica, no el clic) ni se ha mirado a ojo el aspecto.
- La fila del tablón (`_ESTADO.md`) se ha regenerado solo en mi fila: hay otras sesiones vivas.

## Probar en un minuto
`node --test tests/practicas-2e-metodos-sistemas.test.js tests/practicas-ayuda-2e-metodos-sistemas.test.js`; para verla, `npm run servir` y abrir `/practicas/2e-metodos-sistemas/` → «Probar sin código».

## Propuestas (fuera de mi alcance)
- Ej. 4: un sistema con las dos ecuaciones despejadas en la misma letra lo clasifica la pieza `metodoMasComodo` como igualación aunque también sirva sustitución; se evita no generando ambigüedades, pero convendría que la pieza devolviera «ambiguo».
- Un `pasos()` en `Sistema` de `polinomios.js` evitaría repetir en `textos.js` la construcción de la reducción.
