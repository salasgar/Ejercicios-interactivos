// Familia «Léelo en inglés» (leelo3 a leelo8; la de la U2 no explica distractores): el porqué de cada
// distractor va igual en todas (tarea 289 de PU2). (1) En segunda persona, «has leído…» / «you read…»,
// nunca en tercera sin sujeto («: ha leído otro número», «: read a different number»). (2) Sin los ejemplos
// fijos de los nombres de error, que no son los del ítem («3x − 2 no es 2 − 3x»). (3) En «¿Qué pide?» de
// leelo4, el dinero de un alumno hasta 300 € y lo gastado hasta 250 €, como en `fraccion-de`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crearRng } from '../practicas/_comun/rng.js';
import * as L4 from '../practicas/leelo4/logica.js';

const N = 2500;
const SESION = k => ({ fecha: '2027-06-30', idioma: k % 2 ? 'en' : 'es', aciertos: k % 10, fallos: 0, puntos: 0, vidas: 5, anterior: null });
const FAMILIA = {
  leelo3: ['generarEnteros', 'generarOperaciones', 'generarPotencias', 'generarPalabras'],
  leelo4: ['generarLectura', 'generarQuePide'],
  leelo5: ['generarPalabra', 'generarLeelo', 'generarConsigna', 'generarCompleta'],
  leelo6: ['generarPalabra', 'generarLeelo', 'generarConsigna', 'generarCompleta'],
  leelo7: ['generarPalabra', 'generarLeelo', 'generarConsigna', 'generarCompleta'],
  leelo8: ['generarPalabra', 'generarLeelo', 'generarConsigna', 'generarCompleta'],
};
const plano = h => h.replace(/<svg[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, '');

/** Todos los nombres de error de una práctica: los suyos y los ERRORES_TIPICOS que importa de `_comun`. */
async function nombres(slug, m) {
  const ids = new Set();
  for (const k of Object.keys(m)) if (k.startsWith('ERRORES')) Object.keys(m[k]).forEach(id => ids.add(id));
  const fuente = readFileSync(new URL(`../practicas/${slug}/logica.js`, import.meta.url), 'utf8');
  for (const [, de] of fuente.matchAll(/import \{[^}]*\bERRORES_TIPICOS\b[^}]*\} from '([^']+)'/g)) {
    const c = await import(new URL(`../practicas/${slug}/${de}`, import.meta.url));
    Object.keys(c.ERRORES_TIPICOS).forEach(id => ids.add(id));
  }
  return [...ids].map(id => [id, m.nombreDe(id)]).filter(([, n]) => n);
}

/** Los paréntesis de un nombre que son ejemplos fijos: con números («(3x + 2 no es 5x)») o listas («(left y right…)»). */
const ejemplosFijos = n => [n.es, n.en].flatMap(t => [...t.matchAll(/\([^()]*\)/g)].map(x => x[0]))
  .filter(p => (/\d/.test(p) && / /.test(p)) || /…\)$/.test(p));

const TERCERA_ES = /(?:^|[:.;] )(?:[Hh]a|[Ss]e ha) \p{L}+(?:ado|ido|ído|to|cho|sto)\b/u;

for (const [slug, generadores] of Object.entries(FAMILIA)) {
  test(`${slug}: el porqué de cada distractor, en segunda persona y sin ejemplos fijos`, async () => {
    const m = await import(`../practicas/${slug}/logica.js`);
    const catalogo = await nombres(slug, m);
    // Primeras palabras de los nombres en inglés («read», «mixed», «swapped»…): tras «: », solo con «you» delante.
    const verbosEn = new Set(catalogo.map(([, n]) => n.en.split(/\s+/)[0].toLowerCase()));
    const fijos = [...new Set(catalogo.flatMap(([, n]) => ejemplosFijos(n)))];
    let conNombre = 0;
    for (const g of generadores) {
      const rng = crearRng(289);
      for (let k = 0; k < N; k++) {
        const it = m[g](rng, SESION(k));
        for (const o of it.opciones.filter(x => !x.correcta && x.por_que)) {
          const es = plano(o.por_que.es), en = plano(o.por_que.en);
          assert.doesNotMatch(es, TERCERA_ES, `${slug} ${it.plantilla}: «${es}»`);
          for (const [, palabra] of en.matchAll(/: (\w+)/g)) assert.ok(!verbosEn.has(palabra), `${slug} ${it.plantilla}: “${en}”`);
          for (const f of fijos) assert.ok(!es.includes(f) && !en.includes(f), `${slug} ${it.plantilla}: ejemplo fijo ${f} en «${es}» / “${en}”`);
          if (/: (te )?has \p{L}/u.test(es)) { conNombre++; assert.match(en, /: you \w/, `${slug}: «${es}» / “${en}”`); }
        }
      }
    }
    // leelo7 y leelo8 explican cada distractor sin nombrar el error; leelo3 a leelo6, con él.
    if (['leelo3', 'leelo4', 'leelo5', 'leelo6'].includes(slug)) assert.ok(conNombre > 100, `${slug}: ${conNombre} porqués con el error nombrado`);
  });
}

