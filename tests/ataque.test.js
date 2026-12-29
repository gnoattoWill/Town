import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarAtaque } from '../src/combat/ataque.js';
import { ATAQUE_DO_GRUPO, DESVIO_MS, GOLPES_POR_ATAQUE, JANELA_DE_ATAQUE as j } from '../src/data/golpes.js';

test('o ataque acerta nos limites exatos da folga e erra fora dela', () => {
  assert.equal(avaliarAtaque(0, j), 'acertou');
  assert.equal(avaliarAtaque(140, j), 'acertou');
  assert.equal(avaliarAtaque(141, j), 'errou');
  assert.equal(avaliarAtaque(-120, j), 'acertou');
  assert.equal(avaliarAtaque(-121, j), 'errou');
});

test('toque muito adiantado não gasta a tentativa', () => {
  assert.equal(avaliarAtaque(350, j), 'errou');
  assert.equal(avaliarAtaque(351, j), 'ignorado');
});

test('cada golpe tem o seu preparo, com tempo para ler e para o inimigo voltar do desvio', () => {
  assert.equal(ATAQUE_DO_GRUPO.preparoMs.length, GOLPES_POR_ATAQUE);
  assert.ok(ATAQUE_DO_GRUPO.preparoMs.every((ms) => ms > j.escuta && ms > DESVIO_MS));
});
