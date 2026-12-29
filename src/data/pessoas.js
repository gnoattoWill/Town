// Todas as pessoas do jogo, no mesmo formato: grupo inicial, quem dá para recrutar e NPCs.
// vocacao, base, resistencias (em %) e equipamento só importam para quem luta. mochila e magias: o que a pessoa já traz.
// ensina: magias que o professor vende.

import { PONTOS_DE_DESCANSO } from './descanso.js';
import { LUGARES, pontoDaPlanta } from './lugares.js';

// habilidades: técnicas que a vocação já traz. Magia se aprende com professores.
export const VOCACOES = {
  guerreiro: { nome: 'Combate', habilidades: ['feroz', 'lamina'] },
  mago: { nome: 'Magia', habilidades: [] },
  ladino: { nome: 'Astúcia', habilidades: ['punhalada'] },
  curandeiro: { nome: 'Cura', habilidades: [] }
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
    nome: 'Maga', vocacao: 'mago', base: { hp: 80, mp: 45, atk: 14 }, resistencias: { trevas: -30, gelo: 30 }, equipamento: veste('cajado', 'chapeu'), mochila: { erva: 1, gota: 2 }, magias: ['fagulha'],
    aparencia: olhar('#fde68a', 'longo', '#a21caf', 'nada', 'tunica', '#7e22ce', 'nada', '#7e22ce')
  },

  // Dá para recrutar em Pedra Clara. custo em ouro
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
    base: { hp: 85, mp: 50, atk: 13 }, resistencias: { fogo: -30, trevas: 30 }, equipamento: veste('cajado'), magias: ['curarMais'],
    aparencia: olhar('#b97a4b', 'longo', '#1f2937', 'nada', 'tunica', '#e2e8f0', 'nada', '#0f766e')
  },
  nina: {
    nome: 'Nina', vocacao: 'mago', custo: 24, texto: 'Raio forte e bastante MP.',
    base: { hp: 70, mp: 55, atk: 17 }, resistencias: { gelo: -30, raio: 30 }, equipamento: veste('cajado'), magias: ['raio'],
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
  },

  // Professores de magia: um perto de cada fogueira
  anselmo: {
    nome: 'Anselmo', titulo: 'Professor Anselmo', funcao: 'professor', ensina: ['fagulha', 'curar'], equipamento: veste('cajado', 'chapeu'),
    aparencia: olhar('#fcd9b6', 'curto', '#e2e8f0', 'barba', 'tunica', '#3b82f6', 'nada', '#3b82f6')
  },
  samira: {
    nome: 'Samira', titulo: 'Professora Samira', funcao: 'professor', ensina: ['rajada', 'clarao'], equipamento: veste('cajado', 'bandana'),
    aparencia: olhar('#8a5230', 'longo', '#1f2937', 'nada', 'tunica', '#f59e0b', 'nada', '#f59e0b')
  },
  dalva: {
    nome: 'Dalva', titulo: 'Professora Dalva', funcao: 'professor', ensina: ['brisa', 'curarMais'], equipamento: veste('cajado', 'capuz'),
    aparencia: olhar('#b97a4b', 'coque', '#e2e8f0', 'oculos', 'tunica', '#15803d', 'nada', '#15803d')
  },
  olavo: {
    nome: 'Olavo', titulo: 'Professor Olavo', funcao: 'professor', ensina: ['geada'], equipamento: veste('cajado', 'capuz'),
    aparencia: olhar('#fde68a', 'curto', '#b45309', 'barba', 'tunica', '#e2e8f0', 'capa', '#0f766e')
  },
  ravena: {
    nome: 'Ravena', titulo: 'Professora Ravena', funcao: 'professor', ensina: ['raio', 'sombra'], equipamento: veste('cajado', 'chapeu'),
    aparencia: olhar('#5b3420', 'longo', '#dc2626', 'nada', 'tunica', '#334155', 'capa', '#dc2626')
  },

  // Mestres das guildas: ficam dentro das sedes (ver src/data/guildas.js)
  brunilda: {
    nome: 'Brunilda', titulo: 'Mestra Brunilda', funcao: 'guilda', equipamento: veste('machado', null, 'malha', 'manoplasDeFerro', 'grevasDeFerro'),
    aparencia: olhar('#fcd9b6', 'coque', '#dc2626', 'tapaOlho', 'calca', '#dc2626', 'capa', '#dc2626')
  },
  aldemar: {
    nome: 'Aldemar', titulo: 'Mestre Aldemar', funcao: 'guilda', equipamento: veste('cajadoDeGelo', 'chapeu', 'manto'),
    aparencia: olhar('#8a5230', 'longo', '#e2e8f0', 'barba', 'tunica', '#7e22ce', 'capa', '#7e22ce')
  },
  vesper: {
    nome: 'Vésper', titulo: 'Mestre Vésper', funcao: 'guilda', equipamento: veste('adaga', 'capuz', 'couro', 'luvasDeCouro', 'botasDeCouro'),
    aparencia: olhar('#b97a4b', 'curto', '#1f2937', 'tapaOlho', 'calca', '#334155', 'capa', '#334155')
  },

  // Quem pede ajuda nas vilas
  cida: { nome: 'Cida', onde: 'Ribeira', funcao: 'missao', equipamento: veste(null, 'bandana'), aparencia: olhar('#b97a4b', 'longo', '#1f2937', 'nada', 'tunica', '#0f766e', 'bolsa', '#0f766e') },
  jonas: { nome: 'Jonas', onde: 'Pinhal', funcao: 'missao', equipamento: veste('machado'), aparencia: olhar('#fcd9b6', 'curto', '#b45309', 'barba', 'calca', '#dc2626', 'nada', '#78350f') },
  farid: { nome: 'Farid', onde: 'Areal', funcao: 'missao', equipamento: veste(null, 'capuz'), aparencia: olhar('#8a5230', 'curto', '#1f2937', 'barba', 'tunica', '#e2e8f0', 'bolsa', '#f59e0b') },
  iris: { nome: 'Íris', onde: 'Vila Branca', funcao: 'missao', equipamento: veste(null), aparencia: olhar('#fde68a', 'coque', '#fbbf24', 'oculos', 'tunica', '#3b82f6', 'capa', '#e2e8f0') },
  tobias: { nome: 'Tobias', onde: 'Vila da Brasa', funcao: 'missao', equipamento: veste(null), aparencia: olhar('#5b3420', 'moicano', '#1f2937', 'nada', 'calca', '#f59e0b', 'bolsa', '#78350f') }
};

