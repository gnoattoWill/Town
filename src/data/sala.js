// Debug room. Cada letra é um bloco; o norte é a primeira linha.
//   .  chão   1, 2, 3  slimes, na ordem de src/data/inimigos.js   @  onde o jogador começa
//   c, l  itens no chão, de src/data/itens.js
export const SALA = {
  cores: ['#71717a', '#4b4b54'], // o xadrez do chão, também usado na batalha. A luz do jogo clareia bastante
  planta: [
    '...............',
    '...............',
    '..1....2....3..',
    '...............',
    '...............',
    '...............',
    '...............',
    '...............',
    '...............',
    '......c.l......',
    '...............',
    '...............',
    '.......@.......',
    '...............',
    '...............'
  ]
};
