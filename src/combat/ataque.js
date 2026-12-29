// Regras puras do ataque com tempo certo. Tempos em milissegundos, valores em src/data/golpes.js.

// toque > 0: tocou antes da hora. toque < 0: tocou depois.
// Resultado: 'ignorado' (cedo demais para ser uma tentativa) | 'acertou' | 'errou'
export function avaliarAtaque(toque, janela) {
  if (toque > janela.escuta) return 'ignorado';
  return toque <= janela.antes && toque >= -janela.depois ? 'acertou' : 'errou';
}
