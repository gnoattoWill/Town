import test from 'node:test';
import assert from 'node:assert/strict';
import { APARENCIA } from '../src/data/aparencia.js';
import { EQUIPAMENTOS, LUGARES } from '../src/data/equipamentos.js';
import { GRUPO_INICIAL, LUGARES_DAS_PESSOAS, MAX_NO_GRUPO, PESSOAS, RAIO_DE_CONVERSA, RECRUTAVEIS, VOCACOES } from '../src/data/pessoas.js';
import { PONTOS_DE_DESCANSO, RAIO_DESCANSO } from '../src/data/descanso.js';
import { ganharXp } from '../src/combat/regras.js';
import { comprar, criarMembro, equipar, limparAparencia, limparEquipamento, limparNome, recalcular, recrutar, trocarDeLugar } from '../src/core/personagem.js';
import { acessivel, distanciaNoMundo } from '../src/world/terreno.js';

test('toda pessoa usa só escolhas e equipamentos que existem', () => {
  for (const [id, p] of Object.entries(PESSOAS)) {
    assert.deepEqual(limparAparencia(p.aparencia, {}), p.aparencia, id);
    for (const [lugar, e] of Object.entries(p.equipamento)) assert.ok(e === null || EQUIPAMENTOS[e].lugar === lugar, id);
    assert.ok(p.funcao || (VOCACOES[p.vocacao] && p.base && p.equipamento.arma), id);
  }
  for (const [id, e] of Object.entries(EQUIPAMENTOS)) assert.ok(LUGARES[e.lugar] && e.preco >= 0, id);
  for (const o of Object.values(APARENCIA)) assert.ok(o.cores || o.formas);
});

test('o grupo inicial continua com os mesmos números de antes', () => {
  const dados = GRUPO_INICIAL.map((id) => criarMembro(id)).map((m) => [m.name, m.hp, m.maxHp, m.mp, m.maxMp, m.atk]);
  assert.deepEqual(dados, [['Herói', 100, 100, 30, 30, 22], ['Maga', 80, 80, 45, 45, 14]]);
});

test('a conta de atributos bate com subir de nível, com ou sem equipamento', () => {
  const m = criarMembro('hero');
  m.mochila.machado = 1;
  equipar(m, 'arma', 'machado');
  ganharXp(m, 500);
  const antes = { ...m };
  assert.deepEqual(recalcular(m), antes);
  assert.ok(m.level > 3);
});

test('equipar troca com a mochila da própria pessoa, soma os bônus e tirar não deixa vida sobrando', () => {
  const m = criarMembro('hero');
  const mochila = m.mochila;
  Object.assign(mochila, { malha: 1, lanca: 1 });
  assert.equal(equipar(m, 'corpo', 'malha'), true);
  assert.deepEqual([m.maxHp, m.hp, mochila.malha], [132, 100, 0]);
  m.hp = 132;
  assert.equal(equipar(m, 'corpo', null), true);
  assert.deepEqual([m.maxHp, m.hp, mochila.malha], [100, 100, 1]);
  assert.equal(equipar(m, 'arma', 'lanca'), true);
  assert.deepEqual([m.atk, mochila.espada, mochila.lanca], [26, 1, 0]);
  assert.equal(equipar(m, 'arma', null), false);
  assert.equal(equipar(m, 'arma', 'machado'), false); // não tem
  assert.equal(equipar(m, 'cabeca', 'malha'), false); // lugar errado
});

test('comprar desconta o ouro e o que já vem com alguém não está à venda', () => {
  const mochila = {};
  assert.equal(comprar(mochila, 13, 'lanca'), null);
  assert.equal(comprar(mochila, 14, 'lanca'), 0);
  assert.equal(comprar(mochila, 99, 'espada'), null);
  assert.deepEqual(mochila, { lanca: 1 });
});

test('recrutar cobra uma vez, chega no nível do Herói e, com o grupo cheio, vai para o acampamento', () => {
  const grupo = GRUPO_INICIAL.map((id) => criarMembro(id));
  const reserva = [];
  ganharXp(grupo[0], 35 + 47);
  assert.equal(recrutar(grupo, reserva, 7, 'bento'), null);
  assert.equal(recrutar(grupo, reserva, 30, 'bento'), 22);
  assert.equal(recrutar(grupo, reserva, 30, 'bento'), null);
  assert.deepEqual([grupo[2].level, grupo[2].hp, grupo[2].maxHp], [3, 150, 150]);
  assert.equal(recrutar(grupo, reserva, 30, 'teo'), 16);
  assert.deepEqual([grupo.length, reserva.map((m) => m.id)], [MAX_NO_GRUPO, ['teo']]);
  assert.equal(trocarDeLugar(grupo, reserva, 'teo'), false); // cheio
  assert.equal(trocarDeLugar(grupo, reserva, 'hero'), false); // nunca sai
  assert.equal(trocarDeLugar(grupo, reserva, 'mage'), true);
  assert.equal(trocarDeLugar(grupo, reserva, 'teo'), true);
  assert.deepEqual([grupo.map((m) => m.id), reserva.map((m) => m.id)], [['hero', 'bento', 'teo'], ['mage']]);
  assert.equal(recrutar(grupo, reserva, 99, 'rosa'), null);
});

test('nome não leva código para a página e nunca fica vazio', () => {
  assert.equal(limparNome('  Zé   do  Mato grande', 'X'), 'Zé do Mato');
  assert.equal(limparNome('<b>"&', 'Herói'), 'b');
  assert.equal(limparNome('  ', 'Herói'), 'Herói');
  assert.deepEqual(limparEquipamento(undefined, PESSOAS.hero.equipamento), PESSOAS.hero.equipamento);
});

test('todos têm seu lugar, onde se chega a pé, sem disputar o botão com a fogueira', () => {
  const ids = Object.keys(PESSOAS).filter((id) => id !== 'hero' && PESSOAS[id].funcao !== 'guilda'); // mestres ficam nas sedes
  assert.deepEqual(Object.keys(LUGARES_DAS_PESSOAS).sort(), ids.sort());
  const lugares = Object.values(LUGARES_DAS_PESSOAS);
  for (const [x, z] of lugares) {
    assert.ok(acessivel(x, z));
    assert.ok(PONTOS_DE_DESCANSO.every((f) => distanciaNoMundo(x, z, f.x, f.z) > RAIO_DESCANSO + RAIO_DE_CONVERSA));
    assert.equal(lugares.filter(([a, b]) => distanciaNoMundo(x, z, a, b) < 2).length, 1);
  }
});

test('cada pessoa tem a sua mochila, separada até de quem é igual', () => {
  const [a, b] = [criarMembro('hero'), criarMembro('hero')];
  a.mochila.erva = 50;
  assert.equal(b.mochila.erva, 2);
  assert.equal(PESSOAS.hero.mochila.erva, 2);
  assert.deepEqual(criarMembro('teo').mochila, {});
});
