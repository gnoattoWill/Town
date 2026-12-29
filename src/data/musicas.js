// Músicas provisórias, compostas para o projeto e tocadas por código. Cada passo é uma colcheia.
// '.' é silêncio. Na bateria: B bumbo, C caixa, P prato.
export const MUSICAS = {
  mapa: {
    bpm: 104,
    vozes: [
      {
        onda: 'triangle', volume: 0.2, duracaoPassos: 1.9,
        notas: `E5 . G5 . A5 . G5 . | E5 . D5 . C5 . . . | F5 . A5 . C6 . A5 . | G5 . . . D5 . . .
                E5 . G5 . A5 . G5 . | C6 . B5 . A5 . . . | F5 . E5 . D5 . F5 . | G5 . . . . . . .`
      },
      {
        onda: 'sine', volume: 0.1, duracaoPassos: 1.2,
        notas: `C4 E4 G4 E4 C4 E4 G4 E4 | A3 C4 E4 C4 A3 C4 E4 C4 | F3 A3 C4 A3 F3 A3 C4 A3 | G3 B3 D4 B3 G3 B3 D4 B3
                C4 E4 G4 E4 C4 E4 G4 E4 | A3 C4 E4 C4 A3 C4 E4 C4 | D4 F4 A4 F4 D4 F4 A4 F4 | G3 B3 D4 B3 G3 B3 D4 B3`
      },
      {
        onda: 'triangle', volume: 0.2, duracaoPassos: 3.4,
        notas: `C3 . . . G3 . . . | A2 . . . E3 . . . | F2 . . . C3 . . . | G2 . . . D3 . . .
                C3 . . . G3 . . . | A2 . . . E3 . . . | D3 . . . A2 . . . | G2 . . . D3 . . .`
      }
    ],
    bateria: ['P . . . P . P .'],
    volumeBateria: 0.25
  },
  batalha: {
    bpm: 152,
    vozes: [
      {
        onda: 'square', volume: 0.075, duracaoPassos: 0.95,
        notas: `A4 . A4 C5 . E5 D5 C5 | F4 . A4 C5 . F5 E5 C5 | G4 . B4 D5 . G5 F5 D5 | E5 . C5 . A4 . . .
                A4 . A4 C5 . E5 A5 G5 | F5 . E5 C5 . A4 C5 . | B4 . E5 . G#4 . B4 . | E5 . D5 . B4 . G#4 .`
      },
      {
        onda: 'sawtooth', volume: 0.1, duracaoPassos: 0.8,
        notas: `A2 A2 A3 A2 A2 A2 A3 A2 | F2 F2 F3 F2 F2 F2 F3 F2 | G2 G2 G3 G2 G2 G2 G3 G2 | A2 A2 A3 A2 A2 A2 A3 A2
                A2 A2 A3 A2 A2 A2 A3 A2 | F2 F2 F3 F2 F2 F2 F3 F2 | E2 E2 E3 E2 E2 E2 E3 E2 | E2 E2 E3 E2 E2 E2 E3 E2`
      }
    ],
    bateria: ['B . P . B . P B', '. . C . . . C .'],
    volumeBateria: 0.55
  }
};
