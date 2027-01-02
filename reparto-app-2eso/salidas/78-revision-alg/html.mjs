// Tarea 78: el HTML de un ítem que cumple una condición (para mirar a mano). node html.mjs <slug> <ej> <idioma> '<cond JS sobre it>' [n]
import { declaracion, crearRng, ctx } from './comun.mjs';
const [slug, ej, idioma, cond = 'true', n = '1'] = process.argv.slice(2);
const decl = await declaracion(slug); const def = decl.ejercicios[ej - 1];
const f = new Function('it', `return (${cond});`);
const rng = crearRng(5); let k = 0;
for (let i = 0; i < 20000 && k < +n; i++) { const it = def.generar(rng, { aciertos: 3, fallos: 0, puntos: 3, vidas: 5, anterior: null, idioma }); if (!f(it)) continue; k++;
  console.log(JSON.stringify(it)); console.log('ENUNCIADO:', def.enunciado(it, { idioma })); console.log('NO LO SÉ:', def.explicacion(it, ctx(idioma))); console.log('---'); }
