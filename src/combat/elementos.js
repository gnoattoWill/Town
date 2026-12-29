// Regras puras dos elementos: afinidade de cada alvo e o que ela faz com o dano.
import { AFINIDADES, ELEMENTOS, RESISTENCIA } from '../data/elementos.js';
import { EQUIPAMENTOS } from '../data/equipamentos.js';
import { PESSOAS } from '../data/pessoas.js';

export const afinidadeDoInimigo = (tipo, elemento) => tipo.afinidades[elemento] ?? 'normal';

// Resistência da pessoa a um elemento, em %: a dela mais a de cada peça. Negativa é fraqueza.
export function resistencia(m, elemento) {
  const pecas = Object.values(m.equipamento).reduce((s, id) => s + (EQUIPAMENTOS[id]?.res?.[elemento] ?? 0), 0);
  const total = (PESSOAS[m.id].resistencias[elemento] ?? 0) + pecas;
  return Math.max(-RESISTENCIA.maxima, Math.min(RESISTENCIA.maxima, total));
}

// Só o nome, para o aviso na tela. O dano usa o número exato.
export function afinidadeDaPessoa(m, elemento) {
  const r = resistencia(m, elemento);
  return r >= RESISTENCIA.marca ? 'resiste' : r <= -RESISTENCIA.marca ? 'fraco' : 'normal';
}

export const danoNaPessoa = (dano, m, elemento) => Math.max(1, Math.round(dano * (1 - resistencia(m, elemento) / 100)));

// Quanto cada resistência mudaria ao usar a peça: { elemento: diferença }, só o que muda.
export function compararResistencias(m, id) {
  const novo = { ...m, equipamento: { ...m.equipamento, [EQUIPAMENTOS[id].lugar]: id } };
  return Object.fromEntries(Object.keys(ELEMENTOS).map((e) => [e, resistencia(novo, e) - resistencia(m, e)]).filter(([, d]) => d));
}

export const elementoDaArma = (m) => EQUIPAMENTOS[m.equipamento.arma].elemento ?? 'fisico';

// Devolve quanto o alvo perde, quanto ganha e quanto volta para quem atacou.
export function resolverGolpe(dano, afinidade) {
  const valor = afinidade === 'anula' ? 0 : Math.max(1, Math.round(dano * AFINIDADES[afinidade].vezes));
  return {
    dano: afinidade === 'absorve' || afinidade === 'reflete' ? 0 : valor,
    cura: afinidade === 'absorve' ? valor : 0,
    volta: afinidade === 'reflete' ? valor : 0
  };
}

// Acertar a fraqueza dá mais um turno a quem atacou, uma vez por rodada.
export const ganhaTurno = (afinidade, jaGanhou) => afinidade === 'fraco' && !jaGanhou;

// O que o jogador já descobriu: { nome do inimigo: [elementos] }. Devolve true se é novidade.
export function anotarDescoberta(descobertas, nome, elemento) {
  const lista = (descobertas[nome] ??= []);
  if (lista.includes(elemento)) return false;
  lista.push(elemento);
  return true;
}
