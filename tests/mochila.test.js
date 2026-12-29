import test from 'node:test';
import assert from 'node:assert/strict';
import { descartarUm, passarUm } from '../src/combat/mochila.js';
import { compararPeca, criarMembro, equipar } from '../src/core/personagem.js';
import { CHANCE_DE_ITEM, ITENS, MAX_POR_ITEM } from '../src/data/itens.js';
import { EQUIPAMENTOS } from '../src/data/equipamentos.js';
import { guardarAchados, podeUsar, usarItem } from '../src/combat/mochila.js';
import { devolverProgresso, guardarProgresso } from '../src/combat/teste.js';

const MOCHILA_INICIAL = { erva: 3, gota: 2, pena: 1 };
const criarMochila = () => ({ ...MOCHILA_INICIAL });
const membro = (dados = {}) => ({ hp: 50, maxHp: 100, mp: 5, maxMp: 30, ...dados });

test('erva e gota somam sem passar do máximo e gastam uma unidade', () => {
  const b = criarMochila();
  const m = membro({ hp: 80 });
  assert.ok(usarItem(b, 'erva', m));
  assert.equal(m.hp, 100);
  assert.equal(b.erva, MOCHILA_INICIAL.erva - 1);
  assert.ok(usarItem(b, 'gota', m));
  assert.equal(m.mp, 25);
});

test('item que não faria efeito não é gasto', () => {
  const b = criarMochila();
  assert.equal(usarItem(b, 'erva', membro({ hp: 100 })), false);
  assert.equal(usarItem(b, 'gota', membro({ mp: 30 })), false);
  assert.equal(usarItem(b, 'pena', membro()), false);
  assert.equal(usarItem(b, 'erva', membro({ hp: 0 })), false);
  assert.deepEqual(b, MOCHILA_INICIAL);
  assert.equal(podeUsar({ erva: 0 }, 'erva', membro()), false);
});

test('a pena levanta quem caiu com metade da vida', () => {
  const m = membro({ hp: 0, maxHp: 81 });
  assert.ok(usarItem(criarMochila(), 'pena', m));
  assert.equal(m.hp, 40);
});

test('inimigos deixam itens conforme a chance, no máximo um cada, até o limite', () => {
  const b = { erva: 0, gota: 0, pena: MAX_POR_ITEM };
  const { erva, gota, pena } = CHANCE_DE_ITEM;
  const dados = [0, (erva + 0.1) / 100, (erva + gota + 0.1) / 100, (erva + gota + pena + 0.1) / 100, 0.999];
  assert.deepEqual(guardarAchados(b, dados, () => dados[i++]), ['erva', 'gota']);
  assert.deepEqual(b, { erva: 1, gota: 1, pena: MAX_POR_ITEM });
  assert.ok(Object.keys(CHANCE_DE_ITEM).every((id) => ITENS[id]));
});
let i = 0;

test('nada que se faz com as pessoas no modo de testes vale no jogo', () => {
  const m = criarMembro('hero');
  const antes = structuredClone(m);
  const guardado = guardarProgresso([m], [], [], 7);
  usarItem(m.mochila, 'erva', Object.assign(m, { hp: 1 }));
  m.mochila.malha = 1;
  equipar(m, 'corpo', 'malha');
  m.aparencia.cabelo = 'moicano';
  m.name = 'Outro';
  assert.equal(devolverProgresso(guardado, [m], [], []), 7);
  assert.deepEqual(m, antes);
});

test('passar leva uma unidade para outra mochila, sem criar nem perder nada', () => {
  const [a, b] = [{ erva: 1 }, { erva: MAX_POR_ITEM - 1 }];
  assert.equal(passarUm(a, a, 'erva'), false);
  assert.equal(passarUm(a, b, 'erva'), true);
  assert.deepEqual([a.erva, b.erva], [0, MAX_POR_ITEM]);
  assert.equal(passarUm(a, b, 'erva'), false); // acabou
  assert.equal(passarUm({ erva: 1 }, b, 'erva'), false); // não cabe
});

test('item e equipamento dividem a mochila, então nenhum nome se repete', () => {
  assert.deepEqual(Object.keys(ITENS).filter((id) => EQUIPAMENTOS[id]), []);
});

test('descartar tira uma unidade por vez e nunca passa de zero', () => {
  const mochila = { erva: 2 };
  assert.deepEqual([1, 2, 3].map(() => descartarUm(mochila, 'erva')), [true, true, false]);
  assert.equal(mochila.erva, 0);
  assert.equal(descartarUm(mochila, 'constructor'), false);
});

test('comparar peça mostra a diferença para a que está em uso, sem trocar nada', () => {
  const m = criarMembro('hero');
  m.hp = 5;
  const antes = structuredClone(m);
  assert.deepEqual(compararPeca(m, 'machado'), { atk: 7, vida: 0, mp: 0 });
  assert.deepEqual(compararPeca(m, 'malha'), { atk: 0, vida: 32, mp: 0 });
  assert.deepEqual(m, antes);
  m.equipamento.arma = 'machado';
  m.atk += 7;
  assert.deepEqual(compararPeca(m, 'cajadoDeGelo'), { atk: -4, vida: 0, mp: 10 });
});
