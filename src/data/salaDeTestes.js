// Sala de testes: uma ilhota no canto sudeste do mapa, a que não se chega a pé. Entrada em Controles.
// Cada letra é um bloco; o norte é a primeira linha.
//   0 a 4  chão nesse nível, em degraus        A a E  o mesmo (A = 0), mas com rampas
//   =  rio     ~  mar raso     #  lava     *  gelo     ^  montanha     p  praia
export const SALA = {
  cx: 138,
  cz: 138,
  // Bioma de cada coluna
  biomas: ['deserto', 'floresta', 'campo', 'campo', 'gelo', 'vulcao'],
  blocosPorBioma: 3,
  planta: [
    '^^^^^^^^^^^^^^^^^^',
    '4E44E444EE444E44E4',
    '3D43D433DD443D43D4',
    '2C22C222CC222C22C2',
    '1B21B211BB221B21B2',
    '0A00A000AA000A00A0',
    '000000000000000000',
    '==0==0==00~~**0##0',
    '==0~~0==00~~**0##0',
    '000000000000000000',
    '000000000000000000',
    '000000000000000000',
    '000000000000000000',
    '000000000000000000',
    '000000000000000000',
    '000000000000000000',
    '000000000000000000',
    'pppppppppppppppppp'
  ],
  // Em blocos, a partir do canto noroeste da sala
  filaDeInimigos: 11.5,
  chegada: { x: 9, z: 15 }
};

const LETRAS = 'ABCDE';
// O bloco da sala nesta célula do mundo, ou null fora dela.
export function blocoDaSala(cx, cz) {
  const i = cx - SALA.cx;
  const letra = SALA.planta[cz - SALA.cz]?.[i];
  if (!letra) return null;
  const biome = SALA.biomas[Math.floor(i / SALA.blocosPorBioma)];
  const bloco = { biome, type: 'land', nivel: 0, comRampas: false, congelado: false, praia: false };
  if (letra === '=') bloco.type = 'river';
  else if (letra === '~') Object.assign(bloco, { type: 'ocean', nivel: -1 });
  else if (letra === '#') Object.assign(bloco, { type: 'lava', nivel: -1 });
  else if (letra === '^') Object.assign(bloco, { type: 'mountain', nivel: 7 });
  else if (letra === '*') bloco.congelado = true;
  else if (letra === 'p') bloco.praia = true;
  else if (LETRAS.includes(letra)) Object.assign(bloco, { nivel: LETRAS.indexOf(letra), comRampas: true });
  else bloco.nivel = Number(letra);
  return bloco;
}
