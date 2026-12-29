# TOWN: Game Design Document

| | |
|---|---|
| Versão | 0.11 (espadas curta e longa, itens no chão) |
| Atualizado em | 29/12/2026 |
| Gênero | JRPG por turnos com defesa em tempo real |
| Plataforma | Android (Google Play), protótipo jogável no navegador |
| Tecnologia | Three.js r128, JavaScript em módulos, sem etapa de build; Capacitor no app |
| Equipe | 1 pessoa, desenvolvimento pelo celular com Claude |

**Como ler este documento**

- Texto normal: definido, ou padrão adotado até alguém mudar.
- `[PROPOSTA]`: sugestão para você aprovar ou trocar.
- `[DECIDIR]`: só você pode responder. A lista completa está na seção 14.
- `[JÁ EXISTE]`: funciona no código hoje.
- Todos os números são pontos de partida para teste, não valores finais.

---

## 1. Visão

**Frase do jogo:** um JRPG de bolso em que o turno do inimigo é tão ativo quanto o seu: leia o golpe, apare no tempo certo e transforme defesa em ataque.

**Pilares** (toda ideia nova precisa servir a pelo menos um)

1. **O parry é a estrela.** Visual, som, inimigos e progressão existem para deixá-lo gostoso.
2. **Sessões curtas.** Uma batalha comum dura de 1 a 2 minutos, e o jogo pode ser interrompido a qualquer momento.
3. **Justo e legível.** O jogador sempre entende por que levou dano.
4. **Pequeno e terminado.** Poucos inimigos muito bem animados valem mais que muitos genéricos.

**Inspiração e identidade:** *Clair Obscur: Expedition 33* é referência de mecânica (turnos + esquiva + parry). Nome, personagens, interface, músicas, textos e estilo visual de Town devem ser próprios.

**Fora do escopo da versão 1.0:** multiplayer, chat, vários mapas grandes, gacha/loot box, dublagem completa, iOS, servidor próprio.

## 2. Público

- Fãs de JRPG que jogam no celular e gostam de desafio de reflexo.
- Classificação pretendida: `[DECIDIR]`. Sugestão: violência fantasiosa leve, sem sangue.
- Idiomas: português (Brasil) no início; inglês antes do lançamento `[PROPOSTA]`.

## 3. Loop de jogo

```
Cidade → preparar grupo → explorar área → batalha → recompensa → melhorar → chefe → nova área
```

- **Segundo a segundo:** ler a animação do inimigo e reagir.
- **Minuto a minuto:** gastar MP com inteligência durante a batalha.
- **Sessão (10 min):** avançar um trecho de área e melhorar algo.
- **Longo prazo:** derrotar chefes, abrir áreas e avançar a história.

**A cidade como centro** `[PROPOSTA]`: o nome *Town* pede uma cidade que importe. Ela começa quase vazia, e cada área concluída traz moradores que abrem ferreiro, loja, treino e missões.

## 4. Combate

### 4.1 Estrutura do turno

`[JÁ EXISTE]` O grupo age primeiro, um personagem por vez; depois cada inimigo vivo ataca. Se um slime encostar no jogador no mapa, é emboscada e os inimigos começam. Se o jogador acertar primeiro, o grupo começa.

- **Turno do jogador:** Atacar, Habilidade (custa MP), Defender ou Fugir.
- **Turno do inimigo:** hoje, 1 golpe por ataque. Meta: sequências de 1 a 5 golpes.
- **Meta:** ordem definida pela Velocidade e visível na tela `[PROPOSTA]`.
- Vitória quando todos os inimigos caem; derrota quando o grupo inteiro cai.

### 4.2 Defesa em tempo real

Controle por gestos em qualquer parte da tela, jogável com um dedo. `[JÁ EXISTE]`

