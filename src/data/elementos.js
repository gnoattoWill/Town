// Elementos dos golpes e o que acontece conforme a afinidade do alvo.
export const ELEMENTOS = {
  fisico: { nome: 'Físico', icone: '⚔️', cor: '#fef08a' },
  fogo: { nome: 'Fogo', icone: '🔥', cor: '#fb923c' },
  gelo: { nome: 'Gelo', icone: '❄️', cor: '#7dd3fc' },
  raio: { nome: 'Raio', icone: '⚡', cor: '#fde047' },
  vento: { nome: 'Vento', icone: '🌪️', cor: '#86efac' },
  luz: { nome: 'Luz', icone: '🌟', cor: '#ffffff' },
  trevas: { nome: 'Trevas', icone: '🌑', cor: '#d8b4fe' }
};

// Resistência das pessoas, em %: o total fica entre -maxima e maxima. Daqui para cima resiste; daqui para baixo é fraqueza.
export const RESISTENCIA = { maxima: 75, marca: 20 };

// Afinidade dos inimigos. vezes: multiplica o dano. Quem não tem afinidade anotada é 'normal'.
export const AFINIDADES = {
  normal: { nome: '', vezes: 1 },
  fraco: { nome: 'Fraco', vezes: 1.5, aviso: 'FRAQUEZA!' },
  resiste: { nome: 'Resiste', vezes: 0.5, aviso: 'RESISTIU' },
  anula: { nome: 'Anula', vezes: 0, aviso: 'ANULOU' },
  absorve: { nome: 'Absorve', vezes: 1, aviso: 'ABSORVEU' },
  reflete: { nome: 'Reflete', vezes: 1, aviso: 'REFLETIU' }
};
