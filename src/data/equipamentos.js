// Armas e roupas de luta. lugar: onde se usa. preco em cristais; 0 é o que cada um já traz e não está à venda.
// atk, vida e mp somam nos atributos. elemento: do ataque com a arma.
// res: resistência de cada peça, em %. Soma com a da pessoa e com as outras peças; número negativo enfraquece.
// modelo e cor: o desenho em src/render/pessoas.js. Tronco, braços e pernas têm uma forma só, então basta a cor.
export const LUGARES = { arma: 'Arma', cabeca: 'Cabeça', corpo: 'Tronco', bracos: 'Braços', pernas: 'Pernas' };

export const EQUIPAMENTOS = {
  espada: { nome: 'Espada Simples', icone: '🗡️', lugar: 'arma', preco: 0, modelo: 'espada', cor: '#e2e8f0' },
  adaga: { nome: 'Adaga', icone: '🔪', lugar: 'arma', preco: 0, modelo: 'adaga', cor: '#cbd5e1' },
  cajado: { nome: 'Cajado Simples', icone: '🪄', lugar: 'arma', preco: 0, modelo: 'cajado', cor: '#38bdf8' },
  martelo: { nome: 'Martelo de Ferro', icone: '🔨', lugar: 'arma', preco: 8, atk: 2, modelo: 'martelo', cor: '#64748b' },
  lanca: { nome: 'Lança', icone: '🔱', lugar: 'arma', preco: 14, atk: 4, modelo: 'lanca', cor: '#cbd5e1' },
  cajadoDeGelo: { nome: 'Cajado de Gelo', icone: '❄️', lugar: 'arma', preco: 20, atk: 3, mp: 10, elemento: 'gelo', modelo: 'cajado', cor: '#e0f2fe' },
  machado: { nome: 'Machado', icone: '🪓', lugar: 'arma', preco: 30, atk: 7, modelo: 'machado', cor: '#94a3b8' },
  espadaDeCristal: { nome: 'Espada de Cristal', icone: '💠', lugar: 'arma', preco: 60, atk: 11, elemento: 'luz', modelo: 'espada', cor: '#38bdf8' },
  cajadoDeMagma: { nome: 'Cajado de Magma', icone: '🌋', lugar: 'arma', preco: 60, atk: 8, mp: 20, elemento: 'fogo', modelo: 'cajado', cor: '#f97316' },

  elmo: { nome: 'Elmo Simples', icone: '⛑️', lugar: 'cabeca', preco: 0, modelo: 'elmo', cor: '#334155' },
  chapeu: { nome: 'Chapéu de Mago', icone: '🎩', lugar: 'cabeca', preco: 0, modelo: 'chapeu' },

  // Couro: segura raio, queima fácil
  bandana: { nome: 'Bandana', icone: '🧣', lugar: 'cabeca', preco: 6, vida: 5, mp: 5, res: { raio: 8, fogo: -4 }, modelo: 'bandana' },
  couro: { nome: 'Colete de Couro', icone: '🦺', lugar: 'corpo', preco: 12, vida: 15, res: { raio: 12, fogo: -8 }, cor: '#92400e' },
  luvasDeCouro: { nome: 'Luvas de Couro', icone: '🧤', lugar: 'bracos', preco: 7, vida: 4, res: { raio: 8, fogo: -5 }, cor: '#92400e' },
  botasDeCouro: { nome: 'Botas de Couro', icone: '🥾', lugar: 'pernas', preco: 7, vida: 6, res: { raio: 8, fogo: -5 }, cor: '#92400e' },

  // Runas: seguram gelo e trevas, mas o pano não protege de pancada
  capuz: { nome: 'Capuz de Runas', icone: '🧕', lugar: 'cabeca', preco: 16, mp: 10, res: { gelo: 10, trevas: 4, fisico: -4 }, modelo: 'capuz', cor: '#4338ca' },
  manto: { nome: 'Manto de Runas', icone: '🥻', lugar: 'corpo', preco: 32, vida: 12, mp: 15, res: { gelo: 18, trevas: 8, fisico: -8 }, cor: '#4338ca' },
  mangasDeRunas: { nome: 'Mangas de Runas', icone: '🧤', lugar: 'bracos', preco: 14, mp: 8, res: { gelo: 10, trevas: 4, fisico: -4 }, cor: '#4338ca' },
  calcaDeRunas: { nome: 'Calça de Runas', icone: '👖', lugar: 'pernas', preco: 14, vida: 4, mp: 8, res: { gelo: 10, trevas: 4, fisico: -4 }, cor: '#4338ca' },

  // Ferro: segura pancada e fogo, mas atrai raio
  elmoDeFerro: { nome: 'Elmo de Ferro', icone: '🪖', lugar: 'cabeca', preco: 18, vida: 15, res: { fisico: 6, fogo: 8, raio: -8 }, modelo: 'elmo', cor: '#94a3b8' },
  malha: { nome: 'Cota de Malha', icone: '🛡️', lugar: 'corpo', preco: 36, vida: 32, res: { fisico: 10, fogo: 14, raio: -12 }, cor: '#94a3b8' },
  manoplasDeFerro: { nome: 'Manoplas de Ferro', icone: '🦾', lugar: 'bracos', preco: 16, vida: 8, res: { fisico: 5, fogo: 8, raio: -6 }, cor: '#94a3b8' },
  grevasDeFerro: { nome: 'Grevas de Ferro', icone: '🦿', lugar: 'pernas', preco: 16, vida: 10, res: { fisico: 5, fogo: 8, raio: -6 }, cor: '#94a3b8' },

  // Ouro: segura trevas e luz, mas esfria demais
  coroa: { nome: 'Coroa', icone: '👑', lugar: 'cabeca', preco: 55, atk: 4, vida: 10, mp: 10, res: { trevas: 10, luz: 5, gelo: -8 }, modelo: 'coroa', cor: '#facc15' },
  placas: { nome: 'Armadura Dourada', icone: '✨', lugar: 'corpo', preco: 80, vida: 60, res: { trevas: 20, luz: 10, gelo: -14 }, cor: '#facc15' },
  manoplasDouradas: { nome: 'Manoplas Douradas', icone: '🥊', lugar: 'bracos', preco: 38, atk: 2, vida: 14, res: { trevas: 10, luz: 5, gelo: -8 }, cor: '#facc15' },
  grevasDouradas: { nome: 'Grevas Douradas', icone: '👢', lugar: 'pernas', preco: 38, vida: 18, res: { trevas: 10, luz: 5, gelo: -8 }, cor: '#facc15' }
};
