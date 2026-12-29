import test from 'node:test';
import assert from 'node:assert/strict';
import { descartarUm } from '../src/combat/mochila.js';
import { compararPeca, criarMembro } from '../src/core/personagem.js';
import { CHANCE_DE_ITEM, ITENS, MAX_POR_ITEM, MOCHILA_INICIAL } from '../src/data/itens.js';
import { criarMochila, guardarAchados, podeUsar, usarItem } from '../src/combat/mochila.js';
import { devolverProgresso, guardarProgresso } from '../src/combat/teste.js';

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

test('itens gastos ou ganhos no modo de testes não valem no jogo', () => {
  const b = criarMochila();
  const guardado = guardarProgresso([], [], [], 0, b);
  usarItem(b, 'erva', membro());
  delete b.pena;
  devolverProgresso(guardado, [], [], [], b);
  assert.deepEqual(b, MOCHILA_INICIAL);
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
