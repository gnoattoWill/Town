import test from 'node:test';
import assert from 'node:assert/strict';
import { comEspada, maoDoBraco, pegada, segurar } from '../src/core/empunhar.js';
import { alternarEquipado, guardarItem, inventarioVazio, itemNaMao, itemPerto } from '../src/core/inventario.js';
import { contra, correndo, dano, esquiva, guarda, parado, parry, queda, soco } from '../src/core/poses.js';
import { DANO, ESQUIVA, PARRY, QUEDA, SOCO } from '../src/data/heroi.js';
import { SLIMES } from '../src/data/inimigos.js';
import { ALCANCE_PEGAR, ITENS } from '../src/data/itens.js';
import { acharNaPlanta } from '../src/world/terreno.js';

test('cada item tem um lugar no chão, longe do começo e dos slimes', () => {
  const [eu] = acharNaPlanta('@');
  for (const { letra } of Object.values(ITENS)) {
    const lugares = acharNaPlanta(letra);
    assert.equal(lugares.length, 1);
    const [{ x, z }] = lugares;
    assert.ok(Math.hypot(x - eu.x, z - eu.z) > ALCANCE_PEGAR);
    SLIMES.forEach((_, i) => {
      const [s] = acharNaPlanta(String(i + 1));
      assert.ok(Math.hypot(x - s.x, z - s.z) > 7.5, 'o slime não ataca quem está pegando');
    });
  }
});

test('só dá para pegar o que está ao alcance, e o mais perto primeiro', () => {
  const itens = [{ id: 'a', x: 0, z: 0 }, { id: 'b', x: 1, z: 0 }];
  assert.equal(itemPerto(itens, 0.9, 0, 1.7).id, 'b');
  assert.equal(itemPerto(itens, 0, 5, 1.7), null);
  assert.equal(itemPerto([], 0, 0, 1.7), null);
});

test('o item pego ocupa o primeiro espaço livre, e o inventário cheio recusa', () => {
  let inv = guardarItem(inventarioVazio(2), 'espadaLonga');
  inv = guardarItem(inv, 'espadaCurta');
  assert.deepEqual(inv.espacos, ['espadaLonga', 'espadaCurta']);
  assert.equal(guardarItem(inv, 'espadaCurta'), null);
});

test('equipar troca a arma, e equipar de novo esvazia a mão', () => {
  let inv = guardarItem(guardarItem(inventarioVazio(3), 'espadaCurta'), 'espadaLonga');
  assert.equal(itemNaMao(inv), null);
  inv = alternarEquipado(inv, 0);
  assert.equal(itemNaMao(inv), 'espadaCurta');
  inv = alternarEquipado(inv, 1);
  assert.equal(itemNaMao(inv), 'espadaLonga');
  assert.equal(itemNaMao(alternarEquipado(inv, 1)), null);
  assert.equal(itemNaMao(alternarEquipado(inv, 2)), 'espadaLonga', 'espaço vazio não muda nada');
});

test('a espada curta fica em uma mão e a longa nas duas, em todos os movimentos', () => {
  const longe = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
  for (const estilo of ['curta', 'longa']) {
    let soltouEsquerda = 0;
    const base = guarda(0.3, estilo);
    const poses = [parado(1, estilo), correndo(2, estilo), base];
    for (let ms = 0; ms < 800; ms += 10) {
      poses.push(soco(ms, base, SOCO, estilo), contra(ms, base, SOCO, estilo), parry(ms, base, PARRY, estilo));
      poses.push(esquiva(ms, base, ESQUIVA, estilo), dano(ms, base, DANO, estilo), queda(ms, base, QUEDA, estilo));
    }
    for (const p of poses) {
      const final = segurar(p, estilo);
      const cabo = pegada(p);
      assert.ok(longe(maoDoBraco('D', final), cabo.D) < 0.03, `${estilo}: mão direita ${JSON.stringify(p.arma)}`);
      const esquerda = longe(maoDoBraco('E', final), cabo.E);
      if (estilo === 'longa') assert.ok(esquerda < 0.03, `mão esquerda ${JSON.stringify(p.arma)} ${JSON.stringify(p.fio)} ${esquerda}`);
      else if (esquerda > 0.1) soltouEsquerda++;
    }
    if (estilo === 'curta') assert.ok(soltouEsquerda > poses.length * 0.9);
  }
});

test('de mãos vazias as poses não mudam', () => {
  const g = guarda(1);
  assert.equal(comEspada(g, 'guarda', null), g);
  assert.equal(segurar(g, null), g);
});