export const GRUPO_INICIAL = ['hero', 'mage'];
export const RECRUTAVEIS = Object.keys(PESSOAS).filter((id) => PESSOAS[id].custo);
export const MAX_NO_GRUPO = 3;

// Onde cada um fica: a praça de Pedra Clara e os professores das outras fogueiras. Quem está no grupo não aparece aqui.
const naPraca = (id) => {
  const fogo = PONTOS_DE_DESCANSO.find((p) => p.id === id);
  return [fogo.x - 5.3, fogo.z - 1.5];
};
const naVila = (id, i, j) => pontoDaPlanta(LUGARES.find((l) => l.id === id), i, j);
export const LUGARES_DAS_PESSOAS = {
  rosa: [-2.6, -5.2],
  tiao: [8.6, -5],
  bento: [-0.4, -9.2],
  teo: [2, -10.4],
  iara: [4.6, -10.4],
  nina: [7, -9.2],
  mage: [-2.6, -7.8],
  anselmo: [9, -0.5],
  samira: naPraca('deserto'),
  dalva: naPraca('floresta'),
  olavo: naPraca('gelo'),
  ravena: naPraca('vulcao'),
  cida: naVila('ribeira', 8, 3),
  jonas: naVila('pinhal', 8, 3),
  farid: naVila('areal', 10.5, 4),
  iris: naVila('vilabranca', 8, 3),
  tobias: naVila('brasa', 8, 3)
};
// Distância em que o botão de conversar aparece
export const RAIO_DE_CONVERSA = 2.2;
