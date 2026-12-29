import test from 'node:test';
import assert from 'node:assert/strict';
import { SLIMES } from '../src/data/inimigos.js';
import { PARTY_INICIAL } from '../src/data/party.js';
import { SALA } from '../src/data/sala.js';
import { BLOCO, LADO, MEIA_SALA, acharNaPlanta, podeAndar } from '../src/world/terreno.js';

test('a debug room é quadrada, com um lugar para o jogador e um para cada slime', () => {
  assert.ok(SALA.planta.every((linha) => linha.length === LADO));
  assert.equal(acharNaPlanta('@').length, 1);
  SLIMES.forEach((_, i) => assert.equal(acharNaPlanta(String(i + 1)).length, 1));
});

test('as paredes seguram, e todo o chão da planta é livre', () => {
  assert.equal(podeAndar(0, MEIA_SALA + 3), false);
  assert.equal(podeAndar(-MEIA_SALA, 0), false);
  for (const letra of '.@123*') for (const { x, z } of acharNaPlanta(letra)) assert.equal(podeAndar(x, z), true);
});

test('o jogador começa longe dos slimes', () => {
  const [eu] = acharNaPlanta('@');
  for (const n of '123') {
    const [s] = acharNaPlanta(n);
    assert.ok(Math.hypot(s.x - eu.x, s.z - eu.z) > 7.5 + BLOCO);
  }
});

test('o grupo é só o jogador', () => {
  assert.deepEqual(PARTY_INICIAL.map((m) => m.id), ['hero']);
});
