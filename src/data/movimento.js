// Andar no mapa. Velocidade em unidades por segundo (um bloco tem 2,34); arranque, freio e giro: maior é mais rápido.
export const MOVIMENTO = { velocidade: 11, arranque: 16, freio: 22, giro: 20, noRio: 0.85 };

// Mira no inimigo próximo: distância em que prende, distância em que solta e quanto mais perto
// outro inimigo precisa estar para roubar a mira (0,6 = 60% da distância).
export const MIRA = { prende: 6, solta: 7.5, troca: 0.6 };

// Golpe da arma, no mapa e na batalha. acertoEm: parte do giro em que o golpe pega.
// guardaMs: no mapa, quanto a arma fica na mão depois do golpe, antes de voltar para a bainha.
export const ESPADA = { giroMs: 150, acertoEm: 0.4, seguraMs: 50, guardaMs: 350 };

// Ataque do grupo na batalha: corrida até o inimigo, pausa no impacto e volta
export const INVESTIDA_DO_GRUPO = { avancoMs: 170, pausaMs: 160, voltaMs: 280 };
