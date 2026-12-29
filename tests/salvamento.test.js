import test from 'node:test';
import assert from 'node:assert/strict';
import { MUNDO, abrir, criarArmazem, empacotar } from '../src/core/salvamento.js';
import { criarSorteio } from '../src/core/sorteio.js';
import { ganharXp, ganhosDeNivel } from '../src/combat/regras.js';
import { criarMembro } from '../src/core/personagem.js';

const PARTY_INICIAL = ['hero', 'mage'].map((id) => criarMembro(id));
import { LETRAS, TITULOS } from '../src/data/letras.js';

const jogo = (extra = {}) => empacotar({
  grupo: PARTY_INICIAL.map((m) => ({ ...m, mesh: {}, hp: 0 })), reserva: [Object.assign(criarMembro('teo', 3), { mochila: { lanca: 1 } })], descobertas: { 'Slime Rubi': ['gelo'] }, ouro: 7,
  vencidos: [false, true], descanso: 'gelo', posicao: [1.234, 5, 0.5],
  tempo: 61.4, quando: 1000, bioma: 'gelo', ...extra
});
function guardaFalsa() {
  const m = new Map();
  return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

test('salvar e abrir devolve o mesmo jogo, sem levar modelos 3D junto', () => {
  const d = jogo();
  const aberto = abrir(JSON.stringify(d));
  for (const m of [...aberto.grupo, ...aberto.reserva]) delete m.vocacao; // vem dos dados da pessoa
  assert.deepEqual(aberto, d);
  assert.deepEqual(d.vencidos, [1]);
  assert.equal(d.grupo[0].mesh, undefined);
  assert.equal(d.grupo[0].hp, 0);
});

test('arquivo estragado, de outra versão ou com número inválido não abre', () => {
  for (const ruim of ['', '{', 'null', '[]', '{"versao":1}']) assert.equal(abrir(ruim), null);
  assert.equal(abrir(JSON.stringify({ ...jogo(), versao: 99 })), null);
  assert.equal(abrir(JSON.stringify({ ...jogo(), ouro: -1 })), null);
  assert.equal(abrir(JSON.stringify({ ...jogo(), posicao: [null, 0, 0] })), null);
});

test('baús abertos e lugares visitados ficam salvos; arquivo sem eles começa vazio', () => {
  assert.deepEqual(abrir(JSON.stringify(jogo({ achados: ['bau-farol-0', 'farol'] }))).achados, ['bau-farol-0', 'farol']);
  const { achados, ...antigo } = jogo();
  assert.deepEqual(abrir(JSON.stringify(antigo)).achados, []);
});

test('se o mundo mudou, o grupo continua e só os inimigos recomeçam', () => {
  const d = abrir(JSON.stringify({ ...jogo(), mundo: MUNDO + 1 }));
  assert.equal(d.ouro, 7);
  assert.deepEqual(d.vencidos, []);
});

test('a cópia de segurança salva o jogo quando o arquivo principal estraga', () => {
  const g = guardaFalsa();
  const a = criarArmazem(() => g);
  assert.equal(a.ler(1).situacao, 'vazio');
  a.gravar(1, jogo({ ouro: 1 }));
  a.gravar(1, jogo({ ouro: 2 }));
  assert.equal(a.ler(1).dados.ouro, 2);
  g.m.set('town-jogo-1', 'lixo');
  assert.deepEqual([a.ler(1).situacao, a.ler(1).dados.ouro], ['copia', 1]);
  a.gravar(1, jogo({ ouro: 3 })); // o lixo não pode virar cópia
  g.m.set('town-jogo-1', 'lixo');
  assert.equal(a.ler(1).dados.ouro, 1);
  assert.equal(a.ler(2).situacao, 'vazio');
  a.apagar(1);
  assert.equal(a.ler(1).situacao, 'vazio');
});

test('sem armazenamento, ou com ele cheio, o jogo segue sem erro', () => {
  const sem = criarArmazem(() => { throw new Error('bloqueado'); });
  assert.equal(sem.funciona, false);
  assert.equal(sem.gravar(1, jogo()), false);
  assert.equal(sem.ler(1).situacao, 'vazio');
  const g = guardaFalsa();
  const cheio = criarArmazem(() => g);
  g.setItem = () => { throw new Error('cheio'); };
  assert.equal(cheio.gravar(1, jogo()), false);
});

test('o sorteio com a mesma semente se repete e fica entre 0 e 1', () => {
  const [a, b, c] = [criarSorteio(5), criarSorteio(5), criarSorteio(6)];
  const lista = Array.from({ length: 2000 }, a);
  assert.deepEqual(lista.slice(0, 50), Array.from({ length: 50 }, b));
  assert.notEqual(lista[0], c());
  assert.ok(lista.every((v) => v >= 0 && v < 1));
  assert.ok(Math.abs(lista.reduce((s, v) => s + v) / 2000 - 0.5) < 0.03);
});

test('os ganhos de nível somam tudo, mesmo subindo dois de uma vez', () => {
  const m = { ...PARTY_INICIAL[0] };
  const antes = { ...m };
  assert.equal(ganhosDeNivel(antes, m), null);
  ganharXp(m, 35 + 47);
  assert.deepEqual(ganhosDeNivel(antes, m), { nome: 'Herói', de: 1, para: 3, vida: 30, mp: 10, atk: 8 });
});

test('todas as letras dos títulos existem e têm 8 linhas iguais', () => {
  for (const t of Object.values(TITULOS)) for (const c of t) assert.ok(LETRAS[c], `${c} em ${t}`);
  for (const l of Object.values(LETRAS)) assert.ok(l.length === 8 && l.every((x) => x.length === l[0].length));
});

test('salvamento da versão antiga abre com aparência e equipamento padrão', () => {
  const { reserva, descobertas, ouro, ...antigo } = jogo();
  Object.assign(antigo, { versao: 1, cristais: ouro, mochila: { erva: 2 } });
  antigo.grupo = antigo.grupo.map(({ name, aparencia, equipamento, mochila, ...m }) => ({ ...m, level: 4 }));
  const d = abrir(JSON.stringify(antigo));
  assert.deepEqual([d.versao, d.ouro], [5, 7]);
  assert.deepEqual([d.reserva, d.descobertas, d.grupo.map((m) => m.mochila)], [[], {}, [{ erva: 2 }, {}]]);
  assert.deepEqual(d.grupo.map((m) => [m.name, m.level, m.equipamento.arma]), [['Herói', 4, 'espada'], ['Maga', 4, 'cajado']]);
});

test('salvamento com pessoa desconhecida ou repetida não abre; escolha inválida volta ao padrão', () => {
  const d = jogo();
  assert.equal(abrir(JSON.stringify({ ...d, grupo: [{ ...d.grupo[0], id: 'constructor' }] })), null);
  assert.equal(abrir(JSON.stringify({ ...d, reserva: [d.grupo[0]] })), null);
  d.grupo[0].name = '<img src=x>';
  d.grupo[0].aparencia.cabelo = 'xyz';
  d.grupo[0].equipamento = { arma: 'elmo', cabeca: 'sumiu', corpo: null };
  const m = abrir(JSON.stringify(d)).grupo[0];
  assert.ok(!/[<>]/.test(m.name));
  assert.equal(m.aparencia.cabelo, 'curto');
  assert.deepEqual(m.equipamento, { arma: 'espada', cabeca: 'elmo', corpo: null, bracos: null, pernas: null });
});

test('do formato 2 para o 3, tudo que era do grupo fica com o primeiro e nada se perde', () => {
  const v2 = { ...jogo(), versao: 2, cristais: 7, mochila: { erva: 5, gota: 0 }, bau: { machado: 2, sumiu: 3 } };
  for (const m of [...v2.grupo, ...v2.reserva]) delete m.mochila;
  const d = abrir(JSON.stringify(v2));
  assert.deepEqual([...d.grupo, ...d.reserva].map((m) => m.mochila), [{ erva: 5, machado: 2 }, {}, {}]);
  assert.equal(d.mochila ?? d.bau, undefined);
  assert.equal(abrir(JSON.stringify({ ...v2, grupo: 'x' })), null);
});

test('mochila com quantidade inválida perde só o que está errado', () => {
  const d = jogo();
  d.grupo[0].mochila = { erva: 3, gota: -1, pena: 'x', machado: 500, constructor: 1 };
  assert.deepEqual(abrir(JSON.stringify(d)).grupo[0].mochila, { erva: 3, machado: 99 });
});

test('salvamento com cristais abre com a mesma quantia em ouro', () => {
  const { ouro, ...resto } = jogo({ ouro: 37 });
  const d = abrir(JSON.stringify({ ...resto, versao: 3, mundo: 1, cristais: 37, coletados: [0, 4] }));
  assert.equal(d.ouro, 37);
  assert.deepEqual([d.cristais, d.coletados, d.vencidos], [undefined, undefined, []]);
});

test('do formato 4 para o 5, ninguém perde as magias que já tinha', () => {
  const v4 = { ...jogo(), versao: 4 };
  for (const m of [...v4.grupo, ...v4.reserva]) delete m.magias;
  const d = abrir(JSON.stringify(v4));
  assert.deepEqual([...d.grupo, ...d.reserva].map((m) => m.magias), [[], ['fagulha', 'geada', 'raio', 'curar'], ['rajada', 'sombra']]);
  assert.equal(abrir(JSON.stringify({ ...v4, reserva: [null] })), null);
});
