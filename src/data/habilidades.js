// Habilidades de batalha. poder multiplica o ATQ; cura devolve vida a todo o grupo. som: de src/audio/som.js.
// efeito: desenho em src/render/efeitos.js, um para cada habilidade. vaiMs: do toque até acertar; ficaMs: depois disso.
// jeito: golpe de perto, com esse movimento de src/data/movimento.js ('arma' usa o da própria arma). Sem jeito, é magia
// e quem usa fica no lugar. preco: em ouro, para aprender com um professor (src/data/pessoas.js). atravessa: termina atrás do inimigo.
export const HABILIDADES = {
  feroz: { nome: 'Golpe Feroz', elemento: 'fisico', custo: 10, poder: 1.65, som: 'feroz', jeito: 'giro', efeito: 'onda', ficaMs: 420 },
  lamina: { nome: 'Lâmina Ardente', elemento: 'fogo', custo: 12, poder: 1.5, som: 'fogo', jeito: 'arma', efeito: 'labareda', ficaMs: 480 },
  fagulha: { nome: 'Fagulha', elemento: 'fogo', custo: 10, poder: 1.65, som: 'fogo', efeito: 'bolaDeFogo', vaiMs: 300, ficaMs: 480, preco: 12 },
  geada: { nome: 'Geada', elemento: 'gelo', custo: 10, poder: 1.65, som: 'gelo', efeito: 'espinhosDeGelo', vaiMs: 280, ficaMs: 620, preco: 30 },
  raio: { nome: 'Raio', elemento: 'raio', custo: 10, poder: 1.65, som: 'raio', efeito: 'relampago', vaiMs: 240, ficaMs: 480, preco: 40 },
  punhalada: { nome: 'Punhalada', elemento: 'fisico', custo: 14, poder: 2.1, som: 'feroz', jeito: 'arma', atravessa: true, efeito: 'corteCruzado', ficaMs: 380 },
  rajada: { nome: 'Rajada', elemento: 'vento', custo: 9, poder: 1.4, som: 'vento', efeito: 'laminasDeVento', vaiMs: 300, ficaMs: 420, preco: 20 },
  sombra: { nome: 'Sombra', elemento: 'trevas', custo: 9, poder: 1.4, som: 'sombra', efeito: 'garrasDeSombra', vaiMs: 300, ficaMs: 620, preco: 30 },
  clarao: { nome: 'Clarão', elemento: 'luz', custo: 8, poder: 1.6, som: 'luz', efeito: 'colunaDeLuz', vaiMs: 260, ficaMs: 620, preco: 25 },
  brisa: { nome: 'Brisa', elemento: 'vento', custo: 8, poder: 1.6, som: 'vento', efeito: 'redemoinho', vaiMs: 320, ficaMs: 620, preco: 25 },
  curar: { nome: 'Cura', custo: 10, cura: 34, som: 'cura', efeito: 'cruzesDeCura', vaiMs: 200, ficaMs: 700, preco: 12 },
  curarMais: { nome: 'Cura Maior', custo: 14, cura: 55, som: 'cura', efeito: 'chuvaDePetalas', vaiMs: 420, ficaMs: 900, preco: 50 }
};
