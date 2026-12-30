import { TIPOS, crearRng } from '/Users/salasgar/Documents/git/Ejercicios-interactivos/src/ejercicios/index.js';
const t=TIPOS.ecuaciones_segundo_grado; const seen=new Set(); let n=0, dup=0;
for(let s=1;s<=20000;s++){const q=t.generar(crearRng(s)); n++;
 const sets=q.opciones.map(o=>(o.tex.match(/-?\d+/g)||[]).map(Number).sort((a,b)=>a-b).join('|')+(/pm/.test(o.tex)?'pm':''));
 if(new Set(sets).size<4){dup++; if(dup<6) console.log(q.enunciado,'=>',q.opciones.map(o=>o.tex+(o.correcta?'*':'')).join(' ; '));}
 const k=q.enunciado; seen.add(k);}
console.log(n,dup,seen.size);
// variedad por forma
const f={}; for(let s=1;s<=3000;s++){const q=t.generar(crearRng(s)); const k=/x\^\{2\} [+-] \d+ = 0|^\d*x\^\{2\} [+-] \d+ = 0/.test(q.enunciado)?'bicuad':/x = 0|x = 0$/.test(q.enunciado)?'?':'otra'; }
