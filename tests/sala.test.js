import test from 'node:test';
import assert from 'node:assert/strict';
import { SLIMES } from '../src/data/inimigos.js';
import { PARTY_INICIAL } from '../src/data/party.js';
import { SALA } from '../src/data/sala.js';
import { BLOCO, LADO, MEIA_SALA, acharNaPlanta, centro, getTerrainInfoAt } from '../src/world/terreno.js';

test('a debug room é quadrada, com um lugar para o jogador e um para cada slime', () => {
  assert.ok(SALA.planta.every((linha) => linha.length === LADO));
  assert.equal(LADO % SALA.biomas.length, 0);
  assert.equal(acharNaPlanta('@').length, 1);
  SLIMES.forEach((_, i) => assert.equal(acharNaPlanta(String(i + 1)).length, 1));
});

test('as paredes seguram, e mar e montanha não deixam passar', () => {
  assert.equal(getTerrainInfoAt(0, MEIA_SALA + 3).walkable, false);
  assert.equal(getTerrainInfoAt(-MEIA_SALA, 0).walkable, false);
  for (const letra of '~^') for (const { x, z } of acharNaPlanta(letra)) assert.equal(getTerrainInfoAt(x, z).walkable, false);
  for (const letra of '@123*=a') for (const { x, z } of acharNaPlanta(letra)) assert.equal(getTerrainInfoAt(x, z).walkable, true);
});

test('a sala tem os três biomas, e o jogador começa longe dos slimes', () => {
  assert.deepEqual([0, 7, 14].map((i) => getTerrainInfoAt(...centro(i, 4)).biome), SALA.biomas);
  assert.equal(getTerrainInfoAt(...centro(12, 6)).type, 'river');
  const [eu] = acharNaPlanta('@');
  for (const n of '123') {
    const [s] = acharNaPlanta(n);
    assert.ok(Math.hypot(s.x - eu.x, s.z - eu.z) > 7.5 + BLOCO);
  }
});

test('o grupo é só o jogador', () => {
  assert.deepEqual(PARTY_INICIAL.map((m) => m.id), ['hero']);
});
