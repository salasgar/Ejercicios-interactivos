// Tarea 81: la forma de un ítem de cada ejercicio (para escribir el barrido sin leer todo el código).
import { declaracion, crearRng } from './comun.mjs';
const slug = process.argv[2];
const decl = await declaracion(slug);
const corto = o => JSON.stringify(o, (k, v) => (['svg', 'elemento'].includes(k) ? '[svg]' : v)).slice(0, 900);
decl.ejercicios.forEach((def, i) => { const rng = crearRng(5 + i); for (let n = 0; n < Number(process.argv[3] ?? 2); n++) console.log(`ej${i + 1}:`, corto(def.generar(rng, { aciertos: 0, fallos: 0, puntos: 0, vidas: 5, anterior: null, idioma: 'es' }))); });
