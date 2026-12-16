// Casos de la hoja y del examen del paquete 4 de la unidad 8 que la práctica no puede sacar en las figuras (ej. 1 y 4).
// El caso es la forma dibujada (las figuras no llevan medidas): se compara por semejanza. El cuadrado no se aparta
// (es una sola forma: es el contenido). Lista calculada por la tarea 274 (nota s-20261215T235652-92b712f4-cotejo-u8-paquete4).
//   CASOS_HOJA        { tipo, …medidas } de la hoja, en claro (la hoja se reparte a los alumnos); se compara por figura
//   HUELLAS_EXAMEN    huellas de `huellaCaso('cuadrilatero', { vertices })` de geometria.js; el examen nunca en claro

export const CASOS_HOJA = [
  { tipo: 'rectangulo', base: 6, altura: 4 }, { tipo: 'rectangulo', base: 9, altura: 6 },
  { tipo: 'rombo', D: 6, d: 3 }, { tipo: 'rombo', D: 8, d: 4 }, { tipo: 'rombo', D: 10, d: 5 }, { tipo: 'rombo', D: 12, d: 6 },
  { tipo: 'romboide', base: 6, altura: 4, desp: 2 },
];
export const HUELLAS_EXAMEN = new Set(['jvb7d', '105py4x', '10yvb35', 'ndybq3', '1hm0m1v', 'i80ciz', '14bo64n', '1f8n5un', '1jl5ecb']);
