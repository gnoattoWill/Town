import test from 'node:test';
import assert from 'node:assert/strict';
import { JANELA, avaliarDefesa, calcularToque, esperarDecisao, toleranciaFinal } from '../src/combat/defesa.js';
import { ganharXp, danoRecebido } from '../src/combat/regras.js';
import { RITMO_MINIMO_MS } from '../src/data/golpes.js';
import { INIMIGOS } from '../src/data/inimigos.js';
import { criarRelogio } from '../src/core/relogio.js';

const n = JANELA;

test('parry nos limites exatos da janela', () => {
  assert.equal(avaliarDefesa('parry', 180, n), 'parry');
  assert.equal(avaliarDefesa('parry', 181, n), 'falhou');
  assert.equal(avaliarDefesa('parry', -80, n), 'parry');
  assert.equal(avaliarDefesa('parry', -81, n), 'falhou');
});

test('esquiva e esquiva perfeita', () => {
  assert.equal(avaliarDefesa('esquiva', 100, n), 'esquivaPerfeita');
  assert.equal(avaliarDefesa('esquiva', 181, n), 'esquiva');
  assert.equal(avaliarDefesa('esquiva', 360, n), 'esquiva');
  assert.equal(avaliarDefesa('esquiva', 361, n), 'falhou');
  assert.equal(avaliarDefesa('esquiva', -80, n), 'esquivaPerfeita');
  assert.equal(avaliarDefesa('esquiva', -81, n), 'falhou');
});

test('a esquiva é mais fácil que o parry e a tolerância cobre os dois', () => {
  assert.ok(n.esquivaAntes > n.parryAntes);
  assert.ok(toleranciaFinal(n) >= Math.max(n.parryDepois, n.esquivaDepois));
});

test('calibração desconta o atraso do aparelho', () => {
  assert.equal(calcularToque(1000, 1080, 0), -80);
  assert.equal(calcularToque(1000, 1080, 80), 0);
});

test('mesmo toque dá o mesmo resultado a 30, 60 e 120 fps', () => {
  for (const fps of [30, 60, 120]) {
    const r = criarRelogio();
    const passo = 1000 / fps;
    let real = 5000;
    r.avancar(real);
    const toqueReal = 5000 + 905; // 95 ms antes de um impacto em 1000
    while (real + passo <= toqueReal) r.avancar((real += passo));
    const toque = calcularToque(1000, r.converter(toqueReal));
    assert.ok(Math.abs(toque - 95) < 0.001, `${fps} fps: ${toque}`);
  }
});

test('o golpe resolve no contato se já houve gesto, ou no fim da tolerância se não houve', async () => {
  const resolveEm = async (gestoEm) => {
    const r = criarRelogio();
    r.avancar(0);
    let gesto;
    let fim = null;
    const gestoFeito = new Promise((ok) => { gesto = ok; });
    esperarDecisao(r, 1000, n, gestoFeito).then(() => { fim = r.agora(); });
    for (let t = 10; t <= 1100 && fim === null; t += 10) {
      r.avancar(t);
      if (t === gestoEm) gesto();
      await new Promise(setImmediate);
    }
    return fim;
  };
  assert.equal(await resolveEm(900), 1000);
  assert.equal(await resolveEm(1030), 1030);
  assert.equal(await resolveEm(null), 1080);
});

test('pausa e hit stop param o relógio', () => {
  const r = criarRelogio();
  r.avancar(0);
  r.avancar(50);
  r.congelar(100, 50);
  assert.equal(r.avancar(100), 0);
  assert.equal(r.avancar(180), 30);
  r.pausar();
  assert.equal(r.avancar(9000), 0);
  r.continuar();
  assert.equal(r.avancar(9016), 16);
  assert.equal(r.agora(), 96);
});

test('esperas seguem o relógio do jogo', async () => {
  const r = criarRelogio();
  let fim = false;
  r.avancar(0);
  r.esperar(60).then(() => { fim = true; });
  r.avancar(50);
  await null;
  assert.equal(fim, false);
  r.avancar(70);
  await new Promise(setImmediate);
  assert.equal(fim, true);
});

test('XP sobrando sobe mais de um nível', () => {
  const m = { level: 1, xp: 0, nextXp: 35, hp: 10, maxHp: 100, mp: 0, maxMp: 30, atk: 22 };
  assert.equal(ganharXp(m, 96), 2);
  assert.deepEqual([m.level, m.xp, m.hp, m.atk], [3, 14, 130, 30]);
});

test('defender reduz o dano', () => {
  assert.equal(danoRecebido(20, false), 20);
  assert.equal(danoRecebido(20, true), 9);
});

test('inimigo fraco dá um golpe; o forte pode dar dois, com tempo para se defender de cada um', () => {
  assert.ok(RITMO_MINIMO_MS >= n.esquivaAntes + toleranciaFinal(n));
  const fortes = INIMIGOS.filter((i) => i.golpe.ritmo.length > 0);
  const fracos = INIMIGOS.filter((i) => i.golpe.ritmo.length === 0);
  assert.ok(fortes.length > 0 && fracos.length > 0);
  for (const i of fortes) assert.ok(i.golpe.ritmo.length === 1 && i.golpe.ritmo[0] >= RITMO_MINIMO_MS, i.name);
  assert.ok(fracos.every((i) => i.xp <= Math.min(...fortes.map((f) => f.xp))));
  assert.ok(INIMIGOS.filter((i) => i.bioma === 'campo').every((i) => fracos.includes(i)));
});
