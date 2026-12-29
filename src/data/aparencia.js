// Tudo que dá para escolher na aparência de uma pessoa. Vale para o grupo, os NPCs e quem pode ser recrutado.
// Cada opção tem cores ou formas; o desenho de cada forma está em src/render/pessoas.js.
const CORES = ['#3b82f6', '#7e22ce', '#dc2626', '#15803d', '#f59e0b', '#0f766e', '#db2777', '#e2e8f0', '#334155', '#78350f'];

export const APARENCIA = {
  pele: { nome: 'Pele', cores: ['#fde68a', '#fcd9b6', '#e0a878', '#b97a4b', '#8a5230', '#5b3420'] },
  cabelo: { nome: 'Cabelo', formas: { curto: 'Curto', longo: 'Longo', coque: 'Coque', moicano: 'Moicano', careca: 'Careca' } },
  corDoCabelo: { nome: 'Cor do cabelo', cores: ['#1f2937', '#78350f', '#b45309', '#fbbf24', '#e2e8f0', '#dc2626', '#0ea5e9', '#a21caf'] },
  rosto: { nome: 'Rosto', formas: { nada: 'Liso', barba: 'Barba', oculos: 'Óculos', tapaOlho: 'Tapa-olho' } },
  corpo: { nome: 'Roupa', formas: { calca: 'Calça', tunica: 'Túnica' } },
  corDaRoupa: { nome: 'Cor da roupa', cores: CORES },
  costas: { nome: 'Costas', formas: { nada: 'Nada', capa: 'Capa', bolsa: 'Bolsa' } },
  corDoDetalhe: { nome: 'Cor da capa e do chapéu', cores: CORES },
  chapeu: { nome: 'Chapéu ou elmo', formas: { mostrar: 'Mostrar', esconder: 'Esconder' } }
};

export const MAX_DO_NOME = 10;
