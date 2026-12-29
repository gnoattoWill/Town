import test from 'node:test';
import assert from 'node:assert/strict';
import { afinidadeDaPessoa, afinidadeDoInimigo, anotarDescoberta, elementoDaArma, ganhaTurno, resolverGolpe } from '../src/combat/elementos.js';
import { criarMembro } from '../src/core/personagem.js';
import { AFINIDADES, ELEMENTOS } from '../src/data/elementos.js';
import { EQUIPAMENTOS } from '../src/data/equipamentos.js';
import { HABILIDADES } from '../src/data/habilidades.js';
import { INIMIGOS } from '../src/data/inimigos.js';
import { PESSOAS, VOCACOES } from '../src/data/pessoas.js';

test('cada afinidade faz o que promete com 20 de dano', () => {
  const r = Object.fromEntries(Object.keys(AFINIDADES).map((a) => [a, Object.values(resolverGolpe(20, a))]));
  assert.deepEqual(r, { normal: [20, 0, 0], fraco: [30, 0, 0], resiste: [10, 0, 0], anula: [0, 0, 0], absorve: [0, 20, 0], reflete: [0, 0, 20] });
  assert.equal(resolverGolpe(1, 'resiste').dano, 1);
});

test('fraqueza dá mais um turno, uma vez por rodada', () => {
  assert.equal(ganhaTurno('fraco', false), true);
  assert.equal(ganhaTurno('fraco', true), false);
  for (const a of ['normal', 'resiste', 'anula', 'absorve', 'reflete']) assert.equal(ganhaTurno(a, false), false);
});

test('a roupa certa cobre a fraqueza da pessoa e a arma muda o elemento do ataque', () => {
  const m = criarMembro('teo');
  assert.equal(afinidadeDaPessoa(m, 'fogo'), 'fraco');
  m.equipamento.corpo = 'malha';
  assert.equal(afinidadeDaPessoa(m, 'fogo'), 'resiste');
  assert.equal(afinidadeDaPessoa(m, 'luz'), 'normal');
  assert.equal(elementoDaArma(m), 'fisico');
  m.equipamento.arma = 'cajadoDeMagma';
  assert.equal(elementoDaArma(m), 'fogo');
});

test('todos os elementos e afinidades usados nos dados existem', () => {
  const lista = [...INIMIGOS, ...Object.values(PESSOAS).filter((p) => p.base)];
  for (const { afinidades } of lista) {
    for (const [e, a] of Object.entries(afinidades)) assert.ok(ELEMENTOS[e] && AFINIDADES[a], `${e} ${a}`);
    assert.ok(Object.values(afinidades).includes('fraco'));
  }
  for (const i of INIMIGOS) assert.ok(ELEMENTOS[i.elemento], i.name);
  for (const h of Object.values(HABILIDADES)) assert.ok(h.cura || (ELEMENTOS[h.elemento] && h.poder));
  for (const v of Object.values(VOCACOES)) assert.ok(v.habilidades.every((id) => HABILIDADES[id]));
  for (const e of Object.values(EQUIPAMENTOS)) for (const x of [e.elemento, e.resiste]) assert.ok(x === undefined || ELEMENTOS[x]);
});

test('físico sempre machuca, e o Herói com a Maga alcançam a fraqueza de quase todos', () => {
  const temos = ['hero', 'mage'].flatMap((id) => VOCACOES[PESSOAS[id].vocacao].habilidades).map((h) => HABILIDADES[h].elemento);
  for (const i of INIMIGOS) {
    assert.ok(['normal', 'fraco', 'resiste'].includes(afinidadeDoInimigo(i, 'fisico')), i.name);
    if (i.name !== 'Slime Cobalto') assert.ok(temos.some((e) => i.afinidades[e] === 'fraco'), i.name);
  }
  const fraquezas = INIMIGOS.flatMap((i) => Object.keys(i.afinidades).filter((e) => i.afinidades[e] === 'fraco'));
  for (const e of Object.keys(ELEMENTOS)) if (e !== 'fisico') assert.ok(fraquezas.includes(e), e);
});

test('descoberta é anotada uma vez só', () => {
  const d = {};
  assert.deepEqual([anotarDescoberta(d, 'Lobo', 'fogo'), anotarDescoberta(d, 'Lobo', 'fogo')], [true, false]);
  assert.deepEqual(d, { Lobo: ['fogo'] });
});
