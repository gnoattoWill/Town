# Town: regras para o Claude

JRPG de celular com parry em tempo real. Leia `GDD.md` (o que construir) e `ROADMAP.md` (a ordem) antes de começar.

O dono do projeto trabalha só pelo celular. Responda em português, explique sem jargão e faça uma tarefa por vez.

## Comandos

- Testes: `npm test`
- Rodar: qualquer servidor estático na raiz, por exemplo `python3 -m http.server`

## Regras

- **Só mudar o que foi pedido.** Não mexer em câmera, tempos, números, sons, telas ou qualquer outra coisa fora do pedido, mesmo que pareça melhoria. Se o pedido exigir mudar outra coisa, ou surgir uma ideia, perguntar antes.
- **Sem emojis em nenhum lugar do jogo**: telas, botões, avisos e textos. `tests/textos.test.js` confere.
- Nomes de cor simples, como azul, verde e vermelho. Nada de esmeralda, cobalto ou rubi.
- Sem etapa de build. `index.html` carrega módulos diretamente.
- Three.js r128 em `vendor/`. Não atualizar sem pedido: a curvatura do mundo depende dos shaders desta versão.
- Nada carregado da internet durante o jogo.
- `src/combat/`, `src/core/`, `src/data/` e `src/world/` não usam Three.js nem DOM.
- Todo tempo de combate usa `relogio` e `animar()`. Nunca `setTimeout`, `performance.now()` ou contagem de quadros.
- Tempo de golpe e atributos ficam em `src/data/`.
- Regra nova ou alterada vem com teste.
- Ao remover um modelo da cena, chamar `descartar()`.
- Conferir a tela em pé (412 × 915) e deitada.
- Todo arquivo externo entra em `CREDITS.md`.
- Não alterar `legacy/`. Nunca gravar senhas ou chaves no repositório, que é público.
- Ao concluir uma tarefa, marcar no `ROADMAP.md`. Mudança de regra do jogo vai também no `GDD.md`.
