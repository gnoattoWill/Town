// Regras puras da defesa. Não usa Three.js nem DOM: pode ser testado sem tela.
// Todos os tempos em milissegundos. Valores explicados no GDD, seção 4.

// O jogo tem uma dificuldade só.
export const JANELA = { parryAntes: 180, parryDepois: 80, esquivaAntes: 360, esquivaDepois: 80 };

// toque > 0: tocou antes do impacto. toque < 0: tocou depois.
export function calcularToque(impactoMs, toqueMs, calibracaoMs = 0) {
  return impactoMs - (toqueMs - calibracaoMs);
}

// Resultado: 'parry' | 'esquiva' | 'esquivaPerfeita' | 'falhou'
export function avaliarDefesa(acao, toque, janela) {
  const noParry = toque <= janela.parryAntes && toque >= -janela.parryDepois;
  if (acao === 'parry') return noParry ? 'parry' : 'falhou';
  if (noParry) return 'esquivaPerfeita';
  const naEsquiva = toque <= janela.esquivaAntes && toque >= -janela.esquivaDepois;
  return naEsquiva ? 'esquiva' : 'falhou';
}

// Espera a hora de resolver o golpe: nunca antes do impacto. Se o gesto já aconteceu, resolve
// na hora do contato; sem gesto, espera a tolerância inteira para dar chance ao toque tardio.
export async function esperarDecisao(relogio, impactoMs, janela, gestoFeito) {
  await relogio.esperarAte(impactoMs);
  await Promise.race([gestoFeito, relogio.esperarAte(impactoMs + toleranciaFinal(janela))]);
}

// O dano só pode ser decidido depois desta tolerância, senão o toque tardio nunca conta.
export function toleranciaFinal(janela) {
  return Math.max(janela.parryDepois, janela.esquivaDepois);
}

// O contra-ataque exige parry em todos os golpes da sequência. Esquiva, mesmo perfeita, não conta.
export function mereceContraAtaque(resultados, golpes) {
  return resultados.length === golpes && resultados.every((r) => r === 'parry');
}
