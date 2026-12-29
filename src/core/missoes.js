// Regras das guildas e missões. Não usa Three.js nem DOM.
// estado: { guildas: [ids], ativas: { idDaMissao: contagem }, feitas: [ids] }
// mundo: { achados: [ids], magias: quantas magias diferentes o grupo sabe }
import { GUILDAS, POSTOS, POSTO_DA_VANTAGEM } from '../data/guildas.js';
import { MAX_POR_ITEM } from '../data/itens.js';
import { MISSOES } from '../data/missoes.js';

export const criarMissoes = () => ({ guildas: [], ativas: {}, feitas: [] });
export const missao = (id) => MISSOES.find((m) => m.id === id);
export const missoesDe = (dono) => MISSOES.filter((m) => m.dono === dono);

// Uma por vez: a primeira que ainda não foi entregue. null se acabaram.
export const missaoDaVez = (estado, dono) => missoesDe(dono).find((m) => !estado.feitas.includes(m.id)) ?? null;

export function entrarNaGuilda(estado, guilda) {
  if (!Object.hasOwn(GUILDAS, guilda) || estado.guildas.includes(guilda)) return false;
  estado.guildas.push(guilda);
  return true;
}
export const postoNaGuilda = (estado, guilda) => missoesDe(guilda).filter((m) => estado.feitas.includes(m.id)).length;
export const nomeDoPosto = (posto) => POSTOS[Math.min(posto, POSTOS.length - 1)];

// Quanto vale, em porcento, a vantagem desse tipo: 'loja' | 'magia' | 'ouro'
export function vantagem(estado, tipo) {
  const [id, g] = Object.entries(GUILDAS).find(([, g]) => g.vantagem.tipo === tipo);
  return estado.guildas.includes(id) && postoNaGuilda(estado, id) >= POSTO_DA_VANTAGEM ? g.vantagem.porcento : 0;
}

// Quanto já foi feito, nunca mais que o total
export function andamento(estado, m, mundo) {
  const { tipo, alvo, alvos, total } = m.objetivo;
  const tem =
    tipo === 'visitar' ? alvos.filter((a) => mundo.achados.includes(a)).length
    : tipo === 'bau' ? Number(mundo.achados.includes(alvo))
    : tipo === 'baus' ? mundo.achados.filter((a) => a.startsWith('bau-')).length
    : tipo === 'magias' ? mundo.magias
    : estado.ativas[m.id] ?? 0;
  return Math.min(total, tem);
}

// 'fechada' (falta entrar na guilda) | 'nova' | 'andando' | 'pronta' | 'feita'
export function situacao(estado, m, mundo) {
  if (estado.feitas.includes(m.id)) return 'feita';
  if (!Object.hasOwn(estado.ativas, m.id)) return Object.hasOwn(GUILDAS, m.dono) && !estado.guildas.includes(m.dono) ? 'fechada' : 'nova';
  return andamento(estado, m, mundo) >= m.objetivo.total ? 'pronta' : 'andando';
}

export function aceitar(estado, id) {
  const m = missao(id);
  if (!m || missaoDaVez(estado, m.dono) !== m || situacao(estado, m, { achados: [], magias: 0 }) !== 'nova') return false;
  estado.ativas[id] = 0;
  return true;
}

// Conta o que acabou de acontecer. alvos: nomes que servem, como o inimigo e o bioma dele
export function registrar(estado, tipo, alvos = []) {
  for (const id of Object.keys(estado.ativas)) {
    const { objetivo } = missao(id);
    if (objetivo.tipo === tipo && (!objetivo.alvo || alvos.includes(objetivo.alvo))) {
      estado.ativas[id] = Math.min(objetivo.total, estado.ativas[id] + 1);
    }
  }
}

// Põe os itens na mochila e devolve o ouro, ou null se não está pronta
export function entregar(estado, id, mundo, mochila) {
  const m = missao(id);
  if (!m || situacao(estado, m, mundo) !== 'pronta') return null;
  delete estado.ativas[id];
  estado.feitas.push(id);
  for (const i of m.premio.itens) mochila[i] = Math.min(MAX_POR_ITEM, (mochila[i] ?? 0) + 1);
  return m.premio.ouro;
}

// Do arquivo salvo: só o que existe. Faltando ou estragado, começa vazio.
export function limparMissoes(d) {
  const lista = (l, existe) => [...new Set(Array.isArray(l) ? l : [])].filter(existe);
  const feitas = lista(d?.feitas, missao);
  const ativas = d?.ativas && typeof d.ativas === 'object' ? Object.entries(d.ativas) : [];
  return {
    guildas: lista(d?.guildas, (g) => Object.hasOwn(GUILDAS, g)),
    ativas: Object.fromEntries(ativas.filter(([id, n]) => missao(id) && !feitas.includes(id) && Number.isInteger(n) && n >= 0)),
    feitas
  };
}
