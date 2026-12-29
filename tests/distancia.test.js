import test from 'node:test';
import assert from 'node:assert/strict';
import { CLAREIRA, DECORACOES } from '../src/world/decoracao.js';
import { CURVATURA_PADRAO, QUEDA_MAX, horizonte, queda } from '../src/world/curvatura.js';
import { HALF_WORLD, alturaDoChao, distanciaNoMundo, getTerrainInfoAt } from '../src/world/terreno.js';
import { readFileSync } from 'node:fs';

test('cada bioma tem a sua planta, em bloco plano e longe do acampamento', () => {
  const tipos = { campo: 'arvore', floresta: 'pinheiro', deserto: 'cacto' };
  for (const tipo of Object.values(tipos)) assert.ok(DECORACOES.filter((d) => d.tipo === tipo).length > 15, tipo);
  for (const d of DECORACOES) {
    const c = getTerrainInfoAt(d.x, d.z);
    assert.ok(c.type === 'land' && !c.rampa);
    assert.equal(tipos[c.biome], d.tipo);
    assert.equal(d.y, alturaDoChao(d.x, d.z));
    assert.ok(distanciaNoMundo(d.x, d.z, 0, 0) >= CLAREIRA);
  }
});

test('o horizonte fica longe, mas antes do ponto em que o mundo se repete', () => {
  const zoom = 2.15;
  const d = horizonte(7.6 * zoom, 12.2 * zoom, CURVATURA_PADRAO);
  assert.ok(d > 40 && d < HALF_WORLD, String(d));
});

test('a curvatura calculada é a mesma do desenho', () => {
  const shader = readFileSync(new URL('../src/render/rollingLog.js', import.meta.url), 'utf8');
  assert.ok(shader.includes(`min(dz * dz * uCurve, ${QUEDA_MAX.toFixed(1)})`));
  assert.equal(queda(10, 0.01), 1);
  assert.equal(queda(1000, 0.01), QUEDA_MAX);
});
