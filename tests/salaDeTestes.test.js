import test from 'node:test';
import assert from 'node:assert/strict';
import { SALA, blocoDaSala } from '../src/data/salaDeTestes.js';
import { BIOMAS } from '../src/data/biomas.js';
import { devolverProgresso, guardarProgresso } from '../src/combat/teste.js';
import { ganharXp } from '../src/combat/regras.js';
import { ALTURA_NIVEL, CELULA, HALF_WORLD, acessivel, celulaEm, podePassar } from '../src/world/terreno.js';

const lado = SALA.planta.length;
const mundo = (b, inicio) => (inicio + b) * CELULA - HALF_WORLD;
const celulas = [];
for (let j = 0; j < lado; j++) for (let i = 0; i < lado; i++) celulas.push(celulaEm(SALA.cx + i, SALA.cz + j));

test('a sala tem todos os biomas e todos os tipos de terreno', () => {
  assert.ok(SALA.planta.every((l) => l.length === SALA.biomas.length * SALA.blocosPorBioma && l.length === lado));
  assert.deepEqual([...new Set(celulas.map((c) => c.biome))].sort(), Object.keys(BIOMAS).sort());
  for (const t of ['land', 'river', 'ocean', 'lava', 'mountain']) assert.ok(celulas.some((c) => c.type === t), t);
  for (const n of [0, 1, 2, 3, 4]) assert.ok(celulas.some((c) => c.type === 'land' && c.nivel === n), String(n));
  assert.ok(celulas.some((c) => c.congelado) && celulas.some((c) => c.praia) && celulas.filter((c) => c.rampa).length >= 20);
  assert.equal(blocoDaSala(SALA.cx - 1, SALA.cz), null);
});

test('não se chega à sala a pé, e o mar em volta a separa da ilha', () => {
  for (const c of celulas) assert.equal(acessivel(mundo(c.cx + 0.5, 0), mundo(c.cz + 0.5, 0)), false);
  for (let i = -1; i <= lado; i++) {
    for (const [x, z] of [[i, -1], [i, lado], [-1, i], [lado, i]]) assert.equal(celulaEm(SALA.cx + x, SALA.cz + z).type, 'ocean');
  }
});

test('da chegada se sobe até o nível 4 pela rampa, mas não pelo paredão', () => {
  const subir = (coluna) => {
    const x = mundo(coluna + 0.5, SALA.cx);
    let z = mundo(6.5, SALA.cz);
    while (z > mundo(1.5, SALA.cz) && podePassar(x, z, x, z - 0.05)) z -= 0.05;
    return celulaEm(SALA.cx + coluna, Math.floor((z + HALF_WORLD) / CELULA)).nivel;
  };
  assert.equal(subir(1), 4);
  assert.equal(subir(0), 4);
  assert.ok(subir(2) < 4);
  assert.equal(podePassar(mundo(9, SALA.cx), mundo(15, SALA.cz), mundo(9.1, SALA.cx), mundo(15, SALA.cz)), true);
  assert.ok(ALTURA_NIVEL > 0);
});

test('sair dos testes devolve o jogo como estava', () => {
  const grupo = [{ name: 'Herói', hp: 40, maxHp: 100, mp: 5, maxMp: 30, xp: 7, nextXp: 50, level: 1, atk: 22 }];
  const inimigos = [{ defeated: true, baseX: 1, baseZ: 2 }, { defeated: false, baseX: 3, baseZ: 4 }];
  const coletaveis = [{ collected: true }, { collected: false }];
  const antes = structuredClone([grupo, inimigos, coletaveis]);
  const guardado = guardarProgresso(grupo, inimigos, coletaveis, 12);
  ganharXp(grupo[0], 500);
  inimigos[0].defeated = false;
  inimigos[1].baseX = 99;
  coletaveis[1].collected = true;
  assert.equal(devolverProgresso(guardado, grupo, inimigos, coletaveis), 12);
  assert.deepEqual([grupo, inimigos, coletaveis], antes);
});
