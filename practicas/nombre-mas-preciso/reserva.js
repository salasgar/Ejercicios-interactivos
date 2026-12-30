// Casos de la hoja y del examen del paquete 4 de la unidad 8 que la práctica no puede sacar en las figuras (ej. 1 y 4),
// y los tríos de longitudes del ej. 5 (al final).
// El caso es la forma dibujada (las figuras no llevan medidas): se compara por semejanza. El cuadrado no se aparta
// (es una sola forma: es el contenido). Lista calculada por la tarea 274 (nota s-20261215T235652-92b712f4-cotejo-u8-paquete4).
//   CASOS_HOJA        { tipo, …medidas } de la hoja, en claro (la hoja se reparte a los alumnos); se compara por figura
//   HUELLAS_EXAMEN    huellas de `huellaCaso('cuadrilatero', { vertices })` de geometria.js; el examen nunca en claro

export const CASOS_HOJA = [
  { tipo: 'rectangulo', base: 6, altura: 4 }, { tipo: 'rectangulo', base: 9, altura: 6 },
  { tipo: 'rombo', D: 6, d: 3 }, { tipo: 'rombo', D: 8, d: 4 }, { tipo: 'rombo', D: 10, d: 5 }, { tipo: 'rombo', D: 12, d: 6 },
  { tipo: 'romboide', base: 6, altura: 4, desp: 2 },
];
// Ampliada por la 296 (30-12-2026) con las formas de los exámenes 5 y 6 y sus cuestionarios (cerrados después de la 274) y
// con las que la 274 no vio del examen 4: comparadas por las coordenadas de la figura (misma clase, razón de lados ±0,02, ángulo ±0,6°).
export const HUELLAS_EXAMEN = new Set(['jvb7d', '105py4x', '10yvb35', 'ndybq3', '1hm0m1v', 'i80ciz', '14bo64n', '1f8n5un', '1jl5ecb', '1op21wf', '1f7v4u1', '178xfw1', 'nxyc2l', '1qmhccd', 'vsockh']);

// Ejercicio 5, «¿Se puede construir?» (tarea 293): tríos de longitudes de 2 a 15 cm del papel de la unidad 8. Se buscaron
// en todas las hojas, los exámenes y cuestionarios semanales y los finales (la desigualdad triangular solo está en la hoja 4
// y en el examen y el cuestionario de la semana 4; los demás tríos son de clasificar triángulos o de perímetros, y se
// apartan igual). Se compara el trío ordenado, sea cual sea el orden en que se lea.
//   TRIOS_HOJA            los de las hojas, en claro
//   HUELLAS_TRIOS_EXAMEN  huellas de `huellaCaso('lados', [a, b, c])` (50 tríos); los exámenes, nunca en claro

export const TRIOS_HOJA = [[3, 5, 9], [4, 6, 9], [4, 6, 11], [5, 7, 12], [6, 8, 11], [6, 8, 13]];
export const HUELLAS_TRIOS_EXAMEN = new Set(['10q5oxt', '10s7irt', '10v5amh', '12wmah5', '13fzzyx', '13tvtb9', '14dzqe3', '161slz5', '17ia7gk', '18a9bg9', '1dptwly', '1e1kayj', '1g380qc', '1g9h80c', '1i7many', '1iixfnt', '1jh2zay', '1kg8qbi', '1onrd7z', '1qktd0f', '1s6cmma', '1t1wjni', '1t6i7xj', '1x9o1fj', '1yut4mb', '3yxenz', '4eriha', '52759b', '5qym80', '75hveu', 'b9a655', 'bjn3yy', 'bn3638', 'eyoh8o', 'g2cbt9', 'h8ubf5', 'hh9jh0', 'ku9kym', 'mq7lcr', 'ntz8w3', 'oduo0i', 'psyq88', 'q6n1l2', 'srjlou', 'un7bg2', 'vnfaxx', 'wl7dlr', 'xeynpk', 'xvugw0', 'zr2w80']);
