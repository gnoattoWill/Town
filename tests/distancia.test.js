import test from 'node:test';
import assert from 'node:assert/strict';
import { BIOMAS } from '../src/data/biomas.js';
import { ALCANCE_FRENTE, CLAREIRA, DECORACOES, plantasEmVolta } from '../src/world/decoracao.js';
import { CURVATURA_PADRAO, horizonte, queda } from '../src/world/curvatura.js';
import { HALF_WORLD, alturaDoChao, distanciaNoMundo, getTerrainInfoAt } from '../src/world/terreno.js';
import { readFileSync } from 'node:fs';

test('cada bioma tem a sua planta, em bloco plano e longe do acampamento', () => {
  for (const { planta: tipo } of Object.values(BIOMAS)) assert.ok(DECORACOES.filter((d) => d.tipo === tipo).length > 15, tipo);
  for (const d of DECORACOES) {
    const c = getTerrainInfoAt(d.x, d.z);
    assert.ok(c.type === 'land' && !c.rampa);
    assert.equal(BIOMAS[c.biome].planta, d.tipo);
    assert.equal(d.y, alturaDoChao(d.x, d.z));
    assert.ok(distanciaNoMundo(d.x, d.z, 0, 0) >= CLAREIRA);
  }
});

test('o horizonte fica longe, mas sem passar do tamanho da ilha', () => {
  const zoom = 2.15;
  const d = horizonte(7.6 * zoom, 12.2 * zoom, CURVATURA_PADRAO);
  assert.ok(d > 40 && d < HALF_WORLD, String(d));
});

test('a curvatura calculada é a mesma do desenho', () => {
  const shader = readFileSync(new URL('../src/render/rollingLog.js', import.meta.url), 'utf8');
  assert.ok(shader.includes('dz * dz * uCurve'));
  assert.equal(queda(10, 0.01), 1);
});

test('objetos distantes viram silhueta, mas nunca somem na cor do céu', () => {
  const canais = (c) => [c >> 16, (c >> 8) & 255, c & 255];
  for (const [nome, b] of Object.entries(BIOMAS)) {
    const [ar, ceu] = [canais(b.ar), canais(b.ceu)];
    assert.ok(ceu.every((v, i) => v > ar[i]), `${nome}: o ar tem de ser mais escuro que o céu`);
  }
});

test('nenhuma planta que apareceria no horizonte fica de fora', () => {
  // Curvatura mínima do ajuste, câmera mais alta e planta alta no chão mais alto
  const [curva, zoom, topo] = [0.002, 2.15, 6.5 + 4 * 0.7];
  const alcance = horizonte(7.6 * zoom, 12.2 * zoom, curva) + Math.sqrt(topo / curva);
  assert.ok(alcance <= ALCANCE_FRENTE, String(alcance));
  const { perto, longe } = plantasEmVolta(0, 0);
  assert.equal(new Set([...perto, ...longe]).size, perto.length + longe.length);
  assert.ok(perto.length > 0 && longe.length > perto.length);
});
