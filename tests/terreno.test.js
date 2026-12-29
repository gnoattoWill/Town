import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALTURA_NIVEL, CELULA, GRADE, HALF_WORLD, NIVEL_MAR_FUNDO, WORLD_SIZE,
  acessivel, acompanharChao, alturaDoChao, celulaEm, criarPasso, inclinacaoParaVer, getTerrainInfoAt, podePassar
} from '../src/world/terreno.js';
import { ehMarFundo, faixasDeMarFundo, montarPedaco, fundoVisivel } from '../src/world/blocos.js';
import { BIOMAS } from '../src/data/biomas.js';
import { PONTOS_DE_DESCANSO } from '../src/data/descanso.js';

const todas = [];
for (let z = 0; z < GRADE; z++) for (let x = 0; x < GRADE; x++) todas.push(celulaEm(x, z));
const centro = (c) => [(c.cx + 0.5) * CELULA - HALF_WORLD, (c.cz + 0.5) * CELULA - HALF_WORLD];

test('o mundo tem blocos, rampas, paredões e fundo em níveis diferentes', () => {
  assert.ok(todas.every((c) => Number.isInteger(c.nivel)));
  assert.ok(todas.filter((c) => c.rampa).length > 300);
  const paredoes = todas.filter((c) => c.type === 'land' && celulaEm(c.cx + 1, c.cz).type === 'land'
    && Math.abs(c.nivel - celulaEm(c.cx + 1, c.cz).nivel) >= 2);
  assert.ok(paredoes.length > 30, String(paredoes.length));
  assert.ok(new Set(todas.filter((c) => c.type === 'ocean').map((c) => c.nivel)).size >= 3);
});

test('degrau de um nível passa, paredão de dois não, e vale nos dois sentidos', () => {
  let degraus = 0;
  let paredoes = 0;
  for (const a of todas) {
    const b = celulaEm(a.cx + 1, a.cz);
    if (!a.walkable || !b.walkable || a.rampa || b.rampa) continue;
    const [x, z] = centro(a);
    const xa = x + CELULA / 2 - 0.05;
    const xb = x + CELULA / 2 + 0.05;
    const passa = Math.abs(a.nivel - b.nivel) <= 1;
    assert.equal(podePassar(xa, z, xb, z), passa);
    assert.equal(podePassar(xb, z, xa, z), passa);
    if (a.nivel !== b.nivel) passa ? degraus++ : paredoes++;
  }
  assert.ok(degraus > 0 && paredoes > 0);
});

test('todo bioma ocupa uma boa parte da ilha e se chega nele a pé', () => {
  for (const nome of Object.keys(BIOMAS)) {
    const chao = todas.filter((c) => c.biome === nome && c.walkable && acessivel(...centro(c)));
    assert.ok(chao.length > 350, `${nome}: ${chao.length}`);
  }
});

test('no gelo a água interna congela e dá para andar; no vulcão vira lava', () => {
  const gelo = todas.filter((c) => c.congelado);
  assert.ok(gelo.length > 40, String(gelo.length));
  for (const c of gelo) assert.ok(c.biome === 'gelo' && c.walkable && !c.rampa);
  assert.ok(todas.filter((c) => c.type === 'lava').length > 40);
  assert.ok(!todas.some((c) => c.type === 'river' && (c.biome === 'gelo' || c.biome === 'vulcao')));
});

test('mar, montanha e lava bloqueiam a passagem', () => {
  for (const c of todas.filter((c) => ['ocean', 'mountain', 'lava'].includes(c.type))) {
    const [x, z] = centro(c);
    assert.equal(podePassar(x, z, x + 0.01, z), false);
    assert.equal(acessivel(x, z), false);
  }
});

test('a rampa sobe sem saltos e nunca passa de um nível', () => {
  for (const c of todas.filter((c) => c.rampa)) {
    assert.ok(Math.max(...c.cantos) - Math.min(...c.cantos) === 1);
    const [x, z] = centro(c);
    for (const [dx, dz] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
      let antes = null;
      for (let t = -1.15; t <= 1.15; t += 0.05) {
        const h = alturaDoChao(x + dx * t, z + dz * t);
        if (antes !== null) assert.ok(Math.abs(h - antes) < 0.05);
        antes = h;
      }
    }
  }
});

test('quase todo o chão é acessível a pé e o acampamento é plano', () => {
  const chao = todas.filter((c) => c.walkable);
  const livres = chao.filter((c) => acessivel(...centro(c)));
  assert.ok(livres.length / chao.length > 0.95, `${livres.length}/${chao.length}`);
  for (const p of PONTOS_DE_DESCANSO) {
    assert.ok(acessivel(p.chegadaX, p.chegadaZ));
    for (const [dx, dz] of [[0, 0], [3.36, -2.46], [-1, 1], [-2, 1.5]]) {
      assert.equal(alturaDoChao(p.x + dx, p.z + dz), p.nivel * ALTURA_NIVEL, p.id);
    }
  }
});

