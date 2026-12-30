import { TIPOS, crearRng } from '/Users/salasgar/Documents/git/Ejercicios-interactivos/src/ejercicios/index.js';
const v=t=>{const m=String(t).match(/^(\d+)\^\{(-?\d+)\}$/); if(m) return Number(m[1])**Number(m[2]); const n=String(t).match(/^-?\d+$/); return n?Number(t):null;};
const malos=[]; const dist=new Set();
for(const id of ['potencias']){ for(let s=1;s<=3000;s++){const q=TIPOS[id].generar(crearRng(s)); const c=q.opciones.find(o=>o.correcta); const vc=v(c.tex);
 for(const o of q.opciones){ if(o.correcta) continue; if(vc!=null && v(o.tex)===vc) malos.push('['+o.tex+'='+v(o.tex)+' vs '+c.tex+'='+vc+'] '+q.enunciado+' => '+q.opciones.map(x=>x.tex+(x.correcta?'*':'')).join(' ; '));}
 dist.add(q.texto.clave+'|'+q.enunciado.slice(0,0));}}
console.log('distractor igual a la correcta (valor):', malos.length); malos.slice(0,10).forEach(x=>console.log(' ',x));
// ejemplos por forma
const ej={}; for(let s=1;s<=400;s++){const q=TIPOS.potencias.generar(crearRng(s)); const k=q.texto.clave+'/'+(q.enunciado.match(/\^|\\cdot|\\div|frac|\(/g)||[]).join('').slice(0,6); if(!ej[k]) ej[k]=q.enunciado+' => '+q.opciones.map(x=>x.tex+(x.correcta?'*':'')).join(' ; ');}
Object.values(ej).slice(0,14).forEach(x=>console.log(' ',x));
let mx=0; for(let s=1;s<=3000;s++){const q=TIPOS.potencias.generar(crearRng(s)); for(const o of q.opciones){const x=v(o.tex); if(x!=null&&q.texto.clave==='calcula') mx=Math.max(mx,Math.abs(x));}} console.log('máx valor en calcula', mx);
