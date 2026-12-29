import { LUGARES, pontoDaPlanta } from './lugares.js';

// Números das regras de descanso, MP e derrota. Explicados no GDD, seções 4.6 e 7.

export const MP_ATAQUE_BASICO = 3;
export const PERDA_OURO_PORCENTO = 20;

// Distância até a fogueira em que o botão Descansar aparece.
export const RAIO_DESCANSO = 3;

// Cada fogueira fica na praça de um lugar de src/data/lugares.js; i e j: bloco na planta dele.
// chegadaX e chegadaZ: onde o grupo acorda depois de perder.
// O primeiro da lista vale como último descanso quando o jogo começa.
function ponto(id, idDoLugar, i, j) {
  const lugar = LUGARES.find((l) => l.id === idDoLugar);
  const [x, z] = pontoDaPlanta(lugar, i, j);
  return { id, nome: `Fogueira de ${lugar.nome}`, bioma: lugar.bioma, x, z, nivel: lugar.nivel, chegadaX: x - 2, chegadaZ: z + 1.5 };
}
export const PONTOS_DE_DESCANSO = [
  ponto('acampamento', 'pedraclara', 11.78, 11.58),
  ponto('deserto', 'areal', 10, 7),
  ponto('floresta', 'pinhal', 7, 6),
  ponto('gelo', 'vilabranca', 7, 6),
  ponto('vulcao', 'brasa', 7, 6)
];
