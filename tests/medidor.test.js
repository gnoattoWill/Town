import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RESOLUCOES, criarAjusteDeResolucao, criarMedidor } from '../src/core/medidor.js';
import { VERSAO } from '../src/versao.js';

const ler = (nome) => readFileSync(new URL(`../${nome}`, import.meta.url), 'utf8');

test('o medidor mostra o fps e o quadro mais lento dos últimos 10 s', () => {
  const m = criarMedidor();
  let t = 0;
  const andar = (n, ms) => { for (let i = 0; i < n; i++) m.quadro((t += ms)); };
  andar(121, 1000 / 60);
  assert.deepEqual(m.ler(), { fps: 60, media: 60, minimo: 60 });
  andar(1, 100);
  andar(60, 1000 / 60);
  assert.equal(m.ler().fps, 60);
  assert.equal(m.ler().minimo, 10);
  andar(660, 1000 / 60);
  assert.equal(m.ler().minimo, 60);
});

test('aba escondida não conta como lentidão', () => {
  const m = criarMedidor();
  for (const t of [0, 20, 40, 9000, 9020]) m.quadro(t);
  assert.equal(m.ler().minimo, 50);
});

test('a resolução só baixa depois de 2 s lentos e para no último degrau', () => {
  const a = criarAjusteDeResolucao();
  assert.equal(a.avaliar(30, 0), null);
  assert.equal(a.avaliar(60, 1500), null);
  assert.equal(a.avaliar(30, 2500), null);
  assert.equal(a.avaliar(30, 4500), RESOLUCOES[1]);
  // cada degrau deixa mais rápido, mas nunca o bastante
  for (let t = 5000; t < 60000; t += 500) a.avaliar(45 / a.atual(), t);
  assert.equal(a.atual(), RESOLUCOES.at(-1));
});

test('se baixar a resolução não ajuda, a imagem volta a ser nítida e fica assim', () => {
  const a = criarAjusteDeResolucao();
  for (let t = 0; t < 60000; t += 500) a.avaliar(30, t);
  assert.equal(a.atual(), RESOLUCOES[0]);
});

test('a versão é a mesma no jogo, no package.json e no GDD', () => {
  assert.equal(JSON.parse(ler('package.json')).version, VERSAO);
  assert.ok(ler('GDD.md').includes(`| Versão | ${VERSAO.replace(/\.0$/, '')} `));
});
