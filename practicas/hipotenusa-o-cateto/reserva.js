// Casos de la hoja 3, el examen 3 y el final A de la unidad 8 que esta práctica no puede sacar (regla 11, opción A de
// Juan Luis del 16-12-2026): el caso es lo que se sabe más su contexto (el triángulo suelto, la escalera, el cable, la
// cometa…), no la terna; la rampa y el árbol no salen en el papel, y el rectángulo, el rombo y el trapecio no son
// contextos de la práctica. Solo por huella (`huellaDe` de logica.js); el examen y el final, nunca en claro.
// Recuento: 7 de la hoja 3 (3 triángulos con letras, hipotenusa, cuadrados, cateto y escalera); 21 del examen 3 (todas sus
// variantes: hipotenusa, listones, cateto, cometa y cable) y del final A (examen, ejemplo y recuperación; el breve repite
// el examen).

export const CASOS_HOJA = new Set(['11btv1p', '14gitqg', '18qffvw', '1d8ni3i', '1m28xew', '1t9jn6s', 'gx1d1l']);

// Ampliada por la 296 (30-12-2026) con los 8 casos de repaso del cateto del examen 4 y de su cuestionario (U8-3C-06: el
// triángulo suelto, se conocen un cateto y la hipotenusa): no estaban porque la reserva se hizo antes de cerrar ese examen.
export const HUELLAS_EXAMEN = new Set(['10mcx1f', '13c0ic2', '13hoir3', '14aqc9w', '15yywee', '164gtiz', '16p6ekt', '18bo62z', '18qffvw', '1bnqile', '1clygph', '1cu5a6b', '1cves0b', '1e43x5r', '1oxid1o', '1ue4f3g', '1yucdpa', '5msu8q', '78w2r4', '9awwf7', 'cj71wi', 'j0jb1a', 'ka8k3y', 'kl9t8j', 'ldycf6', 'nck0oj', 'rbe9eu', 'sv51oy', 'x9gszs']);
