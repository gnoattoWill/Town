import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarAtaque } from '../src/combat/ataque.js';
import { JANELA_DE_ATAQUE as j, PREPARO_DO_ATAQUE_MS } from '../src/data/golpes.js';

test('o ataque acerta nos limites exatos da folga e erra fora dela', () => {
  assert.equal(avaliarAtaque(0, j), 'acertou');
  assert.equal(avaliarAtaque(140, j), 'acertou');
  assert.equal(avaliarAtaque(141, j), 'errou');
  assert.equal(avaliarAtaque(-120, j), 'acertou');
  assert.equal(avaliarAtaque(-121, j), 'errou');
});

test('toque muito adiantado não gasta a tentativa', () => {
  assert.equal(avaliarAtaque(300, j), 'errou');
  assert.equal(avaliarAtaque(301, j), 'ignorado');
});

test('o quadrado fecha rápido, mas sobra tempo para ver antes de valer', () => {
  assert.ok(PREPARO_DO_ATAQUE_MS <= 500);
  assert.ok(PREPARO_DO_ATAQUE_MS - j.antes >= 250);
  assert.ok(PREPARO_DO_ATAQUE_MS > j.escuta);
});
