import test from 'node:test';
import assert from 'node:assert/strict';
import { lugarNoCarrossel, opcaoNoMeio } from '../src/core/carrossel.js';

test('as opções dão a volta pelo caminho mais curto', () => {
  assert.deepEqual([0, 1, 2, 3].map((i) => lugarNoCarrossel(i, 0, 4)), [0, 1, 2, -1]);
  assert.deepEqual([0, 1, 2, 3].map((i) => lugarNoCarrossel(i, 3, 4)), [1, 2, -1, 0]);
  assert.equal(lugarNoCarrossel(0, 4, 4), 0);
  assert.equal(lugarNoCarrossel(3, -1, 4), 0);
  assert.equal(lugarNoCarrossel(1, 0.5, 4), 0.5);
});

test('girar em qualquer sentido sempre deixa uma opção no meio', () => {
  assert.deepEqual([-1, 0, 1.4, 1.6, 4, 9].map((p) => opcaoNoMeio(p, 4)), [3, 0, 1, 2, 0, 1]);
});
