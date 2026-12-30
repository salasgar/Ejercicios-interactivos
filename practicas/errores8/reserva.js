// Casos de la hoja 3, el examen 3 y el final A de la unidad 8 que los tipos de Pitágoras no pueden sacar (regla 11, opción A
// de Juan Luis del 16-12-2026): el caso es lo que se sabe más su contexto (`huellaPit` de logica.js), no la terna. Solo por
// huella; el examen y el final, nunca en claro. Salen de las reservas de hipotenusa-o-cateto y pitagoras-figura, filtradas a
// los contextos de esta práctica (escalera, cable, cometa, rampa, árbol y figura). Los demás tipos, al final (296).
// Recuento (269): 2 de la hoja 3 y 15 del examen 3 (todas sus variantes) y del final A (examen, recuperación y breve).

// La 296 añade los triángulos sueltos (contexto «figura» de esta práctica, «triangulo» en las otras dos): la 269 solo había
// copiado los marcados «figura» de pitagoras-figura, que allí es el rectángulo.
export const CASOS_HOJA = new Set(['189nyj9', '1f8v9k9', '1ks3yna', '1m28xew', '5kqf7t', 'q20yky', 'wbgiak']);

// Ampliada por la 296 (30-12-2026) con los 8 casos de repaso del cateto del examen 4 y de su cuestionario (U8-3C-06: el
// triángulo suelto, se conocen un cateto y la hipotenusa): no estaban porque la reserva se hizo antes de cerrar ese examen.
export const HUELLAS_EXAMEN = new Set(['10mcx1f', '12dm29o', '12yomib', '13c0ic2', '13xxv28', '15yywee', '1clygph', '1hiyhon', '1hu96y7', '1lgj5h0', '1o82py7', '1orjroz', '1ue4f3g', '1vc8jqh', '5msu8q', '78w2r4', 'dkija5', 'e28pxw', 'ita3nm', 'kl9t8j', 'm3dbxr', 'o91x5w', 'p4zp8m', 'qtjh5g', 'rbe9eu', 's78g6q', 'wbvi2b', 'xvmx00', 'yiwn37']);

// Los demás tipos del ej. 4 (ángulos del triángulo, circunferencia, rectángulos, área del triángulo y superficie), cotejados
// por la 296 con todo el papel de la U8 (las seis hojas con sus versiones y soluciones, el banco, los seis exámenes con sus
// TSV, los cuestionarios y los finales con todas sus versiones). El caso es el dato que se da con la misma pregunta: el
// diámetro para la longitud, la base y la altura para el área del triángulo, los lados del rectángulo (perímetro o área), el
// valor y las dos unidades del cambio, y los dos ángulos conocidos. Solo por huella (`huellaCaso(tipo, datos)` de
// geometria.js, con el `caso` de cada tipo); las hojas también, para tenerlo todo en una lista.
// Recuento: 92 casos que la práctica podía sacar (23 de circunferencia, 45 de rectángulos, 16 de área del triángulo y 8 de
// superficie; de ángulos, ninguno: el papel no usa múltiplos de 5 en los dos ángulos dados).

export const HUELLAS_OTROS = new Set(['12025zd', '13revjj', '14az0m', '14jjv9g', '15e23gn', '15e5s6t', '163vy98', '16o36ox', '176al1f', '17zaz0n', '185f3zt', '19j1xbz', '19p1liv', '1cjpat8', '1d037c8', '1ez80bz', '1goe6bm', '1jt5fbs', '1l0c1us', '1mivyek', '1mtte59', '1mvkziy', '1n12n3v', '1nbp3es', '1o5nwhp', '1otfaqf', '1p6oems', '1pjiixz', '1q6ratf', '1qvd8e3', '1rgtuvj', '1rtz70m', '1sox5h0', '1u6notg', '1uohgxh', '1v3q6qx', '1vdkmh', '1xg3yss', '1xr0t0c', '1xzkhy', '1y3b1la', '1y3k9oc', '1yubx7u', '2540j6', '2d2s44', '34pjbi', '3lach0', '46ao0p', '4qzlee', '55fs5x', '7kt2je', '91ribt', '936ral', 'b3pqi7', 'bq5jve', 'bqltun', 'by7o9c', 'c8oc0e', 'c8pw70', 'd60e4x', 'dnnz4l', 'dwth8o', 'e5o3ku', 'fk362c', 'fmxdn1', 'fuk98m', 'g728m6', 'gwgzcg', 'gyb30s', 'i213fw', 'i23wch', 'je3bd6', 'jnh8so', 'kwxgtb', 'l67z49', 'lb2sp5', 'nqk7lz', 'nv4gpn', 'od05z6', 'skeybu', 'slsyxd', 'tgm7lc', 'uu1an5', 'vx20o6', 'whx2sx', 'wwou2g', 'xfytpe', 'yi3asn', 'ymercl', 'zl5hg3', 'zlm3fd', 'zmgu6b']);
