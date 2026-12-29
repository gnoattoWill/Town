import test from 'node:test';
import assert from 'node:assert/strict';
import { celulaDoPixel, mapaReduzido } from '../src/world/mapa.js';
import { GRADE, celulaEm } from '../src/world/terreno.js';

test('o mapa reduzido tem um pixel por quadrado e escolhe um chão que existe ali', () => {
  for (const blocos of [1, 2]) {
    const { lado, cores } = mapaReduzido(blocos);
    assert.equal(lado, GRADE / blocos);
    assert.equal(cores.length, lado * lado);
  }
  for (let y = 0; y < GRADE / 2; y++) {
    for (let x = 0; x < GRADE / 2; x++) {
      const c = celulaDoPixel(x, y, 2);
      const quatro = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => celulaEm(x * 2 + i, y * 2 + j));
      assert.ok(quatro.includes(c));
      // rio que ocupa metade do quadrado continua no mapa
      const rios = quatro.filter((q) => q.type === 'river' && !q.congelado);
      if (rios.length === 2 && new Set(rios.map((r) => r.biome)).size === 1) assert.equal(c.type, 'river');
    }
  }
});
