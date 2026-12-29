// Todas as pessoas do jogo, no mesmo formato: grupo inicial, quem dá para recrutar e NPCs.
// vocacao, base, resistencias (em %) e equipamento só importam para quem luta. mochila: o que a pessoa já traz.

// habilidades: de src/data/habilidades.js
export const VOCACOES = {
  guerreiro: { nome: 'Combate', habilidades: ['feroz', 'lamina'] },
  mago: { nome: 'Magia', habilidades: ['fagulha', 'geada', 'raio', 'curar'] },
  ladino: { nome: 'Astúcia', habilidades: ['punhalada', 'rajada', 'sombra'] },
  curandeiro: { nome: 'Cura', habilidades: ['clarao', 'brisa', 'curarMais'] }
};

const olhar = (pele, cabelo, corDoCabelo, rosto, corpo, corDaRoupa, costas, corDoDetalhe) =>
  ({ pele, cabelo, corDoCabelo, rosto, corpo, corDaRoupa, costas, corDoDetalhe, chapeu: 'mostrar' });
const veste = (arma, cabeca = null, corpo = null, bracos = null, pernas = null) => ({ arma, cabeca, corpo, bracos, pernas });

export const PESSOAS = {
  hero: {
    nome: 'Herói', vocacao: 'guerreiro', base: { hp: 100, mp: 30, atk: 22 }, resistencias: { raio: -30, fogo: 30 }, equipamento: veste('espada', 'elmo'), mochila: { erva: 2, pena: 1 },
    aparencia: olhar('#fde68a', 'curto', '#78350f', 'nada', 'calca', '#3b82f6', 'capa', '#dc2626')
  },
  mage: {
    nome: 'Maga', vocacao: 'mago', base: { hp: 80, mp: 45, atk: 14 }, resistencias: { trevas: -30, gelo: 30 }, equipamento: veste('cajado', 'chapeu'), mochila: { erva: 1, gota: 2 },
    aparencia: olhar('#fde68a', 'longo', '#a21caf', 'nada', 'tunica', '#7e22ce', 'nada', '#7e22ce')
  },

  // Dá para recrutar no acampamento. custo em cristais
  bento: {
    nome: 'Bento', vocacao: 'guerreiro', custo: 8, texto: 'Aguenta muito e bate firme.',
    base: { hp: 120, mp: 20, atk: 20 }, resistencias: { gelo: -30, fisico: 20 }, equipamento: veste('espada'),
    aparencia: olhar('#8a5230', 'careca', '#1f2937', 'barba', 'calca', '#15803d', 'nada', '#f59e0b')
  },
  teo: {
    nome: 'Téo', vocacao: 'ladino', custo: 14, texto: 'Pouca vida, golpe muito forte.',
    base: { hp: 75, mp: 35, atk: 24 }, resistencias: { fogo: -30, trevas: 30 }, equipamento: veste('adaga'),
    aparencia: olhar('#fcd9b6', 'moicano', '#dc2626', 'tapaOlho', 'calca', '#334155', 'capa', '#0f766e')
  },
  iara: {
    nome: 'Iara', vocacao: 'curandeiro', custo: 18, texto: 'A cura mais forte do grupo.',
    base: { hp: 85, mp: 50, atk: 13 }, resistencias: { fogo: -30, trevas: 30 }, equipamento: veste('cajado'),
    aparencia: olhar('#b97a4b', 'longo', '#1f2937', 'nada', 'tunica', '#e2e8f0', 'nada', '#0f766e')
  },
  nina: {
    nome: 'Nina', vocacao: 'mago', custo: 24, texto: 'Raio forte e bastante MP.',
    base: { hp: 70, mp: 55, atk: 17 }, resistencias: { gelo: -30, raio: 30 }, equipamento: veste('cajado'),
    aparencia: olhar('#5b3420', 'coque', '#fbbf24', 'oculos', 'tunica', '#db2777', 'nada', '#f59e0b')
  },

  // NPCs
  rosa: {
    nome: 'Rosa', funcao: 'recrutar', equipamento: veste(null, 'bandana'),
    aparencia: olhar('#e0a878', 'longo', '#b45309', 'nada', 'tunica', '#dc2626', 'bolsa', '#f59e0b')
  },
  tiao: {
    nome: 'Tião', funcao: 'loja', equipamento: veste('martelo', null, 'couro', 'luvasDeCouro', 'botasDeCouro'),
    aparencia: olhar('#b97a4b', 'curto', '#e2e8f0', 'barba', 'calca', '#334155', 'nada', '#78350f')
  }
};

export const GRUPO_INICIAL = ['hero', 'mage'];
export const RECRUTAVEIS = Object.keys(PESSOAS).filter((id) => PESSOAS[id].custo);
export const MAX_NO_GRUPO = 3;

// Onde cada um fica no acampamento, em volta da fogueira. Quem está no grupo não aparece aqui.
export const LUGARES_NO_ACAMPAMENTO = {
  rosa: [-2.6, -5.2],
  tiao: [8.6, -5],
  bento: [-0.4, -9.2],
  teo: [2, -10.4],
  iara: [4.6, -10.4],
  nina: [7, -9.2],
  mage: [-2.6, -7.8]
};
// Distância em que o botão de conversar aparece
export const RAIO_DE_CONVERSA = 2.2;
