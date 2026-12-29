// As três guildas. Cada missão feita sobe um posto; a vantagem vale para sempre a partir de POSTO_DA_VANTAGEM.
export const POSTOS = ['Novato', 'Membro', 'Veterano', 'Oficial', 'Campeão'];
export const POSTO_DA_VANTAGEM = 2;

export const GUILDAS = {
  guerreiros: {
    nome: 'Guilda dos Guerreiros', icone: '⚔️', mestre: 'brunilda', construcao: 'guildaGuerreiros', onde: 'Pedra Clara', cor: 0xb91c1c,
    texto: 'Aqui se aprende com o escudo no braço. Traga coragem; o resto a gente ensina.',
    vantagem: { tipo: 'loja', porcento: 20, texto: '20% de desconto no ferreiro' }
  },
  magos: {
    nome: 'Guilda dos Magos', icone: '🔮', mestre: 'aldemar', construcao: 'guildaMagos', onde: 'Pedra Clara', cor: 0x6d28d9,
    texto: 'Toda criatura tem uma fraqueza, e toda pedra antiga, uma história.',
    vantagem: { tipo: 'magia', porcento: 20, texto: '20% de desconto com os professores de magia' }
  },
  ladroes: {
    nome: 'Guilda dos Ladrões', icone: '🗝️', mestre: 'vesper', construcao: 'guildaLadroes', onde: 'Areal', cor: 0x374151,
    texto: 'Fale baixo. Aqui ninguém rouba de quem precisa, só de quem já morreu.',
    vantagem: { tipo: 'ouro', porcento: 20, texto: '20% a mais de ouro dos inimigos' }
  }
};