test('enSegunda: «Has…» / «Te has…» y «You…» para todo error de leelo3 a leelo6', async () => {
  for (const slug of ['leelo3', 'leelo4', 'leelo5', 'leelo6']) {
    const m = await import(`../practicas/${slug}/logica.js`);
    for (const [id, n] of await nombres(slug, m)) {
      if (!/^(Ha|Se ha) /.test(n.es)) continue; // los de `_comun` que no empiezan así no salen en ninguna «Léelo»
      const s = m.enSegunda(id);
      assert.match(s.es, /^(Has|Te has) /, `${slug} ${id}`);
      assert.match(s.en, /^You [a-z]/, `${slug} ${id}`);
    }
  }
});

test('leelo4, dictado: el error dicho al alumno, en segunda persona y sin ejemplos fijos', () => {
  const rng = crearRng(2891);
  const vistos = new Set();
  for (let k = 0; k < 3000; k++) {
    const it = L4.generarDictado(rng);
    // Lo que puede escribir mal: la operación, el orden, una fracción invertida o cualquier otra.
    const [a, b, c] = [it.a, it.b, it.c].map(([n, d]) => L4.leerCampo(`${n}/${d}`));
    const otra = L4.leerCampo('1/7');
    for (const escrito of [{ a, b, c, op: it.op === '+' ? '-' : '+' }, { a: b, b: a, c, op: it.op }, { a, b, c: otra, op: it.op }]) {
      const { acierto, error } = L4.corregirDictado(it, escrito);
      if (acierto) continue;
      vistos.add(error);
      const s = L4.enSegunda(error);
      assert.match(s.es, /^(Has|Te has) /, error);
      assert.match(s.en, /^You [a-z]/, error);
      for (const f of ejemplosFijos(L4.nombreDe(error))) assert.ok(!s.es.includes(f) && !s.en.includes(f), `${error}: ${f}`);
    }
  }
  assert.ok(vistos.has('operacion-confundida') && vistos.has('fraccion-mal-escrita'), [...vistos].join(', '));
});

test('leelo4, emparejar: los contrarios, con SUS dos palabras y no con la lista fija del nombre', () => {
  const rng = crearRng(2892);
  let vistos = 0;
  for (let k = 0; k < 2000; k++) {
    const it = L4.generarEmparejar(rng);
    const pares = Object.fromEntries(it.en.map(id => [id, id]));
    // Cambia un término por su contrario cuando el contrario está en el ítem (si no, un fallo cualquiera).
    const conContrario = it.en.find(id => it.en.includes(L4.terminoDe(id).contrario));
    if (conContrario) { const c = L4.terminoDe(conContrario).contrario; pares[conContrario] = c; pares[c] = conContrario; }
    else { const [x, y] = it.en; pares[x] = y; pares[y] = x; }
    const { fallos } = L4.corregirEmparejar(it, pares);
    const p = L4.porQueContrarios(fallos);
    if (!conContrario) { assert.equal(p, null); continue; }
    vistos++;
    const a = L4.terminoDe(conContrario).en, b = L4.terminoDe(L4.terminoDe(conContrario).contrario).en;
    assert.equal(p.es, `Has confundido dos palabras contrarias: «${a}» y «${b}».`);
    assert.equal(p.en, `You mixed up two opposite words: “${a}” and “${b}”.`);
  }
  assert.ok(vistos > 50, `${vistos} ítems con un par de contrarios`);
});

test('leelo4, «¿Qué pide?»: el dinero, hasta 300 €, y lo gastado, hasta 250 € (como en fraccion-de)', () => {
  assert.equal(L4.COTAS.dinero.max, 300);
  assert.equal(L4.COTAS.dinero.gastoMax, 250);
  const rng = crearRng(2893);
  let n = 0, mayor = 0;
  for (let k = 0; k < 20000; k++) {
    const it = L4.generarQuePide(rng);
    if (it.plantilla !== 'queda') continue;
    n++;
    const t = plano(it.notacion);
    const dinero = Number(t.match(/has (\d+) euros/)[1]);
    const gastado = Number(plano(it.solucion.es).match(/(\d+) € − (\d+) € = (\d+) €/)[2]);
    assert.ok(dinero >= 20 && dinero <= 300, t);
    assert.ok(gastado >= 1 && gastado <= 250, `${t} (gasta ${gastado} €)`);
    mayor = Math.max(mayor, gastado);
  }
  assert.ok(n > 2000 && mayor > 200, `${n} ítems, el mayor gasto ${mayor} €`);
});