| Ação | Gesto | Dificuldade | Resultado |
|---|---|---|---|
| **Esquiva** | Deslizar para baixo | Fácil | Evita o dano |
| **Esquiva perfeita** | Deslizar dentro da janela do parry | Difícil | Evita o dano e avisa que naquele tempo o parry também acerta |
| **Parry** | Toque | Difícil | Evita o dano, dá +5 MP e contra-ataca |
| **Contra-ataque** | Automático | Exige parry em **todos** os golpes da sequência | 145% do ataque |
| **Pulo** (fase posterior) | Deslizar para cima | Médio | Única defesa contra golpes de área marcados |

O que vale é o instante em que o dedo **encosta** na tela. O movimento depois só decide se foi toque ou deslize.

### 4.3 Janelas de tempo

`T` é o instante do impacto. O jogador deve apertar um pouco antes dele.

O jogo tem **uma dificuldade só**, igual para todos.

| Ação | Janela |
|---|---|
| Parry | de 120 ms antes até 50 ms depois |
| Esquiva | de 260 ms antes até 50 ms depois |

**Regras técnicas obrigatórias**

- O dano só é resolvido no fim da tolerância (`T + 50 ms`). Sem isso, a tolerância não funciona.
- O acerto é calculado por **tempo em milissegundos**, nunca por contagem de quadros. Um celular a 30 fps e outro a 120 fps devem ter a mesma janela.
- Usar `pointerdown` e o `timeStamp` do evento. `click` só dispara quando o dedo sai da tela.
- Se o dedo ainda está na tela quando a tolerância acaba, conta como toque (parry).
- **Anti-spam:** uma única tentativa por golpe. Errou, leva o golpe.
- Intervalo mínimo entre golpes de uma sequência: 450 ms.
- O ajuste de calibração do jogador (seção 9) é somado ao cálculo.

O código está em `src/combat/defesa.js`, com testes em `tests/defesa.test.js`. `[JÁ EXISTE]`

### 4.4 Linguagem dos golpes

Todo golpe tem três fases: **preparação** (pose clara), **ameaça** (brilho e som) e **impacto**.

- A silhueta deve permitir reconhecer o golpe mesmo sem cor.
- Variações permitidas: golpe atrasado, finta, ritmo quebrado, sequência que acelera.
- Uma finta só aparece depois que o jogador já viu a versão simples do golpe.
- Nenhum golpe normal mata um personagem com vida cheia.
- A câmera fica parada atrás do Herói durante a luta toda. `[JÁ EXISTE]`

### 4.5 Sensação do parry

| Elemento | Valor inicial |
|---|---|
| Pausa no impacto (hit stop) | 80 ms |
| Faísca e clarão no ponto de contato | sim |
| Som metálico próprio, com pequena variação | sim |
| Vibração | 20 ms |
| Câmera lenta no contra-ataque | 40% por 400 ms |

A pausa e a câmera lenta devem congelar também o relógio do combate, para não estragar o tempo do golpe seguinte.

### 4.6 Mana (MP)

`[JÁ EXISTE]` Habilidades custam 10 MP e cada parry devolve 5 MP.

- Fora o parry, hoje o MP só volta ao subir de nível ou ao perder. Quem não apara fica sem magia.
- `[DECIDIR]` como recuperar MP: ataque básico dá MP, item, descanso na cidade ou os três.
- O jogo deve ser vencível só com esquiva. O parry é recompensa, não obrigação.

### 4.7 Postura

Barra do inimigo que enche com contra-ataques e certas habilidades. Cheia, ele perde um turno e recebe +30% de dano.

### 4.8 Fórmula de dano

`[JÁ EXISTE]` Hoje o dano é ATQ mais um sorteio de 0 a 5 (habilidade: ATQ × 1,65). Não há defesa nem fraqueza. A fórmula abaixo é a meta `[PROPOSTA]`:

```
dano = max(1, arredondar(ATQ × poder × 100 / (100 + DEF) × multiplicadores))
```

Exemplo: ATQ 20, poder 1,0, DEF 25 → 20 × 100 / 125 = **16**.

Multiplicadores: crítico 1,5; fraqueza 1,3; resistência 0,7; postura quebrada 1,3.

## 5. Personagens

