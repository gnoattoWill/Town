import test from 'node:test';
import assert from 'node:assert/strict';
import { HABILIDADES } from '../src/data/habilidades.js';
import { LUGARES_DAS_PESSOAS, PESSOAS, VOCACOES } from '../src/data/pessoas.js';
import { PONTOS_DE_DESCANSO } from '../src/data/descanso.js';
import { criarMembro } from '../src/core/personagem.js';
import { aprender, ehMagia, habilidadesDe, limparMagias } from '../src/core/magias.js';

const professores = Object.keys(PESSOAS).filter((id) => PESSOAS[id].funcao === 'professor');

test('aprender gasta ouro, vale só para aquela pessoa e não se repete', () => {
  const heroi = criarMembro('hero');
  const outro = criarMembro('hero');
  assert.deepEqual(habilidadesDe(heroi), ['feroz', 'lamina']);
  assert.equal(aprender(heroi, 11, 'anselmo', 'curar'), null); // falta ouro
  assert.equal(aprender(heroi, 99, 'anselmo', 'raio'), null); // ele não ensina
  assert.equal(aprender(heroi, 99, 'tiao', 'curar'), null); // não é professor
  assert.equal(aprender(heroi, 20, 'anselmo', 'curar'), 8);
  assert.equal(aprender(heroi, 99, 'anselmo', 'curar'), null); // já sabe
  assert.deepEqual(habilidadesDe(heroi), ['feroz', 'lamina', 'curar']);
  assert.deepEqual(outro.magias, []);
  assert.deepEqual(PESSOAS.mage.magias, ['fagulha']);
});

test('toda magia tem um professor, e há um professor em cada fogueira', () => {
  const magias = Object.keys(HABILIDADES).filter(ehMagia);
  assert.deepEqual(professores.flatMap((id) => PESSOAS[id].ensina).sort(), magias.sort());
  for (const v of Object.values(VOCACOES)) assert.ok(!v.habilidades.some(ehMagia));
  for (const f of PONTOS_DE_DESCANSO) {
    assert.equal(professores.filter((id) => Math.hypot(LUGARES_DAS_PESSOAS[id][0] - f.x, LUGARES_DAS_PESSOAS[id][1] - f.z) < 8).length, 1, f.id);
  }
});

test('magia que não existe sai do arquivo salvo', () => {
  assert.deepEqual(limparMagias(['raio', 'raio', 'feroz', 'constructor', 3]), ['raio']);
  assert.deepEqual(limparMagias(undefined, ['fagulha']), ['fagulha']);
});
