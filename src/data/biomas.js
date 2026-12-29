// Tudo o que muda de um bioma para outro. centros: onde ele fica no mapa (norte é z negativo).
// Cada lugar pertence ao centro mais próximo. ceu, ar e alto: cores da atmosfera; ar é a dos objetos distantes.
export const BIOMAS = {
  campo: {
    nome: 'Campo', icone: '🌿', centros: [[0, 0], [-8, 100]],
    planta: 'arvore', chance: 0.1, arena: '#5cb852',
    ceu: 0xc6e7fa, ar: 0x9ccbe3, alto: 0x6db8ec, luz: 0xe0f2fe, luzDeBaixo: 0x65a30d
  },
  deserto: {
    nome: 'Deserto', icone: '🏜️', centros: [[104, 62]],
    planta: 'cacto', chance: 0.09, arena: '#a8894a',
    ceu: 0xf6cb7c, ar: 0xe6b05c, alto: 0xf0b765, luz: 0xfff0d0, luzDeBaixo: 0x9a7a34
  },
  floresta: {
    nome: 'Floresta', icone: '🌲', centros: [[-104, 16]],
    planta: 'pinheiro', chance: 0.3, arena: '#257039',
    ceu: 0xc3e5cc, ar: 0x8fc4a4, alto: 0x7fbfae, luz: 0xe2f7e6, luzDeBaixo: 0x4f8a2a
  },
  gelo: {
    nome: 'Gelo', icone: '❄️', centros: [[72, -92]],
    planta: 'pinheiroNevado', chance: 0.13, arena: '#8fa3b5',
    ceu: 0xe6f2fc, ar: 0xaecbe4, alto: 0x9fc3ea, luz: 0xe6f0ff, luzDeBaixo: 0x7f98b8
  },
  vulcao: {
    nome: 'Vulcão', icone: '🌋', centros: [[-62, -92]],
    planta: 'arvoreSeca', chance: 0.09, arena: '#5b4a4a',
    ceu: 0xf0a173, ar: 0xc06a4c, alto: 0xa04a48, luz: 0xffdcc8, luzDeBaixo: 0x7a4034
  }
};

// Cores do lado de dentro das casas, cavernas e masmorras. Longe do grupo tudo escurece.
export const AMBIENTES = {
  casa: { ceu: 0x1f1a17, ar: 0x1f1a17, alto: 0x1f1a17, luz: 0xfff0d8, luzDeBaixo: 0x8a6a48 },
  caverna: { ceu: 0x0d1016, ar: 0x0d1016, alto: 0x0d1016, luz: 0xb4c3dc, luzDeBaixo: 0x3d4350 },
  masmorra: { ceu: 0x120e14, ar: 0x120e14, alto: 0x120e14, luz: 0xe8c9a0, luzDeBaixo: 0x4a3a44 }
};

// Montanha com cratera no bioma de vulcão
export const CONE = { x: -84, z: -104, raio: 23, cratera: 6 };
