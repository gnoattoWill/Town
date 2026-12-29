// Itens da mochila. Efeitos: vida e mp somam pontos; levanta devolve essa porcentagem da vida a quem caiu.
export const ITENS = {
  erva: { nome: 'Erva Verde', icone: '🌿', texto: 'Cura 40 de vida', vida: 40 },
  gota: { nome: 'Gota Azul', icone: '💧', texto: 'Devolve 20 de MP', mp: 20 },
  pena: { nome: 'Pena Dourada', icone: '🪶', texto: 'Levanta quem caiu com metade da vida', levanta: 50 }
};

export const MOCHILA_INICIAL = { erva: 3, gota: 2, pena: 1 };
export const MAX_POR_ITEM = 99;

// Chance, em %, de cada inimigo vencido deixar um item. No máximo um item por inimigo.
export const CHANCE_DE_ITEM = { erva: 20, gota: 12, pena: 3 };
