// Ortografía: los verbos (id 99; esqueleto de la tarea 245, ejercicios de la tarea 246, 2026-12-01).
// Los siete ejercicios, en orden de dificultad, cada uno con tres niveles (../_comun/nivel.js)
// y las piezas de ../_comun/ortografia.js:
//
//   1. ¿-bir o -vir?          la palabra con un hueco y los botones b / v
//   2. -aba, iba, tuve        la forma verbal con hueco, en una frase; b / v
//   3. g o j en los verbos    igual, con g / j
//   4. La letra que cambia    frase con hueco y dos o tres formas (busqué / buscé)
//   5. La tilde de los verbos frase con hueco y la forma con tilde y sin ella
//   6. ¿Cuál es la forma?     frase con hueco y cuatro formas (cogiste, cogistes, cojiste, cojistes)
//   7. Escribe el verbo       frase con hueco: el alumno teclea la forma (anduve)
//
// Los bancos, las reglas y las explicaciones están en logica.js; los textos, en textos.js.
// El contrato de la base, en docs/practicas-ortografia.md, §3.

import { arrancar } from '../_comun/base.js';
import { montarHueco, montarEscribir, TXO } from '../_comun/ortografia.js';
import { etiquetaNivel } from '../_comun/nivel.js';
import { TX } from './textos.js';
import {
  BIR, FORMAS_BV, FORMAS_GJ, LETRA, TILDE, FORMA, ESCRIBE, generadorDe, partesForma, partesFrase,
  explicacionBir, idErrorBir, ayudaBir, explicacionForma, idErrorForma, ayudaForma,
  explicacionLetra, idErrorMala, ayudaLetra, explicacionTilde, idErrorTilde, ayudaTilde,
  explicacionFormaCuatro, ayudaFormaCuatro, explicacionEscribe, idErrorEscribe, ayudaEscribe,
} from './logica.js';

// Ejercicios 1-3: la palabra (o la frase) con el hueco de una letra.
const montarLetra = (banco, explicar, idError) => (contenedor, item, api) => {
  const it = banco[item.i];
  const { antes, despues } = partesForma(it);
  montarHueco(contenedor, api, {
    antes, despues, opciones: item.orden, buena: it.buena, instruccion: TX.queLetra,
    etiqueta: etiquetaNivel(item.nivel, api.esc),
    explicacion: () => explicar(it),
    idError: puesta => idError(it, puesta),
    espera: 3200,
  });
};

// Ejercicios 4-6: la frase con el hueco de una forma entera.
const montarFrase = (banco, explicar, idError, instruccion) => (contenedor, item, api) => {
  const it = banco[item.i];
  const { antes, despues } = partesFrase(it.frase);
  montarHueco(contenedor, api, {
    antes, despues, opciones: item.orden, buena: it.buena, instruccion,
    etiqueta: etiquetaNivel(item.nivel, api.esc),
    explicacion: puesta => explicar(it, puesta),
    idError: puesta => idError(it, puesta),
    espera: 3600,
  });
};

// Ejercicio 7: teclear la forma.
function montarVerbo(contenedor, item, api) {
  const it = ESCRIBE[item.i];
  const { antes, despues } = partesFrase(it.frase);
  montarEscribir(contenedor, api, {
    antes, despues, pista: it.pista, buena: it.buena, validas: it.validas,
    etiqueta: etiquetaNivel(item.nivel, api.esc),
    explicacion: () => explicacionEscribe(it),
    idError: escrito => idErrorEscribe(it, escrito),
    espera: 3600,
  });
}

const ejercicio = (tx, banco, montar, ayuda) => ({
  nombre: tx.nombre,
  detalle: tx.detalle,
  introduccion: tx.introduccion,
  generar: generadorDe(banco),
  clave: item => String(item.i),
  explicacion: item => ayuda(banco[item.i]),
  montar,
});

arrancar({
  slug: 'ortografia-verbos',
  idioma: 'es',
  ejercicios: [
    ejercicio(TX.bir, BIR, montarLetra(BIR, explicacionBir, idErrorBir), ayudaBir),
    ejercicio(TX.formasBV, FORMAS_BV, montarLetra(FORMAS_BV, explicacionForma, idErrorForma), ayudaForma),
    ejercicio(TX.formasGJ, FORMAS_GJ, montarLetra(FORMAS_GJ, explicacionForma, idErrorForma), ayudaForma),
    ejercicio(TX.letra, LETRA, montarFrase(LETRA, explicacionLetra, idErrorMala, TXO.hueco), ayudaLetra),
    ejercicio(TX.tilde, TILDE, montarFrase(TILDE, explicacionTilde, idErrorTilde, TXO.hueco), ayudaTilde),
    ejercicio(TX.forma, FORMA, montarFrase(FORMA, explicacionFormaCuatro, idErrorMala, TX.queForma), ayudaFormaCuatro),
    ejercicio(TX.escribe, ESCRIBE, montarVerbo, ayudaEscribe),
  ],
});
