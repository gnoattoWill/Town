import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cristaisPerdidos,
  descansar,
  perderBatalha,
  recompensa,
  recuperarMpDoAtaque
} from '../src/combat/descanso.js';
import { DISTANCIA_SEGURA, PONTOS_DE_DESCANSO, RAIO_DESCANSO } from '../src/data/descanso.js';
import { BIOMAS } from '../src/data/biomas.js';
import { INIMIGOS, inimigosDoBioma } from '../src/data/inimigos.js';
import { distanciaNoMundo, getTerrainInfoAt } from '../src/world/terreno.js';

const grupo = () => [
  { hp: 12, maxHp: 100, mp: 4, maxMp: 30 },
  { hp: 0, maxHp: 80, mp: 0, maxMp: 45 }
];
const inimigos = () => [
  { defeated: true, baseX: 1, baseZ: 2, origemX: 20, origemZ: 30, cooldownUntil: 0 },
  { defeated: false, baseX: 3, baseZ: 4, origemX: -20, origemZ: 15, cooldownUntil: 900 }
];

test('ataque básico devolve 3 MP sem passar do máximo', () => {
  const m = { mp: 10, maxMp: 30 };
  assert.equal(recuperarMpDoAtaque(m), 3);
  assert.equal(m.mp, 13);
  m.mp = 29;
  assert.equal(recuperarMpDoAtaque(m), 1);
  assert.equal(m.mp, 30);
  assert.equal(recuperarMpDoAtaque(m), 0);
});

test('descansar cura vida e MP de todos, inclusive de quem caiu', () => {
  const g = grupo();
  descansar(g, []);
  assert.deepEqual(g.map((m) => [m.hp, m.mp]), [[100, 30], [80, 45]]);
});

test('descansar faz os vencidos reaparecerem no lugar de origem', () => {
  const i = inimigos();
  assert.equal(descansar(grupo(), i), 1);
  assert.ok(i.every((e) => !e.defeated && e.baseX === e.origemX && e.baseZ === e.origemZ));
  assert.equal(descansar(grupo(), i), 0);
});

test('perder tira 20% dos cristais, arredondando para baixo', () => {
  assert.deepEqual([0, 4, 5, 9, 10, 35, 100].map(cristaisPerdidos), [0, 0, 1, 1, 2, 7, 20]);
});

test('perder enche a vida, mantém o MP e não revive os vencidos', () => {
  const g = grupo();
  const i = inimigos();
  assert.equal(perderBatalha(g, i, 10), 2);
  assert.deepEqual(g.map((m) => [m.hp, m.mp]), [[100, 4], [80, 0]]);
  assert.deepEqual(i.map((e) => e.defeated), [true, false]);
  assert.deepEqual([i[1].baseX, i[1].baseZ], [-20, 15]);
});

test('todo inimigo dá cristais e a recompensa soma o grupo vencido', () => {
  assert.ok(INIMIGOS.every((s) => Number.isInteger(s.cristais) && s.cristais > 0));
  assert.deepEqual(recompensa(INIMIGOS.slice(0, 3)), { xp: 78, cristais: 6 });
});

test('a fogueira fica em lugar acessível e o grupo acorda ao lado dela', () => {
  for (const p of PONTOS_DE_DESCANSO) {
    assert.ok(getTerrainInfoAt(p.x, p.z).walkable);
    assert.ok(getTerrainInfoAt(p.chegadaX, p.chegadaZ).walkable);
    assert.ok(distanciaNoMundo(p.x, p.z, p.chegadaX, p.chegadaZ) < RAIO_DESCANSO);
  }
  assert.ok(DISTANCIA_SEGURA - RAIO_DESCANSO >= 7);
});

test('cada bioma tem uma fogueira, no próprio bioma', () => {
  assert.deepEqual(PONTOS_DE_DESCANSO.map((p) => p.bioma).sort(), Object.keys(BIOMAS).sort());
  for (const p of PONTOS_DE_DESCANSO) assert.equal(getTerrainInfoAt(p.x, p.z).biome, p.bioma);
});

test('cada bioma tem pelo menos dois inimigos, com tempo para o jogador reagir', () => {
  for (const nome of Object.keys(BIOMAS)) assert.ok(inimigosDoBioma(nome).length >= 2, nome);
  assert.equal(new Set(INIMIGOS.map((i) => i.name)).size, INIMIGOS.length);
  for (const i of INIMIGOS) {
    assert.ok(BIOMAS[i.bioma], i.name);
    // A janela de esquiva abre 360 ms antes do impacto: o aviso vem sempre antes dela
    assert.ok(i.golpe.preparoMs + i.golpe.avancoMs >= 480, i.name);
  }
});
