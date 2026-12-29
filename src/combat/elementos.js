// Regras puras dos elementos: afinidade de cada alvo e o que ela faz com o dano.
import { AFINIDADES } from '../data/elementos.js';
import { EQUIPAMENTOS } from '../data/equipamentos.js';
import { PESSOAS } from '../data/pessoas.js';

export const afinidadeDoInimigo = (tipo, elemento) => tipo.afinidades[elemento] ?? 'normal';

// Roupa que resiste a um elemento vale mais que a fraqueza da pessoa.
export function afinidadeDaPessoa(m, elemento) {
  const protegida = Object.values(m.equipamento).some((id) => EQUIPAMENTOS[id]?.resiste === elemento);
  return protegida ? 'resiste' : PESSOAS[m.id].afinidades[elemento] ?? 'normal';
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
