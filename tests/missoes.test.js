import test from 'node:test';
import assert from 'node:assert/strict';
import { recompensa } from '../src/combat/descanso.js';
import { aprender } from '../src/core/magias.js';
import { aceitar, andamento, criarMissoes, entrarNaGuilda, entregar, limparMissoes, missao, missaoDaVez, missoesDe, nomeDoPosto, postoNaGuilda, registrar, situacao, vantagem } from '../src/core/missoes.js';
import { comprar, criarMembro } from '../src/core/personagem.js';
import { comDesconto } from '../src/core/precos.js';
import { EQUIPAMENTOS } from '../src/data/equipamentos.js';
import { GUILDAS, POSTOS } from '../src/data/guildas.js';
import { INIMIGOS } from '../src/data/inimigos.js';
import { ITENS } from '../src/data/itens.js';
import { LUGARES } from '../src/data/lugares.js';
import { MISSOES } from '../src/data/missoes.js';
import { PESSOAS } from '../src/data/pessoas.js';
import { BAUS } from '../src/world/tesouros.js';
import { INTERIORES } from '../src/world/terreno.js';

const NADA = { achados: [], magias: 0 };

test('toda missão pode ser cumprida: dono, alvos, lugares e prêmios existem', () => {
  assert.equal(new Set(MISSOES.map((m) => m.id)).size, MISSOES.length);
  const lugar = (id) => LUGARES.find((l) => l.id === id);
  for (const { id, dono, objetivo: { tipo, alvo, alvos, total }, mapa, premio } of MISSOES) {
    assert.ok(GUILDAS[dono] || PESSOAS[dono].funcao === 'missao', id);
    assert.ok(total > 0 && premio.ouro > 0 && mapa.every(lugar), id);
    assert.ok(premio.itens.every((i) => ITENS[i] || EQUIPAMENTOS[i]), id);
    if (tipo === 'vencer') assert.ok(INIMIGOS.some((i) => i.name === alvo || i.bioma === alvo), id);
    else if (tipo === 'guardiao') assert.ok(INTERIORES.some((i) => i.lugar.id === alvo && i.inimigos.some((e) => e.quantos)), id);
    else if (tipo === 'bau') assert.ok(BAUS.some((b) => b.id === alvo), id);
    else if (tipo === 'visitar') assert.ok(alvos.length === total && alvos.every(lugar), id);
    else assert.ok(['aparar', 'esquivar', 'fraqueza', 'baus', 'magias'].includes(tipo), id);
  }
});

test('cada guilda tem uma sede com mestre, um posto por missão e uma vantagem só dela', () => {
  for (const [id, g] of Object.entries(GUILDAS)) {
    const [sede, outra] = INTERIORES.filter((i) => i.guilda === id);
    assert.ok(sede.mestre && !outra, id);
    assert.equal(sede.lugar.nome, g.onde);
    assert.equal(PESSOAS[g.mestre].funcao, 'guilda');
    assert.equal(missoesDe(id).length, POSTOS.length - 1);
  }
  assert.equal(new Set(Object.values(GUILDAS).map((g) => g.vantagem.tipo)).size, 3);
});

test('missão de guilda pede entrar antes, e vem uma por vez', () => {
  const e = criarMissoes();
  assert.equal(situacao(e, missao('g1'), NADA), 'fechada');
  assert.equal(aceitar(e, 'g1'), false);
  assert.equal(entrarNaGuilda(e, 'guerreiros'), true);
  assert.equal(entrarNaGuilda(e, 'guerreiros'), false);
  assert.equal(entrarNaGuilda(e, 'padeiros'), false);
  assert.equal(aceitar(e, 'g2'), false);
  assert.equal(aceitar(e, 'g1'), true);
  assert.equal(aceitar(e, 'g1'), false);
  assert.equal(aceitar(e, 'v1'), true); // gente das vilas não pede guilda
});

test('só conta o que é do objetivo, depois de aceitar, e o prêmio sai uma vez', () => {
  const e = criarMissoes();
  const bolsa = {};
  registrar(e, 'vencer', ['Lobo Cinzento', 'floresta']);
  aceitar(e, 'v2');
  registrar(e, 'vencer', ['Slime Esmeralda', 'campo']);
  registrar(e, 'aparar');
  assert.equal(andamento(e, missao('v2'), NADA), 0);
  for (let i = 0; i < 2; i++) registrar(e, 'vencer', ['Lobo Cinzento', 'floresta']);
  assert.equal(entregar(e, 'v2', NADA, bolsa), null);
  for (let i = 0; i < 5; i++) registrar(e, 'vencer', ['Lobo Cinzento', 'floresta']);
  assert.equal(andamento(e, missao('v2'), NADA), 3);
  assert.equal(entregar(e, 'v2', NADA, bolsa), 20);
  assert.deepEqual(bolsa, { erva: 2 });
  assert.equal(entregar(e, 'v2', NADA, bolsa), null);
  assert.equal(missaoDaVez(e, 'jonas'), null);
});

test('lugares, baús e magias valem mesmo se vieram antes da missão', () => {
  const e = criarMissoes();
  entrarNaGuilda(e, 'ladroes');
  aceitar(e, 'l1');
  aceitar(e, 'v1');
  const mundo = { achados: ['farol', 'bau-farol-0', 'bau-navio-0'], magias: 0 };
  assert.equal(situacao(e, missao('v1'), mundo), 'pronta');
  assert.equal(andamento(e, missao('l1'), mundo), 2);
  assert.equal(situacao(e, missao('l1'), mundo), 'andando');
  assert.equal(andamento(e, missao('m3'), { achados: [], magias: 9 }), 4);
});

test('com duas missões entregues a vantagem da guilda passa a valer', () => {
  const e = { guildas: ['guerreiros'], ativas: {}, feitas: ['g1'] };
  assert.equal(vantagem(e, 'loja'), 0);
  e.feitas.push('g2');
  assert.equal(vantagem(e, 'loja'), 20);
  assert.equal(vantagem(e, 'ouro'), 0);
  assert.equal(postoNaGuilda(e, 'guerreiros'), 2);
  assert.equal(nomeDoPosto(2), 'Veterano');
  assert.equal(nomeDoPosto(9), 'Campeão');
});

test('a vantagem muda o preço cobrado e o ouro ganho', () => {
  assert.equal(comDesconto(14, 20), 12);
  assert.equal(comDesconto(1, 99), 1);
  assert.equal(comprar({}, 11, 'lanca', 20), null);
  assert.equal(comprar({}, 12, 'lanca', 20), 0);
  assert.equal(comprar({}, 99, 'espada', 20), null); // a que não se vende
  const m = criarMembro('hero');
  assert.equal(aprender(m, 9, 'anselmo', 'curar', 20), null);
  assert.equal(aprender(m, 10, 'anselmo', 'curar', 20), 0);
  assert.equal(recompensa(INIMIGOS.slice(0, 3), 20).ouro, 15);
});

test('missões salvas estragadas ou de jogo antigo viram um estado válido', () => {
  assert.deepEqual(limparMissoes(undefined), criarMissoes());
  assert.deepEqual(limparMissoes({ guildas: ['magos', 'magos', 'x'], ativas: { m1: 2, v1: -1, g1: 3, y: 1, v2: 'a' }, feitas: ['g1', 'z'] }), {
    guildas: ['magos'], ativas: { m1: 2 }, feitas: ['g1']
  });
});
