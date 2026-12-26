// Los problemas de ingenio de la semana, en orden, con el día en que sale cada uno (`desde`, 'AAAA-MM-DD').
// La solución de cada uno se ve cuando sale el siguiente. Calendario del curso 2026-27: el primero, a la vuelta
// de Navidad; después, los lunes; el del 15 de marzo dura hasta después de Semana Santa.
//
// Para cambiar uno: editar su ficha (los dos idiomas). Para moverlo: cambiar su `desde` y el orden de la lista.
// Para el curso siguiente: fechas nuevas, también en FIN. `npm test` comprueba fechas y fichas (practicas-ingenio).
//
// Campos: nivel (★, ★★, ★★★); dibujo y dibujoSolucion ({ src, alt }), opcionales; fuente, de quién es la idea
// (los enunciados están redactados de nuevo); catalogo, id en `acertijos/catalogo.json` si es de los de la web.
// Producto con «·» en español y «×» en inglés.

export const PROBLEMAS = [
  {
    "id": "torre-de-dados",
    "desde": "2027-01-07",
    "nivel": "★",
    "titulo": {
      "es": "La torre de dados",
      "en": "The dice tower"
    },
    "enunciado": {
      "es": "En un dado, los puntos de dos caras opuestas suman siempre 7. Apilas tres dados en una torre sobre la mesa y en la cara de arriba de todo hay un 4.\nHay 5 caras horizontales que no se ven (las que se tocan y la que apoya en la mesa). ¿Cuánto suman?",
      "en": "On a die, the dots on opposite faces always add up to 7. You stack three dice in a tower on a table and the very top face shows a 4.\nThere are 5 horizontal faces that you cannot see (the ones touching and the one on the table). What do they add up to?"
    },
    "pista": {
      "es": "No hace falta saber qué número hay en cada cara oculta.",
      "en": "You do not need to know the number on each hidden face."
    },
    "solucion": {
      "es": "1. En cada dado, la cara de arriba y la de abajo suman 7.\n2. En los tres dados, las 6 caras horizontales suman 3 · 7 = 21.\n3. Solo se ve una de ellas, el 4.\n4. Las ocultas suman 21 − 4 = 17.\nRespuesta: 17.",
      "en": "1. On each die, the top and bottom faces add up to 7.\n2. For the three dice, the 6 horizontal faces add up to 3 × 7 = 21.\n3. You can only see one of them, the 4.\n4. The hidden ones add up to 21 − 4 = 17.\nAnswer: 17."
    },
    "dibujo": {
      "src": "dibujos/dados.svg",
      "alt": {
        "es": "Una torre de tres dados sobre una mesa; en la cara de arriba del todo hay un 4.",
        "en": "A tower of three dice on a table; the top face shows a 4."
      }
    }
  },
  {
    "id": "ovejas",
    "desde": "2027-01-18",
    "nivel": "★★",
    "titulo": {
      "es": "¿Me regalas una oveja?",
      "en": "Can I have one of your sheep?"
    },
    "enunciado": {
      "es": "Dos pastores están hablando.\n—¿Por qué no me das una de tus ovejas? Así tendremos las mismas —dice el primero.\n—Mejor dame tú una de las tuyas. Así yo tendré el doble que tú —le contesta el segundo.\n¿Cuántas ovejas tiene cada uno?",
      "en": "Two shepherds are talking.\n“Why don’t you give me one of your sheep? Then we will have the same number,” says the first one.\n“You give me one of yours instead. Then I will have twice as many as you,” says the second one.\nHow many sheep does each shepherd have?"
    },
    "pista": {
      "es": "Con la primera frase puedes saber cuántas ovejas más tiene el segundo. Después, prueba con números pequeños.",
      "en": "The first sentence tells you how many more sheep the second shepherd has. Then try small numbers."
    },
    "solucion": {
      "es": "Si el segundo da una oveja y quedan iguales, es que tiene 2 más que el primero: él pierde una y el otro gana una.\nProbamos parejas que se lleven 2, y miramos qué pasa si el primero da una:\n3 y 5 → 2 y 6 (el triple, no vale)\n4 y 6 → 3 y 7 (más del doble, no vale)\n5 y 7 → 4 y 8 (el doble, ¡vale!)\nSi seguimos (6 y 8 → 5 y 9), ya no llega al doble, y cada vez se aleja más.\nEl primero tiene 5 ovejas y el segundo, 7.",
      "en": "If the second shepherd gives one sheep away and they are equal, he has 2 more than the first one: he loses one and the other gains one.\nTry pairs with a difference of 2, and see what happens if the first one gives a sheep away:\n3 and 5 → 2 and 6 (three times as many, no)\n4 and 6 → 3 and 7 (more than twice as many, no)\n5 and 7 → 4 and 8 (twice as many, yes!)\nIf we go on (6 and 8 → 5 and 9), it is less than twice as many, and it gets further and further away.\nThe first shepherd has 5 sheep and the second one has 7."
    },
    "catalogo": "10a"
  },
  {
    "id": "tres-cofres",
    "desde": "2027-01-25",
    "nivel": "★★",
    "titulo": {
      "es": "Tres cajas y un premio",
      "en": "Three boxes and a prize"
    },
    "enunciado": {
      "es": "Hay un premio en una de tres cajas: roja, azul o verde. Cada caja tiene un cartel:\nRoja: «El premio está aquí».\nAzul: «El premio no está aquí».\nVerde: «El premio no está en la caja roja».\nSolo UNO de los tres carteles dice la verdad. ¿Dónde está el premio?",
      "en": "A prize is in one of three boxes: red, blue or green. Each box has a sign:\nRed: “The prize is here”.\nBlue: “The prize is not here”.\nGreen: “The prize is not in the red box”.\nOnly ONE of the three signs is true. Where is the prize?"
    },
    "pista": {
      "es": "Compara lo que dicen la caja roja y la verde.",
      "en": "Compare what the red box and the green box say."
    },
    "solucion": {
      "es": "Los carteles rojo y verde dicen lo contrario, así que uno de los dos es verdad y el otro mentira.\nComo solo hay una verdad, está entre esos dos, y el cartel azul miente.\nEl azul dice «el premio no está aquí» y es mentira: el premio está en la caja azul.\nComprobación: roja falsa, azul falsa, verde verdadera.",
      "en": "The red and green signs say opposite things, so one of them is true and the other false.\nThere is only one true sign, so it is one of those two, and the blue sign is false.\nThe blue sign says “the prize is not here” and that is false: the prize is in the blue box.\nCheck: red false, blue false, green true."
    },
    "fuente": "los cofres de Raymond Smullyan"
  },
  {
    "id": "domingos-pares",
    "desde": "2027-02-01",
    "nivel": "★★",
    "titulo": {
      "es": "Tres domingos pares",
      "en": "Three even Sundays"
    },
    "enunciado": {
      "es": "En un mes hubo tres domingos que cayeron en día par.\n¿Qué día de la semana fue el día 20 de ese mes? Explica cómo lo sabes.",
      "en": "In one month, three Sundays fell on even-numbered dates.\nWhat day of the week was the 20th of that month? Explain how you know."
    },
    "pista": {
      "es": "Si un domingo cae en día par, ¿el domingo siguiente cae en par o en impar?",
      "en": "If a Sunday is on an even date, is the next Sunday on an even or an odd date?"
    },
    "solucion": {
      "es": "1. De un domingo al siguiente pasan 7 días, así que se alternan: par, impar, par, impar…\n2. Para tener tres domingos pares hacen falta cinco domingos: par, impar, par, impar, par.\n3. Del primero al quinto pasan 28 días. Como el mes tiene como mucho 31, el primero solo puede ser el día 2 (el 4 daría un quinto domingo el 32).\n4. Los domingos son 2, 9, 16, 23 y 30.\n5. Si el 16 es domingo, el 20 es cuatro días después: jueves.\nRespuesta: jueves.",
      "en": "1. There are 7 days from one Sunday to the next, so the dates alternate: even, odd, even, odd…\n2. To have three even Sundays you need five Sundays: even, odd, even, odd, even.\n3. From the first to the fifth there are 28 days. A month has at most 31, so the first one must be the 2nd (the 4th would give a fifth Sunday on the 32nd).\n4. The Sundays are 2, 9, 16, 23 and 30.\n5. If the 16th is a Sunday, the 20th is four days later: Thursday.\nAnswer: Thursday."
    }
  },
  {
    "id": "ocho-sillines",
    "desde": "2027-02-08",
    "nivel": "★",
    "titulo": {
      "es": "Ocho sillines",
      "en": "Eight saddles"
    },
    "enunciado": {
      "es": "En una tienda hay monociclos (1 rueda), bicicletas (2 ruedas) y triciclos (3 ruedas), al menos uno de cada. Lucía cuenta 8 sillines y 14 ruedas, y ve que hay más bicicletas que triciclos.\n¿Cuántos monociclos hay? Explica cómo lo sabes.",
      "en": "A shop has unicycles (1 wheel), bicycles (2 wheels) and tricycles (3 wheels), at least one of each. Lucía counts 8 saddles and 14 wheels, and there are more bicycles than tricycles.\nHow many unicycles are there? Explain how you know."
    },
    "pista": {
      "es": "Empieza poniendo una rueda a cada sillín. ¿Cuántas ruedas te sobran y dónde pueden ir?",
      "en": "Start by giving one wheel to each saddle. How many wheels are left over, and where can they go?"
    },
    "solucion": {
      "es": "1. Cada vehículo tiene un sillín: hay 8 vehículos.\n2. Si todos tuvieran una sola rueda habría 8 ruedas. Sobran 14 − 8 = 6.\n3. Cada bicicleta se queda con 1 rueda de las sobrantes y cada triciclo con 2.\n4. Con 1 triciclo habría 4 bicicletas. Con 2 triciclos habría 2 bicicletas (no son más que los triciclos). Con 3 triciclos no quedaría ninguna bicicleta.\n5. Así que hay 4 bicicletas, 1 triciclo y 8 − 5 = 3 monociclos.\nRespuesta: 3 monociclos.",
      "en": "1. Each vehicle has one saddle, so there are 8 vehicles.\n2. If they all had only one wheel there would be 8 wheels. There are 14 − 8 = 6 extra wheels.\n3. Each bicycle takes 1 extra wheel and each tricycle takes 2.\n4. With 1 tricycle there are 4 bicycles. With 2 tricycles there are 2 bicycles (not more than the tricycles). With 3 tricycles there are no bicycles left.\n5. So there are 4 bicycles, 1 tricycle and 8 − 5 = 3 unicycles.\nAnswer: 3 unicycles."
    },
    "fuente": "UK Junior Mathematical Challenge 2017 (UKMT)"
  },
  {
    "id": "pesas",
    "desde": "2027-02-15",
    "nivel": "★★",
    "titulo": {
      "es": "La pesa rota",
      "en": "The broken weight"
    },
    "enunciado": {
      "es": "Marta tenía una balanza de dos platos y una pesa de cerámica de 15 gramos. Un día la pesa se le cayó y se rompió en 4 trozos, todos de distinto peso, y cada uno pesaba un número exacto de gramos.\n¡Fue una suerte! Poniendo trozos en un solo plato, ahora puede pesar cualquier cantidad exacta de gramos, desde 1 hasta 15.\n¿Cuánto pesa cada trozo?",
      "en": "Marta had a balance scale with two pans and a 15-gram ceramic weight. One day the weight fell and broke into 4 pieces. All the pieces had different weights, and each one was a whole number of grams.\nWhat luck! By putting pieces on just one pan, she can now weigh any whole number of grams from 1 to 15.\nHow much does each piece weigh?"
    },
    "pista": {
      "es": "¿Qué trozo hace falta para pesar 1 gramo? ¿Y para pesar 2? Sigue desde ahí.",
      "en": "Which piece do you need to weigh 1 gram? And to weigh 2 grams? Go on from there."
    },
    "solucion": {
      "es": "Para pesar 1 g hace falta un trozo de 1 g.\nPara pesar 2 g hace falta uno de 2 g, porque no hay dos trozos iguales.\nEl 3 ya sale: 1 + 2. Para pesar 4 g hace falta otro trozo, que no puede ser de 3 g: con 1, 2 y 3 el cuarto sería de 15 − 6 = 9 g, y no se podrían pesar 7 g. Así que es de 4 g.\nCon 1, 2 y 4 se llega hasta 7. El último trozo es lo que falta hasta 15: 15 − 7 = 8 g, y con él se pesa desde 8 hasta 15.\nLos trozos pesan 1, 2, 4 y 8 gramos. Fíjate: cada uno es el doble del anterior.",
      "en": "To weigh 1 g she needs a 1 g piece.\nTo weigh 2 g she needs a 2 g piece, because no two pieces are the same.\n3 is easy: 1 + 2. To weigh 4 g she needs another piece. It cannot be 3 g: with 1, 2 and 3, the fourth piece would be 15 − 6 = 9 g, and she could not weigh 7 g. So it is 4 g.\nWith 1, 2 and 4 she can get up to 7. The last piece is what is missing to reach 15: 15 − 7 = 8 g, and with it she can weigh everything from 8 to 15.\nThe pieces weigh 1, 2, 4 and 8 grams. Look: each one is double the one before."
    },
    "catalogo": "37"
  },
  {
    "id": "carrera-al-32",
    "desde": "2027-02-22",
    "nivel": "★★",
    "titulo": {
      "es": "La carrera al 32",
      "en": "The race to 32"
    },
    "enunciado": {
      "es": "Juego para dos. Por turnos, cada uno dice 1, 2, 3 o 4, y ese número se suma al total (que empieza en 0). Gana quien llegue exactamente a 32.\nTú empiezas. ¿Qué número debes decir primero para poder ganar siempre? ¿Cómo sigues después?",
      "en": "A game for two. Take turns to say 1, 2, 3 or 4, and add that number to the total (which starts at 0). The winner is the player who reaches exactly 32.\nYou go first. What number should you say first so that you can always win? How do you carry on?"
    },
    "pista": {
      "es": "Juega empezando por el final: ¿qué total te gustaría dejarle a tu rival justo antes de ganar?",
      "en": "Work backwards: what total would you like to leave your opponent just before you win?"
    },
    "solucion": {
      "es": "1. Si dejas a tu rival en 27, diga lo que diga (1 a 4) tú llegas a 32.\n2. Por lo mismo conviene dejarle en 22, 17, 12, 7 y 2.\n3. Así que dices 2.\n4. Después, si tu rival dice un número, tú dices lo que falte hasta 5 (a 1 respondes 4, a 2 respondes 3…). Cada ronda suma 5 y llegas a 7, 12, 17, 22, 27 y 32.\nRespuesta: empezar con 2 y completar siempre 5.",
      "en": "1. If you leave your opponent on 27, whatever they say (1 to 4) you can reach 32.\n2. In the same way you want to leave them on 22, 17, 12, 7 and 2.\n3. So you say 2.\n4. Then, whatever number your opponent says, you say what is needed to make 5 (answer 1 with 4, 2 with 3…). Each round adds 5, so you reach 7, 12, 17, 22, 27 and 32.\nAnswer: start with 2 and always make 5."
    },
    "fuente": "«Got It», NRICH"
  },
  {
    "id": "selfis",
    "desde": "2027-03-01",
    "nivel": "★★",
    "titulo": {
      "es": "Los selfis de María",
      "en": "María’s selfies"
    },
    "enunciado": {
      "es": "María se ha hecho varios selfis con sus 8 primos. En cada selfi salen ella y exactamente 5 de sus primos. Al mirarlos, se da cuenta de que cada primo sale en 2 o en 3 selfis.\n¿Cuántos selfis se ha hecho María?",
      "en": "María has taken some selfies with her 8 cousins. Each selfie shows María and exactly 5 of her cousins. When she looks at them, she sees that each cousin is in 2 or 3 selfies.\nHow many selfies has María taken?"
    },
    "pista": {
      "es": "Cuenta «caras de primos» en total. ¿Cuántas habría como mínimo? ¿Y como máximo?",
      "en": "Count the total number of “cousin faces”. What is the smallest it could be? And the largest?"
    },
    "solucion": {
      "es": "Contamos las caras de primos que hay en todos los selfis juntos.\nSi cada primo saliera en 2 selfis, habría 8 · 2 = 16 caras. Si cada uno saliera en 3, habría 8 · 3 = 24. Así que hay entre 16 y 24 caras.\nComo en cada selfi hay 5 caras de primos, el total es múltiplo de 5. Entre 16 y 24 el único múltiplo de 5 es 20.\n20 : 5 = 4. María se ha hecho 4 selfis (y 4 de sus primos salen en 3, y los otros 4, en 2).",
      "en": "Count the cousin faces in all the selfies together.\nIf each cousin were in 2 selfies, there would be 8 × 2 = 16 faces. If each one were in 3, there would be 8 × 3 = 24. So there are between 16 and 24 faces.\nEach selfie has 5 cousin faces, so the total is a multiple of 5. The only multiple of 5 between 16 and 24 is 20.\n20 ÷ 5 = 4. María has taken 4 selfies (4 of her cousins are in 3 of them, and the other 4 are in 2)."
    },
    "catalogo": "D-101"
  },
  {
    "id": "cuadrado-en-tiras",
    "desde": "2027-03-08",
    "nivel": "★★",
    "titulo": {
      "es": "El cuadrado en tiras",
      "en": "The square cut into strips"
    },
    "enunciado": {
      "es": "Cortas un cuadrado de papel en 4 rectángulos iguales, largos y estrechos, haciendo 3 cortes rectos paralelos. Cada rectángulo tiene 30 cm de perímetro.\n¿Cuál es el perímetro del cuadrado?",
      "en": "You cut a paper square into 4 identical long, thin rectangles with 3 straight parallel cuts. Each rectangle has a perimeter of 30 cm.\nWhat is the perimeter of the square?"
    },
    "pista": {
      "es": "Compara el ancho de una tira con su largo y recorre su borde contando «anchos».",
      "en": "Compare the width of a strip with its length, and measure its edge in “widths”."
    },
    "solucion": {
      "es": "1. El largo de cada tira es el lado del cuadrado. Su ancho es la cuarta parte: el largo mide 4 anchos.\n2. El borde de una tira mide 4 + 1 + 4 + 1 = 10 anchos.\n3. 10 anchos son 30 cm, así que un ancho mide 3 cm.\n4. El lado del cuadrado es 4 · 3 = 12 cm y su perímetro 4 · 12 = 48 cm.\nRespuesta: 48 cm.",
      "en": "1. The length of each strip is the side of the square. Its width is a quarter of that: the length is 4 widths.\n2. The edge of a strip is 4 + 1 + 4 + 1 = 10 widths.\n3. 10 widths are 30 cm, so one width is 3 cm.\n4. The side of the square is 4 × 3 = 12 cm and its perimeter is 4 × 12 = 48 cm.\nAnswer: 48 cm."
    },
    "dibujo": {
      "src": "dibujos/tiras.svg",
      "alt": {
        "es": "Un cuadrado cortado en cuatro tiras verticales iguales.",
        "en": "A square cut into four equal vertical strips."
      }
    }
  },
  {
    "id": "cuadrados",
    "desde": "2027-03-15",
    "nivel": "★★★",
    "titulo": {
      "es": "Un cuadrado para cada alumno",
      "en": "A square for each student"
    },
    "enunciado": {
      "es": "El delegado dibuja en la pizarra 20 puntos, en cuatro filas de cinco. Cada alumno tiene que elegir cuatro puntos que sean los vértices de un cuadrado, y no se puede repetir un cuadrado que ya haya elegido otro.\nLucía elige B, G, H, C (el azul). Marcos elige B, L, N, D (el naranja). Así van eligiendo todos y, al final, el delegado se queda con el único cuadrado que faltaba.\n¿Cuántos alumnos hay en la clase, contando al delegado?",
      "en": "The class representative draws 20 dots on the board, in four rows of five. Each student has to choose four dots that are the corners of a square, and nobody can repeat a square that someone else has chosen.\nLucía chooses B, G, H, C (the blue one). Marcos chooses B, L, N, D (the orange one). Everybody chooses one and, at the end, the class representative takes the only square that is left.\nHow many students are there in the class, including the class representative?"
    },
    "pista": {
      "es": "Cuenta por tamaños, en orden. Y ojo: hay cuadrados que no están derechos.",
      "en": "Count them by size, in order. And be careful: some squares are tilted."
    },
    "solucion": {
      "es": "Hay tantos alumnos como cuadrados. Los contamos en orden.\nDerechos: 12 pequeños (como B, G, H, C), 6 medianos (como B, L, N, D) y 2 grandes (como A, P, S, D). Son 20.\nGirados: 6 en forma de rombo (como B, F, L, H) y 4 más inclinados (como B, I, R, K). Son 10.\nEn total, 20 + 10 = 30. En la clase hay 30 alumnos.",
      "en": "There are as many students as squares. We count them in order.\nUpright: 12 small ones (like B, G, H, C), 6 medium ones (like B, L, N, D) and 2 big ones (like A, P, S, D). That makes 20.\nTilted: 6 diamonds (like B, F, L, H) and 4 more tilted ones (like B, I, R, K). That makes 10.\nIn total, 20 + 10 = 30. There are 30 students in the class."
    },
    "dibujo": {
      "src": "../../acertijos/adjuntos/10b-puntos.svg",
      "alt": {
        "es": "Veinte puntos en cuatro filas de cinco, nombrados de la A a la T, con los cuadrados B-G-H-C y B-L-N-D dibujados.",
        "en": "Twenty dots in four rows of five, labelled A to T, with the squares B-G-H-C and B-L-N-D drawn."
      }
    },
    "catalogo": "10b"
  },
  {
    "id": "corro",
    "desde": "2027-04-05",
    "nivel": "★",
    "titulo": {
      "es": "El corro de la clase",
      "en": "The class circle"
    },
    "enunciado": {
      "es": "Los alumnos de una clase han formado un gran corro, todos a la misma distancia unos de otros. Antonio los numera en orden: 1, 2, 3…\nMaría tiene el número 6 y está justo enfrente de Carlos, que tiene el número 17.\n¿Cuántos alumnos hay en el corro? Explica cómo lo sabes.",
      "en": "The students in a class have made a big circle, all the same distance apart. Antonio numbers them in order: 1, 2, 3…\nMaría is number 6 and she is directly opposite Carlos, who is number 17.\nHow many students are there in the circle? Explain how you know."
    },
    "pista": {
      "es": "Si vas de María a Carlos por el corro, ¿qué parte de la vuelta has dado?",
      "en": "If you walk round the circle from María to Carlos, what fraction of the circle have you done?"
    },
    "solucion": {
      "es": "De la posición 6 a la 17 hay 17 − 6 = 11 pasos. Como María y Carlos están justo enfrente, esos 11 pasos son media vuelta. La vuelta entera son 2 · 11 = 22 pasos, y hay tantos alumnos como pasos.\nEn el corro hay 22 alumnos.",
      "en": "From position 6 to position 17 there are 17 − 6 = 11 steps. María and Carlos are directly opposite each other, so those 11 steps are half of the circle. The whole circle is 2 × 11 = 22 steps, and there are as many students as steps.\nThere are 22 students in the circle."
    },
    "catalogo": "D-075"
  },
  {
    "id": "tableta-chocolate",
    "desde": "2027-04-12",
    "nivel": "★",
    "titulo": {
      "es": "La tableta de chocolate",
      "en": "The chocolate bar"
    },
    "enunciado": {
      "es": "Una tableta de chocolate tiene 4 filas de 6 onzas. Quieres separar las 24 onzas. Cada vez coges UN solo trozo y lo partes en dos por una línea recta (no vale apilar ni partir varios a la vez).\n¿Cuántas veces tienes que partir, como mínimo? ¿Importa el orden?",
      "en": "A chocolate bar has 4 rows of 6 squares. You want to separate all 24 squares. Each time you take ONE piece and break it in two along a straight line (no stacking, no breaking several at once).\nWhat is the smallest number of breaks? Does the order matter?"
    },
    "pista": {
      "es": "Cuenta cuántos trozos tienes antes y después de partir una vez.",
      "en": "Count how many pieces you have before and after one break."
    },
    "solucion": {
      "es": "Al principio hay 1 trozo. Cada vez que partes, un trozo se convierte en dos: hay exactamente 1 trozo más.\nPara pasar de 1 trozo a 24 hay que sumar 23 trozos, así que se parte 23 veces.\nEl orden no importa: siempre son 23.",
      "en": "At the start there is 1 piece. Every break turns one piece into two, so there is exactly 1 more piece.\nTo go from 1 piece to 24 you need 23 more pieces, so you break 23 times.\nThe order does not matter: it is always 23."
    },
    "fuente": "«Breaking Chocolate Bars», Cut-the-knot"
  },
  {
    "id": "mentirosos",
    "desde": "2027-04-19",
    "nivel": "★★",
    "titulo": {
      "es": "Atanasio y Aquilino, los mentirosos",
      "en": "Atanasio and Aquilino, the liars"
    },
    "enunciado": {
      "es": "Atanasio miente los lunes, los martes y los miércoles, y los demás días dice la verdad. Aquilino miente los jueves, los viernes y los sábados, y los demás días dice la verdad.\nUn día se encuentran:\n—Ayer me tocó mentir —dice Atanasio.\n—A mí también me tocó mentir ayer —contesta Aquilino.\n¿Qué día de la semana es?",
      "en": "Atanasio lies on Mondays, Tuesdays and Wednesdays, and tells the truth on the other days. Aquilino lies on Thursdays, Fridays and Saturdays, and tells the truth on the other days.\nOne day they meet:\n“Yesterday I was lying,” says Atanasio.\n“I was lying yesterday too,” says Aquilino.\nWhat day of the week is it?"
    },
    "pista": {
      "es": "Haz una tabla con los siete días y apunta quién miente cada día. Después busca en qué días puede decir Atanasio esa frase.",
      "en": "Make a table with the seven days and write who lies on each day. Then find the days when Atanasio can say that sentence."
    },
    "solucion": {
      "es": "Alguien solo puede decir «ayer mentí» en dos casos: si hoy dice la verdad y ayer mintió, o si hoy miente y ayer dijo la verdad. Es decir, los días en que cambia de mentir a decir la verdad, o al revés.\nAtanasio cambia el lunes (empieza a mentir) y el jueves (deja de mentir).\nAquilino cambia el jueves (empieza a mentir) y el domingo (deja de mentir).\nEl único día que vale para los dos es el jueves.",
      "en": "Someone can say “I was lying yesterday” in only two cases: they tell the truth today and lied yesterday, or they lie today and told the truth yesterday. So it has to be a day when they change from lying to telling the truth, or the other way round.\nAtanasio changes on Monday (he starts lying) and on Thursday (he stops lying).\nAquilino changes on Thursday (he starts lying) and on Sunday (he stops lying).\nThe only day that works for both of them is Thursday."
    },
    "catalogo": "D-065"
  },
  {
    "id": "horas-capicuas",
    "desde": "2027-04-26",
    "nivel": "★★",
    "titulo": {
      "es": "Horas capicúas",
      "en": "Palindrome times"
    },
    "enunciado": {
      "es": "Un reloj digital va de 00:00 a 23:59. La hora 12:21 es capicúa: sus cuatro cifras se leen igual de izquierda a derecha que de derecha a izquierda.\n¿Cuántas horas capicúas muestra el reloj en un día entero?",
      "en": "A digital clock goes from 00:00 to 23:59. The time 12:21 is a palindrome: its four digits read the same forwards and backwards.\nHow many palindrome times does the clock show in a whole day?"
    },
    "pista": {
      "es": "Si eliges las horas, los minutos ya están decididos. ¿Sirven todas las horas?",
      "en": "Once you choose the hour, the minutes are fixed. Does every hour work?"
    },
    "solucion": {
      "es": "1. Los minutos tienen que ser las cifras de la hora al revés.\n2. Los minutos llegan hasta 59, así que la segunda cifra de la hora (que pasa a ser la primera de los minutos) no puede pasar de 5.\n3. De 00 a 09 valen 00 a 05: 6 horas. De 10 a 19 valen 10 a 15: 6. De 20 a 23 valen las 4.\n4. Total: 6 + 6 + 4 = 16.\nRespuesta: 16.",
      "en": "1. The minutes must be the hour digits backwards.\n2. Minutes only go up to 59, so the second digit of the hour (which becomes the first digit of the minutes) cannot be more than 5.\n3. From 00 to 09, hours 00 to 05 work: 6. From 10 to 19, hours 10 to 15 work: 6. From 20 to 23, all 4 work.\n4. Total: 6 + 6 + 4 = 16.\nAnswer: 16."
    }
  },
  {
    "id": "tres-crepes",
    "desde": "2027-05-03",
    "nivel": "★★",
    "titulo": {
      "es": "Tres crepes y una sartén",
      "en": "Three crêpes and one pan"
    },
    "enunciado": {
      "es": "En tu sartén caben 2 crepes a la vez. Cada crepe se hace 2 minutos por un lado y 2 minutos por el otro. Puedes sacar un crepe a medias y volver a ponerlo luego.\n¿Cuál es el tiempo mínimo para hacer 3 crepes? (La respuesta no es 8 minutos: ¡se puede hacer en menos!)",
      "en": "Your pan holds 2 crêpes at a time. Each crêpe needs 2 minutes on one side and 2 minutes on the other. You can take out a half-cooked crêpe and put it back later.\nWhat is the shortest time to cook 3 crêpes? (The answer is not 8 minutes: you can do it in less!)"
    },
    "pista": {
      "es": "Intenta que la sartén nunca tenga un hueco libre.",
      "en": "Try never to leave an empty space in the pan."
    },
    "solucion": {
      "es": "Llama A, B y C a los crepes.\nMinutos 0-2: A (lado 1) y B (lado 1).\nMinutos 2-4: A (lado 2) y C (lado 1). B espera fuera. A ya está.\nMinutos 4-6: B (lado 2) y C (lado 2).\nTotal: 6 minutos. No se puede menos: hay 6 lados de 2 minutos y en la sartén caben 2 a la vez, así que 6 · 2 : 2 = 6.",
      "en": "Call the crêpes A, B and C.\nMinutes 0-2: A (side 1) and B (side 1).\nMinutes 2-4: A (side 2) and C (side 1). B waits outside. A is ready.\nMinutes 4-6: B (side 2) and C (side 2).\nTotal: 6 minutes. You cannot do better: there are 6 sides of 2 minutes each and the pan takes 2 at a time, so 6 × 2 ÷ 2 = 6."
    },
    "fuente": "«Time for Toast», Martin Gardner"
  },
  {
    "id": "los-cromos",
    "desde": "2027-05-10",
    "nivel": "★★",
    "titulo": {
      "es": "Los cromos de Diego",
      "en": "Diego's stickers"
    },
    "enunciado": {
      "es": "Diego tiene menos de 400 cromos. Si los agrupa de 2 en 2, de 3 en 3, de 4 en 4, de 5 en 5 o de 6 en 6, siempre le sobra 1. Pero de 7 en 7 no le sobra ninguno.\n¿Cuántos cromos tiene?",
      "en": "Diego has fewer than 400 stickers. If he puts them in groups of 2, 3, 4, 5 or 6, there is always 1 left over. But in groups of 7 there are none left over.\nHow many stickers does he have?"
    },
    "pista": {
      "es": "Si le quitas 1 cromo, ¿qué le pasa al número que queda?",
      "en": "If you take 1 sticker away, what can you say about the number that is left?"
    },
    "solucion": {
      "es": "1. Si quita 1 cromo, el resto se puede agrupar de 2, 3, 4, 5 y 6 en 6 sin que sobre nada: es múltiplo de m.c.m.(2, 3, 4, 5, 6) = 60.\n2. El número de cromos es 1 más que un múltiplo de 60: 61, 121, 181, 241, 301, 361.\n3. De ellos, solo 301 es múltiplo de 7 (301 = 7 · 43).\nRespuesta: 301 cromos.",
      "en": "1. If he takes 1 sticker away, the rest can be grouped in 2s, 3s, 4s, 5s and 6s exactly: it is a multiple of LCM(2, 3, 4, 5, 6) = 60.\n2. So the number of stickers is 1 more than a multiple of 60: 61, 121, 181, 241, 301, 361.\n3. Only 301 is a multiple of 7 (301 = 7 × 43).\nAnswer: 301 stickers."
    }
  },
  {
    "id": "domino",
    "desde": "2027-05-17",
    "nivel": "★★★",
    "titulo": {
      "es": "El tablero sin dos esquinas",
      "en": "The board with two missing corners"
    },
    "enunciado": {
      "es": "Un tablero de ajedrez tiene 64 casillas. Con 32 fichas de dominó, cada una del tamaño justo de dos casillas, es fácil taparlo entero.\nAhora quitamos dos casillas: la de una esquina y la de la esquina opuesta. Quedan 62.\n¿Se puede tapar lo que queda con 31 fichas de dominó? Si crees que sí, dibuja cómo. Si crees que no, explica por qué.",
      "en": "A chessboard has 64 squares. With 32 dominoes, each one the size of two squares, it is easy to cover the whole board.\nNow we remove two squares: one corner and the opposite corner. There are 62 left.\nCan you cover the rest of the board with 31 dominoes? If you think you can, draw how. If you think you can’t, explain why."
    },
    "pista": {
      "es": "Fíjate en los colores de las casillas. ¿De qué color son las dos casillas que tapa una ficha?",
      "en": "Look at the colours of the squares. What colours are the two squares under one domino?"
    },
    "solucion": {
      "es": "No se puede.\nCada ficha tapa dos casillas vecinas, y en un tablero de ajedrez dos casillas vecinas son siempre una blanca y una negra. Por lo tanto, 31 fichas tapan 31 blancas y 31 negras.\nPero las dos esquinas opuestas son del mismo color. Al quitarlas quedan 32 casillas de un color y solo 30 del otro.\nHaría falta tapar 31 de cada color, y no las hay. Da igual cómo coloques las fichas: es imposible.",
      "en": "You can’t.\nEach domino covers two squares that are next to each other, and on a chessboard those are always one white and one black. So 31 dominoes cover 31 white squares and 31 black squares.\nBut opposite corners are the same colour. When we remove them, there are 32 squares of one colour and only 30 of the other.\nWe would need 31 of each colour, and we don’t have them. It does not matter how you place the dominoes: it is impossible."
    },
    "dibujo": {
      "src": "dibujos/tablero.svg",
      "alt": {
        "es": "Tablero de ajedrez de 8 por 8 al que le faltan la esquina de arriba a la izquierda y la de abajo a la derecha, con una ficha de dominó al lado.",
        "en": "An 8 by 8 chessboard without its top left and bottom right corners, with a domino next to it."
      }
    },
    "catalogo": "D-064"
  },
  {
    "id": "calcetines-oscuras",
    "desde": "2027-05-24",
    "nivel": "★",
    "titulo": {
      "es": "Calcetines a oscuras",
      "en": "Socks in the dark"
    },
    "enunciado": {
      "es": "En un cajón hay 10 calcetines rojos, 8 azules y 6 verdes, todos revueltos. Se ha ido la luz y no ves nada.\n¿Cuántos tienes que sacar, como mínimo, para estar seguro de tener dos del mismo color? ¿Y para estar seguro de tener dos verdes?",
      "en": "A drawer holds 10 red socks, 8 blue socks and 6 green socks, all mixed up. The lights have gone out and you cannot see anything.\nWhat is the smallest number of socks you must take to be sure of two of the same colour? And to be sure of two green ones?"
    },
    "pista": {
      "es": "Piensa en la peor suerte que puedas tener.",
      "en": "Think about the worst possible luck."
    },
    "solucion": {
      "es": "Dos del mismo color: con mala suerte, los 3 primeros son uno de cada color. El cuarto repite color seguro. Respuesta: 4.\nDos verdes: con muy mala suerte sacas antes los 10 rojos y los 8 azules (18 calcetines). Después, los 2 siguientes son verdes seguro. 18 + 2 = 20. Respuesta: 20.",
      "en": "Two of the same colour: with bad luck, the first 3 are one of each colour. The fourth one must repeat a colour. Answer: 4.\nTwo green ones: with very bad luck you take all 10 red and all 8 blue first (18 socks). Then the next 2 must be green. 18 + 2 = 20. Answer: 20."
    }
  },
  {
    "id": "el-numero-goloso",
    "desde": "2027-05-31",
    "nivel": "★★★",
    "titulo": {
      "es": "El número de seis cifras",
      "en": "The six-digit number"
    },
    "enunciado": {
      "es": "Con las cifras 1, 2, 3, 4, 5 y 6, usando cada una una sola vez, forma un número de seis cifras tal que: el número de sus 2 primeras cifras sea múltiplo de 2; el de las 3 primeras, de 3; el de las 4 primeras, de 4; el de las 5 primeras, de 5; y el número entero, de 6.\nHay dos soluciones. Encuéntralas y explica por qué no hay más.",
      "en": "Use the digits 1, 2, 3, 4, 5 and 6, each exactly once, to make a six-digit number so that: the number made by its first 2 digits is a multiple of 2; the first 3, of 3; the first 4, of 4; the first 5, of 5; and the whole number, of 6.\nThere are two solutions. Find them and explain why there are no more."
    },
    "pista": {
      "es": "Empieza por la quinta cifra. Después mira cuáles tienen que ser pares.",
      "en": "Start with the fifth digit. Then work out which digits must be even."
    },
    "solucion": {
      "es": "Llamamos a las cifras, en orden, 1.ª a 6.ª.\n1. Múltiplo de 5: la 5.ª es 5.\n2. La 2.ª, 4.ª y 6.ª deben ser pares (2, 4, 6), así que la 1.ª y la 3.ª son 1 y 3.\n3. Múltiplo de 4: las cifras 3.ª y 4.ª forman un múltiplo de 4. Con 1 o 3 delante: 12, 16, 32, 36. La 4.ª es 2 o 6.\n4. Múltiplo de 3: las tres primeras suman 1 + 3 + la 2.ª = 4 + la 2.ª. La 2.ª es par: solo vale 2 (suma 6).\n5. Entonces la 4.ª es 6 y la 6.ª es 4.\n6. La 1.ª y la 3.ª pueden ser 1 y 3, o 3 y 1: 123654 y 321654. Ambos acaban en par y sus cifras suman 21, así que son múltiplos de 6.\nRespuesta: 123654 y 321654.",
      "en": "Call the digits 1st to 6th, in order.\n1. Multiple of 5: the 5th digit is 5.\n2. The 2nd, 4th and 6th must be even (2, 4, 6), so the 1st and 3rd are 1 and 3.\n3. Multiple of 4: the 3rd and 4th digits make a multiple of 4. With 1 or 3 in front: 12, 16, 32, 36. The 4th is 2 or 6.\n4. Multiple of 3: the first three digits add up to 1 + 3 + the 2nd = 4 + the 2nd. The 2nd is even: only 2 works (sum 6).\n5. So the 4th is 6 and the 6th is 4.\n6. The 1st and 3rd can be 1 and 3, or 3 and 1: 123654 and 321654. Both end in an even digit and their digits add up to 21, so they are multiples of 6.\nAnswer: 123654 and 321654."
    },
    "fuente": "«American Billions», NRICH"
  },
  {
    "id": "seis-pajitas",
    "desde": "2027-06-07",
    "nivel": "★★",
    "titulo": {
      "es": "Seis pajitas, cuatro triángulos",
      "en": "Six straws, four triangles"
    },
    "enunciado": {
      "es": "Con 6 pajitas iguales forma 4 triángulos equiláteros, todos con lados de una pajita entera. No vale romperlas, doblarlas ni cruzarlas.\n¿Cómo lo haces?",
      "en": "Use 6 equal straws to make 4 equilateral triangles, each with sides one whole straw long. You may not break, bend or cross them.\nHow do you do it?"
    },
    "pista": {
      "es": "¿Quién ha dicho que tengan que estar sobre la mesa?",
      "en": "Who said they have to stay flat on the table?"
    },
    "solucion": {
      "es": "Sobre la mesa no se puede, pero en el espacio sí.\nForma un triángulo con 3 pajitas en la mesa. Levanta las otras 3, una desde cada esquina, y júntalas arriba.\nSale una pirámide triangular (tetraedro) con 4 caras, y las 4 son triángulos equiláteros.",
      "en": "It cannot be done flat on the table, but it can in 3D.\nMake one triangle with 3 straws on the table. Raise the other 3, one from each corner, and join them at the top.\nYou get a triangular pyramid (tetrahedron) with 4 faces, and all 4 are equilateral triangles."
    }
  },
  {
    "id": "monedas-en-la-mesa",
    "desde": "2027-06-14",
    "nivel": "★★★",
    "titulo": {
      "es": "Monedas en la mesa redonda",
      "en": "Coins on a round table"
    },
    "enunciado": {
      "es": "Sara y Leo ponen, por turnos, monedas iguales sobre una mesa redonda. No pueden montarse unas sobre otras ni sobresalir del borde, y no se pueden mover las ya puestas. Pierde quien ya no encuentra hueco.\nEmpieza Sara. ¿Cómo puede jugar para ganar siempre, por grande que sea la mesa?",
      "en": "Sara and Leo take turns to put identical coins on a round table. Coins cannot overlap or stick out over the edge, and coins already placed cannot be moved. The player who cannot find a space loses.\nSara goes first. How can she always win, however big the table is?"
    },
    "pista": {
      "es": "Hay un sitio de la mesa que es distinto de todos los demás.",
      "en": "There is one place on the table that is different from all the others."
    },
    "solucion": {
      "es": "1. Sara pone su primera moneda justo en el centro.\n2. Cada vez que Leo pone una moneda, Sara pone otra en el sitio simétrico: al otro lado del centro y a la misma distancia.\n3. La mesa y las monedas ya puestas quedan siempre igual si se les da media vuelta. Por eso, si Leo ha encontrado un hueco, el hueco de enfrente también está libre (y no choca con la moneda de Leo porque el centro está ocupado).\n4. Sara siempre puede responder, así que el primero que se queda sin sitio es Leo.\nRespuesta: poner en el centro y después copiar en simétrico.",
      "en": "1. Sara puts her first coin exactly in the centre.\n2. Every time Leo puts down a coin, Sara puts one in the symmetrical place: on the other side of the centre, the same distance away.\n3. The table and coins always look the same after a half turn. So if Leo found a space, the opposite space is free too (and it does not touch Leo's coin, because the centre is taken).\n4. Sara can always reply, so Leo is the first to run out of space.\nAnswer: play in the centre, then copy symmetrically."
    }
  }
];

// `desde`: sale la solución del último problema, sin problema nuevo. `oculta`: la sección desaparece.
export const FIN = { desde: '2027-06-21', oculta: '2027-06-28' };
