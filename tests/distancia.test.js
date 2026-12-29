import test from 'node:test';
import assert from 'node:assert/strict';
import { BIOMAS } from '../src/data/biomas.js';
import { CLAREIRA, DECORACOES } from '../src/world/decoracao.js';
import { CURVATURA_PADRAO, alcanceDaVista, horizonte, queda } from '../src/world/curvatura.js';
import { HALF_WORLD, TOPO_DA_ILHA, alturaDoChao, distanciaNoMundo, getTerrainInfoAt } from '../src/world/terreno.js';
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

test('além do alcance da vista, nem o topo da ilha aparece', () => {
  // Traça a linha do olho até o topo de algo distante: antes do alcance pode passar; depois, o chão tapa sempre
  for (const curva of [0.002, CURVATURA_PADRAO, 0.03]) {
    for (const zoom of [0.55, 2.15]) {
      const [altura, recuo] = [7.6 * zoom, 12.2 * zoom];
      const alcance = alcanceDaVista(altura, recuo, curva, TOPO_DA_ILHA);
      for (const d of [alcance + 1, alcance * 1.3, alcance * 2]) {
        const alvo = TOPO_DA_ILHA - queda(d, curva);
        let tapado = false;
        for (let f = 0.01; f < 1; f += 0.005) {
          const dz = f * (d + recuo) - recuo;
          if (altura + (alvo - altura) * f < -queda(dz, curva)) tapado = true;
        }
        assert.ok(tapado, `curva ${curva}, zoom ${zoom}, distância ${d}`);
      }
    }
  }
});
