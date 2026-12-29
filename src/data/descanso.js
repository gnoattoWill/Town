// Números das regras de descanso, MP e derrota. Explicados no GDD, seções 4.6 e 7.

export const MP_ATAQUE_BASICO = 3;
export const PERDA_CRISTAIS_PORCENTO = 20;

// Distância até a fogueira em que o botão Descansar aparece.
export const RAIO_DESCANSO = 3;

// Os slimes percebem o jogador a 7,5. Nenhum mora mais perto da fogueira do que isto.
export const DISTANCIA_SEGURA = 10;

// x e z: lugar da fogueira. chegadaX e chegadaZ: onde o grupo acorda depois de perder.
// nivel: altura do chão, em blocos. O terreno é aplainado em volta, até RAIO_PLANO.
// O primeiro da lista vale como último descanso quando o jogo começa.
export const RAIO_PLANO = 8;
const ponto = (id, nome, bioma, x, z, nivel) => ({ id, nome, bioma, x, z, nivel, chegadaX: x - 2, chegadaZ: z + 1.5 });
export const PONTOS_DE_DESCANSO = [
  ponto('acampamento', 'Acampamento', 'campo', 3, -4.5, 0),
  ponto('deserto', 'Fogueira do Deserto', 'deserto', -139.5, 12.9, 2),
  ponto('floresta', 'Fogueira da Floresta', 'floresta', 111.3, 34, 2),
  ponto('gelo', 'Fogueira do Gelo', 'gelo', -38.7, -111.3, 4),
  ponto('vulcao', 'Fogueira do Vulcão', 'vulcao', 34, -64.5, 4)
];
