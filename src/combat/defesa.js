// Regras puras da defesa. Não usa Three.js nem DOM: pode ser testado sem tela.
// Todos os tempos em milissegundos. Valores explicados no GDD, seção 4.

// O jogo tem uma dificuldade só.
export const JANELA = { parryAntes: 120, parryDepois: 50, esquivaAntes: 260, esquivaDepois: 50 };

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

// O dano só pode ser decidido depois desta tolerância, senão o toque tardio nunca conta.
export function toleranciaFinal(janela) {
  return Math.max(janela.parryDepois, janela.esquivaDepois);
}
