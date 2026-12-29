// Regras puras de pessoas: criar, vestir, comprar e recrutar. Não usa Three.js nem DOM.
import { comDesconto } from './precos.js';
import { APARENCIA, MAX_DO_NOME } from '../data/aparencia.js';
import { EQUIPAMENTOS, LUGARES } from '../data/equipamentos.js';
import { ITENS, MAX_POR_ITEM } from '../data/itens.js';
import { MAX_NO_GRUPO, PESSOAS } from '../data/pessoas.js';
import { GANHO_POR_NIVEL, ganharXp } from '../combat/regras.js';

const somar = (equipamento, atributo) =>
  Object.keys(LUGARES).reduce((s, lugar) => s + (EQUIPAMENTOS[equipamento[lugar]]?.[atributo] ?? 0), 0);

// Vida, MP e ATQ saem sempre da mesma conta: base da pessoa + nível + equipamento.
export function recalcular(m) {
  const { base } = PESSOAS[m.id];
  m.maxHp = base.hp + GANHO_POR_NIVEL.hp * (m.level - 1) + somar(m.equipamento, 'vida');
  m.maxMp = base.mp + GANHO_POR_NIVEL.mp * (m.level - 1) + somar(m.equipamento, 'mp');
  m.atk = base.atk + GANHO_POR_NIVEL.atk * (m.level - 1) + somar(m.equipamento, 'atk');
  m.hp = Math.min(m.hp, m.maxHp);
  m.mp = Math.min(m.mp, m.maxMp);
  return m;
}

export function criarMembro(id, nivel = 1) {
  const p = PESSOAS[id];
  const m = {
    id, name: p.nome, vocacao: p.vocacao, level: 1, xp: 0, nextXp: 35, hp: Infinity, mp: Infinity,
    aparencia: { ...p.aparencia }, equipamento: { ...p.equipamento }, mochila: { ...p.mochila }, magias: [...(p.magias ?? [])]
  };
  recalcular(m);
  while (m.level < nivel) ganharXp(m, m.nextXp);
  return m;
}

// Troca o que está no lugar pelo que está na mochila da própria pessoa. id null tira, menos a arma: ninguém luta de mãos vazias.
export function equipar(m, lugar, id) {
  const { mochila } = m;
  const antigo = m.equipamento[lugar];
  if (id === antigo) return false;
  if (id === null ? lugar === 'arma' : EQUIPAMENTOS[id]?.lugar !== lugar || !mochila[id]) return false;
  if (id) mochila[id]--;
  if (antigo) mochila[antigo] = (mochila[antigo] ?? 0) + 1;
  m.equipamento[lugar] = id;
  recalcular(m);
  return true;
}

// Quanto cada atributo mudaria ao usar a peça, sem mexer em ninguém.
export function compararPeca(m, id) {
  const { lugar } = EQUIPAMENTOS[id];
  const novo = recalcular({ ...m, equipamento: { ...m.equipamento, [lugar]: id } });
  return { atk: novo.atk - m.atk, vida: novo.maxHp - m.maxHp, mp: novo.maxMp - m.maxMp };
}

// Vai para a mochila de quem compra. Devolve quanto ouro sobra, ou null se não dá.
export function comprar(mochila, ouro, id, desconto = 0) {
  if (!EQUIPAMENTOS[id]?.preco) return null;
  const preco = comDesconto(EQUIPAMENTOS[id].preco, desconto);
  if ( ouro < preco || (mochila[id] ?? 0) >= MAX_POR_ITEM) return null;
  mochila[id] = (mochila[id] ?? 0) + 1;
  return ouro - preco;
}

// Quem entra chega no nível do primeiro do grupo. Grupo cheio: espera no acampamento.
// Devolve quanto ouro sobra, ou null se não dá.
export function recrutar(grupo, reserva, ouro, id) {
  const custo = PESSOAS[id]?.custo;
  if (!custo || ouro < custo || [...grupo, ...reserva].some((m) => m.id === id)) return null;
  (grupo.length < MAX_NO_GRUPO ? grupo : reserva).push(criarMembro(id, grupo[0].level));
  return ouro - custo;
}

// Passa alguém do grupo para o acampamento, ou o contrário. O primeiro do grupo nunca sai.
export function trocarDeLugar(grupo, reserva, id) {
  const i = grupo.findIndex((m) => m.id === id);
  if (i > 0) {
    reserva.push(...grupo.splice(i, 1));
    return true;
  }
  const j = reserva.findIndex((m) => m.id === id);
  if (j < 0 || grupo.length >= MAX_NO_GRUPO) return false;
  grupo.push(...reserva.splice(j, 1));
  return true;
}

// O nome vai para a página: só letras, números e pouca coisa mais.
export function limparNome(texto, padrao) {
  const limpo = String(texto ?? '').replace(/[^\p{L}\p{N} .-]/gu, '').replace(/\s+/g, ' ').trim();
  return [...limpo].slice(0, MAX_DO_NOME).join('').trim() || padrao;
}

// Escolha que não existe (mais) volta ao padrão da pessoa.
export function limparAparencia(escolhas, padrao) {
  const vale = (k, v) => APARENCIA[k].cores?.includes(v) || Object.hasOwn(APARENCIA[k].formas ?? {}, v);
  return Object.fromEntries(Object.keys(APARENCIA).map((k) => [k, vale(k, escolhas?.[k]) ? escolhas[k] : padrao[k]]));
}

export function limparEquipamento(escolhas, padrao) {
  const serve = (lugar, id) => (id === null ? lugar !== 'arma' : Object.hasOwn(EQUIPAMENTOS, id ?? '') && EQUIPAMENTOS[id].lugar === lugar);
  return Object.fromEntries(Object.keys(LUGARES).map((l) => [l, serve(l, escolhas?.[l]) ? escolhas[l] : padrao[l]]));
}

// Só o que existe, em quantidade inteira e dentro do limite.
export function limparMochila(mochila) {
  const existe = (id) => Object.hasOwn(ITENS, id) || Object.hasOwn(EQUIPAMENTOS, id);
  return Object.fromEntries(Object.entries(mochila ?? {})
    .filter(([id, n]) => existe(id) && Number.isInteger(n) && n > 0)
    .map(([id, n]) => [id, Math.min(n, MAX_POR_ITEM)]));
}