test('o mundo é uma ilha: mar fundo em toda a volta e nada se repete', () => {
  for (const c of todas) {
    if (Math.min(c.cx, c.cz, GRADE - 1 - c.cx, GRADE - 1 - c.cz) < 2) assert.equal(c.type, 'ocean');
    if (Math.min(c.cx, c.cz, GRADE - 1 - c.cx, GRADE - 1 - c.cz) === 0) assert.equal(c.nivel, NIVEL_MAR_FUNDO);
  }
  for (const [x, z] of [[HALF_WORLD + 1, 0], [-500, 20], [0, WORLD_SIZE], [0, -WORLD_SIZE]]) {
    assert.equal(getTerrainInfoAt(x, z).type, 'ocean');
    assert.equal(alturaDoChao(x, z), NIVEL_MAR_FUNDO * ALTURA_NIVEL);
    assert.equal(podePassar(x, z, x + 0.1, z), false);
  }
  assert.ok(todas.filter((c) => c.praia).length > 20);
});

test('os triângulos dos blocos são válidos e o topo bate com a altura do chão', () => {
  const lado = 8 * CELULA;
  for (let cz = 0; cz < GRADE; cz += 8) {
    for (let cx = 0; cx < GRADE; cx += 8) {
      const { chao, agua } = montarPedaco(cx, cz, 8);
      assert.equal(chao.posicoes.length / 3, chao.uvs.length / 2);
      assert.equal(agua.posicoes.length, agua.cores.length);
      assert.ok(chao.uvs.every((v) => v >= 0 && v <= 1));
      const p = chao.posicoes;
      for (let i = 0; i < p.length; i += 9) {
        const [ax, ay, az, bx, by, bz, dx, dy, dz] = p.slice(i, i + 9);
        const n = [
          (by - ay) * (dz - az) - (bz - az) * (dy - ay),
          (bz - az) * (dx - ax) - (bx - ax) * (dz - az),
          (bx - ax) * (dy - ay) - (by - ay) * (dx - ax)
        ];
        assert.ok(Math.hypot(...n) > 1e-6, 'triângulo sem área');
        assert.ok(n[1] > -1e-9, 'face virada para baixo');
        if (n[1] < 1e-9) continue;
        const mx = (ax + bx + dx) / 3 + cx * CELULA - HALF_WORLD + lado / 2;
        const mz = (az + bz + dz) / 3 + cz * CELULA - HALF_WORLD + lado / 2;
        assert.ok(Math.abs(alturaDoChao(mx, mz) - (ay + by + dy) / 3) < 1e-6);
      }
    }
  }
});

test('a câmera só sobe quando o relevo tapa o jogador, e tem limite', () => {
  assert.equal(inclinacaoParaVer(0, 0, 0.012), 0);
  const valores = todas.filter((c) => c.walkable).map((c) => inclinacaoParaVer(...centro(c), 0.012));
  assert.ok(Math.max(...valores) > 0.7 && Math.max(...valores) <= 1.5);
});

test('o personagem acompanha a rampa e dá um pulinho no degrau', () => {
  const p = criarPasso();
  assert.equal(acompanharChao(p, 0.1, 0.016), 0.1);
  const y = acompanharChao(p, 0.1 + ALTURA_NIVEL, 0.1);
  assert.ok(y > 0.1 + ALTURA_NIVEL / 2);
  assert.equal(acompanharChao(p, 0.1 + ALTURA_NIVEL, 0.2), 0.1 + ALTURA_NIVEL);
});

test('toda célula é desenhada uma vez: ou como bloco, ou nas faixas do mar fundo', () => {
  const area = faixasDeMarFundo().reduce((soma, [x0, x1, z0, z1]) => soma + (x1 - x0) * (z1 - z0), 0);
  assert.ok(Math.abs(area / CELULA ** 2 - todas.filter(ehMarFundo).length) < 1e-6);
  for (const [x0, x1, z0, z1] of faixasDeMarFundo()) {
    for (let x = x0 + CELULA / 2; x < x1; x += CELULA) assert.ok(ehMarFundo(getTerrainInfoAt(x, (z0 + z1) / 2)));
  }
});

test('pela água rasa nunca se vê um buraco: o fundo do mar existe logo ao norte dela', () => {
  for (const c of todas) {
    if (ehMarFundo(c)) continue;
    for (let j = 1; j <= 3; j++) {
      const viz = celulaEm(c.cx, c.cz - j);
      if (ehMarFundo(viz)) assert.ok(fundoVisivel(viz), `${viz.cx},${viz.cz}`);
    }
  }
});

test('nenhuma parede virada para o norte é criada: a câmera nunca as vê', () => {
  const { chao } = montarPedaco(64, 64, 32);
  for (let i = 0; i < chao.posicoes.length; i += 9) {
    const p = chao.posicoes.slice(i, i + 9);
    if (p[2] !== p[5] || p[5] !== p[8]) continue; // só paredes paralelas à tela
    const giro = (p[3] - p[0]) * (p[7] - p[1]) - (p[4] - p[1]) * (p[6] - p[0]);
    assert.ok(giro > 0);
  }
});