`[JÁ EXISTE]` Só o Herói, feito em código com 256 triângulos e 4 cabeças de altura. Olhos, cabelo, roupas simples de plebeu e sandálias são pintados na textura. Começa de mãos vazias e ataca com socos; pode equipar uma espada. As medidas ficam em `src/data/heroi.js`.

| Personagem | Vida | MP | ATQ | Habilidades |
|---|---|---|---|---|
| Herói | 100 | 30 | 22 | Golpe Feroz |

Cada nível dá +15 de vida, +5 de MP e +4 de ataque.

- `[DECIDIR]` nomes próprios, personalidade e história.
- `[PROPOSTA]` um diferencial de defesa: parrys seguidos do Herói aumentam o próximo ataque.
- `[DECIDIR]` se haverá companheiros. `[PROPOSTA]` uma guardiã que apara no lugar de aliados.

## 6. Inimigos

`[JÁ EXISTE]` Três slimes, em grupos de 1 a 3. Hoje mudam só cor e números:

| Inimigo | Vida | ATQ | XP | Golpe próprio `[PROPOSTA]` |
|---|---|---|---|---|
| Slime Verde | 48 | 12 | 20 | Um golpe simples: ensina o tempo básico |
| Slime Azul | 58 | 15 | 26 | Demora mais para saltar: castiga quem toca cedo |
| Slime Vermelho | 66 | 18 | 32 | Dois golpes seguidos |

Depois: um inimigo por bioma (campo, deserto, floresta) e um chefe com 2 fases que junta tudo.

### Golpes definidos em dados

O tempo mora no arquivo de dados, não no código. Assim dá para ajustar sem mexer na lógica. Hoje cada slime tem `preparoMs` e `avancoMs` em `src/data/inimigos.js`. Formato previsto para sequências:

```json
{
  "id": "lobo_mordida_dupla",
  "animacao": "bite_double",
  "poder": 0.8,
  "golpes": [
    { "ameacaMs": 500, "impactoMs": 900, "defesas": ["parry", "esquiva"] },
    { "ameacaMs": 1150, "impactoMs": 1450, "defesas": ["parry", "esquiva"] }
  ]
}
```

## 7. Progressão e economia

- Experiência por batalha; nível máximo 20 na versão 1.0 `[PROPOSTA]`.
- Cada personagem tem de 6 a 8 habilidades e equipa 4.
- Armas `[JÁ EXISTE]`: espada curta (ataca com uma mão) e espada longa (ataca com as duas), no chão da debug room. Por enquanto só mudam o visual e os movimentos. `[DECIDIR]` o dano e os tempos de cada uma.
- Equipamentos: arma e 2 amuletos. Amuletos mudam o estilo de jogo (ex.: "parry cura 5% da vida").
- Uma única moeda, ganha jogando.
- Na debug room, o slime volta ao lugar dele depois de toda batalha. `[DECIDIR]` o reaparecimento no jogo final.
- `[DECIDIR]` Derrota: hoje o Herói volta à sala com vida e MP cheios. Isso faz perder ser melhor do que vencer ferido.
- `[DECIDIR]` Cura fora da batalha: hoje não existe, e a vida só volta subindo de nível ou perdendo.
- `[DECIDIR]` Qual será a moeda. Os cristais do protótipo foram retirados.
- Evolução ajuda, mas não substitui habilidade: evitar exigir repetição de batalhas.

## 8. Mundo e história

`[DECIDIR]` Este é o maior espaço em branco. Para fechar, responda:

1. O que aconteceu com a cidade?
2. O que o protagonista quer, e o que perde se falhar?
3. Quem é o antagonista e por que ele acha que está certo?
4. Por que os personagens aparam golpes? O parry pode ter um motivo no mundo.
5. Qual emoção deve ficar no final?

**Tamanho da versão 1.0** `[PROPOSTA]`: 1 cidade, 3 áreas, 3 personagens, 10 a 12 inimigos, 3 chefes, 3 a 5 horas.

