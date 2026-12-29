import test from 'node:test';
import assert from 'node:assert/strict';
import { ESPADA, MIRA, MOVIMENTO } from '../src/data/movimento.js';
import { acelerar, escolherAlvo, girar } from '../src/world/movimento.js';

const em = (baseX, extra = {}) => ({ baseX, baseZ: 0, ...extra });
const sim = () => true;

test('acelerar dá o mesmo resultado a 30 e a 120 quadros e para de vez', () => {
  const correr = (fps) => {
    const v = { x: 0, z: 0 };
    for (let i = 0; i < fps * 0.2; i++) acelerar(v, MOVIMENTO.velocidade, 0, 1 / fps);
    return v;
  };
  assert.ok(Math.abs(correr(30).x - correr(120).x) < 1e-9);
  assert.ok(correr(30).x > MOVIMENTO.velocidade * 0.9);
  const v = correr(30);
  for (let i = 0; i < 12; i++) acelerar(v, 0, 0, 1 / 30);
  assert.deepEqual(v, { x: 0, z: 0 });
});

test('girar vai pelo lado mais curto', () => {
  assert.ok(girar(3, -3, 0.016) > 3);
  assert.ok(Math.abs(girar(0, 1, 10) - 1) < 1e-6);
});

test('a mira prende no inimigo mais próximo e só dentro do alcance', () => {
  const [a, b] = [em(4), em(-3)];
  assert.equal(escolherAlvo([a, b], 0, 0, null, sim), b);
  assert.equal(escolherAlvo([em(MIRA.prende + 0.1)], 0, 0, null, sim), null);
});

test('a mira não fica trocando: só solta longe ou se outro chegar bem mais perto', () => {
  const [a, b] = [em(4), em(-3.5)];
  assert.equal(escolherAlvo([a, b], 0, 0, a, sim), a);
  assert.equal(escolherAlvo([a, em(-2)], 0, 0, a, sim).baseX, -2);
  assert.equal(escolherAlvo([em(0)], 0, MIRA.solta - 0.1, null, sim), null);
  const c = em(0);
  assert.equal(escolherAlvo([c], 0, MIRA.solta - 0.1, c, sim), c);
  assert.equal(escolherAlvo([c], 0, MIRA.solta + 0.1, c, sim), null);
});

test('quem foi vencido ou está fora de alcance não fica na mira', () => {
  const a = em(2, { defeated: true });
  assert.equal(escolherAlvo([a], 0, 0, a, (e) => !e.defeated), null);
});

test('o golpe da espada pega em menos de um décimo de segundo', () => {
  assert.ok(ESPADA.giroMs * ESPADA.acertoEm < 100 && ESPADA.giroMs + ESPADA.seguraMs <= 250);
});
