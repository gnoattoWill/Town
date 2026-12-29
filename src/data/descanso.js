// Números das regras de descanso, MP e derrota. Explicados no GDD, seções 4.6 e 7.

export const MP_ATAQUE_BASICO = 3;
export const PERDA_CRISTAIS_PORCENTO = 20;

// Distância até a fogueira em que o botão Descansar aparece.
export const RAIO_DESCANSO = 3;

// Os slimes percebem o jogador a 7,5. Nenhum mora mais perto da fogueira do que isto.
export const DISTANCIA_SEGURA = 10;

// x e z: lugar da fogueira. chegadaX e chegadaZ: onde o grupo acorda depois de perder.
// O primeiro da lista vale como último descanso quando o jogo começa.
export const PONTOS_DE_DESCANSO = [{ id: 'acampamento', x: 3, z: -4.5, chegadaX: 1, chegadaZ: -3 }];