**Exploração** `[JÁ EXISTE]`: por enquanto, só uma **debug room** de 15 × 15 blocos sem paredes, com um limite invisível na beirada e a curvatura no horizonte ("rolling log"), que é uma boa marca visual do jogo. Tem um slime de cada tipo e nada escrito na tela. O chão é um xadrez cinza, igual na batalha; não há biomas. A planta fica em `src/data/sala.js`.

Para a 1.0, haverá um **único** mapa grande, com a cidade e as três áreas dentro dele, uma por bioma `[PROPOSTA]`.

## 9. Interface e controles

- Orientação: em pé, jogável com uma mão `[PROPOSTA]`. O protótipo já foi desenhado assim; deitado também funciona.
- Mapa: joystick que aparece onde o dedo toca, toque rápido ataca, pinça dá zoom. O jogo começa com a câmera a menos da metade da distância máxima. `[JÁ EXISTE]`
- Inventário: barra retrátil embaixo, na largura toda da tela, com grade de 24 espaços. Abre com um toque ou puxando para cima. Some na batalha. `[JÁ EXISTE]`
- Itens no chão: perto de um item aparece o botão "Pegar", e ele vai para o inventário. No inventário, tocar no item mostra a descrição e o botão Equipar ou Desequipar. `[JÁ EXISTE]`
- Na batalha não há barra nem texto indicando a hora do parry: o jogador lê o movimento do slime. `[JÁ EXISTE]`
- Batalha: as opções (Atacar, Feroz, Defender, Fugir) ficam em um carrossel na direita da tela. Deslizar gira, tocar na do meio usa, e tocar em outra traz para o meio. Cada batalha começa em Atacar. `[JÁ EXISTE]`
- O jogo não usa emojis, e as cores têm nomes simples (verde, azul, vermelho).
- Gestos de defesa não devem começar nas bordas usadas pelo Android.
- Respeitar o recorte da câmera (`env(safe-area-inset-*)`).
- Botão Voltar do Android: abre a pausa, nunca fecha o jogo direto.
- App em segundo plano: pausa imediata, com contagem ao voltar para o combate. `[JÁ EXISTE]`

**Telas:** título, cidade, mapa, combate, grupo/equipamento, vitória, derrota, opções, calibração, créditos.

### Calibração de atraso

O som pode sair atrasado no Android, principalmente com fone Bluetooth. O jogo precisa de:

1. Tela em que o jogador toca no ritmo de um pulso visual e outra com pulso sonoro.
2. Ajuste manual de -200 a +200 ms.
3. **Sinal visual completo em todos os golpes.** O som ajuda, mas nunca é a única pista.

### Acessibilidade

- Calibração de atraso, para o tempo ser igual em qualquer aparelho.
- Desligar tremor, clarões e vibração separadamente.
- Tamanho de texto ajustável; nada comunicado só por cor.
- Opção de defesa com um botão só.

## 10. Arte e som

- Estilo: low poly de blocos, cores vivas e chão quadriculado. `[JÁ EXISTE]`
- Modelos feitos em código, com meta de até 256 triângulos por personagem. Dispensa programa 3D e computador, o que resolve a maior dificuldade do projeto.
- `.glb` só se um chefe pedir algo que o código não consiga fazer bem.
- Animações do Herói: parado, correr, guarda, soco, contra-ataque (gancho), esquiva (salto para o lado), parry, levar dano e cair. A esquiva e o parry começam no momento do gesto. `[JÁ EXISTE]`
- Os slimes seguem o estilo do Herói: poucos triângulos e rosto pintado na textura. `[JÁ EXISTE]`
- Falta: todo o som.
- Animações mínimas por inimigo: parado, cada ataque, dano, postura quebrada, morte.
- Som: 1 música da cidade, 1 de exploração, 2 de combate, 1 de chefe. O som do parry merece mais capricho que todos os outros.
- Todo arquivo externo entra em `CREDITS.md` com autor, link e licença, **no dia em que for adicionado**.

## 11. Técnica

### Estrutura

