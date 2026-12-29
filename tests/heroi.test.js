import test from 'node:test';
import assert from 'node:assert/strict';
import { malhaDaPeca } from '../src/core/malha.js';
import { correndo, descidaDoQuadril, esquiva, guarda, parado, soco } from '../src/core/poses.js';
import { ESQUIVA, PECAS, SOCO, TEXTURA_PX } from '../src/data/heroi.js';

const malhas = Object.fromEntries(PECAS.map((p) => [p.nome, malhaDaPeca(p, TEXTURA_PX)]));
const alturaDaJunta = (nome) => {
  const p = PECAS.find((q) => q.nome === nome);
  return p.pos[1] + (p.pai ? alturaDaJunta(p.pai) : 0);
};
const alturas = (nome) => malhas[nome].posicoes.filter((_, i) => i % 3 === 1).map((y) => y + alturaDaJunta(nome));

test('o Herói tem 256 triângulos', () => {
  assert.equal(Object.values(malhas).reduce((n, m) => n + m.posicoes.length / 9, 0), 256);
});

test('a cabeça é 1/4 da altura', () => {
  const todas = PECAS.flatMap((p) => alturas(p.nome));
  const topo = Math.max(...todas);
  const queixo = Math.min(...alturas('cabeca'));
  assert.ok(Math.abs(Math.min(...todas)) < 1e-9, 'pés no chão');
  assert.ok(Math.abs((topo - queixo) / topo - 0.25) < 0.01, `${(topo - queixo) / topo}`);
});

test('a textura de cada peça fica dentro da imagem', () => {
  for (const [nome, { uvs }] of Object.entries(malhas)) assert.ok(uvs.every((v) => v >= 0 && v <= 1), nome);
});

test('o braço está esticado para a frente quando o soco acerta', () => {
  // 234 ms na exploração e 260 ms na batalha
  for (const ms of [234, 260]) {
    const p = soco(ms, guarda(0), SOCO);
    assert.equal(p.antebracoD[0], 0);
    assert.ok(p.bracoD[0] < -1.3);
  }
});

test('soco e esquiva começam e terminam na pose de antes', () => {
  const base = guarda(1);
  for (const [f, t] of [[soco, SOCO], [esquiva, ESQUIVA]]) {
    assert.deepEqual(f(0, base, t), base);
    assert.deepEqual(f(t.fimMs, base, t), base);
  }
});

test('a bota mais baixa encosta no chão em todas as poses', () => {
  const girar = ([y, z], a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
  const quadril = alturaDaJunta('coxaD');
  const joelho = PECAS.find((p) => p.nome === 'canelaD').pos[1];
  const maisBaixo = (pose) => {
    const ys = ['D', 'E'].flatMap((lado) => {
      const { posicoes } = malhas[`canela${lado}`];
      return Array.from({ length: posicoes.length / 3 }, (_, i) => {
        const [y, z] = girar([posicoes[i * 3 + 1], posicoes[i * 3 + 2]], pose[`canela${lado}`][0]);
        return girar([y + joelho, z], pose[`coxa${lado}`][0])[0] * Math.cos(pose[`coxa${lado}`][2]);
      });
    });
    return quadril - descidaDoQuadril(pose) + Math.min(...ys);
  };
  for (let i = 0; i < 40; i++) {
    const g = guarda(i / 5);
    for (const p of [parado(i / 5), correndo(i / 5), g, soco(i * 20, g, SOCO), esquiva(i * 11, g, ESQUIVA)]) {
      assert.ok(Math.abs(maisBaixo(p)) < 0.03, `${maisBaixo(p)}`);
    }
  }
});
