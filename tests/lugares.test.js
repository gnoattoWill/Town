import test from 'node:test';
import assert from 'node:assert/strict';
import { BIOMAS } from '../src/data/biomas.js';
import { DISTANCIA_DA_ESTRADA, DISTANCIA_SEGURA, INIMIGOS_POR_BIOMA, inimigosDoBioma } from '../src/data/inimigos.js';
import { ESTRADAS, LUGARES, TIPOS, ehHabitado } from '../src/data/lugares.js';
import { MUNDO } from '../src/core/salvamento.js';
import { nivelar, suavizar } from '../src/world/caminhos.js';
import { CONSTRUCOES } from '../src/world/construcoes.js';
import { criarNinhos, distanciaDeCasa } from '../src/world/ninhos.js';
import { CELULA, GRADE, HALF_WORLD, acessivel, celulaEm, getTerrainInfoAt, podePassar } from '../src/world/terreno.js';

const centro = (c) => [(c.cx + 0.5) * CELULA - HALF_WORLD, (c.cz + 0.5) * CELULA - HALF_WORLD];
const todas = [];
for (let z = 0; z < GRADE; z++) for (let x = 0; x < GRADE; x++) todas.push(celulaEm(x, z));

test('há cidades, vilas e casas soltas, e toda região tem um lugar habitado', () => {
  const conta = (tipo) => LUGARES.filter((l) => l.tipo === tipo).length;
  assert.deepEqual(['cidade', 'vila', 'sitio', 'caverna', 'masmorra', 'ponto'].map(conta), [2, 4, 11, 5, 3, 11]);
  const vivos = new Set(LUGARES.filter((l) => l.nome && ehHabitado(l)).map((l) => l.bioma));
  assert.deepEqual([...vivos].sort(), Object.keys(BIOMAS).sort());
  for (const l of LUGARES) assert.ok(l.planta.every((linha) => linha.length === l.planta[0].length), l.id);
});

test('nenhum lugar ocupa o chão de outro, e cada um fica no bioma anotado', () => {
  const donos = todas.filter((c) => c.lugar);
  const blocos = LUGARES.reduce((s, l) => s + l.planta.length * l.planta[0].length, 0);
  assert.equal(donos.length, blocos);
  for (const c of donos) if (c.lugar.bioma) assert.equal(c.biome, c.lugar.bioma, c.lugar.id);
});

test('casas e muralhas bloqueiam; ruas, praças, estradas e pontes se alcançam a pé', () => {
  for (const c of todas) {
    if (['casa', 'muro', 'bau'].includes(c.piso)) {
      assert.equal(c.walkable, false);
      assert.equal(podePassar(centro(c)[0] - CELULA, centro(c)[1], ...centro(c)), false);
    } else if (c.piso) assert.ok(c.walkable && acessivel(...centro(c)), `${c.piso} ${c.cx},${c.cz} ${c.lugar?.id}`);
    else if (c.lugar) assert.ok(acessivel(...centro(c)), `${c.lugar.id} ${c.cx},${c.cz}`);
  }
  assert.ok(todas.filter((c) => c.piso === 'ponte').length > 10);
});

test('dá para ir a pé de uma ponta à outra de cada estrada, sem sair dela', () => {
  for (const linha of ESTRADAS) {
    const pontos = suavizar(linha, 0.25);
    for (let i = 1; i < pontos.length; i++) assert.ok(podePassar(...pontos[i - 1], ...pontos[i]), `${linha[0]} em ${pontos[i]}`);
  }
});

test('a estrada sobe aos poucos e chega na altura de cada ponta', () => {
  const n = nivelar([4, 4, 4, 4, 0, 0, 0, 0, 0, 4, 4, 4, 4], 0, 2, 0.5);
  assert.equal(n[0], 0);
  assert.equal(n[n.length - 1], 2);
  for (let i = 1; i < n.length; i++) assert.ok(Math.abs(n[i] - n[i - 1]) <= 1);
});

test('cada letra da planta vira uma construção do tamanho certo, com porta para um lugar livre', () => {
  for (const { lugar, construcoes } of CONSTRUCOES) {
    const letras = [...lugar.planta.join('')].filter((l) => TIPOS[l]).length;
    const area = construcoes.reduce((s, c) => s + (c.largura * c.fundo) / CELULA ** 2, 0);
    assert.ok(Math.abs(area - letras) < 1e-6, lugar.id);
    for (const c of construcoes) {
      if (c.porta) assert.ok(acessivel(c.porta.x, c.porta.z + 0.2) && acessivel(c.porta.x, c.porta.z + 1.1), `${lugar.id} ${c.x},${c.z}`);
    }
  }
});

test('os inimigos se dividem por bioma, longe das casas e das estradas', () => {
  const ninhos = criarNinhos(MUNDO);
  assert.deepEqual(ninhos, criarNinhos(MUNDO)); // iguais em toda partida
  const estradas = todas.filter((c) => c.piso === 'estrada' || c.piso === 'ponte').map(centro);
  for (const [bioma, quantos] of Object.entries(INIMIGOS_POR_BIOMA)) {
    const dele = ninhos.filter((n) => n.tipo.bioma === bioma);
    assert.equal(dele.length, quantos);
    for (const t of inimigosDoBioma(bioma)) assert.ok(dele.filter((n) => n.tipo === t).length >= 4, t.name);
    // Os mais fracos moram mais perto das casas
    const media = (tipo) => {
      const l = dele.filter((n) => n.tipo === tipo).map((n) => distanciaDeCasa(n.x, n.z));
      return l.reduce((a, b) => a + b, 0) / l.length;
    };
    const tipos = inimigosDoBioma(bioma);
    for (let i = 1; i < tipos.length; i++) assert.ok(media(tipos[i]) > media(tipos[i - 1]), bioma);
  }
  for (const n of ninhos) {
    assert.equal(getTerrainInfoAt(n.x, n.z).biome, n.tipo.bioma);
    assert.ok(acessivel(n.x, n.z));
    assert.ok(distanciaDeCasa(n.x, n.z) > DISTANCIA_SEGURA);
    assert.ok(estradas.every(([x, z]) => Math.hypot(x - n.x, z - n.z) > DISTANCIA_DA_ESTRADA));
  }
  let menor = Infinity;
  ninhos.forEach((a, i) => ninhos.slice(i + 1).forEach((b) => { menor = Math.min(menor, Math.hypot(a.x - b.x, a.z - b.z)); }));
  assert.ok(menor > 6, String(menor));
});
