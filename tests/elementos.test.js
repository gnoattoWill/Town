import test from 'node:test';
import assert from 'node:assert/strict';
import { afinidadeDaPessoa, afinidadeDoInimigo, anotarDescoberta, compararResistencias, danoNaPessoa, elementoDaArma, resistencia, ganhaTurno, resolverGolpe } from '../src/combat/elementos.js';
import { criarMembro } from '../src/core/personagem.js';
import { AFINIDADES, ELEMENTOS, RESISTENCIA } from '../src/data/elementos.js';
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

test('a resistência soma a pessoa e todas as peças, para mais e para menos', () => {
  const m = criarMembro('teo');
  assert.equal(resistencia(m, 'fogo'), -30);
  assert.deepEqual([afinidadeDaPessoa(m, 'fogo'), danoNaPessoa(20, m, 'fogo')], ['fraco', 26]);
  Object.assign(m.equipamento, { cabeca: 'elmoDeFerro', corpo: 'malha', bracos: 'manoplasDeFerro', pernas: 'grevasDeFerro' });
  assert.equal(resistencia(m, 'fogo'), 8); // -30 + 8 + 14 + 8 + 8
  assert.equal(afinidadeDaPessoa(m, 'fogo'), 'normal');
  assert.deepEqual([resistencia(m, 'raio'), afinidadeDaPessoa(m, 'raio'), danoNaPessoa(100, m, 'raio')], [-32, 'fraco', 132]);
  assert.equal(danoNaPessoa(1, m, 'fisico'), 1);
  m.equipamento.arma = 'cajadoDeMagma';
  assert.equal(elementoDaArma(m), 'fogo');
});

test('resistência nunca passa do limite, e comparar mostra só o que muda', () => {
  const m = criarMembro('teo');
  PESSOAS.teo.resistencias.vento = 500;
  assert.equal(resistencia(m, 'vento'), RESISTENCIA.maxima);
  delete PESSOAS.teo.resistencias.vento;
  m.equipamento.corpo = 'couro';
  assert.deepEqual(compararResistencias(m, 'malha'), { fisico: 10, fogo: 22, raio: -24 });
  assert.equal(m.equipamento.corpo, 'couro');
});

test('toda armadura com bônus tem um ponto fraco, e cada tipo cobre o corpo todo', () => {
  for (const [id, e] of Object.entries(EQUIPAMENTOS)) {
    if (e.lugar === 'arma' || !e.preco) continue;
    const valores = Object.values(e.res);
    assert.ok(valores.some((v) => v > 0) && valores.some((v) => v < 0), id);
  }
  for (const lugar of ['cabeca', 'corpo', 'bracos', 'pernas']) {
    assert.equal(Object.values(EQUIPAMENTOS).filter((e) => e.lugar === lugar && e.preco).length, 4, lugar);
  }
});

test('todos os elementos e afinidades usados nos dados existem', () => {
  for (const { resistencias: r } of Object.values(PESSOAS).filter((p) => p.base)) {
    assert.ok(Object.keys(r).every((e) => ELEMENTOS[e]) && Object.values(r).some((v) => v < 0) && Object.values(r).some((v) => v > 0));
  }
  for (const { afinidades } of INIMIGOS) {
    for (const [e, a] of Object.entries(afinidades)) assert.ok(ELEMENTOS[e] && AFINIDADES[a], `${e} ${a}`);
    assert.ok(Object.values(afinidades).includes('fraco'));
  }
  for (const i of INIMIGOS) assert.ok(ELEMENTOS[i.elemento], i.name);
  for (const h of Object.values(HABILIDADES)) assert.ok(h.cura || (ELEMENTOS[h.elemento] && h.poder));
  for (const v of Object.values(VOCACOES)) assert.ok(v.habilidades.every((id) => HABILIDADES[id]));
  for (const e of Object.values(EQUIPAMENTOS)) for (const x of [e.elemento, ...Object.keys(e.res ?? {})]) assert.ok(x === undefined || ELEMENTOS[x]);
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
