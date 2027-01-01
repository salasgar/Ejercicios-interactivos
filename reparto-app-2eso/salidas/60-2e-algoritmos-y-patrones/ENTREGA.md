# Entrega de la tarea 60: práctica de 2.º «Patrones y algoritmos» (`2e-algoritmos-y-patrones`)

Sesión `s-20270101T201925-ab1ab18b`. Commit del código: `cafde2fe`. `disponible` sin tocar.

## Ficheros
`practicas/2e-algoritmos-y-patrones/{logica,reserva,textos,practica}.js` y `estilos.css` (`index.html` ya existía);
`tests/practicas-2e-algoritmos-y-patrones.test.js`, `tests/practicas-ayuda-2e-algoritmos-y-patrones.test.js`.

## Ejercicios
1. **El término general** (`2E-ALG-33`): sucesión lineal dada por figuras (pieza `patron`, sin resaltar) o por números. Mitad pide la fórmula en n (casilla de texto; admite «aₙ =», «3n+2», «2+3n», «n·3+2»), mitad el término de un lugar lejano (K de 6 a 30 en figuras, 10 a 50 en números). Errores: solo a·n, primer término como constante, n + d, sin la constante, un salto de más, primer término por posición.
2. **Sigue el algoritmo** (`2E-ALG-34`): programa lineal, con condición «x > k» o con repetición; se ve como lista numerada o como diagrama de flujo en SVG (con texto alternativo que no da el resultado). Una casilla con el resultado. La respuesta nunca coincide con un número que se ve. Errores: orden cambiado, último paso olvidado, rama contraria, una vuelta de menos/de más, una sola vuelta.
3. **Cámbialo** (`2E-ALG-35`): el algoritmo da R y se quiere T; cuatro botones con cambios (número de un paso, nº de repeticiones o umbral de la condición); exactamente uno da T (verificado por simulación). Errores: número en otro paso, casi el número, cambio de condición que no cambia la rama, otro cambio.
4. **Por tanteo** (`2E-ALG-37`): x² + b·x = T con tabla de 8 filas de décima en décima (T nunca está en la tabla); se pide la aproximación por defecto o por exceso con un decimal. Errores: defecto por exceso, solo la parte entera, valor de la segunda columna.

## Realismo (cotas en `COTAS` de `logica.js`, comprobadas en el test)
Figuras: a 1-4, b 0-5. Números: a −5..9 (no 0), b −8..12, primer término −10..30. Programas: multiplicar 2-5 (2-3 en bucles), sumar 1-15, restar 1-12, entrada 1-12; condición con k 3-15 y x 1-20; repeticiones 2-4; resultado siempre ≤ 2000 en valor absoluto. Tanteo: b 1-6, T 5-150. Contextos abstractos: no hay situaciones reales que puedan salir absurdas.

## Casos reservados
`reserva.js` vacío (no hay hoja ni examen). Un test comprueba que no sale ningún reservado.

## Varios pasos
Ninguno: una sola pregunta por ítem.

## Comprobado
- `npm test`: 5044/5044, código de salida 0 (y después de un retoque del diagrama, los tres tests de la práctica y `practicas-no-lo-se`: 218/218).
- Roto a propósito y restaurado: el error «una vuelta de más» (fallan 3 tests). Restaurado, todo verde.
- Segundo camino de cálculo: intérprete independiente de programas (ejs. 2 y 3), recuento de figuras con `patron` (ej. 1) y recorrido de la tabla (ej. 4).
- «No lo sé»: cada explicación acaba con la fórmula, el resultado, el cambio bueno o la aproximación, calculados por `logica.js`, en es y en.
- Chrome sin pantalla (perfil propio, cerrado después): la portada, la introducción del ej. 2 y una página de prueba con enunciados de los 4 ejercicios (figuras, diagramas de los tres tipos, tabla) en es y en. Se corrigió el rótulo de la repetición y las etiquetas Sí/No del rombo.

## No comprobado
- **375 px y zonas de toque**: el Chrome sin pantalla no baja de ~500 px de ancho; no se ha visto a 375 ni se ha pulsado nada (no hay forma de hacer clic con capturas). Ojo a los cuatro botones del ej. 3 (`elecciones--columna`), la casilla ancha del ej. 1 y las etiquetas Sí/No del diagrama tras el último retoque.

## Propuestas
- Los bucles pueden salir con dos pasos iguales seguidos («Suma 5. Suma 5.»): válido, pero se podría evitar.
- En el ej. 3 los umbrales solo se usan con programas con condición; hay pocos ítems de ese tipo (un 20 %).
- Hay reclamos ajenos modificados sin comitear (25, 27, 29, PU2 277 y 269) y ficheros de `2e-parabolas`: no son de esta tarea y no se han tocado.

## Probarla en un minuto
`npm run servir`, abrir `http://localhost:8080/practicas/2e-algoritmos-y-patrones/`, «Probar sin código»; ej. 1: teclear `3n+2` para 5, 8, 11, 14; ej. 4: teclear con coma o con punto.
