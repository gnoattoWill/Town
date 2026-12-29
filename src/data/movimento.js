// Andar no mapa. Velocidade em unidades por segundo (um bloco tem 2,34); arranque, freio e giro: maior é mais rápido.
export const MOVIMENTO = { velocidade: 11, arranque: 16, freio: 22, giro: 20, noRio: 0.85 };

// Mira no inimigo próximo: distância em que prende, distância em que solta e quanto mais perto
// outro inimigo precisa estar para roubar a mira (0,6 = 60% da distância).
export const MIRA = { prende: 6, solta: 7.5, troca: 0.6 };

// Golpe da arma, no mapa e na batalha. acertoEm: parte do giro em que o golpe pega.
// rastroMs: quanto o rastro da arma leva para sumir. guardaMs: no mapa, quanto a arma fica na mão depois do golpe, antes de voltar para a bainha.
export const ESPADA = { giroMs: 150, acertoEm: 0.4, seguraMs: 50, guardaMs: 350, rastroMs: 130 };

// Como cada arma se mexe no golpe. quadros: momentos do golpe, de 0 a 1, todos em radianos:
// [momento, altura, lado, avanço da arma, inclinação do corpo, giro do corpo]
// altura: negativo levanta a ponta; lado: positivo é o lado da mão da arma. O primeiro quadro é o preparo.
// O golpe pega em ESPADA.acertoEm. pulo: altura do salto no ataque. fita: pontas do rastro na arma [x, y, z].
const X = 0.38;
export const JEITOS = {
  // Corte na diagonal, de cima para baixo
  espada: { quadros: [[0, -0.85, 1.75, 0, -0.12, 0.55], [0.4, 0, -0.1, 0.15, 0.16, -0.1], [1, 0.4, -1.5, 0.05, 0.24, -0.6]], pulo: 0.25, fita: [[X, 0, 0.85], [X, 0, 1.85]] },
  // Dois talhos rápidos cruzados
  adaga: { quadros: [[0, -0.5, 1.5, 0, 0.12, 0.6], [0.4, 0.2, -0.9, 0.35, 0.3, -0.5], [0.55, -0.4, -1.2, 0.3, 0.3, -0.55], [1, 0.3, 1.1, 0.35, 0.3, 0.45]], pulo: 0, fita: [[X, 0, 0.5], [X, 0, 1.15]] },
  // Estocada
  lanca: { quadros: [[0, -0.05, 0.2, -0.75, -0.05, 0.6], [0.4, 0.05, 0, 0.75, 0.3, -0.2], [1, 0.05, 0, 0.6, 0.26, -0.15]], pulo: 0, fita: [[X, 0.17, 2.1], [X, -0.17, 2.1]] },
  // Machadada de cima, com o corpo junto
  machado: { quadros: [[0, -2.3, 0.45, 0, -0.25, 0.4], [0.4, -0.1, 0.05, 0.15, 0.25, -0.05], [1, 0.5, -0.3, 0.1, 0.4, -0.25]], pulo: 0.6, fita: [[X, 0, 0.75], [X, 0, 1.6]] },
  // Salta e esmaga
  martelo: { quadros: [[0, -2.7, 0, 0, -0.35, 0], [0.4, 0, 0, 0.1, 0.3, 0], [1, 0.45, 0, 0.1, 0.45, 0]], pulo: 1, fita: [[X, 0, 0.8], [X, 0, 1.4]] },
  // Varrida larga
  cajado: { quadros: [[0, -0.3, 2.3, 0, 0, 0.7], [0.4, 0.05, 0.1, 0.2, 0.12, 0], [1, 0.1, -2.1, 0, 0.12, -0.7]], pulo: 0, fita: [[X, 0, 1.0], [X, 0, 1.65]] },
  // Golpe Feroz: gira o corpo inteiro no ar
  giro: { quadros: [[0, -0.2, 1.6, 0, 0.1, 0.9], [0.4, 0.1, 0.3, 0.1, 0.1, -3.1], [1, 0.25, -0.9, 0, 0.2, -6.28]], pulo: 1.1, giroMs: 260, fita: [[X, 0, 0.8], [X, 0, 1.85]] }
};
// Magia: ergue a arma no preparo e aponta para a frente ao soltar
export const CONJURAR = { quadros: [[0, -1.35, 0.1, 0, -0.12, 0], [1, 0.05, 0, 0.35, 0.18, -0.15]], ergueMs: 200, soltaMs: 120 };

// Ataque do grupo na batalha: corrida até o inimigo, pausa no impacto e volta
export const INVESTIDA_DO_GRUPO = { avancoMs: 170, pausaMs: 160, voltaMs: 280 };
