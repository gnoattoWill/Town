// Salvamento em 3 espaços, com versão e cópia de segurança. Não sabe nada de tela: recebe o armazém pronto.
import { EQUIPAMENTOS } from '../data/equipamentos.js';
import { MAX_NO_GRUPO, PESSOAS } from '../data/pessoas.js';
import { limparAparencia, limparEquipamento, limparNome } from './personagem.js';

// 1: só atributos do grupo. 2: nome, aparência e equipamento de cada um, reserva e baú.
export const VERSAO_DO_ARQUIVO = 2;
export const ESPACOS = [1, 2, 3];
// Trocar quando os lugares dos cristais ou inimigos mudarem: o progresso do grupo fica, e o mundo recomeça.
export const MUNDO = 1;

const ATRIBUTOS = ['level', 'xp', 'nextXp', 'hp', 'maxHp', 'mp', 'maxMp', 'atk'];
const numero = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const guardarMembro = (m) => ({
  ...Object.fromEntries(['id', 'name', ...ATRIBUTOS].map((k) => [k, m[k]])),
  aparencia: { ...m.aparencia },
  equipamento: { ...m.equipamento }
});
// Serve também para o formato 1: o que falta vem do padrão da pessoa
const abrirMembro = (m) => {
  const p = PESSOAS[m.id];
  return {
    ...m,
    name: limparNome(m.name, p.nome),
    vocacao: p.vocacao,
    aparencia: limparAparencia(m.aparencia, p.aparencia),
    equipamento: limparEquipamento(m.equipamento, p.equipamento)
  };
};
const indices = (lista) => lista.flatMap((sim, i) => (sim ? [i] : []));

export function empacotar({ grupo, reserva, bau, descobertas, cristais, mochila, coletados, vencidos, descanso, posicao, tempo, quando, bioma }) {
  return {
    versao: VERSAO_DO_ARQUIVO,
    mundo: MUNDO,
    quando,
    tempo: Math.round(tempo),
    bioma,
    grupo: grupo.map(guardarMembro),
    reserva: reserva.map(guardarMembro),
    bau: { ...bau },
    descobertas,
    cristais,
    mochila: { ...mochila },
    coletados: indices(coletados),
    vencidos: indices(vencidos),
    descanso,
    posicao: posicao.map((v) => Math.round(v * 100) / 100)
  };
}

// Devolve os dados prontos para usar, ou null se o arquivo não presta.
export function abrir(texto) {
  let d;
  try {
    d = JSON.parse(texto);
  } catch (e) {
    return null;
  }
  // Formatos antigos são convertidos aqui, um passo por versão
  if (d?.versao === 1) d = { ...d, versao: 2, reserva: [], bau: {} };
  if (!d || d.versao !== VERSAO_DO_ARQUIVO) return null;
  const membrosBons = (lista) => Array.isArray(lista) &&
    lista.every((m) => m && Object.hasOwn(PESSOAS, m.id) && PESSOAS[m.id].base && ATRIBUTOS.every((k) => numero(m[k])) && m.maxHp > 0 && m.nextXp > 0);
  const grupoBom = membrosBons(d.grupo) && d.grupo.length > 0 && d.grupo.length <= MAX_NO_GRUPO && membrosBons(d.reserva) &&
    new Set([...d.grupo, ...d.reserva].map((m) => m.id)).size === d.grupo.length + d.reserva.length;
  const listas = Array.isArray(d.coletados) && Array.isArray(d.vencidos);
  const posicaoBoa = Array.isArray(d.posicao) && d.posicao.length === 3 && d.posicao.every(Number.isFinite);
  const mochilaBoa = d.mochila && typeof d.mochila === 'object' && Object.values(d.mochila).every(numero);
  const bauBom = d.bau && typeof d.bau === 'object' && Object.values(d.bau).every(numero);
  if (!bauBom || !grupoBom || !listas || !posicaoBoa || !mochilaBoa || !numero(d.cristais) || !numero(d.tempo)) return null;
  d.grupo = d.grupo.map(abrirMembro);
  d.reserva = d.reserva.map(abrirMembro);
  d.bau = Object.fromEntries(Object.entries(d.bau).filter(([id]) => Object.hasOwn(EQUIPAMENTOS, id)));
  // Entrou depois do formato 2, sem mudar o resto: se faltar ou vier estragado, começa vazio
  const anotado = d.descobertas && typeof d.descobertas === 'object' ? Object.entries(d.descobertas) : [];
  d.descobertas = Object.fromEntries(anotado.filter(([, lista]) => Array.isArray(lista)));
  return d.mundo === MUNDO ? d : { ...d, coletados: [], vencidos: [] };
}

// guarda: algo como o localStorage. Tudo aqui aguenta um armazém que falha ou não existe.
export function criarArmazem(pegarGuarda) {
  let guarda = null;
  try {
    guarda = pegarGuarda();
    guarda.setItem('town-teste', '1');
    guarda.removeItem('town-teste');
  } catch (e) {
    guarda = null;
  }
  const chave = (espaco) => `town-jogo-${espaco}`;
  const copia = (espaco) => `town-jogo-${espaco}-copia`;
  const pegar = (k) => {
    try {
      return guarda ? guarda.getItem(k) : null;
    } catch (e) {
      return null;
    }
  };
  return {
    funciona: guarda !== null,
    // { situacao: 'vazio' | 'bom' | 'copia' | 'estragado', dados }
    ler(espaco) {
      const atual = pegar(chave(espaco));
      const anterior = pegar(copia(espaco));
      if (atual === null && anterior === null) return { situacao: 'vazio', dados: null };
      const dados = atual && abrir(atual);
      if (dados) return { situacao: 'bom', dados };
      const reserva = anterior && abrir(anterior);
      return reserva ? { situacao: 'copia', dados: reserva } : { situacao: 'estragado', dados: null };
    },
    // O salvamento anterior só vira cópia se estiver bom. Devolve se deu certo.
    gravar(espaco, dados) {
      if (!guarda) return false;
      try {
        const atual = pegar(chave(espaco));
        if (atual && abrir(atual)) guarda.setItem(copia(espaco), atual);
        guarda.setItem(chave(espaco), JSON.stringify(dados));
        return true;
      } catch (e) {
        return false;
      }
    },
    apagar(espaco) {
      try {
        guarda?.removeItem(chave(espaco));
        guarda?.removeItem(copia(espaco));
      } catch (e) { /* sem armazém, nada a apagar */ }
    }
  };
}
