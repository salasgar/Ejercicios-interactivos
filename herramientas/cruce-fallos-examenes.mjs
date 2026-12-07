#!/usr/bin/env node
// Cruce, por id de destreza, de los fallos de las prácticas de la app con los resultados de los
// exámenes semanales (informe-examenN.md de cada cierre/). Solo agregados: sin nombres, sin códigos.
//
// Dos pasos, para no leer Firestore más de una vez:
//   1) node herramientas/cruce-fallos-examenes.mjs --volcar
//        UNA lectura de `practicas-espacios/<uid>/fallos` (con la cuenta lectora del llavero) y se guarda
//        en ~/.claude/cache/fallos-app/<uid>.json (carpeta 700, fichero 600, FUERA del repo, que es público).
//        Los códigos de alumno se guardan como hash; el volcado no lleva nombres. Si ya hay un volcado de hace
//        menos de 24 h, NO lee: pide --forzar (guarda anti-bucle, ver «Cuota de Firestore: sin bucles»).
//        Salida 3 = cuota agotada (429), 4 = error del servidor: no reintentar.
//   2) node herramientas/cruce-fallos-examenes.mjs [--unidades 2,3] [--umbral-examen 60] [--percentil-app 75]
//        Lee el volcado (cero lecturas) y los informes de examen, y escribe las tablas en Markdown.
//
// Cómo se atribuye un fallo a una destreza: el registro guarda práctica y número de ejercicio, no destreza;
// la correspondencia práctica → destrezas es `DESTREZAS` de practicas/_comun/registro.js. Un fallo de una práctica
// cuenta para TODAS las destrezas de esa práctica (por eso las cifras de la app son por práctica, no por ejercicio).
//
// «Falla» (parámetros visibles en la salida): examen = % de aciertos de la destreza, sumando los tres
// exámenes de la unidad, por debajo de --umbral-examen (60); app = fallos por alumno (fallos / alumnos distintos
// que han fallado algo en sus prácticas) en el percentil --percentil-app (75) o por encima, dentro de la unidad.
// Se usa un percentil y no una cifra fija porque casi todos los alumnos fallan en casi todas las prácticas
// (un «al menos N alumnos» no distingue nada con 51). Los ids de repaso de otras unidades (U1-…) no entran.
import { readFileSync, writeFileSync, mkdirSync, chmodSync, statSync, existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { RAIZ_REPO, dentroDe } from './cache-lecturas.mjs';
import { DESTREZAS, datosDeDocumento } from '../practicas/_comun/registro.js';

const UID = 'TaU3nTL3CnU5Uwz0GzmrNDdSbTj2';
const APUNTES = join(homedir(), 'Library/Mobile Documents/com~apple~CloudDocs/ex Dropbox/mat/1º ESO/apuntes-1eso-bilingue');
const CARPETAS = { 2: '2. Divisibility', 3: '3. Integers' };
const DIR_VOLCADO = process.env.VOLCADO_FALLOS_DIR || join(homedir(), '.claude', 'cache', 'fallos-app');
const FICHERO = join(DIR_VOLCADO, `${UID}.json`);

const args = process.argv.slice(2);
const opcion = (n, def) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : def; };
const salir = (t, c) => { console.error(t); process.exit(c); };

if (dentroDe(DIR_VOLCADO, RAIZ_REPO)) salir('El volcado no puede estar dentro del repositorio (es público).', 2);

