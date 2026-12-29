import test from 'node:test';
import assert from 'node:assert/strict';
import { BIOMAS } from '../src/data/biomas.js';
import { EQUIPAMENTOS } from '../src/data/equipamentos.js';
import { ITENS } from '../src/data/itens.js';
import { LUGARES, lerPlanta, pontoDaPlanta } from '../src/data/lugares.js';
import { BAUS, abrirBau } from '../src/world/tesouros.js';
import { CELULA, INTERIORES, acessivel, caminhoLivre, celulaEm, getTerrainInfoAt, podePassar } from '../src/world/terreno.js';

test('toda construção com porta tem um lado de dentro, com plantas retangulares e uma saída embaixo', () => {
  const portas = LUGARES.flatMap(lerPlanta).filter((c) => c.porta).length;
  assert.equal(INTERIORES.length, portas);
  assert.equal(new Set(INTERIORES.map((i) => i.id)).size, portas);
  for (const { id, planta } of INTERIORES) {
    assert.ok(planta.every((l) => l.length === planta[0].length), id);
    assert.equal(planta.join('').split('e').length, 2, id);
    assert.ok(planta[planta.length - 1].includes('e'), id);
    // Parede em toda a volta, fora a saída
    assert.ok(planta.every((l) => l[0] === '#' && l[l.length - 1] === '#') && /^#+$/.test(planta[0]), id);
  }
});

test('lá dentro se alcança a pé todo o chão, todo baú e todo inimigo', () => {
  for (const dentro of INTERIORES) {
    const chave = (i, j) => `${i},${j}`;
    const livre = (i, j) => celulaEm(dentro.cx + i, dentro.cz + j).walkable;
    const saida = [dentro.planta[dentro.planta.length - 1].indexOf('e'), dentro.planta.length - 1];
    const vistos = new Set([chave(...saida)]);
    const fila = [saida];
    while (fila.length) {
      const [i, j] = fila.pop();
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (vistos.has(chave(i + a, j + b)) || !livre(i + a, j + b)) continue;
        vistos.add(chave(i + a, j + b));
        fila.push([i + a, j + b]);
      }
    }
    dentro.planta.forEach((linha, j) => [...linha].forEach((letra, i) => {
      if (livre(i, j)) assert.ok(vistos.has(chave(i, j)), `${dentro.id} ${i},${j}`);
      if (letra === 'U') assert.ok([[1, 0], [-1, 0], [0, 1]].some(([a, b]) => vistos.has(chave(i + a, j + b))), `baú de ${dentro.id}`);
    }));
    const { x, z } = dentro.entrada;
    assert.ok(acessivel(x, z) && getTerrainInfoAt(x, z).dentro === dentro);
    assert.equal(podePassar(x, z, x, z + CELULA), false); // a saída não vaza para o vazio
  }
});

test('há uma caverna em cada bioma e três masmorras, cada uma com guardião e baú', () => {
  const cavernas = INTERIORES.filter((i) => i.ambiente === 'caverna');
  const masmorras = INTERIORES.filter((i) => i.ambiente === 'masmorra');
  assert.deepEqual(cavernas.map((c) => c.bioma).sort(), Object.keys(BIOMAS).sort());
  assert.equal(masmorras.length, 3);
  for (const i of [...cavernas, ...masmorras]) {
    assert.equal(i.inimigos.filter((e) => e.quantos === 3).length, 1, i.id);
    assert.ok(i.inimigos.length >= 3 || i.ambiente === 'caverna' && i.inimigos.length >= 2, i.id);
    for (const e of i.inimigos) {
      assert.equal(e.tipo.bioma, i.bioma);
      // Ninguém espera o grupo já na entrada
      assert.ok(Math.hypot(e.x - i.entrada.x, e.z - i.entrada.z) > 5, i.id);
    }
  }
  assert.ok(INTERIORES.filter((i) => i.ambiente === 'casa').every((i) => i.inimigos.length === 0));
});

test('cada baú tem ouro e coisas que existem, e só se abre uma vez', () => {
  for (const b of BAUS) {
    assert.ok(b.tesouro.ouro > 0, b.id);
    for (const i of b.tesouro.itens) assert.ok(ITENS[i] || EQUIPAMENTOS[i], `${b.id} ${i}`);
    assert.equal(acessivel(b.x, b.z), false);
  }
  assert.equal(new Set(BAUS.map((b) => b.id)).size, BAUS.length);
  for (const l of LUGARES.filter((l) => l.tesouros)) assert.equal(l.planta.join('').split('U').length - 1, l.tesouros.length, l.id);
  for (const i of INTERIORES) assert.equal(i.planta.join('').split('U').length - 1, i.tesouros.length, i.id);
  const [achados, mochila] = [[], { erva: 1 }];
  const bau = { id: 'a', tesouro: { ouro: 9, itens: ['erva', 'manto'] } };
  assert.equal(abrirBau(bau, achados, mochila), 9);
  assert.equal(abrirBau(bau, achados, mochila), null);
  assert.deepEqual([achados, mochila], [['a'], { erva: 2, manto: 1 }]);
});

test('a parede corta o caminho em linha reta', () => {
  const cripta = INTERIORES.find((i) => i.ambiente === 'masmorra');
  const p = (i, j) => pontoDaPlanta(cripta, i, j);
  assert.equal(caminhoLivre(...p(1, 8), ...p(7, 8)), true);
  assert.equal(caminhoLivre(...p(7, 8), ...p(12, 8)), false);
});