```
index.html
src/
  main.js      cena, batalha, controles e loop (ainda grande: dividir aos poucos)
  combat/      regras puras: defesa, dano, XP
  core/        relógio do jogo, poses do Herói e contas sem tela
  data/        inimigos, grupo, sala e medidas do Herói e itens
  render/      modelos e curvatura do mundo
  ui/          inventário e botão de pegar
  world/       terreno
vendor/        Three.js r128 guardado no projeto
tests/
legacy/        protótipo original do Gemini, sem alterações
```

Sem Vite por enquanto: o jogo roda direto no GitHub Pages, sem compilar nada. Atualizar o Three.js fica para quando houver motivo, porque versões novas mudam cores, luzes e a curvatura do mundo.

**Regra principal:** `combat/` não importa Three.js. As regras ficam testáveis sem celular e sem tela, o que reduz muito os bugs quando a IA altera o código.

### Metas de desempenho (celular intermediário)

| Item | Meta |
|---|---|
| Quadros por segundo | 60, com opção de 30 (falta medir no seu celular) |
| Chamadas de desenho | até 100 (hoje: pico de 48) |
| Triângulos em cena | até 100 mil (hoje: pico de 50 mil, quase tudo chão) |
| Resolução (`pixelRatio`) | limitada a 1,5; 2 no modo alto (hoje: 2) |
| Texturas | até 1024 px |
| Primeira carga | até 5 s |
| Download total | até 150 MB |

Sombras: uma luz só, ou sombra falsa em círculo. Pós-processamento desligado por padrão. Liberar geometrias, materiais e texturas (`dispose()`) ao trocar de cena.

### Salvamento

- 3 espaços, com salvamento automático após cada batalha.
- Todo arquivo leva `versao`, com conversão dos formatos antigos.
- No app, usar armazenamento nativo do Capacitor, e não só `localStorage`, que o sistema pode limpar.
- Manter uma cópia de segurança do salvamento anterior.

### Privacidade

Versão 1.0 offline, sem conta, sem anúncios e sem coleta de dados `[PROPOSTA]`. Isso simplifica a política de privacidade e os formulários da loja.

## 12. Monetização

`[DECIDIR]` Sugestão: começo grátis e uma compra única que libera o jogo completo. Combina com JRPG de história e não exige economia artificial.

**Sem loot boxes.** Além da questão de design, o ECA Digital (Lei 15.211/2025) proíbe caixas de recompensa em jogos direcionados a menores ou de provável acesso por eles.

## 13. Riscos

| Risco | Como reduzir |
|---|---|
| Escopo grande demais para uma pessoa | Só criar conteúdo depois que o combate de um inimigo estiver divertido |
| Parry injusto por atraso do aparelho | Calibração, tempo em ms e teste em vários celulares |
| Animações: a parte mais difícil sem computador | Personagens de blocos animados por código, poucos inimigos |
| Código virar um arquivo gigante | Módulos pequenos desde a Fase 0 |
| IA quebrar algo que funcionava | Testes automáticos, mudanças pequenas, um commit por tarefa |
| Perder a chave de assinatura | Cópia em dois lugares fora do repositório |
| Jogo parecido demais com a inspiração | Identidade própria definida na Fase 2 |

## 14. Decisões em aberto

Mais urgentes, porque travam o equilíbrio do jogo:

- [ ] Como curar e recuperar MP fora da batalha (seções 4.6 e 7)
- [ ] O que acontece ao perder (seção 7)
- [ ] Qual será a moeda do jogo (seção 7)
- [ ] Quando os inimigos reaparecem (seção 7)

Depois:

- [ ] História, protagonista e antagonista (seção 8)
- [ ] Nome do Herói, e se haverá companheiros (seção 5)
- [ ] Onde fica e como é a cidade que dá nome ao jogo (seção 3)
- [ ] Classificação etária pretendida (seção 2)
- [ ] Monetização (seção 12)
- [ ] Nome final: "Town" é genérico e difícil de achar em buscas. Considerar um subtítulo.