// ---------------------------------------------------------------------------------------------------------
// 1) Volcado
// ---------------------------------------------------------------------------------------------------------
async function volcar() {
  if (existsSync(FICHERO) && Date.now() - statSync(FICHERO).mtimeMs < 24 * 3600e3 && !args.includes('--forzar')) {
    salir(`Ya hay un volcado de hace menos de 24 h (${FICHERO}). No se lee Firestore otra vez; con --forzar sí.`, 0);
  }
  let clave = process.env.LECTOR_CLAVE || '';
  if (!clave) {
    try { clave = execFileSync('security', ['find-generic-password', '-s', 'firebase-lector-informe', '-w'], { encoding: 'utf8' }).trim(); } catch { /* abajo */ }
  }
  if (!clave) salir('Sin clave de la cuenta lectora (LECTOR_CLAVE vacía y llavero inaccesible: ejecutar fuera del sandbox).', 2);
  const { firebaseConfig } = await import('../src/config.js');
  const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + firebaseConfig.apiKey, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: process.env.LECTOR_EMAIL || 'lector-informe@example.com', password: clave, returnSecureToken: true }),
  });
  const sesion = await r.json().catch(() => ({}));
  if (!r.ok || !sesion.idToken) salir(`Inicio de sesión rechazado (HTTP ${r.status}: ${sesion?.error?.message ?? 'sin detalle'}).`, 2);

  const base = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents/practicas-espacios/${UID}/fallos`;
  const fallos = []; let pagina = ''; let paginas = 0;
  do {
    const res = await fetch(`${base}?pageSize=300${pagina ? `&pageToken=${encodeURIComponent(pagina)}` : ''}`, { headers: { Authorization: `Bearer ${sesion.idToken}` } });
    if (res.status === 429) salir('Cuota de Firestore agotada (429): hasta las 9:00 de Madrid no hay nada que hacer. No reintentar.', 3);
    if (res.status >= 500) salir(`Error del servidor (${res.status}). No reintentar.`, 4);
    if (!res.ok) salir(`HTTP ${res.status} leyendo fallos.`, 2);
    const j = await res.json();
    for (const d of j.documents ?? []) {
      const f = datosDeDocumento(d);
      if (!f) continue;
      fallos.push({ a: createHash('sha256').update(f.alumno).digest('hex').slice(0, 10), practica: f.practica, ejercicio: f.ejercicio, t: f.t, dia: f.dia, error: f.error ?? null, tarea: f.tarea ?? null, repeticion: f.repeticion });
    }
    pagina = j.nextPageToken || ''; paginas++;
  } while (pagina);

  mkdirSync(DIR_VOLCADO, { recursive: true, mode: 0o700 }); chmodSync(DIR_VOLCADO, 0o700);
  writeFileSync(FICHERO, JSON.stringify({ version: 1, leido: new Date().toISOString(), documentos: fallos.length, fallos }), { mode: 0o600 });
  chmodSync(FICHERO, 0o600);
  console.error(`Volcado: ${fallos.length} fallos en ${paginas} página(s) → ${FICHERO}`);
}

// ---------------------------------------------------------------------------------------------------------
// 2) Cruce
// ---------------------------------------------------------------------------------------------------------

/** Filas { id, aciertos, total } de la tabla de destrezas de un informe-examenN.md. */
export function leerTablaExamen(texto) {
  const lineas = texto.split('\n');
  const filas = [];
  let cols = null;
  for (const l of lineas) {
    if (!l.startsWith('|')) { if (cols && filas.length) break; continue; }
    const celdas = l.split('|').slice(1, -1).map(c => c.trim());
    if (!cols && celdas.includes('Id') && celdas.includes('Aciertos')) { cols = { id: celdas.indexOf('Id'), ac: celdas.indexOf('Aciertos') }; continue; }
    if (!cols || /^-+$/.test(celdas[0].replace(/\s/g, '')) || celdas[0].startsWith('---')) continue;
    const m = /^(\d+)\s*\/\s*(\d+)$/.exec(celdas[cols.ac] ?? '');
    if (m) filas.push({ id: celdas[cols.id], aciertos: Number(m[1]), total: Number(m[2]) });
  }
  return filas;
}

function cruzar(unidad, volcado, umbralExamen, percentilApp) {
  const prefijo = `U${unidad}-`;
  const carpeta = join(APUNTES, CARPETAS[unidad], 'cierre');
  const examenes = new Map(); let nInformes = 0; let repaso = 0;
  for (const n of [1, 2, 3]) {
    const f = join(carpeta, `informe-examen${n}.md`);
    if (!existsSync(f)) continue;
    nInformes++;
    for (const fila of leerTablaExamen(readFileSync(f, 'utf8'))) {
      if (!fila.id.startsWith(prefijo)) { repaso++; continue; }
      const e = examenes.get(fila.id) ?? { aciertos: 0, total: 0, veces: 0 };
      e.aciertos += fila.aciertos; e.total += fila.total; e.veces++;
      examenes.set(fila.id, e);
    }
  }
  const practicasDe = id => Object.entries(DESTREZAS).filter(([, ds]) => ds.includes(id)).map(([s]) => s);
  const app = new Map(); // id → { fallos, alumnos:Set }
  for (const f of volcado.fallos) {
    for (const id of DESTREZAS[f.practica] ?? []) {
      if (!id.startsWith(prefijo)) continue;
      const a = app.get(id) ?? { fallos: 0, alumnos: new Set() };
      a.fallos++; a.alumnos.add(f.a);
      app.set(id, a);
    }
  }
  const ratio = a => (a ? a.fallos / a.alumnos.size : 0);
  const orde = [...app.values()].map(ratio).sort((x, y) => x - y);
  const corte = orde.length ? orde[Math.min(orde.length - 1, Math.ceil(orde.length * percentilApp / 100) - 1)] : Infinity;
  const ids = [...new Set([...examenes.keys(), ...app.keys()])].sort();
  const filas = ids.map(id => {
    const e = examenes.get(id); const a = app.get(id); const ps = practicasDe(id);
    const pct = e ? Math.round(100 * e.aciertos / e.total) : null;
    const fallaEx = pct !== null && pct < umbralExamen;
    const fallaApp = Boolean(a) && ratio(a) >= corte;
    const categoria = !e ? (fallaApp ? 'App, sin examen' : '')
      : fallaEx && fallaApp ? 'Los dos' : fallaEx ? 'Solo examen' : fallaApp ? 'Solo app' : '';
    return { id, e, pct, a, ps, categoria };
  });
  const orden = { 'Los dos': 0, 'Solo examen': 1, 'Solo app': 2, 'App, sin examen': 3, '': 4 };
  const mostradas = filas.filter(f => f.categoria).sort((x, y) => orden[x.categoria] - orden[y.categoria] || (x.pct ?? 101) - (y.pct ?? 101) || x.id.localeCompare(y.id));
  const salida = [`### Unidad ${unidad}`, '',
    `Informes leídos: ${nInformes}/3. Ids de repaso de otras unidades, no incluidos: ${repaso} filas. Destrezas con examen: ${examenes.size}. Con fallos en la app: ${app.size}. Corte de la app (percentil ${percentilApp}): ${corte.toFixed(1)} fallos por alumno.`, '',
    '| Destreza | Dónde falla | Examen: aciertos | Examen: % | Exámenes | App: fallos | App: alumnos | App: fallos/alumno | Prácticas |',
    '|---|---|---|---|---|---|---|---|---|'];
  for (const f of mostradas) {
    salida.push(`| ${f.id} | ${f.categoria} | ${f.e ? `${f.e.aciertos}/${f.e.total}` : '—'} | ${f.pct === null ? '—' : `${f.pct} %`} | ${f.e?.veces ?? 0} | ${f.a?.fallos ?? 0} | ${f.a?.alumnos.size ?? 0} | ${f.a ? ratio(f.a).toFixed(1) : '—'} | ${f.ps.length ? f.ps.join(', ') : 'sin práctica'} |`);
  }
  const cuenta = c => mostradas.filter(f => f.categoria === c).length;
  salida.push('', `Los dos: ${cuenta('Los dos')} · Solo examen: ${cuenta('Solo examen')} · Solo app: ${cuenta('Solo app')} · App, sin examen: ${cuenta('App, sin examen')}.`, '');
  return salida.join('\n');
}

function cruce() {
  if (!existsSync(FICHERO)) salir(`No hay volcado (${FICHERO}). Primero: node herramientas/cruce-fallos-examenes.mjs --volcar`, 2);
  const volcado = JSON.parse(readFileSync(FICHERO, 'utf8'));
  const unidades = opcion('--unidades', '2,3').split(',').map(Number);
  const umbralExamen = Number(opcion('--umbral-examen', 60));
  const percentilApp = Number(opcion('--percentil-app', 75));
  console.log(`Volcado de fallos del ${volcado.leido.slice(0, 10)} (${volcado.documentos} fallos). Falla en el examen: menos del ${umbralExamen} % de aciertos (suma de los exámenes 1-3 de la unidad). Falla en la app: fallos por alumno en el percentil ${percentilApp} o más de la unidad (fallos atribuidos por práctica, no por ejercicio; «fallos por alumno» = fallos / alumnos distintos que han fallado en las prácticas de la destreza).\n`);
  for (const u of unidades) console.log(cruzar(u, volcado, umbralExamen, percentilApp));
}

if (args.includes('--volcar')) await volcar(); else cruce();
