import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { SLIMES } from '../src/data/inimigos.js';

const raiz = new URL('../', import.meta.url);

test('não há emojis no jogo', () => {
  const arquivos = ['index.html', ...readdirSync(new URL('src', raiz), { recursive: true }).filter((f) => /\.(js|css)$/.test(f)).map((f) => `src/${f}`)];
  assert.ok(arquivos.length > 10);
  for (const f of arquivos) {
    const achado = readFileSync(new URL(f, raiz), 'utf8').match(/[\p{Extended_Pictographic}\p{Regional_Indicator}\u2190-\u21ff\ufe0f]/u);
    assert.equal(achado, null, `${f}: ${achado?.[0]}`);
  }
});

test('os slimes têm nome de cor simples', () => {
  assert.deepEqual(SLIMES.map((s) => s.name), ['Slime Verde', 'Slime Azul', 'Slime Vermelho']);
});
