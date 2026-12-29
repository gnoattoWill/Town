import test from 'node:test';
import assert from 'node:assert/strict';
import { abreAoSoltar } from '../src/core/barra.js';
import { ESPACOS } from '../src/data/inventario.js';

test('um toque na alça abre e fecha a barra', () => {
  assert.equal(abreAoSoltar(false, 0), true);
  assert.equal(abreAoSoltar(true, 3), false);
});

test('puxar para cima abre e para baixo fecha', () => {
  for (const estava of [true, false]) {
    assert.equal(abreAoSoltar(estava, 60), true);
    assert.equal(abreAoSoltar(estava, -60), false);
  }
});

test('a grade fecha linhas inteiras em pé e deitado', () => {
  assert.equal(ESPACOS % 6, 0);
  assert.equal(ESPACOS % 12, 0);
});
