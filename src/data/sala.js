// Debug room. Cada letra é um bloco; o norte é a primeira linha.
//   .  chão   =  rio (mais lento)   ~  mar e  ^  montanha (não passa)   a  planta do bioma
//   1, 2, 3  slimes, na ordem de src/data/inimigos.js   *  cristal   @  onde o jogador começa
export const SALA = {
  biomas: ['deserto', 'campo', 'floresta'], // da esquerda para a direita, em partes iguais
  planta: [
    'a......a......a',
    '...............',
    '..1....2....3..',
    '...............',
    '...............',
    '...............',
    '.~~....^....==.',
    '.~~.........==.',
    '...............',
    'a.............a',
    '..*....*....*..',
    '...............',
    '.......@.......',
    '...............',
    '...............'
  ]
};
