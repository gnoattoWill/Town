// Missões, na ordem em que cada dono as oferece. dono: guilda ou pessoa de src/data/pessoas.js.
// objetivo.tipo:
//   vencer (alvo: nome do inimigo ou bioma), aparar, esquivar, fraqueza, guardiao (alvo: lugar): contam depois de aceitar
//   visitar (alvos: lugares), bau (alvo: um baú), baus, magias: valem também se já estiverem feitos
// mapa: lugares marcados com estrela no mapa grande. premio: { ouro, itens }
export const MISSOES = [
  {
    id: 'g1', dono: 'guerreiros', nome: 'Primeira Ronda', texto: 'Os campos em volta da cidade andam cheios de bichos. Mostre serviço.',
    objetivo: { tipo: 'vencer', alvo: 'campo', total: 4, texto: 'Vencer inimigos do Campo' }, mapa: [], premio: { ouro: 12, itens: ['erva'] }
  },
  {
    id: 'g2', dono: 'guerreiros', nome: 'Braço Firme', texto: 'Quem apara, vive. Quero ver dez golpes parados no tempo certo.',
    objetivo: { tipo: 'aparar', total: 10, texto: 'Dar parry' }, mapa: [], premio: { ouro: 15, itens: ['martelo'] }
  },
  {
    id: 'g3', dono: 'guerreiros', nome: 'O Dono da Toca', texto: 'Um guardião tomou a Toca das Raízes, na Floresta. Tire ele de lá.',
    objetivo: { tipo: 'guardiao', alvo: 'gruta-floresta', total: 1, texto: 'Vencer o guardião da Toca das Raízes' }, mapa: ['gruta-floresta'], premio: { ouro: 30, itens: ['elmoDeFerro'] }
  },
  {
    id: 'g4', dono: 'guerreiros', nome: 'Sol a Pino', texto: 'A última prova: o guardião do Templo do Sol, no Deserto.',
    objetivo: { tipo: 'guardiao', alvo: 'templo', total: 1, texto: 'Vencer o guardião do Templo do Sol' }, mapa: ['templo'], premio: { ouro: 60, itens: ['grevasDouradas'] }
  },

  {
    id: 'm1', dono: 'magos', nome: 'Ponto Fraco', texto: 'Teoria sem prática é poeira. Acerte o elemento que mais dói em cada criatura.',
    objetivo: { tipo: 'fraqueza', total: 4, texto: 'Acertar a fraqueza de inimigos' }, mapa: [], premio: { ouro: 12, itens: ['gota'] }
  },
  {
    id: 'm2', dono: 'magos', nome: 'Pedras que Falam', texto: 'O Círculo de Pedras, no Campo, e o Jardim de Cristais, no Gelo, vibram na mesma nota. Vá ver.',
    objetivo: { tipo: 'visitar', alvos: ['circulo', 'cristais'], total: 2, texto: 'Visitar o Círculo de Pedras e o Jardim de Cristais' }, mapa: ['circulo', 'cristais'], premio: { ouro: 25, itens: ['gota', 'gota'] }
  },
  {
    id: 'm3', dono: 'magos', nome: 'Livro Aberto', texto: 'Um mago de uma magia só é um vaga-lume. Aprenda mais com os professores.',
    objetivo: { tipo: 'magias', total: 4, texto: 'Saber magias diferentes, somando todo o grupo' }, mapa: [], premio: { ouro: 25, itens: ['capuz'] }
  },
  {
    id: 'm4', dono: 'magos', nome: 'Silêncio na Cripta', texto: 'Algo acordou na Cripta dos Esquecidos, na Floresta. Faça dormir de novo.',
    objetivo: { tipo: 'guardiao', alvo: 'cripta', total: 1, texto: 'Vencer o guardião da Cripta dos Esquecidos' }, mapa: ['cripta'], premio: { ouro: 60, itens: ['cajadoDeMagma'] }
  },

  {
    id: 'l1', dono: 'ladroes', nome: 'Mãos Leves', texto: 'Baú fechado me dá coceira. Abra uns por aí e volte.',
    objetivo: { tipo: 'baus', total: 3, texto: 'Abrir baús' }, mapa: [], premio: { ouro: 12, itens: ['pena'] }
  },
  {
    id: 'l2', dono: 'ladroes', nome: 'Feito Sombra', texto: 'O melhor golpe é o que não te acha. Esquive.',
    objetivo: { tipo: 'esquivar', total: 8, texto: 'Esquivar de golpes' }, mapa: [], premio: { ouro: 18, itens: ['bandana'] }
  },
  {
    id: 'l3', dono: 'ladroes', nome: 'Carga Congelada', texto: 'Há um navio preso no gelo. O capitão não vai mais precisar do baú.',
    objetivo: { tipo: 'bau', alvo: 'bau-navio-0', total: 1, texto: 'Abrir o baú do Navio Preso no Gelo' }, mapa: ['navio'], premio: { ouro: 30, itens: ['botasDeCouro'] }
  },
  {
    id: 'l4', dono: 'ladroes', nome: 'O Cofre da Forja', texto: 'No fundo da Forja Antiga, no Vulcão, está o maior baú da ilha. É seu, se sair vivo.',
    objetivo: { tipo: 'bau', alvo: 'bau-forja-2-1-0', total: 1, texto: 'Abrir o baú do guardião da Forja Antiga' }, mapa: ['forja'], premio: { ouro: 60, itens: ['manoplasDouradas'] }
  },

  {
    id: 'v1', dono: 'cida', nome: 'Luz no Farol', texto: 'O farol do sul apagou, e meu barco não acha a volta. Você passa lá para ver?',
    objetivo: { tipo: 'visitar', alvos: ['farol'], total: 1, texto: 'Visitar o Farol do Sul' }, mapa: ['farol'], premio: { ouro: 10, itens: ['erva'] }
  },
  {
    id: 'v2', dono: 'jonas', nome: 'Uivos na Trilha', texto: 'Os lobos estão chegando perto demais da vila. Ninguém corta lenha assim.',
    objetivo: { tipo: 'vencer', alvo: 'Lobo Cinzento', total: 3, texto: 'Vencer Lobos Cinzentos' }, mapa: [], premio: { ouro: 20, itens: ['erva', 'erva'] }
  },
  {
    id: 'v3', dono: 'farid', nome: 'Ferrão Dourado', texto: 'Escorpião dourado é bonito até picar meu camelo. Livre a estrada deles.',
    objetivo: { tipo: 'vencer', alvo: 'Escorpião Dourado', total: 3, texto: 'Vencer Escorpiões Dourados' }, mapa: [], premio: { ouro: 20, itens: ['gota'] }
  },
  {
    id: 'v4', dono: 'iris', nome: 'Gelo que Anda', texto: 'Meu forno treme toda noite: são os golens passando. Dá para fazer parar?',
    objetivo: { tipo: 'vencer', alvo: 'Golem de Gelo', total: 2, texto: 'Vencer Golens de Gelo' }, mapa: [], premio: { ouro: 28, itens: ['pena'] }
  },
  {
    id: 'v5', dono: 'tobias', nome: 'A Última Vigia', texto: 'Meu avô era vigia na torre a leste daqui. Só queria saber se ela ainda está de pé.',
    objetivo: { tipo: 'visitar', alvos: ['vigia'], total: 1, texto: 'Visitar a Vigia Caída' }, mapa: ['vigia'], premio: { ouro: 22, itens: ['gota'] }
  }
];
