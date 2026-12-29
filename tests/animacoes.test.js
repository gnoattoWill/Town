import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HABILIDADES } from '../src/data/habilidades.js';
import { EQUIPAMENTOS } from '../src/data/equipamentos.js';
import { ESPADA, JEITOS } from '../src/data/movimento.js';
import { criarSom } from '../src/audio/som.js';

test('cada habilidade tem o seu próprio efeito, que existe, com tempo e som', () => {
  const lista = Object.values(HABILIDADES);
  assert.equal(new Set(lista.map((h) => h.efeito)).size, lista.length);
  const desenhos = readFileSync(new URL('../src/render/efeitos.js', import.meta.url), 'utf8');
  const { nomes } = criarSom();
  for (const h of lista) {
    assert.match(desenhos, new RegExp(`^  ${h.efeito}\\(`, 'm'));
    assert.ok(h.ficaMs > 0 && (h.jeito || h.vaiMs > 0), h.nome);
    assert.ok(nomes.includes(h.som), h.som);
    if (h.jeito) assert.ok(h.jeito === 'arma' || JEITOS[h.jeito], h.jeito);
  }
});

test('toda arma tem um movimento, e o golpe passa pela frente na hora em que pega', () => {
  for (const { modelo, lugar } of Object.values(EQUIPAMENTOS)) if (lugar === 'arma') assert.ok(JEITOS[modelo], modelo);
  for (const [nome, { quadros, fita }] of Object.entries(JEITOS)) {
    assert.equal(quadros[0][0], 0);
    assert.equal(quadros.at(-1)[0], 1);
    assert.ok(quadros.every((q, i) => q.length === 6 && (!i || q[0] > quadros[i - 1][0])), nome);
    const pega = quadros.find((q) => q[0] === ESPADA.acertoEm);
    assert.ok(pega && Math.abs(pega[1]) < 0.5 && Math.abs(pega[2]) < 1, nome);
    assert.equal(fita.length, 2);
  }
});
