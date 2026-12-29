// Habilidades de batalha. poder multiplica o ATQ; cura devolve vida a todo o grupo. som: de src/audio/som.js.
export const HABILIDADES = {
  feroz: { nome: 'Golpe Feroz', elemento: 'fisico', custo: 10, poder: 1.65, som: 'feroz' },
  lamina: { nome: 'Lâmina Ardente', elemento: 'fogo', custo: 12, poder: 1.5, som: 'feroz' },
  fagulha: { nome: 'Fagulha', elemento: 'fogo', custo: 10, poder: 1.65, som: 'raio' },
  geada: { nome: 'Geada', elemento: 'gelo', custo: 10, poder: 1.65, som: 'raio' },
  raio: { nome: 'Raio', elemento: 'raio', custo: 10, poder: 1.65, som: 'raio' },
  punhalada: { nome: 'Punhalada', elemento: 'fisico', custo: 14, poder: 2.1, som: 'feroz' },
  rajada: { nome: 'Rajada', elemento: 'vento', custo: 9, poder: 1.4, som: 'raio' },
  sombra: { nome: 'Sombra', elemento: 'trevas', custo: 9, poder: 1.4, som: 'raio' },
  clarao: { nome: 'Clarão', elemento: 'luz', custo: 8, poder: 1.6, som: 'raio' },
  brisa: { nome: 'Brisa', elemento: 'vento', custo: 8, poder: 1.6, som: 'raio' },
  curar: { nome: 'Cura', custo: 10, cura: 34, som: 'cura' },
  curarMais: { nome: 'Cura Maior', custo: 14, cura: 55, som: 'cura' }
};
