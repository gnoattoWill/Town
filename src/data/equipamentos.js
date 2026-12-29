// Armas e roupas de luta. lugar: onde se usa. preco em cristais; 0 é o que cada um já traz e não está à venda.
// atk, vida e mp somam nos atributos. elemento: do ataque com a arma. resiste: elemento que a roupa segura. modelo e cor: o desenho em src/render/pessoas.js.
export const LUGARES = { arma: 'Arma', cabeca: 'Cabeça', corpo: 'Corpo' };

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
  bandana: { nome: 'Bandana', icone: '🧣', lugar: 'cabeca', preco: 6, vida: 5, mp: 5, modelo: 'bandana' },
  elmoDeFerro: { nome: 'Elmo de Ferro', icone: '🪖', lugar: 'cabeca', preco: 18, vida: 15, modelo: 'elmo', cor: '#94a3b8' },
  coroa: { nome: 'Coroa', icone: '👑', lugar: 'cabeca', preco: 55, atk: 4, vida: 10, mp: 10, resiste: 'raio', modelo: 'coroa', cor: '#facc15' },

  couro: { nome: 'Colete de Couro', icone: '🦺', lugar: 'corpo', preco: 12, vida: 15, modelo: 'peitoral', cor: '#92400e' },
  manto: { nome: 'Manto de Runas', icone: '🥻', lugar: 'corpo', preco: 32, vida: 12, mp: 15, resiste: 'gelo', modelo: 'peitoral', cor: '#4338ca' },
  malha: { nome: 'Cota de Malha', icone: '🛡️', lugar: 'corpo', preco: 36, vida: 32, resiste: 'fogo', modelo: 'peitoral', cor: '#94a3b8' },
  placas: { nome: 'Armadura Dourada', icone: '✨', lugar: 'corpo', preco: 80, vida: 60, resiste: 'trevas', modelo: 'peitoral', cor: '#facc15' }
};
