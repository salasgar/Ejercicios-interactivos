// Tarea 82 (P2E): piezas comunes de los barridos de las siete prácticas del tema CUE (la parte que no depende del ejercicio).
import { declaracionDe } from '../../../practicas/_comun/base.js';
import { CATALOGO } from '../../../practicas/_comun/catalogo.js';
import { T } from '../../../practicas/_comun/textos.js';
import { crearRng } from '../../../practicas/_comun/rng.js';

export const PRACTICAS = ['2e-poliedros', '2e-areas-cuerpos', '2e-volumenes', '2e-capacidad', '2e-desarrollos-y-vistas', '2e-leelo-cue', '2e-errores-cue'];
export const IDIOMAS = ['es', 'en'];
export const ctx = idioma => ({ idioma, t: T[idioma], tt: o => o[idioma], esc: x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') });
export const plano = html => String(html).replace(/<svg\b[^>]*aria-label="([^"]*)"[\s\S]*?<\/svg>/g, ' [figura: $1] ').replace(/<svg\b[\s\S]*?<\/svg>/g, ' [figura] ').replace(/<\/t[dh]>/g, ' ¦ </td>').replace(/>(?=<)/g, '> ').replace(/<\/?(strong|span|em|b|i|sup|sub|var|abbr|mi|mn|mo)\b[^>]*>/g, '')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;| | /g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export const declaracion = slug => declaracionDe(CATALOGO.find(f => f.slug === slug));
export { crearRng, T };

// --- Fallos -----------------------------------------------------------------------------------------------------------
export const fallos = new Map();
const muestras = new Map();
export function falla(donde, motivo, detalle) {
  const k = `${donde} · ${motivo}`;
  fallos.set(k, (fallos.get(k) ?? 0) + 1);
  if (!muestras.has(k)) muestras.set(k, String(detalle).slice(0, 400));
}
export function informe() {
  const filas = [...fallos.entries()].sort();
  if (!filas.length) { console.log('\nFALLOS: 0'); return 0; }
  console.log(`\nFALLOS: ${filas.length} tipos`);
  for (const [k, n] of filas) console.log(`- ${k}: ${n}\n    p. ej. ${muestras.get(k)}`);
  return filas.length;
}

// --- Textos ------------------------------------------------------------------------------------------------------------
const RESTOS = /undefined|NaN|\[object|\bnull\b|Infinity|×|\$\{|\bfunction\b/;
const LETRAS_ES = /[áéíóúñ¿¡]/i;
/** Comprueba un texto generado en un idioma. `mezcla`: textos que llevan a propósito los dos idiomas (Léelo, glosarios). */
export function revisarTexto(donde, texto, idioma, { mezcla = false } = {}) {
  const p = plano(texto);
  // Lo que se enseña a teclear («x² se escribe x^2», «como 6x^3») y los nombres propios con tilde no son fallos.
  const q = p.replace(/\(?(x² (se escribe|is typed) x\^2|(como|like) 6x\^3)\)?/g, 'X').replace(/\b(Iván|Raúl|Lucía|Martín|Álvaro|Sofía|Inés|Óscar|Adrián|Rubén|Jesús|María|Andrés|Tomás|Nicolás|Verónica|Mónica|Ángela|Íñigo|Ramón|Joaquín|Julián|Begoña|Víctor|Héctor|Elías|Noé|Aitana|Simón)\b/g, 'Nombre').replace(/\(x = x¹\)/g, '');
  if (!p) falla(donde, `texto vacío (${idioma})`, '');
  if (RESTOS.test(q)) falla(donde, `resto en el texto (${idioma})`, p);
  if (/\s[,;]\s|\s\.(\s|$)/.test(q)) falla(donde, `signo suelto (${idioma})`, p);
  if (/\.\.(?!\.)|,,|;;/.test(q)) falla(donde, `signo doble (${idioma})`, p);
  if (idioma === 'en') {
    if (/\d,\d/.test(q)) falla(donde, 'coma decimal en inglés', p);
    if (!mezcla && LETRAS_ES.test(q.replace(/[«»]/g, ''))) falla(donde, 'letras del español en un texto inglés', p);
  } else {
    if (/\d\.\d/.test(q)) falla(donde, 'punto decimal en español', p);
    if (/÷/.test(q) && !mezcla) falla(donde, '÷ en español', p);
    if (/\b(a|de) el\b/.test(q)) falla(donde, '«a el» o «de el» sin contraer', p);
  }
  if (/\d\s?\*\s?\d|\w\*\w/.test(q)) falla(donde, `asterisco como producto (${idioma})`, p);
  if (/\^/.test(q)) falla(donde, `circunflejo a la vista (${idioma})`, p);
  if (/(^|[\s(=])-\s?\d|(^|[\s(=])-[a-z]\b|\d - \d|[a-z] - \d|\) - /.test(q)) falla(donde, `guion como signo menos (${idioma})`, p);
  if (/[+−] [+−] |\+ −|− −|− \+/.test(q)) falla(donde, `dos signos seguidos (${idioma})`, p);
  if (/(^|[^\d,.\w])1[a-z](?![a-z])/.test(q)) falla(donde, `coeficiente 1 escrito (${idioma})`, p);
  if (/\b0[a-z]\b(?! = )|[+−] 0[a-z]|\+ 0(?![\d,.])/.test(q)) falla(donde, `coeficiente o sumando 0 escrito (${idioma})`, p);
  if (/\^1\b|¹(?!\d)/.test(q)) falla(donde, `exponente 1 escrito (${idioma})`, p);
  if (/\d{5,}/.test(q)) falla(donde, `cinco cifras sin espacio (${idioma})`, p);
  if (/\b(\w+) \1\b/i.test(q.replace(/\b(\d+|[a-z]) \1\b/gi, ''))) falla(donde, `palabra repetida (${idioma})`, p);
  return p;
}

// --- Variedad ----------------------------------------------------------------------------------------------------------
export function variedad(donde, claves) {
  const veces = new Map();
  let seguidos = 0;
  claves.forEach((k, i) => { veces.set(k, (veces.get(k) ?? 0) + 1); if (i && k === claves[i - 1]) seguidos++; });
  const primeros = new Map();
  for (const k of claves.slice(0, 3000)) primeros.set(k, (primeros.get(k) ?? 0) + 1);
  const max3000 = Math.max(...primeros.values()) / Math.min(3000, claves.length);
  if (max3000 > 0.1) falla(donde, 'un ítem pasa del 10 % de 3000', max3000);
  if (seguidos) falla(donde, 'el mismo ítem dos veces seguidas', seguidos);
  return { distintos: veces.size, max3000, seguidos };
}

/**
 * Recorre un ejercicio con su declaración real: N ítems encadenados (con `anterior`), idioma alterno, y para cada uno
 * enunciado en el idioma del ítem y «No lo sé» en ese idioma (uno de cada cuatro, también en el otro: el feedback se traduce). `cada(it, { es, en }, rng)` hace las
 * comprobaciones propias. Devuelve la variedad.
 */
export function recorrer(slug, decl, i, N, cada, { mezcla = false } = {}) {
  const def = decl.ejercicios[i];
  const donde = `${slug} ej. ${i + 1}`;
  const rng = crearRng(82000 + 97 * i + slug.length);
  const claves = [];
  const crudas = [];
  let recientes = [];
  let anterior = null;
  for (let n = 0; n < N; n++) {
    const idioma = n % 2 ? 'en' : 'es';
    let it;
    const sesion = { aciertos: n % 7, fallos: n % 3, puntos: n % 11, vidas: 5, anterior, idioma };
    try {
      // Como `siguiente()` de la base: sin repetir los 12 últimos y, si no se puede, al menos no el inmediato.
      it = def.generar(rng, sesion);
      for (let k = 0; k < 20 && recientes.includes(def.clave(it)); k++) it = def.generar(rng, sesion);
      for (let k = 0; k < 5 && anterior !== null && def.clave(it) === def.clave(anterior); k++) it = def.generar(rng, sesion);
    } catch (e) { falla(donde, 'generar lanza', e.stack); continue; }
    const clave = def.clave(it);
    recientes = [...recientes, clave].slice(-12);
    crudas.push(clave);
    claves.push(clave);
    anterior = it;
    const textos = {};
    for (const id of (n % 4 === 0 ? IDIOMAS : [idioma])) {
      try {
        // El enunciado solo se ve en el idioma del ítem; el feedback se puede traducir («See in English» / «Ver en español»).
        textos[id] = { enunciado: id === idioma ? revisarTexto(`${donde} enunciado`, def.enunciado(it, { idioma: id }), id, { mezcla }) : plano(def.enunciado(it, { idioma: id })), explicacion: revisarTexto(`${donde} «No lo sé»`, def.explicacion(it, ctx(id)), id, { mezcla }), html: def.explicacion(it, ctx(id)) };
      } catch (e) { falla(donde, `texto lanza (${id})`, e.stack); }
    }
    try { cada(it, textos, rng, n); } catch (e) { falla(donde, 'comprobación lanza', e.stack); }
  }
  return variedad(donde, claves);
}
