import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { frequencia, lerNotas, segundosPorPasso } from '../src/core/musica.js';
import { MUSICAS } from '../src/data/musicas.js';
import { criarSom } from '../src/audio/som.js';

test('notas viram a frequência certa', () => {
  assert.equal(frequencia('A4'), 440);
  assert.equal(frequencia('A5'), 880);
  assert.ok(Math.abs(frequencia('C4') - 261.63) < 0.01);
  assert.ok(Math.abs(frequencia('G#4') - 415.3) < 0.01);
  assert.throws(() => frequencia('H4'));
  assert.equal(segundosPorPasso(120), 0.25);
});

test('músicas só têm notas válidas e todas as vozes fecham juntas', () => {
  for (const [nome, m] of Object.entries(MUSICAS)) {
    for (const v of m.vozes) {
      const notas = lerNotas(v.notas);
      assert.equal(notas.length, 64, nome);
      notas.filter(Boolean).forEach(frequencia);
    }
    for (const b of m.bateria) {
      assert.equal(lerNotas(b).length, 8, nome);
      assert.ok(lerNotas(b).every((p) => p === null || 'BCP'.includes(p)));
    }
  }
});

test('todo som e música pedidos pelo jogo existem', () => {
  const codigo = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8');
  const chamadas = [...codigo.matchAll(/som\.tocar\(([^;]*)\);/g)].flatMap((c) => [...c[1].matchAll(/'(\w+)'/g)]);
  const sons = new Set(chamadas.map((c) => c[1]).filter((n) => !['mage', 'hero'].includes(n)));
  assert.ok(sons.size > 10);
  const { nomes } = criarSom();
  for (const s of sons) assert.ok(nomes.includes(s), s);
  for (const [, m] of codigo.matchAll(/som\.musica\('(\w+)'\)/g)) assert.ok(MUSICAS[m], m);
});

test('sem áudio liberado, pedir som não quebra o jogo', () => {
  const som = criarSom({ criarContexto: () => { throw new Error('sem áudio'); } });
  som.liberar();
  som.tocar('parry');
  som.musica('batalha');
  som.atualizar();
  som.suspender();
  som.retomar();
});
